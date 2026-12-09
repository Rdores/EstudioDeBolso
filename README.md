# Estudio na Nuvem

## Agente de produção no OpenCode

Este repositório inclui a skill `.opencode/skills/hyperframes-production/SKILL.md`. O OpenCode a descobre automaticamente quando a tarefa envolve vídeos, animação ou HyperFrames.

A skill orienta o agente a:
- consultar o registry oficial com `npx hyperframes templates list` antes de criar visuais do zero;
- ler e inspecionar os fontes dos templates, componentes e blocos escolhidos;
- consultar o catálogo local e os presets sem confundi-los com o registry completo;
- planejar roteiro visual, cenas, motion, áudio e legendas;
- validar com check, snapshots e render, inspecionando os frames reais;
- usar 720p/30 FPS como perfil normal, preservando a orientação solicitada.

Os vídeos de smoke test são apenas verificações técnicas. A produção final é planejada e montada pelo agente a partir do briefing, usando os recursos disponíveis no HyperFrames.

---

Projeto HyperFrames para vídeo vertical **9:16**, **720×1280** (ou **1080×1920**), **30 fps**.  
Render direto em MP4 via `npx hyperframes`, sem programas de edição intermediários (Premiere/Resolve/XML).

---

## ⚠️ IMPORTANTE: Sistema Híbrido + Simulação do Claude Code

> **Este projeto foi adequado via simulação do fluxo do Claude Code.**  
> Se você mudar de "motor" (ou limpar o contexto), lembre-se de:
> - O fluxo `fluxo-de-edicao/` foi reescrito para ser compatível com HyperFrames
> - Todas as regras do `AGENTS.md` precisam ser seguidas rigorosamente
> - O `data-duration` da raiz sempre = `duration do áudio + 0.5s` de respiro (ffprobe medido)
> - CSS **sempre inline** no `index.html`, nunca por `<link>` (quebra o render)
> - `window.__timelines` registration é obrigatório na raiz
> - **Nenhum `opacity: 0` sem animação GSAP garantida ao longo do tempo**
> - Legendas: blocos de 2-3 palavras, `bottom: 170px`, 42px bold, sombra forte, destaque na palavra exata
> - `test.mp4` na raiz é a referência técnica (inline CSS, `width: 720px; height: 1280px; overflow: hidden`)

> **Se você rodar `/fluxo-de-edicao` no Claude Code de verdade**, ele vai te guiar pelas 8 etapas adaptadas para esse projeto. Não se esqueça de commitar as mudanças depois (git add, git commit, git push).

---

## 📁 Estrutura

- `index.html` — composição raiz com `window.__timelines`, `data-duration`, `data-width`/`data-height`/`data-fps`, `data-has-audio`
- `compositions/` — sub-compositions referenciadas via `data-composition-src`
- `meta.json` — metadados do projeto (id, name)
- `test.mp4` — **vídeo referência** construído com a mesma base técnica (inline CSS, container `width: 720px; height: 1280px; overflow: hidden`, timeline registrada)
- `AGENTS.md` — regras definitivas de qualidade (anti-tela-preta, anti-img-aleatória, zero erros no check, etc.)

---

## 🛠️ Comandos Principais

```bash
npm run dev          # preview no navegador (Studio, foreground)
npx hyperframes preview --background  # preview persistente (agent-safe)
npx hyperframes preview --status      # verifica se preview está ouvindo
npx hyperframes preview --stop        # para quando review acabar
npm run check        # lint + runtime + layout + motion + contrast (UM ÚNICO COMANDO)
npx hyperframes snapshot --at 1,3,5  # PNG frames nesses segundos
npx hyperframes render --resolution portrait -f 30 -o out/<nome>.mp4  # render MP4 vertical
npm run render       # atalho para render acima
npm run share        # share renderizado pra review e link
npx hyperframes lint --verbose  # include info-level findings
npx hyperframes lint --json     # machine-readable pra CI
npx hyperframes docs <topic>    # referência docs no terminal
```

---

## 📦 Templates da Comunidade HyperFrames (OTIMO COMANDO!)

> **Use antes de hand-build qualquer visual:** `npx hyperframes templates list`  
> Mostra os ~450 blocos e componentes prontos instalados como fonte editável: transições, overlays, títulos, tipo cinético, gráficos, mapas, 3D, câmera moves.  
> Evite re-inventar a roda — procure no registry antes de criar à mão.

---

## 🎬 Fluxo de Edição Adaptado (8 Etapas)

Para o vídeo **"FÓRMULA SECRETA NO CELULAR 100% DE GRAÇA"**:

| Etapa | O que faz |
|------|-----------|
| 1. Iniciar | Ver `index.html` + `test.mp4` + briefing da fórmula |
| 2. Preparar | `audio_pipeline.py` → `assets/voz.mp3` + `.json`, `data-duration = duration + 0.5s` |
| 3. Cortes | Transcrição por palavra, segmentos estáveis no tempo de origem |
| 4. Motion-Mapa | 5 cenas com `cinematic-zoom`, blocos oficiais, diagramas SVG |
| 5. Assets | SVG em código (celular, nuvem, terminal, engrenagem, etc.) — **sem download aleatório da web** |
| 6. Motion-Render | `index.html` CSS-integrado, GSAP timeline, `npx hyperframes render` |
| 7. Câmera | `cinematic-zoom` constante, eases suaves, semholds mortos |
| 8. SFX | `whoosh.mp3`/`impacto.mp3` de `assets/sfx()`, voz dominante, legendas 42px bold |

---

## ✅ Verificação Final

- `npx hyperframes snapshot --at 0,5,15,25,35` gera frames sem erros
- `npm run check` passa na composição (CSS inline, estrutura correta, timeline registrada)
- Duração confirmada via ffprobe bate com `assets/voz.json + 0.5s`
- Zero erros e zero avisos do HyperFrames (regra definitiva)

---

## 📸 Snapshot Example

```bash
# Tira prints nos momentos críticos antes de renderizar
npx hyperframes snapshot --at 0,5,15,25,35
```

Os arquivos ficam em `.hyperframes/artifacts/snapshots/` — visualize antes de renderizar pra garantir que não tem tela preta, texto ilegível ou overlay errado.

---

Feito por Lucas Leite — projeto adequado para compatibilidade total com o fluxo HyperFrames, sem contradições de workflows de editores tradicionais (Premiere/Resolve XML).