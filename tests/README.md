# Testes do Estúdio

Fixtures versionadas que comprovam o pipeline de mídia sem depender de rede.

## Estrutura

```
tests/
  fixtures/
    audio/test_audio.mp3      # locução edge-tts (pt-BR-AntonioNeural)
    audio/test_audio.json     # duração exata + timestamps word-level
    images/test_img.jpg       # imagem DuckDuckGo validada (>= 500px)
    images/neymar.jpg         # retrato vertical do Neymar, sem marca d'água
    images/neymar.json        # fonte/autoria/licença (CC BY 3.0)
    sfx/whoosh.mp3            # efeito via yt-dlp + ffmpeg loudnorm
    video/                    # reservado para clipes --ytdl-video
  results/last_run.json       # registro da última execução real
  run_studio_tests.sh         # validação offline / execução ao vivo
```

Os mesmos arquivos ficam em `assets/` (usados pelo estúdio) e em
`tests/fixtures/` (cópia imutável para regressão).

`neymar.jpg` vem do Wikimedia Commons, é CC BY 3.0 e exibe crédito em
`neymar.json`: **Danilo Borges/copa2014.gov.br**. Mantenha a atribuição se a
imagem for usada em um vídeo publicado.

## Rodar

```bash
# valida os artefatos versionados (sem internet)
bash tests/run_studio_tests.sh

# refaz os três testes na internet e atualiza as fixtures
bash tests/run_studio_tests.sh --live
```

## O que cada teste cobre

1. **Voz:** `scripts/audio_pipeline.py` com frase curta → MP3 e JSON com
   `duration` medido por `ffprobe` e `words` do faster-whisper (`base`, `cpu`,
   `int8`, `word_timestamps=True`).
2. **Imagem:** `scripts/media_hunter.py --web-image "astronauta espaço"` →
   DuckDuckGo + Pillow, resolução mínima de 500px.
3. **Som:** `scripts/media_hunter.py --ytdl-audio "whoosh sound effect no
   copyright" --max-duration 10` → yt-dlp (`ytsearch5:`) + `loudnorm`.
   O YouTube bloqueou o IP com anti-bot durante a execução real; o script caiu
   automaticamente para `scsearch5:` (SoundCloud), também sem chave de API.

Gate do projeto: `npm run check` (lint, runtime, layout, motion, contraste).
