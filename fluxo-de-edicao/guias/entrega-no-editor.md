# Entrega no programa de edição (ou o vídeo pronto)

Como o resultado de cada etapa chega à pessoa. Como este é um projeto HyperFrames, o vídeo sai renderizado diretamente em MP4 pela linha de comando `npx hyperframes`, não como XML para programas de edição.

## Regras para qualquer caminho (HyperFrames)
- **Teste curto primeiro.** Na primeira vez que um formato é usado (ou quando muda), gere um arquivo de teste curto (3–4 segundos) e peça para a pessoa abrir o MP4 e conferir: vídeo aparece, áudio sincronizado, legendas legíveis, nenhum frame preto inesperado, duração bate com `assets/voz.json + 0.5s`. Anote o que foi confirmado. Só depois a etapa usa o formato de verdade.
- **Copie, não chute.** Quando não souber como o projeto representa algo (uma transição, um keyframe, um zoom), olhe o `test.mp4` na raiz do projeto ou um snapshot recente e copie o formato visual. Não chute parâmetros cegamente.
- **Versões, nunca sobrescrever:** `<projeto>_v01`, `_v02`… Cada continuação numera o render. O `out/` pasta guarda todas as versões.
- **Tempo em segundos**, não frames. A duração da composição vem de `assets/voz.json` + 0.5s. Todos os `data-start` e durações são em segundos flutuantes. O render arredonda `duração × fps` para cima.
- **Marcadores na linha do tempo** em vez de listas no chat: dúvida de take, sugestão, asset faltando, efeito para aplicar. Use uma cor fixa para os do Claude; os da pessoa são de qualquer outra cor e, na volta, viram instrução.
- **Legendas**: agrupadas em blocos de 2-3 palavras, centralizadas no terço inferior (`bottom: 170px`), 42px bold, com sombra forte e destaque verde/amarelo na palavra exata. Cada bloco entra em `word.start` da primeira palavra e sai em `word.end` da última, na timeline GSAP pausada.
- **Som**: áudio principal no `<video>` (`data-has-audio="true"`, sem `muted`). Música, voiceover e efeitos usam `<audio>` separado. Narração é 100% clara e dominante sobre efeitos curtos.

## Referência técnica: test.mp4
Antes de qualquer nova etapa, conferir como o `test.mp4` na raiz foi construído e renderizado. Reaproveitar a mesma base técnica: container travado em `width: 720px; height: 1280px; overflow: hidden`; todo CSS embutido inline dentro da tag `<style>` no próprio HTML (nunca depende de CSS externo que falha no render); timeline do GSAP registrada corretamente no `window.__timelines`.

## Ajustes via chat (sem programa de edição)
- A pessoa assiste ao vídeo renderizado e pede ajustes pelo chat, citando o tempo ("em 00:45 diminui o zoom") ou o número do item ("mo03 mais rápido").
- O Claude converte o tempo do vídeo para segundos e ajusta o `index.html`/`timeline` accordingly.
- **Ajustes valem mais** que as sugestões do Claude. Se o ajuste dela contradizer o que o Claude afirmou, reconheça.
- Após ajuste, renderize uma nova versão (`_v02`, `_v03`) e conferir snapshots nos instantes das alterações com `npx hyperframes snapshot --at <segundos>`.

## Render final
- O render final salva em `out/<nome>.mp4`, sempre vertical 9:16 (720×1280 ou 1080×1920) a 30 fps.
- Declarar `data-width`/`data-height`/`data-fps` na raiz; para o preset 1080×1920 usar `npx hyperframes render --resolution portrait -f 30 -o out/<nome>.mp4`.
- O áudio deve estar presente no stream de vídeo final.
- **Conferir ffprobe** no arquivo final: duração bate com áudio, resolução correta, stream de áudio presente.

## Dicas de pós-produção
- Se precisar de efeitos de lente, grão, glitch: aplicar no programa de edição sobre o MP4 renderizado (não dentro do HyperFrames), para não somar em dobro e continuar ajustável.
- Nunca aplicar `backdrop-filter: blur` ou `mix-blend-mode` pesados em camadas grandes para evitar falhas de renderização em Chrome Headless.
- Garantir sempre uso de cores sólidas, gradientes nítidos, bordas neon e animações GSAP limpas (`opacity`, `scale`, `x`, `y`).