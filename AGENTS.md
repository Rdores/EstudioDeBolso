# HyperFrames Composition Project

> **Regra Anti-Tela-Preta Obrigatória:** Nunca inicie containers principais ou cenas com `opacity: 0` sem animação GSAP correspondente garantida ao longo do tempo. Evite propriedades CSS pesadas (como `backdrop-filter: blur` ou `mix-blend-mode` pesados) em camadas grandes para evitar falhas de renderização em ambientes Chrome Headless. Garanta sempre o uso de cores sólidas, gradientes nítidos, bordas neon e animações GSAP limpas (`opacity`, `scale`, `x`, `y`).

This folder is a [HyperFrames](https://hyperframes.heygen.com) video: HTML, CSS and seekable
animations (GSAP by default) that the `hyperframes` CLI previews in the browser and renders to
MP4.

## OpenCode — tools and production agent

When running in OpenCode, load the project skill `hyperframes-production` before video work.
The project exposes callable tools in `.opencode/tools/hyperframes.ts`:
`hyperframes_catalog`, `hyperframes_install`, `hyperframes_inspect` and `hyperframes_run`.
Use `hyperframes_catalog` to search the official registry; `studio/motion-catalog.json` is not
the complete registry. Install and inspect candidate sources before integration. Use the
check/snapshot/render loop and inspect real frames. If the tools do not appear, reload the
OpenCode session with this repository opened as the project root.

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

**Changing how real footage or images look or reveal?** Load `/media-use` and read its `references/media-treatments.md` before editing, even when the request only says dark, flat, boring, retro, private, or "make the reveal cooler." It governs how footage is treated, never whether media may be used. Use canonical media treatments and seek-safe motion; do not improvise equivalent CSS/SVG filters or overlays.

> **Tailwind v4 projects** (`hyperframes init --tailwind`): see `hyperframes-cli/references/init-and-scaffold.md` (Tailwind).

> Follow the loaded skill's launcher instructions for every CLI command below.

> **Using a HyperFrames plugin?** Load skills from that installed bundle and follow
> its `hyperframes/references/plugin-installation.md` execution rules. The person updates
> the plugin through its plugin manager; the standalone commands below do not apply.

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
- **Renders finais:** salvar em `out/<nome>.mp4`, por padrão em **720p / 30 fps**.
  Preservar a orientação e proporção pedidas no briefing: paisagem 1280×720, retrato 720×1280
  ou quadrado 720×720. Nunca converter silenciosamente um pedido paisagem em retrato (ou vice-versa).
  Declarar `data-width`/`data-height`/`data-fps` na raiz e confirmar o tamanho real com `ffprobe`.
  Resoluções maiores podem ser usadas quando solicitadas ou quando a entrega exigir.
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

Nenhum card ou texto principal pode ficarpreso em `opacity: 0`. Garanta que todas as cenas estejam centralizadas (`display: flex; align-items: center; justify-content: center;`) com tipografia grande (`48px` a `74px` em negrito). Todas as animações devem ser no GSAP timeline pausada em `window.__timelines`, nunca `opacity: 0` sem animação garantida ao longo do tempo.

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

---

# Fluxo de Edição (fluxo-de-edicao)

O `fluxo-de-edicao` é o principal conjunto de regras e guias para editar vídeos com o Claude Code. Ele define 8 etapas que devem ser seguidas em ordem, com aprovação entre etapas.

## Etapas do Fluxo

| Etapa | Foco | Ação Principal |
|-------|------|----------------|
| **iniciar** | Abrir projeto, organizar briefing | Setup da pasta, briefing inicial |
| **preparar** | Inventário, transcrição, sincronia | Gerar `assets/voz.json` via `audio_pipeline.py`, definir `data-duration` |
| **cortes** | Define takes, remove erros/pauses | Cortes ancorados no tempo, IDs estáveis (`s001`, `s002`) |
| **motion-mapa** | Planejamento de animações | Planejar o que anima onde, usando blocks oficiais; NÃO animar ainda |
| **assets** | Busca/cria mídia | Ícones, cards, fundos SVG/CSS, efeitos sonoros |
| **motion-render** | Constrói animações | GSAP timelines em `window.__timelines`, CSS embutido, render via `npx hyperframes` |
| **câmera** | Zoom & movimento | `cinematic-zoom` block; speed ramps (`power4.in` → `expo.out`); punch (~25%) |
| **sfx** | Efeitos sonoros | SFX curtos de `assets/sfx/` misturados em `assets/celular_mix.mp3`, voz dominante |

## Regras Críticas (do fluxo-de-edicao/guias/principios-do-fluxo.md)

1. **Uma skill por etapa** - Etapas pequenas entregam muito mais que habilidades que tentam fazer tudo
2. **Planejar inteiro, executar por partes** - Visão do todo, execução por trechos (segments)
3. **Memória em arquivos, não na conversa** - Estado fica em `_CLAUDE/projeto.json`, não na memória da conversa
4. **Claude decide, scripts calculam** - Claude escolhe conteúdo; scripts fazem timing, frames, áudio levels
5. **Ponto salvo, pendência, `/clear`** - Clear between steps; pending items tracked until resolved
6. **Learning journal** - Correções que servem para futuros videos se tornam learnings; per-video tweaks não
7. **Taste vs. craft** - Craft (como ir) vai nas skills; taste (cores, fonts, style) vai no **perfil**
8. **Trend, não rule** - Skills e profile são ponto de partida; regras absolutas fazem todo video sair igual
9. **Security** - Nunca renomear/apagar arquivos da pessoa; nunca sobrescrever files entregues
10. **Verify before trust** - Novo formato sempre começa com video teste curto (3-4s); comparar antes/depois
11. **Limit economy** - `/clear` between steps; ler summaries não arquivos inteiros; render em background
12. **Tendency, not rule** - Skills e profile são ponto de partida; regras absolutas fazem todo video sair igual

## Regras de Entrevista (do fluxo-de-edicao/guias/decisoes.md)

1. **Contexto do projeto** - HyperFrames renderiza direto pra MP4, nenhum editor intermediário; state em `_CLAUDE/projeto.json`
2. **Tipo de vídeo e formato** - Vertical 9:16 (720×1280 ou 1080×1920), 30 fps; duração = `assets/voz.json` + 0.5s
3. **Pasta e organização** - `assets/` (mídia), `compositions/` (sub-composições), `_CLAUDE/` (estado do vídeo)
4. **Transcrição** - Tempo por palavra exato; audio de `assets/voz.mp3` misturado com SFX em `assets/celular_mix.mp3`; verificar com `ffprobe`
5. **Notas faladas durante gravação** - Combinar frases de abertura e fechamento com a pessoa
6. **Cortes** - Quanto ar entre frases; cortar ou não hesitações; IDs estáveis (`s001`, `s002`)
7. **Animações (motion)** - HyperFrames só; blocks: `cinematic-zoom`, `organic-light-leak-overlay`, `editorial-flash-overlay`, `mk-callout-highlight`, `data-chart`; **NUNCA `opacity: 0` sem animação GSAP garantida**; lógico apenas (sem `Math.random()`, `Date.now()`, network)
8. **Câmera** - Zoom/contante durante todo filme; `cinematic-zoom` block; speed ramps; punch (~25%); camera fluida (movements enchain sem parar)
9. **Som** - SFX de `assets/sfx/` (whoosh.mp3, impacto.mp3); voice dominante; música separada; legends por regras
10. **Revisão e aprovação** - Pessoa assiste video renderizado; ajustes via chat citando tempos; ajustes da pessoa valem mais que sugestões do Claude
11. **Naming & commands** - Skills seguem padrão `edit-` (ex: `/edit-iniciar`); skill mestra nomeada pelo usuário (não `fluxo-de-edicao`)

## Motivos pelos quais vídeos falham (do fluxo-de-edicao/guias/oficio-motion.md)

- **`opacity: 0` sem animação GSAP** - Elemento preso invisível
- **CSS externo `<link>`** - Quebra o render do HyperFrames
- **`Math.random()` / `Date.now()`** - Quebra a determinismo do render
- **`repeat: -1` / timers / `Date.now()`** - Animações não determinísticas
- **Textos fora da safe zone** - Legendas/elementos cortados em dispositivos móveis
- **Transições não encadeadas** - Elementos que começam e param separados
- **CSS `backdrop-filter: blur` em cards com texto** - Deixa texto ilegível
- **`filter: drop-shadow` em texto com gradiente** - Deixa caixa visível por trás do texto
- **Motion blur no modo errado** - Usar `data-motion-blur-tier="filter"` e não o padrão
- **Vigneta com `box-shadow`** - Deixa texto encoberto; usar `box-shadow: inset`
- **Luz/reflexo dentro de card** - `z-index` abaixo do texto
- **Brilho dentro de janela `overflow: hidden`** - Recorta o brilho nas laterais

---

# Pós-Produção e Git

## Comandos Git Obrigatórios

Todo final de etapa ou após mudanças significativas, executar:

```bash
git add .  # ou git add <arquivos específicos>
git commit -m "descrição clara do que mudou"
git push
```

## Itens que SEMPRE vão pro git

- `index.html` (a composição principal)
- `compositions/` (sub-composições)
- `assets/` (mídia, SFX, áudio processado)
- `out/` (pastas de render, versão _v01, _v02, etc)
- `AGENTS.md` (regras e estado da montagem)
- `meta.json` (metadados do projeto)

## Itens que NÃO vão pro Git

- `.venv/` (dependências Python do sistema)
- `node_modules/` (dependências Node do sistema)
- `.__pycache__/` (cache Python)
- Arquivos de teste temporários que não façam parte do projeto final

## Como um novo agente deve proceder

1. **Ler este `AGENTS.md` completamente** — todas as regras estão documentadas aqui
2. **Executar `npm run check`** após qualquer alteração de HTML — corrigir todos os erros antes de continuar
3. **Seguir as 8 etapas do fluxo em ordem** — nunca pular ou reordenar etapas sem autorização
4. **Nunca usar `opacity: 0` sem animação GSAP garantida** — isso é a regra #1 que causa entregas falhas
5. **Nunca baixar imagens aleatórias da web** com `--web-image` — construir tudo com CSS/SVG do código
6. **Sempre testar com `npx hyperframes snapshot --at <segundos>`** antes de renderizar — inspecionar os frames
7. **Manter o `data-duration` sempre = áudio + 0.5s** — nunca chutar a duração
8. **Registrar timelines em `window.__timelines`** — paused, por composition-id
9. **Quando em dúvida, perguntar** — antes de fazer mudanças arriscadas, confirmar o que fazer

## Etapas que NÃO podem ser puladas

- **iniciar** → **preparar** → **cortes** → **motion-mapa** → **assets** → **motion-render** → **câmera** → **sfx**
- A aprovação da etapa anterior é obrigatória antes de avançar
- `/clear` deve ser sugerido ao final de cada etapa aprovada

---

# Histórico de Versões das Regras

- **1.0.0** (2026-12-05): Regras iniciais do projeto
- **1.1.0** (2026-12-08): Regras definitivas de qualidade após erro na entrega anterior
- **1.1.1** (2026-12-08): Adição das regras de anti-tela-preta e proibição de imagens aleatórias
- **1.2.0** (2026-12-08): Estrutura completa do fluxo-de-edicao com 8 etapas e regras de motion design

---