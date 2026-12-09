#!/usr/bin/env python3
"""Benchmark de vozes alternativas, sem Edge TTS e sem alterar o pipeline principal.
Instale ffmpeg, ffprobe e um motor:
  pip install chatterbox-tts torchaudio torch
  ou instale o CLI Piper e baixe um modelo pt_BR ONNX.
Exemplos:
  python scripts/tts_benchmark.py --engine chatterbox
  python scripts/tts_benchmark.py --engine chatterbox --reference minha_voz_autorizada.wav
  python scripts/tts_benchmark.py --engine piper --model modelos/pt_BR.onnx
"""
import argparse
import json
import shutil
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

TEXT = ("Imagine produzir vídeos com inteligência artificial usando apenas um celular simples. "
        "O segredo não está na potência do aparelho, mas no processamento feito na nuvem. "
        "Agora vamos ver isso funcionando na prática.")

def convert(wav, mp3):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
                    "-codec:a", "libmp3lame", "-qscale:a", "3", str(mp3)], check=True)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--engine", required=True, choices=["chatterbox", "piper"])
    p.add_argument("--model", help="Caminho do modelo Piper ONNX")
    p.add_argument("--reference", help="Áudio autorizado de referência para Chatterbox")
    p.add_argument("--text", default=TEXT)
    p.add_argument("--output-dir", default="tts-lab/outputs")
    args = p.parse_args()
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        p.error("ffmpeg e ffprobe são obrigatórios")
    if args.engine == "piper" and (not args.model or not shutil.which("piper")):
        p.error("Piper requer --model e executável piper no PATH")
    folder = Path(args.output_dir)
    folder.mkdir(parents=True, exist_ok=True)
    label = "chatterbox_pt" if args.engine == "chatterbox" else "piper_" + Path(args.model).stem
    output = folder / (label + ".mp3")
    wav = folder / (label + ".wav")
    start = time.perf_counter()
    try:
        if args.engine == "chatterbox":
            import torch
            import torchaudio
            from chatterbox.mtl_tts import ChatterboxMultilingualTTS
            device = "cuda" if torch.cuda.is_available() else "cpu"
            model = ChatterboxMultilingualTTS.from_pretrained(device=device)
            kwargs = {"language_id": "pt"}
            if args.reference:
                kwargs["audio_prompt_path"] = args.reference
            audio = model.generate(args.text, **kwargs)
            torchaudio.save(str(wav), audio.cpu(), model.sr)
        else:
            device = "cpu"
            subprocess.run(["piper", "--model", args.model, "--output_file", str(wav)],
                           input=args.text, text=True, capture_output=True, check=True)
        convert(wav, output)
    finally:
        wav.unlink(missing_ok=True)
    elapsed = round(time.perf_counter() - start, 3)
    result = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                             "-of", "default=noprint_wrappers=1:nokey=1", str(output)],
                            capture_output=True, text=True, check=True)
    duration = round(float(result.stdout.strip()), 3)
    report = {"date_utc": datetime.now(timezone.utc).isoformat(), "engine": args.engine,
              "device": device, "file": str(output), "bytes": output.stat().st_size,
              "generation_seconds": elapsed, "audio_seconds": duration,
              "realtime_factor": round(elapsed / duration, 3), "text": args.text}
    with (folder / "report.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(report, ensure_ascii=False) + "\n")
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
