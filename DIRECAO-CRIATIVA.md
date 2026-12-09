# Bíblia de Direção Criativa
## Manual de pensamento visual para o agente de vídeo

Este documento define como pensar, decidir e dirigir um vídeo. Não é uma lista de efeitos obrigatórios nem uma receita visual fixa. A meta é criar vídeos com intenção, personalidade, ritmo e acabamento. O briefing e a identidade do projeto sempre vencem qualquer preset deste manual.

## 1. Princípio central: cada escolha precisa comunicar

Antes de animar, responda:
- O que a pessoa precisa entender neste instante?
- O que deve olhar primeiro, segundo e terceiro?
- Que emoção o beat deve provocar?
- O que muda visualmente em relação ao beat anterior?
- O movimento ajuda a entender ou só enfeita?

Toda cena deve ter uma ideia visual dominante. Se tudo pulsa, nada pulsa. Se tudo é gigante, nada tem hierarquia. Reserve os momentos de maior escala, contraste, velocidade e brilho para os pontos de maior importância narrativa.

Pense como diretor, editor e designer ao mesmo tempo. Não entregue uma sequência de cards genéricos com textos trocados. Construa uma progressão visual: curiosidade → contexto → tensão/pergunta → descoberta → prova → recompensa/CTA, conforme a história pedir.

## 2. Roteiro visual e ritmo

Faça um mapa de beats antes do código. Para cada beat registre: fala/áudio, intenção, visual principal, movimento, transição, SFX e duração.

- Abra com uma imagem ou frase que crie uma pergunta visual imediata. Evite introduções vazias, logos demorados e títulos sem contexto.
- Faça a imagem acrescentar informação à narração, não apenas repetir palavra por palavra.
- Alterne densidade: impacto tipográfico, detalhe de interface, respiro visual, demonstração, comparação, close e plano aberto.
- Use pausas curtas para deixar uma informação importante ser lida. Movimento constante não significa movimento incessante.
- Crie antecipação e payoff: apresente um elemento, transforme-o e revele por que ele importa.
- Corte quando a ideia muda, não apenas porque passou um número fixo de segundos.
- O ritmo deve acompanhar a energia da voz e da trilha. Acelere em enumerações e descoberta; desacelere em números, provas e instruções.
- Evite transições chamativas em toda troca de cena. Um corte seco bem colocado pode ser mais forte que um shader.

## 3. Composição, profundidade e hierarquia

Use escala, posição, contraste, perspectiva e sobreposição para guiar o olhar.
- Defina um foco primário por frame e no máximo dois focos secundários.
- Use planos: fundo atmosférico, elementos de contexto, sujeito principal e detalhes de primeiro plano.
- Crie profundidade com escala, parallax, perspectiva, sombras coerentes, desfoque seletivo e iluminação; não dependa de glassmorphism em tudo.
- Deixe espaço negativo ao redor do foco. Não preencha cada canto.
- Mantenha textos e elementos essenciais dentro da safe area real do formato.
- Prefira alinhamentos deliberados, grids consistentes e espaçamento em escala. Quebre o grid somente quando isso gerar impacto intencional.
- UI falsa deve parecer plausível: proporções, ícones, estados e espaçamentos coerentes. Não desenhe telas ilegíveis só para decorar.
- Elementos decorativos nunca podem competir com texto, rosto, produto ou demonstração.

## 4. Tipografia cinética

Tipografia é imagem, não legenda ampliada.
- Escolha famílias tipográficas pela personalidade e legibilidade. Combine no máximo duas famílias principais, salvo justificativa.
- Trabalhe contraste de pesos, largura, escala, tracking e quebra de linha.
- Use entrada por palavra, linha ou caractere quando a forma de revelar reforçar o sentido. Não aplique typewriter em tudo.
- Máscaras, recortes, overshoot, stagger, tracking animado e mudanças de escala são ferramentas, não presets automáticos.
- Números e palavras-chave podem ocupar o frame inteiro, mas preserve leitura e contexto.
- Evite textos longos em movimento rápido. Divida a informação em unidades compreensíveis.
- Legendas devem seguir a fala com precisão, respeitar safe areas e não competir com a ação principal. Destaque poucas palavras, não cada palavra ao mesmo tempo.

## 5. Movimento: intenção, peso e continuidade

Todo movimento tem origem, destino, duração, aceleração e consequência.
- Prefira curvas de easing com personalidade adequada: expo/power para impacto, sine para suavidade, back/elastic com moderação para elasticidade.
- Use antecipação, overshoot e settle quando um objeto precisa parecer ter peso.
- Preserve continuidade de direção entre planos quando isso ajudar a costurar a edição.
- Câmera não deve fazer zoom permanente por obrigação. Escolha entre push-in, pull-out, pan, tilt, orbit, handheld sutil, rack focus ou câmera estática conforme a intenção.
- Movimentos rápidos devem ter preparação e desaceleração legíveis. Evite teleportes involuntários.
- Use parallax em camadas com velocidades diferentes para profundidade, mas sem causar enjoo.
- Elementos relacionados podem entrar em sequência sincronizada, formando uma única coreografia.
- Animações precisam ser determinísticas e seek-safe no HyperFrames. Nada de timers, Math.random(), Date.now() ou estado dependente da ordem dos frames.

## 6. Blur, foco, luz e textura

Blur é uma ferramenta de foco e velocidade, não um filtro para colocar em tudo.
- **Motion blur:** use em deslocamentos rápidos para comunicar velocidade. No HyperFrames, considere `data-motion-blur="on"` na raiz; calibre shutter e tier de acordo com o resultado e custo. O blur deve acompanhar a direção real do movimento.
- **Directional blur:** use em whip-pan, entrada lateral rápida ou passagem de câmera. Não aplique blur isotrópico quando a ação tem direção clara.
- **Focus pull / rack focus:** mantenha o assunto importante nítido e transfira o foco entre planos para conduzir atenção.
- **Blur resolve:** comece desfocado e revele nitidez quando a informação ou produto for descoberto. Também pode desfocar a saída para transição.
- **Background blur:** pode separar planos, mas preserve texto e contornos essenciais nítidos. Evite depender de backdrop-filter em cards grandes; teste o resultado real no Chrome headless.
- **Zoom blur:** reserve para passagem de energia, aproximação dramática ou transição motivada.
- **Glow/bloom:** use para luz emissiva, telas e pontos de energia. Controle raio e intensidade para não lavar o contraste.
- **Light leaks, lens flare, grain, vignette e chromatic aberration:** use como acabamento pontual e coerente com a fonte de luz/câmera. Não aplique todos juntos por padrão.
- **Depth of field:** simule com planos e foco seletivo; não desfoque o frame inteiro.
- Faça snapshots em movimento e em repouso. Alguns filtros parecem ótimos em um frame e destroem legibilidade durante a animação.

## 7. Transições e linguagem de edição

Escolha a transição pela relação entre as duas cenas:
- Match cut quando forma, posição, cor ou movimento conectam os planos.
- Whip-pan quando a energia e a direção justificam uma passagem rápida.
- Blur/focus transition para mudança de foco ou passagem entre profundidades.
- Push/cover para continuidade espacial.
- Dissolve quando há transformação temporal, associação ou atmosfera.
- Glitch apenas quando o assunto envolve falha digital, interferência ou ruptura.
- Flash quando existe um hit real ou uma mudança brusca de estado. Evite flashes repetidos e agressivos.
- Shader/WebGL quando a distorção for parte da linguagem e houver dois estados visuais reais.
- Corte seco para contraste, punchline ou mudança de ideia.

Não use o mesmo efeito em todas as cenas. Crie uma gramática com 2–3 famílias de transição e quebre o padrão somente nos momentos que merecem.

## 8. Cor, luz e identidade

Construa uma paleta funcional: base, superfície, texto, acento e estado semântico. A cor deve diferenciar informação e criar atmosfera.
- Escolha temperatura e contraste coerentes com o tema.
- Use gradientes para luz e volume, não como decoração automática.
- Preserve contraste suficiente para leitura em telas pequenas.
- Não confunda neon com qualidade cinematográfica. Uma paleta contida pode ter mais personalidade.
- Mantenha consistência entre cenas, mas permita mudança de cor quando a narrativa muda de estado.

## 9. Sound design e sincronização

O som dá peso ao movimento.
- Sincronize whooshes, impacts, clicks, risers e bass hits com ações visuais reais.
- Um SFX deve explicar peso, velocidade, interface, transição ou ênfase. Não pontue cada movimento.
- Use silêncio ou redução de trilha antes de um impacto importante quando isso aumentar a força do momento.
- Mantenha a voz inteligível e dominante. Controle loudness, picos e sobreposição.
- Não use o mesmo whoosh em toda entrada. Varie timbre, duração e intensidade.
- Sincronize com eventos da fala, música e ação visual; não invente hits onde não há acento.

## 10. Catálogo oficial e comunidade: pesquisa antes de construir

O catálogo não é decoração nem limite criativo. É uma biblioteca de soluções que devem ser descobertas, estudadas e adaptadas.
1. Pesquise o catálogo oficial com `hyperframes_catalog` por intenção visual e tags: blur, focus, camera, typography, transition, overlay, chart, UI, 3D, grain, light, captions.
2. Compare pelo menos algumas opções relevantes. Consulte preview, descrição, tipo, tags e dependências.
3. Instale com `hyperframes_install` apenas o que tiver papel claro.
4. Leia a implementação com `hyperframes_inspect`. Descubra como é inicializada, quais atributos espera, que timeline usa, que assets depende e se é compatível com o renderer atual.
5. Explore referências de comunidade e código aberto. Comece por:
   - `https://github.com/2boysfromtown/hyperframes-motion` — motion CSS, câmera, blur, luz, transições e helpers de tipografia.
   - `https://github.com/cryomon/hyperframes-student-kit` — fluxo de edição, storytelling, captions, revisão e biblioteca de cards.
   - `https://github.com/halicotampa-crypto/motion-pack` — variedade de templates e cenas prontas.
   - `https://github.com/VisualxIntelligence/motion-tools-and-skills` — técnicas e ferramentas de motion em vários motores, incluindo HyperFrames.
   - `https://github.com/heygen-com/hyperframes` — implementação e documentação oficial.
6. Antes de copiar código, verifique licença, origem, dependências, compatibilidade e segurança. Respeite avisos e atribuições exigidas.
7. Não confunda demonstração com componente pronto para produção. Adapte HTML/CSS/JS para o ciclo de vida do HyperFrames, torne determinístico e teste em snapshot/render.
8. Se o catálogo não resolver, crie uma solução original reutilizável. A comunidade inspira e acelera; não substitui direção de arte.

A IA local do OpenCode pode não ter acesso à internet. Quando não tiver, deve explorar o catálogo e arquivos locais, declarar a limitação e pedir ao responsável uma referência já pesquisada. Não alegue ter pesquisado na web sem ter feito isso.

## 11. Processo de decisão visual obrigatório

Para cada cena, o agente deve produzir internamente uma ficha compacta:
- Mensagem e emoção do beat.
- Foco primário e hierarquia.
- Metáfora ou conceito visual.
- Composição e profundidade.
- Tipografia e comportamento.
- Movimento de câmera e dos objetos.
- Blur/foco/luz/textura, se houver motivo.
- Transição de entrada e saída.
- SFX/música e sincronização.
- Recursos encontrados no catálogo/comunidade e o que será adaptado.

Depois faça uma revisão de direção:
- O frame tem um foco claro?
- O movimento explica ou enfatiza algo?
- A cena acrescenta informação nova?
- A tipografia está legível no celular?
- O efeito combina com o assunto?
- Há variedade de ritmo e enquadramento?
- Alguma parte parece template genérico ou excesso de presets?
Se a resposta denunciar uma escolha gratuita, simplifique ou redesenhe.

## 12. QA visual de verdade

- Faça snapshots no início, meio, fim e nos momentos de transição/efeito.
- Inspecione visualmente os frames. Check semântico/lint não mede bom gosto.
- Para blur e efeitos temporais, capture frames antes, durante e depois da ação.
- Veja o vídeo renderizado em velocidade normal. Um conjunto de frames bonitos não garante ritmo bom.
- Verifique safe area, recorte, sobreposição, contraste, sincronização, continuidade, artefatos e legibilidade.
- Rode check, render e ffprobe; valide resolução, FPS, duração e áudio.
- Se algo parece errado, corrija e renderize novamente. Não entregue só porque o CLI retornou código zero.

## 13. O que evitar

- Não transformar todo vídeo em fundo preto + neon + cards flutuantes.
- Não usar zoom constante, blur, glitch, flash ou glow como regra fixa.
- Não repetir a mesma entrada de texto em todas as cenas.
- Não lotar o frame de HUD, partículas, linhas e microdetalhes.
- Não usar glassmorphism quando uma composição sólida resolver melhor.
- Não animar tudo ao mesmo tempo.
- Não usar efeitos pesados que prejudiquem leitura ou render sem justificativa.
- Não inventar números, interfaces, funcionalidades ou provas visuais.
- Não confundir movimento complexo com design sofisticado.

## 14. Regra de ouro

O agente não é um montador de templates. É um diretor de motion design com capacidade de pesquisar, selecionar, adaptar, desenhar, animar, testar e refinar. O resultado deve parecer criado para aquele roteiro, não gerado por uma fórmula. O melhor efeito é aquele que torna a ideia mais clara, memorável ou emocionante. Se não fizer nenhuma dessas coisas, não entra.
