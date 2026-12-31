# Contexto da conversa — vídeos de farmacologia

> Cole este arquivo no começo de uma nova conversa com o Claude para ele continuar de onde parou.

## Onde fica o projeto
- Desde 03/11/2026 a pasta do projeto é **E:\MONTIONS** (mudou do C:, que estava cheio).
- Renderizar com TEMP e TMP apontando para `E:\remotion-temp`.

## Quem sou e o que faço
- Farmacêutica, falo português do Brasil e não sou programadora: preciso de explicações simples.
- Faço vídeos verticais educativos de farmacologia para Shorts, Reels e TikTok, além de pins para o Pinterest.
- Projeto no GitHub: **larigou-cmd/montions**, branch `claude/wonderful-gates-z0qam0`.

## Regras fixas de trabalho
1. **Voz:** ElevenLabs, voz **Juliana**, `voice_id nczLZ6GvJGozyc3FlLte`.
   - Modelo `eleven_v4`, texto puro, **sem audio tags**, velocidade natural.
   - O tom aprovado é o do vídeo da sinvastatina à noite.
2. **Fatos:** sempre conferidos na internet, com fontes citadas.
3. **Aprovação:** mandar prévias (stills) e esperar eu dizer **"aprovado"** antes de renderizar o vídeo final.
4. **Tela final:** "Consulte um profissional de saúde para orientações." Antes dela vem a cena "Me siga para mais dicas de farmacologia e curiosidades sobre a área".
5. **Entrega:**
   - Mandar o MP4 no chat.
   - Quando o vídeo estiver realmente finalizado (depois do "aprovado"), salvar uma cópia do MP4 em `E:\Downloads\Videos\1 - Farma.exe\Vídeos prontos\`, com o nome do tema em português.
   - Mandar título, descrição e legenda para o YouTube, o TikTok, o Kwai e o Instagram.
   - Lembrar de marcar a voz de IA: no TikTok, "Conteúdo gerado por IA"; no YouTube, "conteúdo alterado ou sintético: Sim"; no Instagram, "Rótulo de IA"; no Kwai, a opção de IA se aparecer.
6. **Duração:** no máximo **3 minutos** (limite de Shorts e Reels).
7. **Música de fundo:** suave, com acordes calmos.
   - Gerar com `python3 mecanismo/scripts/musica_calma.py <segundos> <saida.wav>`.
   - **Desde 31/10/2026:** trilha mais presente, 0.22 nas pausas e 0.09 enquanto a narração fala (abaixa sozinha sob a voz, como em `src/febre/Video.tsx`). Em 0.07 o Earshot mostrou que ela quase não era ouvida.
   - Terminar com um "sting" curto (SFX Kit, `logo-stings`) em vez de sumir devagar.
   - Antes de entregar, masterizar em −14 LUFS: `ffmpeg -i in.mp4 -af "loudnorm=I=-14:TP=-1:LRA=11" -c:v copy -c:a aac -b:a 192k out.mp4`, e conferir com `earshot critique`.
8. **Capa:** sempre fazer uma thumbnail vertical de 1080×1920.
9. **Modelo do vídeo:** se o roteiro tiver ".exe" ou "ERRO", perguntar qual modelo usar. Prefiro o **Modelo 1**.
10. **Minha própria narração:** às vezes eu mando uma narração em MP3 gravada por mim no ElevenLabs.
    - Alinhar as cenas com essa narração.
    - Se passar de 3 min, perguntar. Da última vez escolhi encurtar as pausas e acelerar um pouco.
11. **Livros:** livros de farmacologia (ex.: Farmacologia Ilustrada) servem **só como referência**. Não citar o livro no vídeo.

## Modelos de vídeo
- **Modelo 1:** Remotion, pasta `mecanismo/`, visual escuro e elegante.
  - Composições registradas em `mecanismo/src/Root.tsx`.
- **Modelo 2, PHARMACIST.EXE:** visual de terminal retrô.
- **Modelos 3 a 5:** personagem farmacêutica, explicadora e personagens/história (ver `prompts/guia_prompts.html`).
  - **Modelo 4 (explicadora) sem a personagem**, a pedido dela em 02/11/2026. Base: `src/sema2/Video.tsx` com `semPersonagem` (composição `Modelo4SemPersonagem`); usar o espaço da personagem para o conteúdo.
- **Modelo 6, "Origens":** colagem de papel e fotos em P&B (série "A origem dos remédios": captopril, aspirina). Código em `mecanismo/src/origens/`.
- **Modelo 8, "Lista neon" (desde 31/10/2026):** fundo preto com verde-limão neon, visual de app, lista 01/02/03 com cadeados que destravam um a um, legenda curta no centro e trilha retrô. **Usar sempre que o vídeo for do tipo "3 coisas que..."** (listas). Código de base: `mecanismo/src/partir/Video.tsx` (Id `Partir`).
- **Modelo 9, "Painel 3D" (aprovado em 04/11/2026):** inspirado nos vídeos do @igao.ia (referências da usuária). Fundo preto com piso quadriculado, moldura de cabine (cantos verdes, relógio da cena, rótulo e etiqueta mono), cenas em **3D feito em código** (`@remotion/three`, sem imagens geradas e sem créditos) alternando com **instrumentos** (cronômetro, altímetro, rádio com onda, radar, régua, medidores), carimbos em neon e legenda curta com a palavra-chave em itálico na **caixa azul de seleção**. **Foto de perfil dela no "Me siga"** (`logo.jpg`). Base: `mecanismo/src/semaModelos/Painel3D.tsx` + `Objetos3D.tsx` (Id `SemaPainel3D`). Variações testadas: `Fichas.tsx` (ficha creme) e `FichasEscuro.tsx`.
- **Modelo 7, "Comercial WhatsApp":** comercial de 45 s, com cliente mandando pedidos no WhatsApp, movimento na batida da música e uma cena por vez, com 4 fotos antes de cada render. O prompt completo, adaptado para "Pergunte à Farmacêutica", está em `roteiros/comercial_pergunte_farmaceutica.md`.

## Vídeos já feitos (pasta `mecanismo/src/`)
| Vídeo | Pasta | Observação |
|---|---|---|
| Sinvastatina à noite | `sinvaNoite/` | Tom de voz de referência; termina com a cena "Me siga" |
| Seu remédio está te dando tosse? (v1) | `tosse/` | Remédios de pressão IECA |
| Tosse que não passa? Pode ser o seu remédio (v2) | `tosse2/` | Com a minha narração; capa em `tosse2/Capa.tsx` |
| Por que alguns remédios devem ser tomados em jejum? | `jejum/` | Com a minha narração, pausas encurtadas, 179,6 s; capa em `jejum/Capa.tsx` |

- **Próximo vídeo (em andamento):** pílula do dia seguinte. O roteiro foi aprovado e está em `pilula_dia_seguinte/roteiro.md`. Falta a narração; depois vêm as prévias, o vídeo, a capa e o pin.
- **Metformina e diarreia** (série "Começou a tomar X e sentiu Y?"): `src/metformina/`, vídeo `out/metformina_diarreia.mp4`.
- **Quadro "Notícias da Farmácia":** estilo explicadora (fundo claro, títulos pixel, legenda palavra por palavra) com a repórter pixel de microfone no canto. O passo a passo para novos episódios está em `prompts/prompt_noticias_da_farmacia.md`. O episódio #1 (botox falsificado) está em `src/noticiaBotox/`.
- Capas prontas: `youtube/capas/` (nome `capa_<tema>.png`).
- Textos de postagem: um arquivo por vídeo em `youtube/textos/NN_<tema>.md`, com índice em `youtube/README.md`. Vídeo novo = arquivo novo com o próximo número + linha no índice.
- **Antídotos** (flumazenil e N-acetilcisteína, estilo Vox): `src/antidotos/Video.tsx` (Id `Antidotos`), reaproveita as peças exportadas de `src/sarampo/Vox.tsx`.
- **Feitos em 2026-12-13** (vídeo 103):
  | Vídeo | Modelo | Código | Textos |
  |---|---|---|---|
  | Laxante todo dia faz mal? O maior risco é outro (refeito em 28/12/2026: a 1ª versão, "seu cólon pode estar desistindo", tinha afirmações sem prova; usa a área livre do TikTok com as duas telas finais no meio, `FinaisPadrao12 centroLivre`) | 12 HUD Neon | `mecanismo/src/laxanteHud/Video.tsx` | `103_laxante_colon.md` |
- **Feito em 2026-12-14** (vídeo 104): Toma hidroclorotiazida e vai pegar sol? · 12 HUD Neon · `mecanismo/src/hidroSolHud/Video.tsx` · `104_hidroclorotiazida_sol.md`. Neste vídeo, a pedido dela, legenda e finais ficaram longe dos ícones do TikTok (`LegendaHud12 margemEsq/margemDir`, `FinaisPadrao12 seguro`). Ela pediu que isso **não** vire regra: só usar quando ela pedir.
- **Feito em 2026-12-15** (vídeo 105): Deixou o remédio no carro? O calor pode estragar · 12 HUD Neon, verão do El Niño · `mecanismo/src/carroCalorHud/Video.tsx` · `105_remedio_no_carro.md`. Ela pediu de novo a configuração do TikTok (área livre dos ícones) para este vídeo; continua não sendo padrão.
- **Feitos em 2026-10-24 e 25** (todos finalizados, com MP4 em `videos reels`, capa e textos):
  | Vídeo | Modelo | Código | Textos |
  |---|---|---|---|
  | A origem dos remédios #2: aspirina | 6 | `src/origens/Aspirina.tsx` | `33_origem_aspirina.md` |
  | Remédio vencido vira veneno? | 1 | `src/vencido/` | `34_remedio_vencido.md` |
  | Genérico presta? Mitos e verdades | 2 | `genericos/` (scene.html) | `35_genericos.md` |
  | Seu glóbulo vermelho vive só 120 dias | 1 | `src/globulo/` | `36_globulo_vermelho.md` |
  | Por que a fumaça de incêndio faz desmaiar? | 1 | `src/fumaca/` | `37_fumaca_incendio.md` |
- **Capas:** todo o conteúdo deve ficar entre y≈300 e y≈1620, que é o recorte 3:4 que o TikTok e o Instagram mostram. Conferir com `crop=1080:1440:0:240` antes de entregar.
- **Entrega:** colar no chat os textos completos das 4 redes, e não só dizer que estão no arquivo.
- **Parado:** comercial Modelo 7 "Pergunte à Farmacêutica" (`roteiros/comercial_pergunte_farmaceutica.md`). Falta o logo, a música e a escolha do formato.

## Pinterest
- 5 pins de 1000×1500 em `pinterest/`: jejum, tosse, sinvastatina à noite, sinvastatina e dor muscular, amoxicilina.
- Código: `mecanismo/src/pins/Pins.tsx`. Textos: `pinterest/descricoes.md`.
- Ideias oferecidas que ainda não foram feitas:
  - Pins sobre Forxiga, compras na farmácia, dipirona e semaglutida.
  - Capa horizontal de 1280×720.
- **Monetização no Pinterest:** no Brasil não há pagamento por visualização. Dá para ganhar com afiliados e parcerias pagas, respeitando as regras da Anvisa e do CFF sobre propaganda de medicamentos.

## Parte técnica (para o Claude)
- **Renderizar:**
  ```
  cd mecanismo && npx remotion render <Id> out/<arquivo>.mp4 --crf=22
  ```
  - Na nuvem, acrescentar `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell`.
- **Prévias:** `COMP=<Id> node scripts/stills.mjs <frames>`.
- **Tempo:** frames = segundos × 30. Cada vídeo tem:
  - um objeto `T` com o frame de cada palavra-chave;
  - um array `PARTES` com as cenas;
  - `SFX` com os efeitos sonoros.
- **Narração do ElevenLabs:**
  - `creative_generate_speech` (eleven_v4, voz Juliana).
  - Depois `creative_transcribe_audio` (scribe) para pegar o tempo de cada palavra.
- **Narração enviada por mim:** quando não der para transcrever, gerar a mesma fala com a Juliana e alinhar as duas por DTW (MFCC).
  - Conferir o resultado com as pausas encontradas pelo `silencedetect` do ffmpeg.
- **Encurtar pausas:** cortar cada silêncio para 0,32 s e depois aplicar `atempo` do ffmpeg até caber em 3 min.
- **Arquivos fora do GitHub:** a pasta `out/` (MP4s) está no `.gitignore`.

## Série "Lei 8.080 para concursos" (YouTube, vídeo LONGO horizontal)
- Formato: 1920×1080, 7 a 15 min. Estrutura: mapa da lei → lei seca "digitada" com grifos no tempo da fala → explicação → pegadinha (carimbo ERRADO com tremida) → questões inéditas com 5 s de "pause e responda" → resumo → "Me siga para mais dicas sobre leis" → "Bons estudos!".
- Mesmo canal da farmacologia. Plano da série e roteiros: `concurso_lei8080/` (plano_serie.md, roteiro_ep01.md, narracao_ep01.txt).
- Código: `mecanismo/src/lei8080/Video.tsx` (Id `Lei8080Ep1`) e `Capa.tsx` (Id `Lei8080Ep1Capa`, capa 1280×720 em `youtube/capas/`). Textos: `youtube/textos/lei8080.md`.
- Tempos: em SEGUNDOS da narração original; `fr()` soma as pausas de 5 s (lista `CORTES`). A narração com pausas é gerada por ffmpeg (`public/lei8080/narracao.mp3`).
- Transcrição local: faster-whisper (modelo small), lendo o áudio convertido pelo ffmpeg para 16 kHz (o PyAV do Python 3.14 falha).
- **Tempos das palavras (desde 2026-10-25):** `%LOCALAPPDATA%\montions-whisper\Scripts\python.exe mecanismo/scripts/transcrever.py <narracao.mp3> <roteiro.md> <fala.json>`. O ambiente fica fora da pasta temporária, porque o Windows apagou a versão antiga.
- Episódio 1 (Arts. 1º ao 4º): FINALIZADO. Episódio 2 (Arts. 5º, 6º e 6º-A): FINALIZADO em 23/11/2026 (voz Juliana, roteiro em concurso_lei8080/roteiro_ep02.md, código src/lei8080Ep2). Ep. 3 (Art. 7º) finalizado em 07/12. Ep. 4 (arts. 8º a 14-B) finalizado em 16/12/2026 (código src/lei8080Ep4, narração dela num arquivo só, Eleven v4 com entonações). Ep. 5 (arts. 15 a 19) aprovado por ela em 16/12/2026 (código src/lei8080Ep5, capa src/lei8080Verde/CapaEp5.tsx, 18 min 16 s, pasta "12 - Lei 8.080 Ep. 05 (arts. 15 a 19) - sex 09.01 - YouTube (horizontal)"). Ep. 6 (arts. 19-A ao 19-L) aprovado por ela em 17/12/2026 (código src/lei8080Ep6, capa src/lei8080Verde/CapaEp6.tsx, 13 min 29 s, pasta "13 - Lei 8.080 Ep. 06 (arts. 19-A a 19-L) - dom 11.01 - YouTube (horizontal)"). Próximo: Ep. 7, arts. 19-M ao 19-W. A série tem 9 episódios + bônus, com roteiros e narrações em `concurso_lei8080/`. ElevenLabs aceita no máximo 5.000 caracteres por geração: dividir a fala em partes.
- Ideias aprovadas para depois: linha do tempo das alterações da lei; Shorts verticais de 30 s com cada pegadinha, levando para a aula completa.
- **Estilo verde (aprovado em 23/11/2026):** o Ep. 01 foi refeito com o visual da RDC 1.000 (fundo verde-escuro, títulos Inter 800 neon, lei seca em Instrument Serif acendendo palavra por palavra pelos tempos de `src/lei8080Verde_palavras.json`, destaques em amarelo, barra com marcas de capítulo, "Me siga" com logo). Código `mecanismo/src/lei8080Verde/` (Id `Lei8080Ep1Verde`). Usar esse estilo nos próximos episódios.
- **Som da série:** efeitos reais do Openverse (`public/sfx_openverse/`, CC0: whoosh, pop, ding, carimbo, tique, sting) a 60% do volume; trilha "Deep Study of a Calm Mind" (KonstantinPazuzuStudio, CC BY 3.0, crédito obrigatório na descrição) **só nos respiros**: some sob a voz, toca na abertura, nas pausas de questões, em silêncios ≥1,5 s e no final. Ela não gosta de trilha aguda feita em código ("iiiii"). Arquivo e crédito em `trilhas_openverse/`.

## Lei 8.142 (HyperFrames, 2026-10-31)
- Primeiro vídeo feito no HyperFrames: `lei8142_video/` (gerar cenas com `node tools/build.mjs`; papel e trilha com `python tools/assets.py`; roteiro em `concurso_lei8142/`). Capa em `lei8142_capa/`.
- Sem bloco de questões: pedido dela, "só quero que fale sobre as leis". Visual: papel, marca-texto e carimbo.
- **Fontes no HyperFrames:** embutir com @font-face em `assets/fonts/`. Sem isso o MP4 sai com outra letra, mesmo com o snapshot certo. Conferir sempre quadros do MP4.
- `lei8142_video/fala.json` = tempo de cada palavra. Render local ~12 min para 8 min de vídeo. Depois masterizar com loudnorm.

## VoiceStudio (voz local, testado em 2026-10-20/21)
- Instalado (v0.5.6), driver NVIDIA atualizado para 617.42 (GTX 1650, 4 GB). API local em http://127.0.0.1:3900 (`POST /generate`, campos `text`, `language=Portuguese`, `instruct="female, young adult, moderate pitch"`, `seed=42`).
- Resultado: pronúncia boa na maior parte, mas com tropeços (~2 por minuto). Gera ~7 min por minuto de áudio. Por enquanto NÃO usar para vídeos publicados; a usuária decidiu não seguir com nenhuma opção.
- Existe um perfil "Juliana" (clone) no VoiceStudio: não usar (voz do ElevenLabs licenciada só lá).
- Texto da Lei 8.080 pronto para audiolivro, em 16 partes: `concurso_lei8080/audiolivro/*.txt` (~64 min). Amostra: `audiolivro/audio/01_titulo_i_amostra.mp3`.
- Microfone interno estava mudo (captava -91 dB); provável tecla F4 de mudo do Lenovo.

## Estilo "gibi antigo" (2026-11-16)
- Vídeo 79, adrenalina: história em quadrinhos antiga (cores chapadas azul/amarelo/vermelho, retícula, balão estourado com onomatopeia, 12 quadros por segundo). Aprovado de primeira.
- Tudo desenhado em canvas dentro do Remotion: `mecanismo/src/adrenalina/Video.tsx` (Ids `Adrenalina` e `AdrenalinaCapa`). Página: cabeçalho de gibi, quadrinho principal, legenda em caixa amarela, mascote de capacete espiando embaixo.
- Atenção: um formatador automático reescreve o `.tsx` depois de salvar; para editar, procurar os trechos de novo antes de trocar.
- A animação de teste que deu origem ao estilo está em `E:\Downloads\Videos\Estudo e referências\diversos\quadrinhos_vruuum.html`.

## Estilo "colagem Vox vertical" (2026-11-18)
- Vídeo 80, sensor de glicose no braço: recortes de papel com retícula e borda rasgada, letras recortadas de revista, uma cor forte por cena, peças animadas "em 2" (12 desenhos/s a 24 fps). Aprovado de primeira.
- Biblioteca em `mecanismo/src/collage` (copiada de SousekiL/vox-style-video, licença MIT, sem o mapa e só com fontes latinas). Vídeo em `mecanismo/src/sensorGlicose/Video.tsx` (Ids `SensorGlicose` e `CapaSensorGlicose`); fotos recortadas em `public/sensorGlicose/cut`.
- Efeitos sonoros sintetizados do kit da vox-style-video em `public/audio/sfx/synth` (papel, carimbo, marcador, pop).
- O recorte automático de fundo da skill só funciona no Mac; aqui as fotos ficaram em recorte retangular ou redondo. Instalar o `rembg` foi recusado, então não instalar pacote sem pedir.
- Linhas de fonte sempre no topo da tela (embaixo os botões do TikTok cobrem).

## Notícias da Farmácia #5 e legendas SEO (2026-11-18)
- Vídeo 81: canetas de GLP-1 e o aviso da FDA (09/11/2026) sobre risco raro de perda de visão (NOIANA). É o **Notícias da Farmácia #5** (o #3 é a semaglutida em comprimido, vídeo 65, e o #4 os lotes falsificados de Mounjaro, vídeo 66). Versão final no **estilo telejornal do vídeo 77** (pasta `noticias_05_glp1`, `scene.html` + `node render.mjs`), com fotos livres do Wikimedia Commons e crédito em cada foto (`noticias_05_glp1/fotos/CREDITOS.md`). A primeira versão em pixel (`mecanismo/src/noticiaGlp1`) e uma tentativa em colagem Vox (`mecanismo/src/noticiaGlp1Vox`) não foram usadas.
- Quando ela disser "o modelo do vídeo X", confirmar qual vídeo antes de refazer: aqui era o da Covid (telejornal), não a colagem Vox.
- Antes de numerar um Notícias da Farmácia, conferir os textos em `youtube/textos/` (65 e 66 não estavam no índice e o número saiu errado).
- A trilha do quadro agora segue a regra nova (0,22 nas pausas, 0,09 sob a voz), e não mais 0,07.
- O Wikimedia bloqueia downloads seguidos: baixar pelo endereço `thumb.wikimedia.org/.../NNNNpx-arquivo` com alguns segundos entre um e outro.
- A partir deste vídeo, as legendas das 4 redes são escritas para a busca (SEO), com no máximo 5 hashtags em cada rede.

## Estilo "maquete 3D com caminho aceso" e efeitos do Openverse (2026-11-21)
- Vídeo 83 (colírio): maquete isométrica em SVG no Remotion (`mecanismo/src/colirio/`), salas em zigue-zague para caber na tela em pé, gota-personagem, caminho neon, uma palavra por vez na legenda (palavras de até 3 letras vão junto com a seguinte).
- Pedido dela: o som dos vídeos usa **efeitos reais do Openverse** + revisão no **Earshot**. Mostrar a lista (nome, autor, licença) antes de baixar. Preferir CC0. Kit baixado em `mecanismo/public/sfx_openverse/` (gota, pop, ding, whoosh, coração, portão, sting), com os créditos em `.json` ao lado.
- A API do Openverse às vezes dá erro 500 na página de um som: pegar o endereço pela busca.
- A trilha `musica_calma.py` já sai com 4 s de fade no fim: gerar uns 8 s mais longa que o vídeo, senão o final fica mudo (o Earshot acusa).
- Para refazer só o som: `npx remotion render <Id> audio.wav --codec=wav` (com TEMP/TMP no E:) e juntar com o vídeo já renderizado no ffmpeg.
- Vídeo 84 (ibuprofeno, estilo "uma molécula só"): poucos efeitos, como na referência (pop, whoosh, clique na COX, ding na virada do título, sting). A capa sai do próprio vídeo (`VideoIbuprofeno capa`, quadro 640), sem cabeçalho nem legenda.

## Modelo 1 com "etiquetas e corte da pele" (vídeo 90, 2026-11-23)
- Base: `mecanismo/src/insulinaAplicacao/Video.tsx` (Id `InsulinaAplicacao`). Formato tirado de 2 vídeos de referência que ela mandou (série de vacinas): etiquetas fixas no topo que acendem por parte, corte da pele em camadas reaproveitado no vídeo todo (pele, gordura, músculo; dá prega e caroço), número grande ao lado do título, legenda em pílula com a palavra falada acesa em verde, tabela final "Grava aí".
- Som: ela pediu para TIRAR a música de fundo neste vídeo (só voz e efeitos). Efeitos reais do Openverse em `public/sfx_openverse/` (novos: `caneta_clique` = clique real de caneta de insulina, `grave_curto` = batida grave; ambos CC0).
- Cuidado ao inserir pausa na narração: cortar no meio do silêncio medido com silencedetect, não no tempo do whisper (o corte cedo cortou o fim de "aplicação" e ela ouviu uma travada).

- **Modelo 10 · Corpo aceso (aprovado em 25/11/2026):** engenharia reversa de 4 vídeos de referência dela (pixel de laboratório, anatomia escura acesa, etiquetas verdes, moléculas neon). Corpo escuro com o caminho do sinal aceso em verde neon, câmera que entra no órgão sem corte seco, título grande no alto com palavra-chave colorida, etiquetas de laboratório em VT323 com linha pontilhada, número grande, pílulas com seta e legenda palavra a palavra. Tudo em código, sem créditos. Kit em `mecanismo/src/modelo10/kit.tsx`, demo Id `Modelo10Demo`. 1º uso previsto: roteiro `roteiros/caneta_parou_peso_voltou.md` (gancho C escolhido, sem Flow).

- **Modelo 11 · Explicador em papel (aprovado em 09/12/2026, vídeo 101 meia-vida):** colagem de papel sálvia com borda rasgada sobre verde metálico quase preto, tudo em código, pouca cor e pouca informação, sem faixa FARMA.EXE. Voz Juliana, efeitos reais CC0 e trilha só nos respiros (crédito CC BY 3.0 da música nas descrições). Base `mecanismo/src/papelMeiaVida/` (Ids `MeiaVidaPapel`, `CapaMeiaVida`); prompt em `prompts/master_prompt_papel_farma.md`. Detalhes na skill video-farma-exe, `references/modelos.md`.

## Regras de GLP-1 e auditoria do TikTok (`@larigoucmd02`, 29/11/2026)
- **O que mais traz alcance e seguidores no canal:** 72% dos seguidores têm 45 anos ou mais; os grandes virais (*Sinvastatina* 724 mil views, *Losartana* 42 mil, *Insulina ângulo/local* 11 mil em 3 dias) são movidos por **compartilhamento familiar e salvamento** em remédios de uso contínuo + sintoma ou uso prático. Horário de maior atividade dos seguidores: ~20h.
- **Regras obrigatórias para vídeos de semaglutida, tirzepatida e GLP-1/GIP no TikTok:** ler SEMPRE a skill `~/.claude/skills/videos-saude-tiktok/SKILL.md` (e o manual em `E:\Downloads\Videos\1 - Farma.exe\Planejamento\Manual_GLP1_TikTok_FarmaExe.md`) antes de roteirizar, ilustrar ou legendar.
  - Nos recursos do TikTok Studio, foram **aprovados/liberados** os vídeos com foco clínico/sanitário (*Semaglutida em comprimido para obesidade* e *Lotes falsos de Mounjaro — Anvisa*) e **reprovados em definitivo** pela regra *Distúrbios Alimentares, Controle de Peso Perigoso e Imagem Corporal* os vídeos que usaram *"caneta para emagrecer" + perda muscular* ou *lista de alimentos proibidos / que fazem passar mal*.
  - Nunca usar *"caneta para emagrecer"*, listas de *"comidas proibidas / passar mal"*, antes/depois, balança estética, emojis de *junk food* tachados, nem hashtags de dieta (`#emagrecer`, `#canetaemagrecedora`); usar sempre o princípio ativo + contexto clínico (*obesidade*, *diabetes tipo 2*), priorizando diagramas internos do **Modelo 10 (Corpo aceso)**.

## Modelo 12 · HUD Neon — 1 objeto por frase (12/12/2026)
- Engenharia reversa do vídeo de referência em `E:\Downloads\Videos\Estudo e referências\referencias\ref_2026-12-12\ESTILO.md`: fundo azul-petróleo escuro (`#031015`) com estrelas e grade fina, sem título grande no topo, um instrumento/metáfora central por frase em azul-água (`#48dce8`) e verde neon (`#42ffa1`) — radar com mira `[ • ]`, funil, balança que risca o lado perdedor, gráfico com barra disparando + estrela, esquema HUD de órgão, painel monitor com contador e selo dourado —, transição rápida com riscos horizontais e legenda karaokê logo abaixo do objeto (`y≈1155`, 2–3 palavras em caixa alta com 3 cores).
- Kit reutilizável em `mecanismo/src/modelo12/kit.tsx` e skill `~/.claude/skills/modelo-hud-neon/SKILL.md`. 1º vídeo montado em prévia: **Losartana + Anti-inflamatório** (`mecanismo/src/losartanaAineHud/Video.tsx`, Ids `LosartanaAineHud` e `CapaLosartanaAineHud`, roteiro `roteiros/losartana_antiinflamatorio_hud.md`).

- **HUD Neon com cenas 3D de verdade (aprovado em 30/12/2026, vídeo 113, Short da anestesia):** mesmo visual do Modelo 12, mas os objetos são 3D em código (three.js, sem créditos): números, lua que quebra, botão, cérebro, cidade, cabeça e corpo. Base em `mecanismo/src/anestesiaShort` (cena em `mundo.ts`, textos em `Video.tsx`, capa em `Capa.tsx`). Os modelos `.bin` (17 MB) não vão ao Git: gerar com `scripts/modelos_anestesia.py`. Fala reaproveitada do vídeo longo com `scripts/narracao_anestesia_short.py`. Aviso importante na tela precisa de 3 a 4 segundos para dar tempo de ler.

- **Trocar a voz de personagem do Seedance (aprovado em 31/12/2026, vídeo 114):** quando a fala do clipe sai com pronúncia ruim, gravar cada personagem no ElevenLabs (vozes: fígado Sergio Funny, estômago Stitchu, rim Bianca, coração Shaiane) e encaixar frase a frase no tempo da boca com `mecanismo/scripts/orgaos_reveillon_vozes.py`; risadas e sons da cena continuam os do clipe. A voz engole "Paracetamol" no começo da frase: escrever "O paracetamol". Conferir as palavras difíceis por transcrição antes de renderizar. Base em `mecanismo/src/orgaosReveillon`.
- **Vídeo 115, 7 sinais de golpe de calor (aprovado em 31/12/2026, sem ajustes):** HUD neon 3D feito do zero, um tema inteiro com 24 cenas em three.js. Base em `mecanismo/src/calorHud`; `holo.ts` tem as peças 3D reaproveitáveis. Sem trilha, só voz Juliana e efeitos. Fonte única: cartilha Calor Extremo, do Ministério da Saúde.
