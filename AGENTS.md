# HyperFrames Composition Project

> **Regra Anti-Tela-Preta Obrigatória:** Nunca inicie containers principais ou cenas com `opacity: 0` sem animação GSAP correspondente garantida ao longo do tempo. Evite propriedades CSS pesadas (como `backdrop-filter: blur` ou `mix-blend-mode` pesados) em camadas grandes para evitar falhas de renderização em ambientes Chrome Headless. Garanta sempre o uso de cores sólidas, gradientes nítidos, bordas neon e animações GSAP limpas (`opacity`, `scale`, `x`, `y`).

This folder is a [HyperFrames](https://hyperframes.heygen.com) video: HTML, CSS and seekable
animations (GSAP by default) that the `hyperframes` CLI previews in the browser and renders to
MP4.

## Skills — read these first

**Invoke the relevant skill before writing or modifying compositions.** Skills encode framework-specific patterns (e.g., `window.__timelines` registration, `data-*` attribute semantics, shader-compatible CSS rules) that generic web docs don't cover, so compositions written without them break.

**Doing anything with HyperFrames?** Start at `/hyperframes`. Make any video by asking for it; the `/hyperframes` skill carries the contract and the references (each kind of film, story, motion, look, sound, review, captions, overlays). Read it first, especially when there's no project context to orient you.

- `/hyperframes` — read first for any request to make, edit, animate or render a video, motion graphic, captions or overlays. Holds the render contract and the work loop.
- `/hyperframes-cli` — the CLI by job: scaffold, check, look at frames, edit the timeline, preview, render, publish, project history.
- `/hyperframes-registry` — ready-made blocks and components installed as editable source. Search it before hand-building any named visual.
- `/media-use` — get or make any media (music, sound effects, images, voiceover, avatar and generated video, transcripts, cutouts, colour grades) and mix placed audio.
- `/reverse-any-video` — rebuild any video file as an editable HyperFrames project and check it against the original frame by frame (HyperFrames Pro).
- `/style-sampling` — make a new episode on your topic in one of five proven styles (HyperFrames Pro).
- `/figma` — bring a Figma design, frame, logo or brand into a video.
- `/slideshow` — a presentation or pitch deck. Output is a navigable deck, not a rendered MP4.
- `/remotion-to-hyperframes` — bring existing video code or footage into HyperFrames (Remotion first; also Motion Canvas, Lottie, Three.js, canvas, or renders from other tools) and verify it frame by frame against the original.

**Changing how real footage or images look or reveal?** Load `/media-use` and read its `references/media-treatments.md` before editing, even when the request only says dark, flat, boring, retro, private, or “make the reveal cooler.” It governs how footage is treated, never whether media may be used. Use canonical media treatments and seek-safe motion; do not improvise equivalent CSS/SVG filters or overlays.

> **Tailwind v4 projects** (`hyperframes init --tailwind`): see `hyperframes-cli/references/init-and-scaffold.md` (Tailwind).

> Follow the loaded skill’s launcher instructions for every CLI command below.
>
> **Using a HyperFrames plugin?** Load skills from that installed bundle and follow
> its `hyperframes/references/plugin-installation.md` execution rules. The person updates
> the plugin through its plugin manager; the standalone commands below do not apply.
>
> **Standalone skill missing or stale?** Installing and updating skills is the person's step:
> tell them which skill is missing or stale, and do not run the install yourself. For the user:
> `npx hyperframes skills update <name>` installs/refreshes that skill, and bare
> `npx hyperframes skills update` refreshes the core set plus everything already installed —
> neither pulls the full set. Newly installed skills load in a new agent session.

## Commands

```bash
npm run dev          # human-operated foreground preview (blocks until stopped)
npx hyperframes preview --background  # agent-safe persistent Studio preview
npx hyperframes preview --status      # verify the persistent preview is listening
npx hyperframes preview --stop        # stop it when review is finished
npx hyperframes memory --json         # what the person asked agents to remember, on every project
npm run check        # lint + runtime + layout + motion + contrast (one command)
npx hyperframes snapshot --at 1,3,5  # PNG frames at those seconds, to look at before rendering
npm run render       # render to MP4
npm run share        # share a rendered video for review and get a link
npx hyperframes lint --verbose  # include info-level findings
npx hyperframes lint --json     # machine-readable output for CI
npx hyperframes docs <topic> # reference docs in terminal
```

> **Agents must use `npx hyperframes preview --background` for Studio handoff.** It opens
> Studio the first time for this folder; after that, give the person the link. Do not rely
> on a shell/tool `run_in_background` wrapper around `npm run dev`: that foreground process
> remains owned by the invoking session and can disappear while the browser stays open,
> leaving refreshes at `ERR_CONNECTION_TIMED_OUT`. Verify with `preview --status`. The desktop
> app can't edit the project while this preview runs, so `npx hyperframes open` stops it first.
> If you hand the project to the app another way, run `preview --stop` before you do. Otherwise keep it
> alive through review, and stop it explicitly with `preview --stop` afterward.

> **Back from the desktop app.** Once this project was opened in the HyperFrames desktop app, run `npx hyperframes catch-up` before your next change here: it lists what the person asked Framey in the app and which files changed since.

> **Pinned CLI version.** These scripts pin an exact `hyperframes@X.Y.Z` so this project re-renders identically over time. Weeks later that pin lags fixes shipped since. With standalone skills, run the installed launcher with `--cli-version latest upgrade --project . --check` to see the delta. Repeat without `--check` to rewrite the pins. Plugin workflows keep their bundled CLI.

## Documentation

**For quick reference**, use the local CLI docs command (no network required):

```bash
npx hyperframes docs <topic>
```

Topics: `data-attributes`, `gsap`, `compositions`, `rendering`, `examples`, `troubleshooting`

**For full documentation**, discover pages via the machine-readable index — do NOT guess URLs:

```
https://hyperframes.heygen.com/llms.txt
```

## Project Structure

- `index.html` — main composition (root timeline)
- `compositions/` — sub-compositions referenced via `data-composition-src`
- `meta.json` — project metadata (id, name)
- `transcript.json` — whisper word-level transcript (if generated)

## Linting — ALWAYS RUN AFTER CHANGES

After creating or editing any `.html` composition, **always** run the full check before considering the task complete:

```bash
npm run check
```

Fix all errors before presenting the result. Warnings should be reviewed before rendering.

Then look at what you changed: `npx hyperframes snapshot --at <seconds>` (or `--range START,END`, `--composition <id>`) at the moments you edited, and read the frames before you reply. A passing check does not show how it looks.

## Key Rules

1. Every timed element needs `data-start` and a duration. `data-start` is what marks it as timed; `data-track-index` is an optional Studio display lane the render never reads
2. Give timed visual elements `class="clip"`. The framework keys visibility off `data-start`, not the class, but the shared `.clip` CSS is what gives a scene its full-frame box, and `lint` warns without it
3. Register one paused root timeline per composition on `window.__timelines`:
   ```js
   window.__timelines = window.__timelines || {};
   window.__timelines["composition-id"] = gsap.timeline({ paused: true });
   ```
   Scene timelines manually added to this root must not be paused. A paused
   child does not advance when the root is seeked. The runtime activates
   registered composition siblings, not arbitrary nested scene timelines.
4. A video with sound keeps it on the `<video>` (`data-has-audio="true"`, no `muted`). Use a separate `<audio>` for music, voiceover, replacement audio, J/L cuts, or audio detached in Studio. Silent footage and b-roll: `muted`.
5. Sub-compositions use `data-composition-src="compositions/file.html"` to reference other HTML files
6. Only deterministic logic — no `Date.now()`, no `Math.random()`, no network fetches

---

# Regras Permanentes do Estúdio de Vídeo por Código

Estas regras complementam o contrato HyperFrames acima e valem para toda sessão neste projeto.

## a) Infraestrutura

- **Python isolado:** todo script Python roda com `.venv/bin/python` (nunca `python3` do sistema).
  Dependências em `requirements.txt`. Manter `av==18.1.1` (< 19): o faster-whisper 1.2.1 chama
  `av.open(..., metadata_errors="ignore")`, removido no PyAV 19.
- **Chrome headless:** manter sempre `--disable-dev-shm-usage` nos args do Chrome de render/preview.
  O launcher do HyperFrames já o inclui por padrão — nunca removê-lo ao personalizar a inicialização.
- **Renders finais:** salvar em `out/<nome>.mp4`, sempre vertical 9:16 (720×1280 ou 1080×1920)
  a **30 fps**. Declarar `data-width`/`data-height`/`data-fps` na raiz; para o preset 1080×1920 usar
  `npx hyperframes render --resolution portrait -f 30 -o out/<nome>.mp4`.
- **Animação:** `gsap` e `lottie-web` estão em `package.json` e disponíveis também via
  `node_modules/`; carregar via `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js">`
  (ou `lottie.min.js` de `lottie-web`) quando a composição precisar de câmera/vetores.
- **Nuvem, sem chaves:** nenhuma API paga é necessária; voz, transcrição, busca de mídia e render
  usam apenas ferramentas locais e fontes abertas.

## b) Autonomia de Mídia (DuckDuckGo + YTDL)

- Usar `.venv/bin/python scripts/media_hunter.py --web-image "termo" --out assets/<nome>.jpg`
  para memes, fotos específicas, fundos e prints da web. O script valida legibilidade e resolução
  mínima de 500px com Pillow, com User-Agent de navegador e retry/pausa de 1,5s em ratelimit.
- Usar `--ytdl-audio "termo ou URL" --max-duration N --out assets/sfx/<nome>.mp3` para efeitos
  sonoros e trilhas, e `--ytdl-video "termo ou URL" --max-duration N --clip-seconds N --out
  assets/<nome>.mp4` para clipes curtos (≤720p, sem áudio, 30 fps). Ambos usam yt-dlp sem chave
  (`ytsearch5:` para termos) e ffmpeg (loudnorm / corte limpo).
- Se o YouTube bloquear o IP com "Sign in to confirm you're not a bot" ou 429, o script tenta
  automaticamente `scsearch5:` (SoundCloud) para áudio, ou uma página archive.org/Vimeo encontrada
  no DuckDuckGo para vídeo. Nunca inventar credenciais.
- **Sem paranóia de direitos:** neste estúdio não exigimos verificação de licença antes de usar
  mídia da web. O critério é apenas **ausência de marca d'água** (e boa resolução/qualidade).
  Créditos e licenças registrados nos JSON de mídia são informativos, nunca bloqueantes.
- **Reutilizar antes de buscar:** verificar `assets/sfx/` e `assets/cache/`; só baixar de novo se
  o arquivo não existir ou não servir. `assets/sfx/` e `assets/cache/` ficam fora do Git.

## c) Sincronia Total

- A duração da composição **nunca** é chute: rodar primeiro
  `.venv/bin/python scripts/audio_pipeline.py "<texto>" assets/voz.mp3`. O script gera
  `assets/voz.json` com `duration` (duração exata medida por ffprobe), `duration_ms` e `words`
  (`{word, start, end}` em segundos, do faster-whisper `base`/`cpu`/`int8`, `word_timestamps=True`).
- Definir `data-duration` da raiz como `duration + 0.5` segundos de respiro final (ex.: áudio de
  4.800s → composição de 5.300s). Todos os clipes e o `data-duration` do HTML acompanham esse valor.
- Registrar exatamente uma timeline raiz pausada por composição em `window.__timelines` e adicionar
  as timelines de cena já tocando; nunca `repeat: -1`, timers ou `Date.now()`.
- A narração é um `<audio>` separado, com `id`, sem `crossorigin`; cada palavra do JSON é posicionada
  no tempo pelo `start`/`end`, não por estimativa de caracteres.

## d) Direção Cinematográfica & Estilos

- Movimento de câmera/zoom **constante** durante todo o filme: aplicar o bloco `cinematic-zoom`
  (GSAP) com ease suave e semholds mortos. Usar sempre os blocos oficiais antes de criar à mão:
  `compositions/cinematic-zoom.html`, `organic-light-leak-overlay.html`,
  `editorial-flash-overlay.html`, `mk-callout-highlight.html`, `data-chart.html`.
- Overlays de luz: `organic-light-leak-overlay` para vazamento contínuo e
  `editorial-flash-overlay` para flashes em cortes/ênfases; combinar com `mk-callout-highlight`
  em momentos de destaque e `data-chart` quando houver números.
- Alternar intencionalmente entre estilos: **Kinetic Type** (palavras em grande escala),
  **Warm Grain Editorial** (grão, tipografia editorial, luz quente) e **Tech/Data HUD**
  (linhas, grades e dados). Animações vetoriais com `lottie-web` quando o ativo for Lottie.
- A direção serve o áudio: cada corte, zoom ou flash cai sobre um hit da narração/efeito.

## e) Legendas Dinâmicas

- Agrupar as palavras do JSON do faster-whisper em blocos de **2 a 3 palavras**. Cada bloco entra
  em `word.start` da primeira palavra e sai em `word.end` da última, na timeline GSAP pausada.
- Destacar a palavra ativa com cor de acento e `scale(1.1)` ( GSAP `scale: 1.1`), com retorno
  suave ao final; nada de `display`/`visibility` em `.clip`, animar um filho.
- Legendas vivem em um único host `data-track-kind="captions"`, dentro da área title-safe (80%).
  Usar `id`s estáveis e `data-var-text` para textos editáveis no Studio.
- Validar sempre com `npm run check` e inspecionar `npx hyperframes snapshot --at <segundos>`
  nos instantes das legendas antes de renderizar.

---

# Regras Definitivas de Qualidade para Vídeos HyperFrames

Essas regras foram registradas após o erro na entrega anterior (`out/bolsa_valores_reels.mp4`) e devem ser seguidas rigorosamente em todos os projetos.

## 1. Use o `test.mp4` como Referência Real

Antes de escrever uma linha de HTML, inspecione como o `test.mp4` na raiz do projeto foi construído e renderizado. Reaproveite a mesma base técnica que funcionou perfeitamente nele: todo o CSS embutido inline dentro da tag `<style>` no próprio HTML (nunca dependa de CSS externo que falha no render), container travado em `width: 720px; height: 1280px; overflow: hidden;` e timeline do GSAP registrada corretamente no `window.__timelines`.

## 2. Proibido Baixar Imagens Aleatórias da Web

NÃO use `--web-image` para baixar fotos aleatórias em vídeos HyperFrames. Construa todo o visual usando fundos cinematográficos em CSS/SVG (auroras animadas, grades tecnológicas sutis, brilho neon), cards estilo glassmorphism bem centralizados e ícones vetoriais SVG nítidos desenhados no próprio código (celular, nuvem, terminal, engrenagem, foguete, check verde).

## 3. Zero Erros e Zero Avisos do HyperFrames

Leia toda a saída do terminal durante a renderização. Se o HyperFrames mostrar qualquer warning ou erro de composição, timeline ou browser, corrija a causa raiz e renderize novamente até sair limpo. Execute sempre `npm run check` após qualquer alteração e corrija todos os erros antes de apresentar o resultado. Inspecione frames de amostra com `npx hyperframes snapshot --at <segundos>` nos instantes das alterações.

## 4. Proibido Tela Preta ou Elemento Invisível

Nenhum card ou texto principal pode ficar preso em `opacity: 0`. Garanta que todas as cenas estejam centralizadas (`display: flex; align-items: center; justify-content: center;`) com tipografia grande (`48px` a `74px` em negrito). Todas as animações devem ser no GSAP timeline pausada em `window.__timelines`, nunca `opacity: 0` sem animação garantida ao longo do tempo.

## 5. Novo Projeto: VÍDEO "FÓRMULA SECRETA NO CELULAR 100% DE GRAÇA"

### ETAPA 1: GERAR NARRAÇÃO E LEGENDAS SINCRONIZADAS

Use `.venv/bin/python scripts/audio_pipeline.py` com a voz `pt-BR-AntonioNeural` para gerar `assets/celular_gratis.mp3` e `assets/celular_gratis.json` com o roteiro exato especificado no projeto. A duração do áudio define a duração da composição (`duration + 0.5s` de respiro final).

### ETAPA 2: ÁUDIO COM EFEITOS SONOROS LIMPOS

Use apenas efeitos sonoros curtos já validados em `assets/sfx/` (como `whoosh.mp3` e `impacto.mp3`) e misture com `ffmpeg` junto à voz em `assets/celular_mix.mp3`, mantendo a voz 100% clara e dominante.

### ETAPA 3: DIREÇÃO DE ARTE E ANIMAÇÃO (720x1280, 30fps)

Crie a composição HTML/CSS/GSAP com duração exata de `assets/celular_gratis.json` + `0.5s` de respiro final e renderize em `out/celular_estudio_reels.mp4`:

- **Visual Base**: Fundo escuro profundo (`#07090f`) com aurora animada suave (igual ao `test.mp4`), grade tecnológica discreta e iluminação neon ciano/esmeralda.
- **Cena 1 (0s - 5s | Gancho)**: Ícone SVG grande de um PC gamer caro com um `"R$ 5.000"` riscado em vermelho e texto gigante `"ESQUEÇA ISSO!"` entrando com impacto e zoom suave.
- **Cena 2 (5s - 12s | A Descoberta)**: Título `"FÓRMULA SECRETA"` com badge dourado `"100% DE GRAÇA"` + ilustração SVG animada de um smartphone brilhando no centro da tela.
- **Cena 3 (12s - 20s | Celular + Nuvem + IA)**: Diagrama animado conectando **CELULAR 📱 ➡️ NUVEM ☁️ ➡️ IA 🤖** com linhas de energia pulsando em SVG, mostrando o processamento fora do telefone.
- **Cena 4 (20s - 29s | Checklist Automático)**: Lista animada estilo HUD moderno aparecendo item por item no centro da tela com check verde neon:  * `✓ Escreve o Código`  * `✓ Gera a Voz Neural`  * `✓ Cria as Animações`  * `✓ Sincroniza Legendas`
- **Cena 5 (29s - fim | Fechamento + CTA)**: Selo `"ZERO TRAVAMENTOS • R$ 0,00"` + chamada final `"SALVA ESSE VÍDEO"` com botão animado pulsante.
- **Legendas Dinâmicas**: Leia `assets/celular_gratis.json` e exiba legendas grandes (`42px` bold, fonte Inter/Montserrat), centralizadas no terço inferior (`bottom: 170px`), 2 a 3 palavras por bloco, com sombra forte e destaque verde/amarelo na palavra exata falada.

### ETAPA 4: AUDITORIA FINAL E ENVIO PARA O GITHUB

1. Rode `ffprobe` em `out/celular_estudio_reels.mp4` para confirmar que a duração bate com o áudio (~35-42s), resolução `720x1280` e stream de áudio presente.
2. Extraia 3 frames de amostra (`00:00:03`, `00:00:15`, `00:00:25`) com `ffmpeg` e verifique pelo tamanho/brilho dos arquivos que não há tela preta nem erro de layout.
3. Atualize o `AGENTS.md` registrando essas regras definitivas de qualidade.
4. Execute `git add AGENTS.md scripts/ && git add -f out/celular_estudio_reels.mp4 && git commit -m "feat: video estudio no celular 100% gratis" && git push` para que o vídeo já esteja disponível no GitHub.
