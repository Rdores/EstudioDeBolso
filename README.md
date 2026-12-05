# Estudio na Nuvem

Projeto HyperFrames limpo para um vídeo vertical de **5 s**, **720×1280**, **30 fps**: fundo
escuro animado (auroras em órbita lenta) e título central "ESTUDIO NA NUVEM" com entrada suave.

## Estrutura

- `index.html` — composição raiz (720×1280, 30 fps, 5 s) com as duas cenas
- `compositions/background.html` — fundo escuro animado
- `compositions/title.html` — título e animação de entrada
- `meta.json` / `hyperframes.json` — metadados e configuração do projeto
- `test.mp4` — vídeo renderizado (H.264, 720×1280, 30 fps, 150 frames)

## Comandos

```bash
npm run dev      # preview no navegador (Studio)
npm run check    # lint + runtime + layout + contraste
npm run render   # renderiza novamente
```

Para gerar novamente o arquivo de teste na raiz:

```bash
hyperframes render -f 30 -o test.mp4
```

A edição também pode ser feita no HyperFrames desktop app (Framey):
https://hyperframes.studio/studio/download?os=deb&src=cli
