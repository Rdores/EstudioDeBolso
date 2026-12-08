# Decisões da entrevista

Siga esta ordem. Para cada decisão: explique as opções em poucas linhas, dê a sua sugestão para o caso da pessoa, registre a escolha no `montagem.md`. Detalhes que mudam com o tempo (preço, versão, recurso novo), pesquise na hora antes de recomendar.

## 1. Contexto do projeto
- **Esta é uma composição HyperFrames**: o vídeo é renderizado diretamente em MP4 via linha de comando (`npx hyperframes`), não entregue como XML para programas de edição. O Claude gera um `index.html` com CSS embutido, GSAP timelines registradas em `window.__timelines`, e o vídeo sai pronto em 720×1280 a 30 fps.
- **Não há programa de edição intermediário**: o vídeo sai finalizado. Ajustes finos são feitos pelo chat, citando segundos, ou re-renderizando novas versões (`_v02`, `_v03`).
- **Pasta de trabalho**: a composição usa `compositions/`, `assets/`, e o estado do vídeo fica em `_CLAUDE/projeto.json` com formato adaptado para HyperFrames (etapas, cuts, motions, SFX, camera em tempo do arquivo de origem).

## 2. Tipo de vídeo e formato
- **Tipo**: vídeo narrado com animações em tela cheia, reels/shorts vertical 9:16, ou vídeo institucional com combinações de cenas.
- **Formato**: vertical 9:16 (720×1280 ou 1080×1920), 30 fps. Declarar `data-width`/`data-height`/`data-fps` na raiz do HTML.
- **Duração**: definida por `assets/voz.json` + 0.5s de respiro final. Todas as cenas e o `data-duration` do HTML acompanham esse valor.

## 3. Pasta e organização
- Padrão sugerido: `data-duration` na raiz define duração total. Pastas: `assets/` (mídia), `compositions/` (sub-composições via `data-composition-src`), `_CLAUDE/` (estado do vídeo). A pasta de ferramentas pode ser compartilhada (`~/.edicao/`) com scripts, perfil e biblioteca de sons.

## 4. Transcrição (a base de tudo)
- **Tempo por palavra**, preciso. Os cortes, animações e sons se alinham por ela (via `assets/celular_gratis.json` ou gerado por `.venv/bin/python scripts/audio_pipeline.py`).
- O áudio vem de `assets/voz.mp3` mixado com efeitos curtos (`whoosh.mp3`, `impacto.mp3`) em `assets/celular_mix.mp3`, mantendo a voz 100% clara e dominante.
- **Verificar com ffprobe** que a duração bate com o áudio, resolução 720×1280 e stream de áudio presente.
- **Armadilha**: o Whisper às vezes "engole" takes repetidos ou inventa frases quando recebe um contexto inicial. Retranscreva trechos com som e sem palavra, sem contexto inicial.

## 5. Notas faladas na gravação
Sugira o costume de deixar instruções faladas para o editor durante a gravação: "nota de edição, usa esse take, fim da nota". A etapa de preparar acha cada nota, a etapa certa executa e o trecho da nota sai do corte. Combine a frase de abertura e de fechamento com a pessoa.

## 6. Cortes
- Quanto ar entre as frases (ritmo apertado ou respirado), se corta hesitações e o que fazer na dúvida (o padrão seguro: não corta e marca).
- O roteiro serve para reconhecer os takes e a grafia dos termos, nunca para trocar o que foi falado.
- Os segmentos de corte ficam ancorados no tempo do arquivo de origem (sobrevivem a novas versões do corte), com ids estáveis (`s001`, `s002`, etc.).

## 7. Animações (motion)
- **Ferramenta**: HyperFrames (animações em HTML/CSS/GSAP renderizadas em vídeo, por linha de comando, com transparência). O projeto usa blocos oficiais: `cinematic-zoom`, `organic-light-leak-overlay`, `editorial-flash-overlay`, `mk-callout-highlight`, `data-chart`.
- **Visuais**: fundo escuro profundo (`#07090f`), aurora animada suave, grade tecnológica discreta, iluminação neon ciano/esmeralda. Cards estilo glassmorphism centralizados.
- **Nenhum card ou texto principal pode ficar em `opacity: 0`** sem animação GSAP garantida ao longo do tempo. Todas as animações no GSAP timeline pausada em `window.__timelines`.
- **A duração da composição nunca é chute**: `data-duration` = `duration + 0.5s` de respiro final.
- **Apenas lógica determinística**: sem `Date.now()`, sem `Math.random()`, sem network fetches.
- **CSS embutido** no `index.html`, nunca por `<link>`: o link mudou o desenho das letras no render.

## 8. Câmera
- **Movimento de câmera/zoom constante** durante todo o filme: aplicar o bloco `cinematic-zoom` (GSAP) com ease suave e semholds mortos.
- **Zooms**: corte seco (close entra ~5-10% maior e assenta em ~0,3s, com flash no corte), zoom contínuo com speed ramp (acelera `power4.in`, freia `expo.out`, pico em ~30%, flash no pico), ou corte com speed ramp leve.
- **Câmera fluida**: movimentos enquadrados uns nos outros sem velocidade chegar a zero (curva única pelos pontos-chave, sobreposição, deriva por baixo).
- **Punch** (~25%) com in-out assimétrico para destacar um detalhe, e voltar.
- **Seguir o rosto** só se o perfil pedir; usar detector YuNet se necessário.

## 9. Som
- **Efeitos sonoros**: usar apenas efeitos curtos já validados em `assets/sfx/` (como `whoosh.mp3` e `impacto.mp3`) misturados com a voz em `assets/celular_mix.mp3`.
- **Música de fundo**: pasta própria, mixada baixo para não competir com a voz.
- **Legendas**: agrupadas em blocos de 2-3 palavras, centralizadas no terço inferior (`bottom: 170px`), 42px bold, com sombra forte e destaque verde/amarelo na palavra exata.
- **Som mantido no `<video>`** (`data-has-audio="true"`, sem `muted`). Música usa `<audio>` separado.

## 10. Revisão e aprovação
- A pessoa assiste ao vídeo renderizado e pede ajustes pelo chat, citando o tempo ("em 01:12 tira essa frase") ou o número do item ("mo04 mais lento").
- O Claude converte o tempo do vídeo para o tempo do arquivo original pela lista de cortes.
- **Ajustes da pessoa valem mais** que as sugestões do Claude. Se contradizer algo que o Claude afirmou, reconheça.
- Após aprovado, o corte/rendimento trava. Mudanças depois precisam ser recalculadas e registradas com nova versão.

## 11. Nome e comandos
- Habilidades seguem o padrão `edit-` (ex.: `/edit-iniciar`, `/edit-cortes`, `/edit-motion-render`).
- A skill mestra é nomeada pelo usuário (ex.: `/editar`). Não pode se chamar `fluxo-de-edicao`, que é esta skill.
- Para editar: abra o Claude Code na pasta do vídeo e digite `/<skill mestra>`. Ela vê em que etapa o vídeo está e te guia.
