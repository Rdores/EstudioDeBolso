#!/usr/bin/env python3
"""Laboratório isolado de TTS: compara Edge e Piper, sem alterar audio_pipeline.py.

Exemplos:
  python scripts/tts_benchmark.py --engine edge --voice pt-BR-AntonioNeural
  python scripts/tts_benchmark.py --engine edge --voice pt-BR-FranciscaNeural
  python scripts/tts_benchmark.py --engine piper --model /caminho/pt_BR-model.onnx

Requisitos Edge: pip install edge-tts
Requisitos Piper: binário 'piper' no PATH, modelo ONNX + seu arquivo .json, ffmpeg/ffprobe.
Saídas: tts-lab/outputs/*.mp3 e tts-lab/outputs/report.jsonl
"""
import argparse
import asyncio
import json
import shutil
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_TEXT = ("Imagine produzir vídeos com inteligência artificial usando apenas um celular simples. "
                "O segredo não está na potência do aparelho, mas no processamento feito na nuvem. "
                "Agora, vamos ver isso funcionando na prática.")

async def edge_speak(text, voice, output):
    import edge_tts
    await edge_tts.Communicate(text, voice).save(str(output))

def piper_speak(text, model, output):
    if not shutil.which("piper"):
        raise RuntimeError("Executável piper não encontrado no PATH")
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg não encontrado no PATH")
    wav = output.with_suffix(".wav")
    try:
        subprocess.run(["piper", "--model", model, "--output_file", str(wav)],
                       input=text, text=True, check=True, capture_output=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
                        "-codec:a", "libmp3lame", "-qscale:a", "3", str(output)], check=True)
    finally:
        wav.unlink(missing_ok=True)

def duration(path):
    if not shutil.which("ffprobe"):
        return None
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
                       check=True, capture_output=True, text=True)
    return round(float(p.stdout.strip()), 3)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", required=True, choices=["edge", "piper"])
    ap.add_argument("--voice", default="pt-BR-AntonioNeural")
    ap.add_argument("--model", help="Modelo ONNX Piper, obrigatório para --engine piper")
    ap.add_argument("--text", default=DEFAULT_TEXT)
    ap.add_argument("--output-dir", default="tts-lab/outputs")
    args = ap.parse_args()
    if args.engine == "piper" and not args.model:
        ap.error("--model é obrigatório para Piper")
    outdir = Path(args.output_dir)
    outdir.mkdir(parents=True, exist_ok=True)
    name = (args.voice if args.engine == "edge" else Path(args.model).stem)
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in name)
    output = outdir / f"{args.engine}_{safe}.mp3"
    start = time.perf_counter()
    if args.engine == "edge":
        asyncio.run(edge_speak(args.text, args.voice, output))
    else:
        piper_speak(args.text, args.model, output)
    elapsed = round(time.perf_counter() - start, 3)
    if not output.is_file() or output.stat().st_size == 0:
        raise RuntimeError("Nenhum MP3 válido foi produzido")
    seconds = duration(output)
    report = {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "engine": args.engine, "voice": name, "file": str(output),
        "size_bytes": output.stat().st_size, "generation_seconds": elapsed,
        "audio_seconds": seconds,
        "realtime_factor": round(elapsed / seconds, 3) if seconds else None,
        "text": args.text
    }
    with (outdir / "report.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(report, ensure_ascii=False) + "\n")
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
