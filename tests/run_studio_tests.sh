#!/usr/bin/env bash
# Valida as fixtures versionadas. Com --live, refaz os testes e atualiza as fixtures.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PY="$ROOT/.venv/bin/python"
cd "$ROOT"

if [[ ! -x "$PY" ]]; then
  echo "ERRO: crie o ambiente com: python3 -m venv .venv && .venv/bin/pip install -r requirements.txt" >&2
  exit 1
fi

if [[ "${1:-}" == "--live" ]]; then
  echo "[tests] refazendo os três testes com rede..."
  "$PY" scripts/audio_pipeline.py \
    "Olá, bem-vindos ao nosso estúdio de vídeo por código na nuvem." assets/test_audio.mp3
  "$PY" scripts/media_hunter.py --web-image "astronauta espaço" --out assets/cache/test_img.jpg
  "$PY" scripts/media_hunter.py --ytdl-audio "whoosh sound effect no copyright" \
    --max-duration 10 --out assets/sfx/whoosh.mp3
  cp assets/test_audio.mp3 assets/test_audio.json tests/fixtures/audio/
  cp assets/cache/test_img.jpg tests/fixtures/images/
  cp assets/sfx/whoosh.mp3 tests/fixtures/sfx/
fi

"$PY" - <<'PY'
import json
import subprocess
from pathlib import Path

from PIL import Image

root = Path.cwd()
errors = []
report = {}


def duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        text=True,
    )
    return round(float(out.strip()), 3)


audio = root / "assets/test_audio.mp3"
transcript = root / "assets/test_audio.json"
image = root / "assets/cache/test_img.jpg"
sfx = root / "assets/sfx/whoosh.mp3"

if audio.exists():
    report["audio_duration"] = duration(audio)
else:
    errors.append("assets/test_audio.mp3 ausente")

if transcript.exists():
    data = json.loads(transcript.read_text(encoding="utf-8"))
    report["word_count"] = len(data.get("words", []))
    if abs(data["duration"] - report.get("audio_duration", -1)) > 0.01:
        errors.append("duração do JSON diferente do MP3")
else:
    errors.append("assets/test_audio.json ausente")

if image.exists():
    with Image.open(image) as img:
        width, height = img.size
        img.verify()
    report["image"] = [width, height]
    if min(width, height) < 500:
        errors.append("imagem abaixo de 500px")
else:
    errors.append("assets/cache/test_img.jpg ausente")

if sfx.exists():
    report["sfx_duration"] = duration(sfx)
else:
    errors.append("assets/sfx/whoosh.mp3 ausente")

for fixture in (
    "tests/fixtures/audio/test_audio.mp3",
    "tests/fixtures/audio/test_audio.json",
    "tests/fixtures/images/test_img.jpg",
    "tests/fixtures/sfx/whoosh.mp3",
):
    if not (root / fixture).exists():
        errors.append(f"fixture ausente: {fixture}")

print(json.dumps({"ok": not errors, "report": report, "errors": errors}, ensure_ascii=False, indent=2))
if errors:
    raise SystemExit(1)
PY
