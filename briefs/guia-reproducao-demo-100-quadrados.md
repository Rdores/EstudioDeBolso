# Guia de reprodução visual: demo dos 100 quadrados

> **Objetivo:** permitir que um agente de IA recrie, refine e valide o anúncio do Estúdio de Bolso IA. Este documento descreve decisões de direção e implementação reproduzíveis, não uma transcrição de raciocínio interno nem o código-fonte comprovado do protótipo auxiliar. O protótipo anterior foi feito fora do HyperFrames; não atribua sua renderização ao HyperFrames.

## Identidade e narrativa
- Formato alvo: 1280×720, 30 FPS, duração guiada pela narração (estimativa 25–35 s; não corte frases para caber num número fixo).
- Visual: motion design editorial 2D premium, fundo grafite esverdeado #101510, branco #f5f5f5, vermelho #ef6666 para custo, verde-lima #c4ff5e para solução. Contraste forte e composição limpa.
- A grade **10×10 tem significado**: 100 quadrados, cada um simbolizando R$1 de uma assinatura **hipotética** de R$100/mês. Exibir a palavra "EXEMPLO". Não sugerir que seja pesquisa de 100 pessoas.
- Mensagem: curso/material R$47 pagamento único; ferramentas externas com opções gratuitas e limites próprios, sem assinatura premium obrigatória na configuração inicial.

## Roteiro de locução sugerido (ajustar à voz real)
1. "Você acha que precisa pagar caro todo mês para criar vídeos com inteligência artificial?"
2. "Imagine uma assinatura de cem reais. Cada quadradinho aqui representa um real. E no mês seguinte, a cobrança volta."
3. "Mas existe outro caminho: começar com ferramentas que oferecem acesso gratuito, usando até um celular simples para controlar seu ambiente na nuvem."
4. "É assim que funciona o Estúdio de Bolso IA: celular, ambiente remoto, agente de inteligência artificial e produção audiovisual."
5. "Quer aprender o passo a passo? Conheça o Estúdio de Bolso IA. Material por quarenta e sete reais, pagamento único."

**Afirmações condicionais:** "Este vídeo foi criado com IA pelo celular de 2 GHz e 4 GB de RAM" somente após registrar aparelho real, especificações, sessão de execução e origem do render. Distinguir celular como controle e nuvem como renderizador. Não afirmar que foi produzido pelo HyperFrames se o render for auxiliar.

## Storyboard e motion
- **Gancho:** título grande "CRIAR COM IA CUSTA CARO?" e "R$100/mês?" em vermelho, zoom curto e impacto grave; tipografia com entrada escalonada.
- **Custo:** 100 células em grade 10×10, fundo cinza, preenchimento progressivo vermelho, contador de R$0 a R$100; texto "EXEMPLO DE ASSINATURA". Sincronizar ticks com agrupamentos de células, não exigir 100 sons. Duplicar a grade em perspectiva com opacidade baixa para sugerir recorrência.
- **Virada:** pausa de 150–250 ms, whoosh reverso; células convergem, viram partículas e mudam do vermelho para o verde-lima; título "COMECE COM FERRAMENTAS GRATUITAS*".
- **Fluxo:** SVGs desenhados no código, celular → nuvem → agente IA → timeline → MP4. Linhas de conexão animadas, profundidade sutil, movimentos de câmera moderados.
- **Fechamento:** "ESTÚDIO DE BOLSO IA", "R$47 • pagamento único", CTA para conhecer o método; rodapé legível "*Ferramentas externas têm limites gratuitos". Impacto final e cauda de áudio.

## Implementação técnica: referência, não código alegadamente utilizado
- **HTML:** composição raiz com container no tamanho do vídeo; camadas semânticas por cena; 100 elementos gerados programaticamente (ou SVG 10×10), contador, títulos e ícones SVG. Evitar assets remotos aleatórios.
- **CSS:** inline no `index.html` conforme README do projeto; `position:absolute` para camadas; `overflow:hidden`; grid `repeat(10, 1fr)`; transform e opacity animados, sombras suaves, gradientes radiais, fontes legíveis. Não deixar elemento com `opacity:0` sem timeline que o revele.
- **Animação:** timeline determinística (GSAP quando disponível), registro `window.__timelines` conforme contrato real do projeto. Animação de células com stagger; contador vinculado ao mesmo progresso; zoom/pan e transições com easing. Inspecionar API dos blocos instalados antes de chamá-los.
- **HyperFrames:** pesquisar `hyperframes_catalog`, instalar `hyperframes_install`, inspecionar `hyperframes_inspect`; considerar `cinematic-zoom`, `glitch`, `editorial-flash-overlay`, `caption-particle-burst` somente se disponíveis e compatíveis. O catálogo não é uma lista de efeitos já aplicados.
- **Áudio:** produzir voz PT-BR **antes** de fixar cortes, idealmente Piper com voz autorizada e disponível; se indisponível, documentar a alternativa. Medir duração com ffprobe; alinhar cenas à locução; manter voz inteligível sobre ticks, impactos e whooshes. Gerar SRT e mix final com picos sem clipping.
- **Render:** verificar dimensões e orientação. Para paisagem usar parâmetros compatíveis com 1280×720; não copiar cegamente o atalho de render vertical do README.

## Checklist de execução do agente
1. Ler `README.md`, `AGENTS.md`, skill HyperFrames e este guia; conferir contrato real da composição.
2. Gerar locução primeiro; medir duração; adaptar storyboard e tempos.
3. Implementar HTML/CSS/SVG/timeline e SFX; pesquisar/inspecionar recursos HyperFrames antes de usar.
4. Executar `npm run check`, capturar snapshots em início/meio/fim, corrigir contraste, sincronização e telas vazias.
5. Renderizar MP4; verificar com ffprobe vídeo, áudio, FPS e duração; assistir à peça inteira.
6. Registrar ferramenta e ambiente realmente utilizados. Não confundir vídeo auxiliar com prova do HyperFrames.
7. Só após aprovação inserir player abaixo do laboratório 3D no site, preservando identidade visual e estrutura.

## Critérios de aprovação
- Grade contextualizada, 100 células verificáveis, contador coerente.
- Narração PT-BR clara e sincronizada; SFX não mascaram voz.
- 720p, 30 FPS, sem quadros pretos inesperados nem textos cortados.
- Sem preços universais inventados, sem alegação não comprovada sobre hardware, IA ou render.
- O vídeo final deve ser visto e aprovado antes de publicação.
