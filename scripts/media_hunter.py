#!/usr/bin/env python3
"""Caçador de mídia sem chaves de API (DuckDuckGo + yt-dlp + ffmpeg).

Modos:
  --web-image  "termo"            -> imagem da web validada com Pillow (>= 500px)
  --ytdl-audio "termo ou URL"     -> MP3 curto normalizado com ffmpeg loudnorm
  --ytdl-video "termo ou URL"     -> MP4 <=720p, clipe sem áudio cortado com ffmpeg

Toda requisição usa User-Agent de navegador e retry com pausa de 1,5s em
ratelimit/erros transitórios. Saídas são JSON em stdout; detalhes em stderr.
"""

from __future__ import annotations

import argparse
import glob
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Callable, TypeVar

T = TypeVar("T")

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)
RETRY_PAUSE = 1.5
RETRIES = 3
RATE_MARKERS = (
    "429",
    "ratelimit",
    "rate limit",
    "too many requests",
    "sign in to confirm",
    "captcha",
    "temporarily unavailable",
    "try again later",
    "http error 403",
)


def log(message: str) -> None:
    print(f"[media_hunter] {message}", file=sys.stderr, flush=True)


def emit(payload: dict) -> None:
    print(json.dumps(payload, ensure_ascii=False))


def is_rate_limit(exc: BaseException) -> bool:
    text = str(exc).lower()
    return any(marker in text for marker in RATE_MARKERS)


def with_retries(action: Callable[[], T], label: str, attempts: int = RETRIES) -> T:
    """Executa `action`, repetindo com pausa fixa de 1,5s (maior em ratelimit)."""
    last: BaseException | None = None
    for attempt in range(1, attempts + 1):
        try:
            return action()
        except Exception as exc:
            last = exc
            pause = RETRY_PAUSE * (2 if is_rate_limit(exc) else 1)
            if attempt < attempts:
                log(
                    f"{label}: falha tentativa {attempt}/{attempts} "
                    f"({type(exc).__name__}); aguardando {pause:.1f}s"
                )
                time.sleep(pause)
    raise RuntimeError(f"{label}: falhou após {attempts} tentativas: {last}")


def looks_like_url(value: str) -> bool:
    lowered = value.strip().lower()
    return lowered.startswith(("http://", "https://", "www.", "youtu.be/"))


def ytdl_query(value: str) -> str:
    return value.strip() if looks_like_url(value) else f"ytsearch5:{value.strip()}"


def make_ytdl(params: dict):
    import yt_dlp

    base = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": False,
        "skip_download": True,
        "socket_timeout": 20,
        "retries": 2,
        "http_headers": {
            "User-Agent": USER_AGENT,
            "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
            "Referer": "https://commons.wikimedia.org/",
        },
    }
    base.update(params)
    return yt_dlp.YoutubeDL(base)


def probe_candidates(
    query: str, max_duration: float, attempts: int = RETRIES
) -> tuple[str, float, list[str]]:
    """Encontra o primeiro resultado com duração dentro do limite."""
    seen: list[str] = []

    def search() -> tuple[str, float]:
        with make_ytdl({}) as ydl:
            info = ydl.extract_info(query, download=False)
        entries = list(info.get("entries") or []) if info.get("_type") == "playlist" else [info]
        if not entries:
            raise RuntimeError("nenhum resultado retornado")

        for entry in entries:
            if not entry:
                continue
            url = entry.get("webpage_url") or entry.get("url")
            if not url:
                continue
            duration = entry.get("duration")
            if not duration:
                try:
                    with make_ytdl({}) as probe:
                        meta = probe.extract_info(url, download=False)
                    duration = meta.get("duration")
                except Exception as exc:
                    log(f"ignorando {url}: {type(exc).__name__}: {exc}")
                    continue
            if duration and 0 < duration <= max_duration:
                return url, float(duration)
            seen.append(f"{url} ({duration}s)")
        raise RuntimeError(
            f"nenhum resultado com duração <= {max_duration}s. Candidatos: {', '.join(seen[:5]) or 'nenhum'}"
        )

    return *with_retries(search, "busca yt-dlp", attempts=attempts), seen


def fallback_query(term: str, want_video: bool) -> str | None:
    """Busca alternativa sem chave de API quando o YouTube bloqueia o IP.

    SoundCloud (`scsearch5:`) cobre efeitos sonoros e trilhas; para vídeo,
    procuramos uma página em archive.org/Vimeo via DuckDuckGo e deixamos o
    próprio yt-dlp extrair os arquivos (muitos sites são suportados).
    """
    if looks_like_url(term):
        return None
    if not want_video:
        return f"scsearch5:{term}"

    from ddgs import DDGS

    for query in (f"{term} site:archive.org/details", f"{term} site:vimeo.com"):
        try:
            with DDGS() as ddgs:
                results = list(ddgs.text(query, max_results=5))
        except Exception as exc:
            log(f"fallback DuckDuckGo falhou: {type(exc).__name__}: {exc}")
            continue
        for result in results:
            href = result.get("href", "")
            if "archive.org/details/" in href or "vimeo.com/" in href:
                return href
    return None


def temp_files(output: Path) -> list[Path]:
    pattern = str(output.with_name(output.stem + ".tmp.*"))
    return [Path(p) for p in glob.glob(pattern)]


def normalize_audio(source: Path, output: Path) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg não encontrado no PATH")
    cmd = [
        ffmpeg,
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(source),
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar",
        "44100",
        "-ac",
        "2",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(output),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg loudnorm falhou: {result.stderr.strip()}")


def download_audio(url: str, output: Path) -> None:
    template = str(output.with_name(output.stem + ".tmp.%(ext)s"))

    def download() -> None:
        with make_ytdl(
            {
                "format": "bestaudio/best",
                "outtmpl": template,
                "postprocessors": [
                    {
                        "key": "FFmpegExtractAudio",
                        "preferredcodec": "mp3",
                        "preferredquality": "192",
                    }
                ],
                "skip_download": False,
            }
        ) as ydl:
            ydl.download([url])

    with_retries(download, "download de áudio yt-dlp")
    candidates = temp_files(output)
    if not candidates:
        raise RuntimeError("yt-dlp não gerou arquivo temporário de áudio")
    normalize_audio(candidates[0], output)
    for temp in candidates:
        temp.unlink(missing_ok=True)


def clean_start(video: Path, clip_seconds: float, duration: float) -> float:
    """Escolhe um início determinístico e evita trechos pretos detectados."""
    ffmpeg = shutil.which("ffmpeg")
    preferred = max(0.0, min((duration - clip_seconds) / 3.0, max(0.0, duration - clip_seconds)))
    if not ffmpeg or duration <= clip_seconds:
        return preferred
    try:
        result = subprocess.run(
            [
                ffmpeg,
                "-hide_banner",
                "-i",
                str(video),
                "-vf",
                "blackdetect=d=0.2:pix_th=0.10",
                "-an",
                "-f",
                "null",
                "-",
            ],
            capture_output=True,
            text=True,
            timeout=180,
        )
        black_ranges = []
        for line in result.stderr.splitlines():
            if "black_start:" not in line:
                continue
            values = dict(
                part.split(":", 1) for part in line.split("black_", 1)[1].split() if ":" in part
            )
            try:
                black_ranges.append((float(values["start"]), float(values["end"])))
            except (KeyError, ValueError):
                continue
        for start, end in black_ranges:
            if start - 0.1 <= preferred <= end + 0.1:
                preferred = end + 0.2
        return max(0.0, min(preferred, max(0.0, duration - clip_seconds)))
    except Exception as exc:
        log(f"blackdetect ignorado ({type(exc).__name__}); usando início {preferred:.2f}s")
        return preferred


def download_video_clip(
    url: str, output: Path, clip_seconds: float, duration: float, max_height: int = 720
) -> float:
    template = str(output.with_name(output.stem + ".tmp.%(ext)s"))

    def download() -> None:
        with make_ytdl(
            {
                "format": (
                    f"bestvideo[height<={max_height}][ext=mp4]/"
                    f"best[height<={max_height}][ext=mp4]/"
                    f"bestvideo[height<={max_height}]/"
                    f"best[height<={max_height}]/best"
                ),
                "outtmpl": template,
                "skip_download": False,
            }
        ) as ydl:
            ydl.download([url])

    with_retries(download, "download de vídeo yt-dlp")
    candidates = temp_files(output)
    if not candidates:
        raise RuntimeError("yt-dlp não gerou arquivo temporário de vídeo")
    source = candidates[0]

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg não encontrado no PATH")
    start = clean_start(source, clip_seconds, duration)
    cmd = [
        ffmpeg,
        "-y",
        "-loglevel",
        "error",
        "-ss",
        f"{start:.3f}",
        "-i",
        str(source),
        "-t",
        f"{clip_seconds:.3f}",
        "-an",
        "-vf",
        f"scale=-2:'min({max_height},ih)'",
        "-r",
        "30",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(output),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg (corte do clipe) falhou: {result.stderr.strip()}")
    for temp in candidates:
        temp.unlink(missing_ok=True)
    return start


def web_image(term: str, output: Path, min_px: int, max_results: int) -> dict:
    from ddgs import DDGS
    from PIL import Image
    import requests

    output = output.expanduser().resolve()
    output.parent.mkdir(parents=True, exist_ok=True)

    def search() -> list[dict]:
        with DDGS() as ddgs:
            return list(ddgs.images(term, max_results=max_results))

    results = with_retries(search, "busca DuckDuckGo Imagens")
    if not results:
        raise RuntimeError("DuckDuckGo não retornou imagens para este termo")

    session = requests.Session()
    session.headers.update({"User-Agent": USER_AGENT, "Accept": "image/avif,image/webp,image/*,*/*;q=0.8"})
    attempted: list[str] = []

    for result in results:
        urls = [result.get("image"), result.get("thumbnail")]
        for url in [u for u in urls if isinstance(u, str) and u.startswith("http")]:
            attempted.append(url)
            try:
                response = with_retries(
                    lambda u=url: session.get(u, timeout=25, allow_redirects=True),
                    "download de imagem",
                )
                response.raise_for_status()
                from io import BytesIO

                image = Image.open(BytesIO(response.content))
                image.load()
                width, height = image.size
                if min(width, height) < min_px:
                    log(f"imagem {width}x{height} abaixo de {min_px}px; tentando próxima")
                    continue
                if output.suffix.lower() in {".jpg", ".jpeg"}:
                    image = image.convert("RGB")
                    image.save(output, format="JPEG", quality=92)
                else:
                    image.save(output)
                return {
                    "ok": True,
                    "mode": "web-image",
                    "query": term,
                    "out": str(output),
                    "source_url": url,
                    "width": width,
                    "height": height,
                }
            except Exception as exc:
                log(f"imagem descartada ({type(exc).__name__}: {exc})")

    raise RuntimeError(f"nenhuma imagem válida (>= {min_px}px) entre {len(attempted)} URLs tentadas")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--web-image", metavar="TERMO", help="busca imagem na web via DuckDuckGo")
    parser.add_argument("--ytdl-audio", metavar="TERMO_OU_URL", help="extrai MP3 normalizado via yt-dlp")
    parser.add_argument("--ytdl-video", metavar="TERMO_OU_URL", help="extrai clipe MP4 sem áudio via yt-dlp")
    parser.add_argument("--out", required=True, help="caminho de saída (.jpg/.mp3/.mp4)")
    parser.add_argument("--max-duration", type=float, default=15.0, help="duração máxima do resultado (padrão: 15)")
    parser.add_argument("--clip-seconds", type=float, default=4.0, help="duração do clipe de vídeo (padrão: 4)")
    parser.add_argument("--max-height", type=int, default=720, help="altura máxima do vídeo (padrão: 720)")
    parser.add_argument("--min-width", type=int, default=500, help="largura mínima da imagem (padrão: 500)")
    parser.add_argument("--min-height", type=int, default=500, help="altura mínima da imagem (padrão: 500)")
    parser.add_argument("--max-results", type=int, default=8, help="quantidade de imagens a testar (padrão: 8)")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    modes = [m for m in (args.web_image, args.ytdl_audio, args.ytdl_video) if m]
    if len(modes) != 1:
        raise RuntimeError("use exatamente um dos modos: --web-image, --ytdl-audio ou --ytdl-video")
    output = Path(args.out).expanduser().resolve()
    output.parent.mkdir(parents=True, exist_ok=True)

    if args.web_image:
        emit(web_image(args.web_image, output, max(args.min_width, args.min_height), args.max_results))
        return 0

    term = modes[0]
    query = ytdl_query(term)
    log(f"consulta yt-dlp: {query}")
    try:
        url, duration, _ = probe_candidates(query, args.max_duration, attempts=2)
    except RuntimeError as exc:
        log(f"fonte primária indisponível: {exc}")
        alternative = fallback_query(term, want_video=bool(args.ytdl_video))
        if not alternative:
            raise
        log(f"tentando fonte alternativa com yt-dlp: {alternative}")
        url, duration, _ = probe_candidates(alternative, args.max_duration)
    log(f"selecionado: {url} ({duration:.1f}s)")

    if args.ytdl_audio:
        if output.suffix.lower() != ".mp3":
            output = output.with_suffix(".mp3")
        download_audio(url, output)
        emit(
            {
                "ok": True,
                "mode": "ytdl-audio",
                "query": modes[0],
                "source_url": url,
                "out": str(output),
                "source_duration": round(duration, 3),
                "bytes": output.stat().st_size,
            }
        )
        return 0

    if output.suffix.lower() != ".mp4":
        output = output.with_suffix(".mp4")
    if args.clip_seconds <= 0 or args.clip_seconds > duration:
        raise RuntimeError(f"--clip-seconds deve estar entre 0 e a duração do vídeo ({duration:.1f}s)")
    start = download_video_clip(url, output, args.clip_seconds, duration, args.max_height)
    emit(
        {
            "ok": True,
            "mode": "ytdl-video",
            "query": modes[0],
            "source_url": url,
            "out": str(output),
            "clip_start": round(start, 3),
            "clip_seconds": args.clip_seconds,
            "bytes": output.stat().st_size,
        }
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        log(f"ERRO: {type(exc).__name__}: {exc}")
        raise SystemExit(1)
