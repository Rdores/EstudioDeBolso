#!/usr/bin/env python3
"""Locução neural (edge-tts) + transcrição word-level (faster-whisper).

Uso:
    .venv/bin/python scripts/audio_pipeline.py "Texto curto" assets/test_audio.mp3
    .venv/bin/python scripts/audio_pipeline.py "Texto" -o assets/nova_voz.mp3 --voice pt-BR-AntonioNeural

Gera dois arquivos: o .mp3 da locução e um .json com a duração exata do áudio
(ffprobe) e os timestamps de cada palavra (faster-whisper, int8 em CPU).
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
from pathlib import Path

DEFAULT_VOICE = "pt-BR-AntonioNeural"
DEFAULT_OUTPUT = "assets/voiceover.mp3"


def log(message: str) -> None:
    print(f"[audio_pipeline] {message}", file=sys.stderr, flush=True)


def probe_duration(path: Path) -> float:
    """Duração exata em segundos; ffprobe é a fonte primária, PyAV o fallback."""
    ffprobe = shutil.which("ffprobe")
    if ffprobe:
        result = subprocess.run(
            [
                ffprobe,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        return round(float(result.stdout.strip()), 6)

    import av  # instalado como dependência do faster-whisper

    with av.open(str(path)) as container:
        return round(float(container.duration / av.time_base), 6)


async def synthesize(text: str, voice: str, output: Path) -> None:
    import edge_tts

    log(f"gerando locução com {voice}")
    await edge_tts.Communicate(text, voice).save(str(output))


def transcribe(
    path: Path,
    model_size: str = "base",
    device: str = "cpu",
    compute_type: str = "int8",
    language: str = "pt",
):
    """Transcreve com word_timestamps=True.

    faster-whisper 1.x expõe o parâmetro como `model_size_or_path`; o valor
    pedido (`model_size="base"`) é passado posicionalmente para essa API.
    """
    from faster_whisper import WhisperModel

    log(f"carregando faster-whisper model={model_size} device={device} compute={compute_type}")
    model = WhisperModel(model_size, device=device, compute_type=compute_type)
    segments_iter, info = model.transcribe(
        str(path),
        language=language,
        word_timestamps=True,
        vad_filter=False,
    )

    words: list[dict] = []
    segments: list[dict] = []
    for segment in segments_iter:
        seg_words = [
            {
                "word": word.word,
                "start": round(word.start, 3),
                "end": round(word.end, 3),
            }
            for word in (segment.words or [])
        ]
        segments.append(
            {
                "start": round(segment.start, 3),
                "end": round(segment.end, 3),
                "text": segment.text,
                "words": seg_words,
            }
        )
        words.extend(seg_words)

    log(f"transcrição concluída: {len(words)} palavras, idioma={info.language}")
    return words, segments, info.language


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("text", help="texto a ser narrado")
    parser.add_argument("output", nargs="?", help="caminho do .mp3 de saída (opcional)")
    parser.add_argument("-o", "--out", dest="out_flag", help="caminho do .mp3 de saída")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help=f"voz edge-tts (padrão: {DEFAULT_VOICE})")
    parser.add_argument("--language", default="pt", help="idioma da transcrição (padrão: pt)")
    parser.add_argument("--model-size", default="base", help="modelo faster-whisper (padrão: base)")
    parser.add_argument("--device", default="cpu", help="dispositivo (padrão: cpu)")
    parser.add_argument("--compute-type", default="int8", help="precisão (padrão: int8)")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    raw_output = args.out_flag or args.output or DEFAULT_OUTPUT
    output = Path(raw_output).expanduser().resolve()
    if output.suffix.lower() != ".mp3":
        output = output.with_suffix(".mp3")
    output.parent.mkdir(parents=True, exist_ok=True)
    json_path = output.with_suffix(".json")

    asyncio.run(synthesize(args.text, args.voice, output))
    if not output.exists() or output.stat().st_size == 0:
        raise RuntimeError(f"edge-tts não produziu áudio em {output}")

    duration = probe_duration(output)
    words, segments, language = transcribe(
        output,
        model_size=args.model_size,
        device=args.device,
        compute_type=args.compute_type,
        language=args.language,
    )

    payload = {
        "text": args.text,
        "voice": args.voice,
        "audio": str(output),
        "duration": duration,
        "duration_ms": int(round(duration * 1000)),
        "language": language,
        "words": words,
        "segments": segments,
    }
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    log(f"salvo {output} ({duration:.3f}s) e {json_path}")

    print(
        json.dumps(
            {
                "ok": True,
                "audio": str(output),
                "json": str(json_path),
                "duration": duration,
                "words": len(words),
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:  # mensagem limpa para pipelines
        log(f"ERRO: {type(exc).__name__}: {exc}")
        raise SystemExit(1)
