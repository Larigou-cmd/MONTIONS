import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  Easing,
} from "remotion";
import { SANS, SERIF } from "../fonts";
import {
  PAPEL,
  KRAFT,
  TINTA,
  AZUL,
  VERMELHO,
  emDois,
  estalo,
  linear,
  rasgado,
  adesivo,
  Kicker,
  Titulo,
  Legenda,
  Rodape,
  TiraRasgada,
  Carimbo,
  NotaMao,
  Cena,
} from "../voxNvidia/Completo";

// "Alckmin no Ministério da Segurança Pública" — @historicodebusca. Notícia em colagem
// de papel (mesmo estilo do Trabuco), fotos de licença livre (public/alckmin/creditos.txt)
// e dois memes enviados pela usuária entre as falas. Narração Nassif (66,1 s).
// Tempo da narração t -> tempo do vídeo: +0,3 s; +6,08 s depois do 1º meme; +5,25 s depois do 2º.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const VERDE = "#2f9e57";
const AMARELO = "#ffd23f";

const CORTE1 = 5.5; // depois de "a segurança pública"
const CORTE2 = 59.25; // depois de "na mesma pasta"
const MEME1 = 6.08;
const MEME2 = 5.25;
const vt = (t: number) =>
  t + 0.3 + (t >= CORTE1 ? MEME1 : 0) + (t >= CORTE2 ? MEME2 : 0);
export const fv = (t: number) => Math.round(vt(t) * 30);
const M1_INI = Math.round((CORTE1 + 0.3) * 30);
const M2_INI = Math.round((CORTE2 + 0.3 + MEME1) * 30);

const INI = [
  0,
  M1_INI,
  fv(CORTE1),
  fv(13.0),
  fv(20.5),
  fv(28.15),
  fv(37.35),
  fv(49.4),
  M2_INI,
  fv(CORTE2),
  fv(66.08) + 35,
];
const rel = (k: number) => (t: number) => fv(t) - INI[k];

// ---------- peças ----------

const Foto: React.FC<{
  src: string;
  w: number;
  h: number;
  x: number;
  y: number;
  ini: number;
  rot?: number;
  cor?: string;
  semente?: number;
  posicao?: string;
  dx?: number;
}> = ({
  src,
  w,
  h,
  x,
  y,
  ini,
  rot = -3,
  cor = PAPEL,
  semente = 11,
  posicao = "50% 30%",
  dx = 0,
}) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 10);
  if (frame < ini) return null;
  const zoom = 1.04 + Math.max(0, emDois(frame) - ini) * 0.0009;
  return (
    <div
      style={{
        position: "absolute",
        left: x + dx,
        top: y,
        transform: `rotate(${rot}deg) scale(${v})`,
        transformOrigin: "50% 80%",
        filter: adesivo(cor, 9),
      }}
    >
      <div
        style={{
          width: w,
          height: h,
          clipPath: rasgado(semente),
          background: KRAFT,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: posicao,
            transform: `scale(${zoom})`,
            filter: "saturate(1.1) contrast(1.06)",
          }}
        />
      </div>
    </div>
  );
};

const Etiqueta: React.FC<{
  texto: string;
  x: number;
  y: number;
  ini: number;
  fundo?: string;
  cor?: string;
  tam?: number;
  rot?: number;
}> = ({
  texto,
  x,
  y,
  ini,
  fundo = AMARELO,
  cor = TINTA,
  tam = 46,
  rot = -3,
}) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 8);
  if (frame < ini) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${v})`,
        transformOrigin: "left center",
        background: fundo,
        color: cor,
        border: `5px solid ${TINTA}`,
        boxShadow: `7px 7px 0 ${TINTA}`,
        padding: "10px 24px 12px",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: tam,
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );
};

const Numerao: React.FC<{
  texto: string;
  sub?: string;
  x: number;
  y: number;
  ini: number;
  cor?: string;
  tam?: number;
}> = ({ texto, sub, x, y, ini, cor = TINTA, tam = 300 }) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 10);
  if (frame < ini) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${v}) rotate(-4deg)`,
        transformOrigin: "left top",
        fontFamily: SERIF,
        fontWeight: 700,
        color: cor,
        lineHeight: 0.85,
      }}
    >
      <div style={{ fontSize: tam, letterSpacing: "-0.04em" }}>{texto}</div>
      {sub ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: tam * 0.18,
            letterSpacing: "0.1em",
            marginTop: 10,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

// gráfico descendo (homicídios)
const GraficoQueda: React.FC<{ ini: number; dur: number }> = ({ ini, dur }) => {
  const frame = useCurrentFrame();
  if (frame < ini) return null;
  const p = linear(frame, ini, dur);
  const comp = 1300;
  const pts = "0,40 140,70 260,60 380,170 500,200 640,330 780,380 880,430";
  return (
    <div style={{ position: "absolute", left: 100, top: 760 }}>
      <svg
        width={900}
        height={520}
        viewBox="0 0 900 520"
        style={{ overflow: "visible" }}
      >
        <line
          x1={0}
          y1={500}
          x2={900}
          y2={500}
          stroke={TINTA}
          strokeWidth={6}
        />
        <polyline
          points={pts}
          fill="none"
          stroke={TINTA}
          strokeWidth={34}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={comp}
          strokeDashoffset={comp * (1 - p)}
        />
        <polyline
          points={pts}
          fill="none"
          stroke={VERDE}
          strokeWidth={20}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={comp}
          strokeDashoffset={comp * (1 - p)}
        />
        {p > 0.95 ? (
          <path
            d="M850 400 L900 445 L840 470 Z"
            fill={VERDE}
            stroke={TINTA}
            strokeWidth={6}
          />
        ) : null}
      </svg>
    </div>
  );
};

// prédio do Ministério da Justiça partindo ao meio
const Divisao: React.FC<{ ini: number; parte: number }> = ({ ini, parte }) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 10);
  if (frame < ini) return null;
  const k = interpolate(emDois(frame), [parte, parte + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  const metade = (lado: -1 | 1) => (
    <div
      style={{
        position: "absolute",
        left: 90 + (lado > 0 ? 450 : 0) + lado * k * 40,
        top: 680 + lado * k * 18,
        width: 450,
        height: 420,
        overflow: "hidden",
        transform: `rotate(${lado * k * 5}deg)`,
        clipPath:
          lado < 0
            ? "polygon(0 0,100% 0,92% 30%,100% 55%,90% 80%,100% 100%,0 100%)"
            : "polygon(8% 0,100% 0,100% 100%,0 100%,10% 80%,0 55%,8% 30%)",
        filter: adesivo(PAPEL, 7),
      }}
    >
      <Img
        src={staticFile("alckmin/justica.jpg")}
        style={{
          position: "absolute",
          left: lado < 0 ? 0 : -450,
          top: 0,
          width: 900,
          height: 420,
          objectFit: "cover",
          objectPosition: "50% 60%",
        }}
      />
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${v})`,
        transformOrigin: "50% 45%",
      }}
    >
      {metade(-1)}
      {metade(1)}
    </div>
  );
};

// meme dentro de uma "TV" de papel
const TelaMeme: React.FC<{
  src: string;
  selo: string;
  fala: string;
  credito: string;
  extra?: React.ReactNode;
}> = ({ src, selo, fala, credito, extra }) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, 0, 8);
  return (
    <Cena>
      <Kicker texto={selo} />
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 560,
          width: 960,
          height: 720,
          transform: `scale(${v}) rotate(-1.5deg)`,
          transformOrigin: "50% 50%",
          background: TINTA,
          border: `10px solid ${TINTA}`,
          borderRadius: 26,
          boxShadow: `14px 14px 0 rgba(23,19,14,0.35)`,
          overflow: "hidden",
        }}
      >
        <OffthreadVideo
          src={staticFile(src)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>
      {extra}
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: 1380,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 66,
          color: TINTA,
          lineHeight: 1.05,
        }}
      >
        <span
          style={{
            background: AMARELO,
            padding: "4px 18px",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
          }}
        >
          {fala}
        </span>
      </div>
      <Rodape credito={credito} />
    </Cena>
  );
};

// ---------- cenas ----------

const C1Gancho: React.FC = () => {
  const o = rel(0);
  return (
    <Cena>
      <Kicker texto="HISTÓRICO DE BUSCA · NOVO MINISTRO" />
      <Titulo
        antes="Lula chamou o "
        marca="próprio vice"
        marcaIni={o(0.9)}
        tam={88}
      />
      <Foto
        src="alckmin/lula.jpg"
        w={400}
        h={520}
        x={70}
        y={680}
        ini={o(0.0)}
        rot={-4}
        posicao="50% 20%"
      />
      <Foto
        src="alckmin/alckmin.jpg"
        w={460}
        h={560}
        x={540}
        y={640}
        ini={o(1.18)}
        rot={4}
        cor={AMARELO}
        posicao="35% 30%"
        semente={5}
      />
      <Etiqueta
        texto="VICE"
        x={640}
        y={1150}
        ini={o(1.18)}
        fundo={AZUL}
        tam={52}
        rot={5}
      />
      <Etiqueta
        texto="SEGURANÇA PÚBLICA"
        x={120}
        y={1260}
        ini={o(4.3)}
        fundo={VERMELHO}
        cor={PAPEL}
        tam={58}
        rot={-3}
      />
      <Legenda
        falas={[
          {
            de: 0,
            ate: o(1.64),
            a: "Lula chamou o ",
            k: "próprio vice",
            b: "",
          },
          {
            de: o(1.64),
            ate: o(4.2),
            a: "para a ",
            k: "área mais difícil",
            b: " do governo:",
          },
          { de: o(4.2), ate: 300, a: "a ", k: "segurança pública", b: "." },
        ]}
      />
      <Rodape credito="Fotos: Ricardo Stuckert/PR · Vice-Presidência (CC BY 2.0)" />
    </Cena>
  );
};

const M1CidadeAlerta: React.FC = () => (
  <TelaMeme
    src="alckmin/meme_cidade_alerta.mp4"
    selo="ENQUANTO ISSO, NA TV…"
    fala="“Que foco! Pode soltar balaço!”"
    credito="Trecho: Cidade Alerta Bahia (Record TV) · uso como reação"
  />
);

const C2Anuncio: React.FC = () => {
  const o = rel(2);
  return (
    <Cena>
      <Kicker texto="30 DE NOVEMBRO DE 2026" />
      <Titulo
        antes="O Planalto "
        marca="confirmou"
        marcaIni={o(7.62)}
        tam={92}
      />
      <Foto
        src="alckmin/planalto.jpg"
        w={600}
        h={380}
        x={420}
        y={620}
        ini={0}
        rot={3}
        semente={6}
        posicao="50% 60%"
      />
      <Carimbo
        texto="CONFIRMADO"
        x={520}
        y={900}
        ini={o(7.62)}
        rot={-10}
        tam={64}
        cor={VERDE}
      />
      <Foto
        src="alckmin/alckmin2.jpg"
        w={420}
        h={520}
        x={70}
        y={760}
        ini={o(8.64)}
        rot={-4}
        cor={AMARELO}
        posicao="40% 30%"
      />
      <TiraRasgada
        texto="MINISTÉRIO DA"
        x={430}
        y={1080}
        ini={o(10.84)}
        rot={-3}
        tam={50}
      />
      <TiraRasgada
        texto="SEGURANÇA PÚBLICA"
        x={130}
        y={1190}
        ini={o(11.58)}
        rot={2}
        tam={56}
        fundo={VERMELHO}
      />
      <Legenda
        falas={[
          {
            de: 0,
            ate: o(8.64),
            a: "Nesta segunda, o ",
            k: "Planalto confirmou",
            b: ":",
          },
          {
            de: o(8.64),
            ate: o(10.36),
            a: "",
            k: "Geraldo Alckmin",
            b: " vai comandar",
          },
          {
            de: o(10.36),
            ate: 300,
            a: "o novo ",
            k: "Ministério da Segurança Pública",
            b: ".",
          },
        ]}
      />
      <Rodape credito="Fotos: Senado Federal · Vice-Presidência da República (CC BY 2.0)" />
    </Cena>
  );
};

const C3Pasta: React.FC = () => {
  const o = rel(3);
  return (
    <Cena>
      <Kicker texto="DE ONDE VEM A PASTA NOVA" />
      <Titulo antes="Nasce em " marca="2027" marcaIni={o(14.06)} tam={100} />
      <Divisao ini={0} parte={o(15.4)} />
      <Etiqueta
        texto="JUSTIÇA"
        x={120}
        y={1140}
        ini={o(16.04)}
        fundo={PAPEL}
        tam={46}
        rot={-4}
      />
      <Etiqueta
        texto="SEGURANÇA"
        x={600}
        y={1140}
        ini={o(16.04) + 6}
        fundo={VERMELHO}
        cor={PAPEL}
        tam={46}
        rot={4}
      />
      <Etiqueta
        texto="✓ PEC DA SEGURANÇA APROVADA"
        x={130}
        y={1270}
        ini={o(19.02)}
        fundo={AMARELO}
        tam={40}
        rot={-2}
      />
      <Legenda
        falas={[
          { de: 0, ate: o(15.4), a: "A pasta nasce em ", k: "2027", b: "," },
          {
            de: o(15.4),
            ate: o(17.46),
            a: "separada do ",
            k: "Ministério da Justiça",
            b: ",",
          },
          {
            de: o(17.46),
            ate: 300,
            a: "depois que o Congresso aprovou a ",
            k: "PEC da Segurança",
            b: ".",
          },
        ]}
      />
      <Rodape credito="Foto: Senado Federal (CC BY 2.0) · Wikimedia Commons" />
    </Cena>
  );
};

const C4PorQue: React.FC = () => {
  const o = rel(4);
  return (
    <Cena>
      <Kicker texto="A FICHA" />
      <Titulo antes="Mas por que " marca="ele?" marcaIni={o(21.16)} tam={100} />
      <Foto
        src="alckmin/alckmin.jpg"
        w={430}
        h={560}
        x={590}
        y={620}
        ini={0}
        rot={4}
        cor={AMARELO}
        posicao="35% 30%"
        semente={8}
      />
      <Numerao
        texto="74"
        sub="ANOS"
        x={90}
        y={640}
        ini={o(22.76)}
        cor={VERMELHO}
        tam={260}
      />
      <Etiqueta
        texto="🩺 MÉDICO ANESTESISTA"
        x={70}
        y={1000}
        ini={o(24.48)}
        fundo={PAPEL}
        tam={44}
        rot={-3}
      />
      <Etiqueta
        texto="GOVERNOU SP +12 ANOS"
        x={90}
        y={1140}
        ini={o(25.9)}
        fundo={AZUL}
        tam={46}
        rot={2}
      />
      <Legenda
        falas={[
          { de: 0, ate: o(22.12), a: "Mas ", k: "por que ele", b: "?" },
          {
            de: o(22.12),
            ate: o(24.38),
            a: "Alckmin tem ",
            k: "74 anos",
            b: ",",
          },
          {
            de: o(24.38),
            ate: o(25.9),
            a: "é ",
            k: "médico anestesista",
            b: "",
          },
          {
            de: o(25.9),
            ate: 300,
            a: "e governou São Paulo por ",
            k: "mais de 12 anos",
            b: ".",
          },
        ]}
      />
      <Rodape credito="Foto: Vice-Presidência da República (CC BY 2.0)" />
    </Cena>
  );
};

const C5Homicidios: React.FC = () => {
  const o = rel(5);
  return (
    <Cena>
      <Kicker texto="O LADO BOM" />
      <Titulo
        antes="Homicídios em "
        marca="queda"
        marcaIni={o(31.34)}
        tam={96}
      />
      <GraficoQueda ini={o(31.34)} dur={o(33.64) - o(31.34)} />
      <Numerao
        texto="35"
        x={90}
        y={640}
        ini={o(32.36)}
        cor={VERMELHO}
        tam={200}
      />
      <Numerao
        texto="11"
        x={760}
        y={1010}
        ini={o(33.64)}
        cor={VERDE}
        tam={200}
      />
      <Etiqueta
        texto="POR 100 MIL HABITANTES"
        x={90}
        y={1290}
        ini={o(34.44)}
        fundo={PAPEL}
        tam={40}
        rot={-2}
      />
      <Carimbo
        texto="MENOR DO PAÍS"
        x={400}
        y={820}
        ini={o(35.92)}
        rot={-8}
        tam={62}
        cor={VERDE}
      />
      <Legenda
        falas={[
          { de: 0, ate: o(29.76), a: "", k: "Nesse período", b: "," },
          {
            de: o(29.76),
            ate: o(31.76),
            a: "a taxa de ",
            k: "homicídios",
            b: " do estado caiu",
          },
          {
            de: o(31.76),
            ate: o(35.74),
            a: "de cerca de ",
            k: "35 para 11",
            b: " por 100 mil habitantes,",
          },
          { de: o(35.74), ate: 300, a: "a ", k: "menor do país", b: "." },
        ]}
      />
      <Rodape credito="Fonte: BBC News Brasil (gestões do PSDB em SP, sobretudo com Alckmin)" />
    </Cena>
  );
};

const C6OutroLado: React.FC = () => {
  const o = rel(6);
  return (
    <Cena>
      <Kicker texto="O OUTRO LADO" />
      <Titulo
        antes="Só que tem o "
        marca="outro lado"
        marcaIni={o(38.36)}
        tam={88}
      />
      <Foto
        src="alckmin/pmsp.jpg"
        w={900}
        h={430}
        x={90}
        y={620}
        ini={0}
        rot={-2}
        semente={12}
        posicao="50% 55%"
      />
      <Etiqueta
        texto="MORTES PELA POLÍCIA: RECORDE"
        x={80}
        y={1000}
        ini={o(41.84)}
        fundo={VERMELHO}
        cor={PAPEL}
        tam={40}
        rot={-3}
      />
      <TiraRasgada
        texto="PCC · 1993 · PRESÍDIO DE SP"
        x={90}
        y={1120}
        ini={o(44.04)}
        rot={2}
        tam={44}
      />
      <Etiqueta
        texto="→ BRASIL"
        x={160}
        y={1250}
        ini={o(47.46)}
        fundo={AMARELO}
        tam={44}
        rot={-2}
      />
      <Etiqueta
        texto="→ MUNDO"
        x={560}
        y={1250}
        ini={o(48.28)}
        fundo={AMARELO}
        tam={44}
        rot={3}
      />
      <Legenda
        falas={[
          { de: 0, ate: o(39.48), a: "Só que tem o ", k: "outro lado", b: "." },
          {
            de: o(39.48),
            ate: o(43.76),
            a: "As mortes causadas pela polícia ",
            k: "bateram recorde",
            b: " nas gestões dele.",
          },
          {
            de: o(43.76),
            ate: o(46.76),
            a: "E o ",
            k: "PCC",
            b: ", que nasceu num presídio paulista,",
          },
          {
            de: o(46.76),
            ate: 300,
            a: "se espalhou pelo ",
            k: "Brasil e pelo mundo",
            b: ".",
          },
        ]}
      />
      <Rodape credito="Fontes: Folha de S.Paulo, BBC News Brasil · Foto: Alexandre Carvalho/A2img (CC BY 2.0)" />
    </Cena>
  );
};

const C7Esperar: React.FC = () => {
  const o = rel(7);
  const frame = useCurrentFrame();
  const junta = interpolate(emDois(frame), [o(57.94), o(57.94) + 14], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <Cena>
      <Kicker texto="O QUE ESPERAR" />
      <Titulo
        antes="Foco: "
        marca="crime organizado"
        marcaIni={o(52.5)}
        tam={84}
      />
      <Foto
        src="alckmin/pf.jpg"
        w={440}
        h={480}
        x={70}
        y={680}
        ini={o(52.5)}
        rot={-4}
        posicao="50% 40%"
        dx={junta * 110}
      />
      <Foto
        src="alckmin/prf.jpg"
        w={440}
        h={480}
        x={570}
        y={700}
        ini={o(54.0)}
        rot={4}
        cor={AMARELO}
        posicao="70% 40%"
        semente={3}
        dx={-junta * 110}
      />
      <Etiqueta
        texto="PF"
        x={120}
        y={1120}
        ini={o(55.74)}
        fundo={TINTA}
        cor={PAPEL}
        tam={60}
        rot={-5}
      />
      <Etiqueta
        texto="PRF"
        x={760}
        y={1140}
        ini={o(56.9)}
        fundo={AMARELO}
        tam={60}
        rot={4}
      />
      <Etiqueta
        texto="PROPOSTA EM ESTUDO"
        x={250}
        y={1270}
        ini={o(54.0)}
        fundo={PAPEL}
        tam={42}
        rot={-2}
      />
      <Legenda
        falas={[
          { de: 0, ate: o(51.08), a: "E o que ", k: "esperar", b: " agora?" },
          {
            de: o(51.08),
            ate: o(53.5),
            a: "O foco declarado é o ",
            k: "crime organizado",
            b: ".",
          },
          {
            de: o(53.5),
            ate: o(55.66),
            a: "A proposta em estudo ",
            k: "junta",
            b: "",
          },
          {
            de: o(55.66),
            ate: 400,
            a: "a ",
            k: "Polícia Federal e a Rodoviária Federal",
            b: " na mesma pasta.",
          },
        ]}
      />
      <Rodape credito="Fonte: Folhapress · Fotos: Planalto (CC BY 2.0) · Fabio Pozzebom/ABr (CC BY 3.0 BR)" />
    </Cena>
  );
};

const M2Trompete: React.FC = () => (
  <TelaMeme
    src="alckmin/meme_trompete.mp4"
    selo="PF + PRF NA MESMA PASTA"
    fala="“O que é isso?!”"
    credito="Trecho: vídeo viral · uso como reação"
  />
);

const C8Final: React.FC = () => {
  const o = rel(9);
  return (
    <Cena>
      <Kicker texto="E VOCÊ?" />
      <Titulo
        antes="O doutor Alckmin "
        marca="dá conta?"
        marcaIni={o(61.62)}
        tam={86}
      />
      <Foto
        src="alckmin/alckmin2.jpg"
        w={420}
        h={520}
        x={330}
        y={620}
        ini={0}
        rot={-3}
        cor={AMARELO}
        posicao="40% 30%"
      />
      <Etiqueta
        texto="DÁ CONTA"
        x={70}
        y={1060}
        ini={o(61.62)}
        fundo={VERDE}
        cor={PAPEL}
        tam={50}
        rot={-5}
      />
      <Etiqueta
        texto="NÃO DÁ"
        x={700}
        y={1060}
        ini={o(61.8)}
        fundo={VERMELHO}
        cor={PAPEL}
        tam={50}
        rot={5}
      />
      <NotaMao x={360} y={1170} ini={o(62.58)} tam={62} rot={-4}>
        comenta aí ↓
      </NotaMao>
      <TiraRasgada
        texto="SIGA @HISTORICODEBUSCA"
        x={90}
        y={1290}
        ini={o(63.54)}
        rot={-3}
        tam={46}
      />
      <Legenda
        falas={[
          {
            de: 0,
            ate: o(62.58),
            a: "E você, acha que o ",
            k: "doutor Alckmin",
            b: " dá conta?",
          },
          { de: o(62.58), ate: o(63.54), a: "", k: "Comenta aí", b: "." },
          {
            de: o(63.54),
            ate: 400,
            a: "E me siga para mais ",
            k: "buscas aleatórias",
            b: ".",
          },
        ]}
      />
      <Rodape credito="Foto: Vice-Presidência da República (CC BY 2.0)" />
    </Cena>
  );
};

const CENAS: React.ReactNode[] = [
  <C1Gancho key={0} />,
  <M1CidadeAlerta key={1} />,
  <C2Anuncio key={2} />,
  <C3Pasta key={3} />,
  <C4PorQue key={4} />,
  <C5Homicidios key={5} />,
  <C6OutroLado key={6} />,
  <C7Esperar key={7} />,
  <M2Trompete key={8} />,
  <C8Final key={9} />,
];
export const DURACAO_ALCKMIN = INI[INI.length - 1];

const TrocaDeFolha: React.FC<{ cortes: number[] }> = ({ cortes }) => {
  const frame = useCurrentFrame();
  const c = cortes.find((t) => Math.abs(frame - t) <= 7);
  if (c === undefined) return null;
  const p = interpolate(emDois(frame - c), [-7, 7], [0, 1], clamp);
  const x = interpolate(p, [0, 1], [1180, -1300]);
  return (
    <div
      style={{
        position: "absolute",
        top: -40,
        left: x,
        width: 1240,
        height: 2000,
        transform: "rotate(-4deg)",
        clipPath: rasgado(5, 30, 1.2),
        background: KRAFT,
        boxShadow: "inset 0 0 120px rgba(90,70,40,0.35)",
      }}
    />
  );
};

export const VideoAlckmin: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => (
  <AbsoluteFill style={{ backgroundColor: PAPEL }}>
    {semAudio ? null : <Audio src={staticFile("alckmin/mix_final.wav")} />}
    {CENAS.map((el, i) => (
      <Sequence key={i} from={INI[i]} durationInFrames={INI[i + 1] - INI[i]}>
        {el}
      </Sequence>
    ))}
    <TrocaDeFolha cortes={INI.slice(1, -1)} />
  </AbsoluteFill>
);

export const CapaAlckmin: React.FC = () => (
  <Cena>
    <Kicker texto="HISTÓRICO DE BUSCA" />
    <Titulo
      antes="Alckmin na "
      marca="Segurança"
      ini={-20}
      marcaIni={-20}
      tam={112}
    />
    <Foto
      src="alckmin/alckmin.jpg"
      w={520}
      h={640}
      x={70}
      y={640}
      ini={-20}
      rot={-4}
      cor={AMARELO}
      posicao="35% 30%"
    />
    <Foto
      src="alckmin/pmsp.jpg"
      w={440}
      h={320}
      x={590}
      y={700}
      ini={-20}
      rot={5}
      semente={7}
      posicao="50% 55%"
    />
    <Carimbo
      texto="O QUE ESPERAR?"
      x={440}
      y={1080}
      ini={-20}
      rot={-8}
      tam={58}
    />
    <TiraRasgada
      texto="NOVO MINISTRO DA SEGURANÇA PÚBLICA"
      x={50}
      y={1340}
      ini={-20}
      rot={-3}
      tam={38}
      fundo={VERMELHO}
    />
    <Rodape />
  </Cena>
);
