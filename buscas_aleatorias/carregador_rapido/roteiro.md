# Por que o carregador rápido carrega devagar? — roteiro

**Título escolhido (21/12/2026):** Por que seu carregador rápido carrega devagar? O culpado é o cabo

Série "Engenharia reversa" · curto vertical (TikTok + YouTube Shorts) · formato pixel, igual à bomba de gasolina.
Origem da ideia: outlier dos EUA "Why Your Fast Charger Charges Slowly (USB-C Explained)" (Everyday Things Explained, 950x a média do canal, dez/2026).

## Frase final (o que a pessoa leva)
Antes de culpar o carregador, olha o cabo: quem decide a velocidade é um chip escondido nele.

## 3 ganchos (depois de "No meu histórico de busca de hoje")
1. por que o carregador rápido carrega devagar?
2. o chip escondido no cabo que decide a velocidade do seu carregador.
3. mesmo carregador, mesmo celular: por que um cabo carrega mais rápido que o outro?

## Fala (com o gancho 1)
No meu histórico de busca de hoje: por que o carregador rápido carrega devagar?

Você comprou o carregador turbo, ligou no celular… e ele continua lento. Calma: talvez o carregador nem esteja estragado. O culpado pode ser outro.

Antes de mandar energia, o carregador e o celular conversam. O celular diz quanto aguenta, o carregador diz quanto pode dar, e só aí a energia passa.

Só que nessa conversa tem um terceiro participante: o cabo.

Um cabo USB-C comum aguenta até três amperes. Pra ir além disso, precisa de um cabo de cinco amperes. E aí o carregador pergunta pro cabo: você aguenta?

Quem responde é um chip minúsculo escondido no conector, o e-marker. Cabo sem esse chip não responde, e o carregador, por segurança, entrega menos.

Por isso, em alguns celulares, com o mesmo carregador, o cabo de três amperes segura a velocidade. O de cinco amperes libera a potência toda.

E mesmo com tudo certo, perto dos oitenta por cento o celular diminui sozinho, pra proteger a bateria. Calor também freia a carga.

Então, antes de culpar o carregador, olha o cabo: procura "5A" ou a potência escrita na embalagem.

Qual cabo aí na sua casa é o lento? Comenta aqui. Se inscreve no canal pra descobrir o que mais tem no meu histórico de busca.

## Checagem
| Afirmação | Situação | Fonte |
|---|---|---|
| Carregador e celular negociam a potência antes de carregar (USB Power Delivery) | Conferido | usb.org/usb-charger-pd; Microchip Developer Help |
| Cabo USB-C comum: até 3 A (até 60 W); acima disso precisa de cabo de 5 A | Conferido | Microchip "USB Power Delivery"; TI SSZTD49 |
| Cabos de 5 A têm um chip e-marker que o carregador consulta | Conferido | Microchip; Plugable "240W EPR" |
| Alguns celulares de 45 W pedem cabo de 5 A para a potência toda | Conferido, mas varia por modelo: há relatos de modelo mais novo que chega a 45 W com cabo de 3 A. Por isso "em alguns celulares" | samsung.com; Samsung Community; Cairo Volt |
| Com cabo de 3 A, o de 45 W cai para 25 W | NÃO confirmado (fontes falam em 25 W, 30 W ou nenhuma queda). Número retirado do roteiro em 21/12/2026 | — |
| Perto de ~80% a carga desacelera (fase de tensão constante); calor também reduz | Conferido; o ponto exato varia de celular para celular (por isso "perto dos 80%") | Android Authority; SlashGear; iFixit |

Sem marcas na fala e na tela.

---

# Versão "Pixel 3D mecânico" (escolhida em 21/12/2026)

Formato do modelo "Pixel 3D mecânico: como funciona um relógio": vertical, 30 a 32 s, **sem narração**. A história é contada por cartões curtos no topo (2 a 5 palavras) + uma frase de causa (3 a 7 palavras) + etiquetas de 1 a 2 palavras nas peças, no ritmo da música, e o fim emenda no começo (loop).

| Ato | Tempo | Cartão no topo | Frase de causa | Etiquetas / som | O que a peça 3D faz |
|---|---|---|---|---|---|
| 1. Gancho | 0–3 s | barra de busca: "por que meu carregador rápido carrega devagar?" | CARREGADOR TURBO… LENTO? | mostrador: TURBO → LENTO | Celular na mesa, ligado no carregador; a bateria na tela enche devagar. Câmera aproxima do cabo. |
| 2. Virada | 3–6 s | O CULPADO: O CABO | nem sempre é o carregador | — | O conector se abre em vista explodida, peças flutuando. |
| 3① | 6–10 s | ① QUEM DECIDE? | carregador e celular conversam | CARREGADOR · CELULAR · "OI?" | Cubinhos de pixel vão e voltam pelo cabo antes da energia passar. |
| 3② | 10–14 s | ② QUANTO PASSA? | cabo comum = até 3 A | FIOS · 3 A | Energia em cubos laranja passando por um cano estreito. |
| 3③ | 14–18 s | ③ COMO ELE SABE? | um chip escondido no conector | E-MARKER · "BIP!" | A carcaça do conector abre e um chip minúsculo acende. |
| 3④ | 18–22 s | ④ SEM CHIP? | sem resposta = menos energia | ATÉ 3 A · ATÉ 5 A | Dois cabos lado a lado: o sem chip trava num cano fino; o de 5 A abre um cano largo. |
| 3⑤ | 22–25 s | ⑤ E PERTO DOS 80%? | o celular freia sozinho | BATERIA | As células da bateria enchem e o fluxo diminui. |
| 5. Clímax | 25–29 s | MESMO CARREGADOR. MESMO CELULAR. | em alguns celulares, só o cabo muda tudo | placa: PROCURE "5A" NA EMBALAGEM | Os dois cabos em velocidade real; a bateria do lado do 5 A enche bem mais rápido. |
| 6. Loop | 29–32 s | placa na cena: SE INSCREVE · TEM MAIS NO MEU HISTÓRICO DE BUSCA | — | — | O conector fecha, a câmera volta à pose do começo e a barra de busca reaparece (emenda no 0 s). |

Observação: o ato 3⑤ (80% e calor) foi conferido em 21/12/2026; o ponto exato varia de celular para celular.
