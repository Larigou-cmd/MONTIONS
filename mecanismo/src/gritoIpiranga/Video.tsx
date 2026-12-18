import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { JORNAL } from "../fonts";
import { cl, ease, P, MAQUINA, Digita } from "../etDossie/Video";

// A verdade por trás do Grito do Ipiranga.
// Versão 3: o vídeo todo alterna dois estilos do lemo-opuscar —
//   INVESTIGAÇÃO VISUAL (mesa escura, fontes lado a lado, relógio, marcas vermelhas)
//   DOSSIÊ PONTILHADO (papel creme, pontos de impressão, manchete desalinhada, carimbos)
// Fotos e quadros sempre nítidos e coloridos (pedido de 17/12/2026).
// Narração do ElevenLabs (gancho A), 2 min 54 s. Tempos tirados da transcrição (30 fps).

const T = {
  busca: 425,
  data: 590,
  belchior: 1005,
  olhe: 1462,
  barao: 1712,
  uniformes: 2210,
  cena: 2592,
  quadro: 2684,
  museu: 2788,
  americo: 2885,
  plagio: 3168,
  compara: 3455,
  pesquisa: 3740,
  citacao: 4192,
  escola: 4448,
  final: 4798,
  cta: 4988,
};

export const DURACAO_GRITO = 5262;

type C = { t: number };
const IMG = (n: string) => "gritoIpiranga/" + n;
const SFX = (n: string) => "gritoIpiranga/sfx/" + n;

const VERM = "#c8281e";
const TINTA = "#1d1a16";
const CREME = "#efe3c8";
const PAINEL = "#1b1e21";
const CINZA = "#98a1a9";
const CLARO = "#e8eaec";
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const CRED = {
  museu1b:
    "Museu Paulista · foto de Mike Peel, Wikimedia Commons (CC BY-SA 4.0)",
  quadro:
    "Pedro Américo · Independência ou Morte!, 1888 · Museu Paulista da USP (domínio público)",
  kling:
    "Animação ilustrativa feita com IA a partir do quadro de Pedro Américo (domínio público)",
  friedland:
    "Ernest Meissonier · 1807, Friedland, c. 1875 · Metropolitan Museum of Art (domínio público)",
  ambos:
    "Meissonier · 1807, Friedland (Met, domínio público) · Pedro Américo · Independência ou Morte! (Museu Paulista, domínio público)",
  americo: "Pedro Américo · Autorretrato, 1893 (domínio público)",
  museu1:
    "Museu Paulista (Museu do Ipiranga) · foto de Mike Peel, Wikimedia Commons (CC BY-SA 4.0)",
  museu2:
    "Museu Paulista · foto de Victoria Cardozo de Almeida Braga, Wikimedia Commons (CC BY-SA 4.0)",
};

const FOTO_OK = "saturate(1.02) contrast(1.04)";

// =====================================================================
// PEÇAS COMUNS
// =====================================================================
const Credito: React.FC<{ texto: string; claro?: boolean }> = ({
  texto,
  claro,
}) => (
  <div
    style={{
      position: "absolute",
      left: 28,
      bottom: 18,
      fontFamily: SANS,
      fontSize: 17,
      color: claro ? "rgba(232,234,236,0.6)" : "rgba(29,26,22,0.6)",
      letterSpacing: 0.5,
    }}
  >
    {texto}
  </div>
);

// grão leve que nunca encobre as fotos
const GraoLeve: React.FC<{ forca?: number }> = ({ forca = 0.05 }) => {
  const f = useCurrentFrame();
  const sx = Math.floor(random(`g${Math.floor(f / 2)}`) * 200);
  const sy = Math.floor(random(`h${Math.floor(f / 2)}`) * 200);
  return (
    <AbsoluteFill
      style={{
        opacity: forca,
        backgroundImage:
          "radial-gradient(rgba(0,0,0,0.9) 0.6px, transparent 1.1px), radial-gradient(rgba(255,255,255,0.8) 0.6px, transparent 1.1px)",
        backgroundSize: "5px 5px, 7px 7px",
        backgroundPosition: `${sx}px ${sy}px, ${sy}px ${sx}px`,
        pointerEvents: "none",
      }}
    />
  );
};

// =====================================================================
// ESTILO 1: INVESTIGAÇÃO VISUAL
// =====================================================================
const Painel: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 40%, #23272b 0%, ${PAINEL} 60%, #121416 100%)`,
    }}
  />
);

const Rotulo: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  cor?: string;
  tam?: number;
}> = ({ texto, t, x, y, cor = CINZA, tam = 22 }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: SANS,
        fontSize: tam,
        letterSpacing: 3,
        color: cor,
        opacity: P(t, 0, 8),
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );

const Chamada: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
  w?: number;
  cor?: string;
  centro?: boolean;
}> = ({ texto, t, x, y, tam = 56, w = 1600, cor = CLARO, centro }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: centro ? 0 : x,
        right: centro ? 0 : undefined,
        width: centro ? undefined : w,
        top: y,
        textAlign: centro ? "center" : "left",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: tam,
        lineHeight: 1.15,
        color: cor,
        whiteSpace: "pre-line",
        opacity: P(t, 0, 10),
        transform: `translateY(${(1 - P(t, 0, 12)) * 14}px)`,
      }}
    >
      {texto}
    </div>
  );

// quadro de evidência (foto nítida com moldura fina)
const Evidencia: React.FC<{
  src: string;
  t: number;
  x: number;
  y: number;
  w: number;
  h: number;
  zoom?: [number, number];
  foco?: [number, number];
  dur?: number;
  rotulo?: string;
}> = ({
  src,
  t,
  x,
  y,
  w,
  h,
  zoom = [1, 1.06],
  foco = [50, 50],
  dur = 300,
  rotulo,
}) => {
  if (t < 0) return null;
  const z = interpolate(t, [0, dur], zoom, cl);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: "hidden",
          opacity: P(t, 0, 10),
          outline: "1px solid rgba(232,234,236,0.25)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${foco[0]}% ${foco[1]}%`,
            transform: `scale(${z})`,
            transformOrigin: `${foco[0]}% ${foco[1]}%`,
            filter: FOTO_OK,
          }}
        />
      </div>
      {rotulo ? <Rotulo texto={rotulo} t={t} x={x} y={y - 34} /> : null}
    </>
  );
};

// marca vermelha desenhada (elipse)
const Circulo: React.FC<{
  t: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}> = ({ t, cx, cy, rx, ry }) => {
  const p = interpolate(t, [0, 18], [0, 1], { ...cl, easing: ease });
  if (t < 0) return null;
  const per = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={VERM}
        strokeWidth={6}
        strokeDasharray={per}
        strokeDashoffset={per * (1 - p)}
        transform={`rotate(-8 ${cx} ${cy})`}
      />
    </svg>
  );
};

// etiqueta vermelha com fio (leitura presa a um ponto)
const Leitura: React.FC<{
  t: number;
  x: number;
  y: number;
  texto: string;
  acima?: boolean;
}> = ({ t, x, y, texto, acima = true }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, ${acima ? "-100%" : "0"})`,
        display: "flex",
        flexDirection: acima ? "column" : "column-reverse",
        alignItems: "center",
        opacity: P(t, 0, 8),
      }}
    >
      <div
        style={{
          background: VERM,
          color: "#fff",
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 2,
          padding: "8px 16px",
          whiteSpace: "nowrap",
        }}
      >
        {texto}
      </div>
      <div style={{ width: 3, height: 40 * P(t, 4, 12), background: VERM }} />
    </div>
  );

// coluna de fonte com citação e grifo vermelho
const Fonte: React.FC<{
  t: number;
  x: number;
  y: number;
  w?: number;
  nome: string;
  frase: string;
  grifo?: number;
  destaque?: boolean;
}> = ({ t, x, y, w = 680, nome, frase, grifo = -1, destaque }) => {
  if (t < 0) return null;
  const g = grifo >= 0 ? interpolate(t - grifo, [0, 16], [0, 100], cl) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        borderLeft: `5px solid ${destaque ? VERM : "#5c646b"}`,
        paddingLeft: 24,
        opacity: P(t, 0, 10),
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 21,
          letterSpacing: 2.5,
          color: CINZA,
        }}
      >
        {nome}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 36,
          lineHeight: 1.3,
          color: CLARO,
          marginTop: 8,
        }}
      >
        <span
          style={{
            backgroundImage: `linear-gradient(rgba(200,40,30,0.65), rgba(200,40,30,0.65))`,
            backgroundSize: `${g}% 100%`,
            backgroundRepeat: "no-repeat",
          }}
        >
          {frase}
        </span>
      </div>
    </div>
  );
};

const FimInv: React.FC<{ credito?: string }> = ({ credito }) => (
  <>
    <GraoLeve forca={0.05} />
    {credito ? <Credito texto={credito} claro /> : null}
  </>
);

// =====================================================================
// ESTILO 2: DOSSIÊ PONTILHADO
// =====================================================================
const Pontos: React.FC<{
  cor?: string;
  passo?: number;
  ang?: number;
  r?: number;
  mascara?: string;
  op?: number;
}> = ({
  cor = "rgba(200,40,30,0.55)",
  passo = 22,
  ang = 15,
  r = 5,
  mascara = "radial-gradient(ellipse at center, transparent 48%, black 96%)",
  op = 1,
}) => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      opacity: op,
      maskImage: mascara,
      WebkitMaskImage: mascara,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: -400,
        backgroundImage: `radial-gradient(circle, ${cor} ${r}px, transparent ${r + 0.7}px)`,
        backgroundSize: `${passo}px ${passo}px`,
        transform: `rotate(${ang}deg)`,
      }}
    />
  </AbsoluteFill>
);

const Papel: React.FC<{ pontos?: boolean }> = ({ pontos = true }) => (
  <>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 40% 35%, #f5ebd3 0%, ${CREME} 55%, #e2d2ae 100%)`,
      }}
    />
    {pontos ? <Pontos /> : null}
  </>
);

const PapelPorCima: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(80,50,20,0.3) 100%), linear-gradient(90deg, rgba(0,0,0,0) 49.7%, rgba(80,50,20,0.1) 50%, rgba(0,0,0,0) 50.3%)",
        mixBlendMode: "multiply",
        pointerEvents: "none",
      }}
    />
    <GraoLeve forca={0.07} />
  </>
);

// manchete pesada com sombra vermelha desalinhada, entrando com corte
const Manchete: React.FC<{
  texto: string;
  t: number;
  x?: number;
  y: number;
  tam?: number;
  centro?: boolean;
  cor?: string;
  sombra?: string;
}> = ({
  texto,
  t,
  x = 90,
  y,
  tam = 110,
  centro,
  cor = TINTA,
  sombra = VERM,
}) => {
  if (t < 0) return null;
  const p = P(t, 0, 16);
  const base: React.CSSProperties = {
    fontFamily: JORNAL,
    fontWeight: 900,
    fontSize: tam,
    lineHeight: 0.98,
    whiteSpace: "pre",
    textAlign: centro ? "center" : "left",
  };
  return (
    <div
      style={{
        position: "absolute",
        left: centro ? 0 : x,
        right: centro ? 0 : undefined,
        top: y,
      }}
    >
      <div
        style={{
          ...base,
          position: "absolute",
          left: 7,
          right: centro ? -7 : undefined,
          top: 6,
          color: sombra,
          opacity: 0.85 * p,
        }}
      >
        {texto}
      </div>
      <div
        style={{
          ...base,
          position: "relative",
          color: cor,
          clipPath: `inset(0 ${100 - p * 100}% 0 0)`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

const Ficha: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
}> = ({ texto, t, x, y, tam = 28 }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: tam,
        color: TINTA,
        letterSpacing: 2,
        opacity: P(t, 0, 8),
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );

// legenda tipo "telop": caixa clara, borda preta, palavra-chave em amarelo
const Telop: React.FC<{
  t: number;
  x: number;
  y: number;
  antes: string;
  chave?: string;
  depois?: string;
  tam?: number;
}> = ({ t, x, y, antes, chave, depois, tam = 42 }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: tam,
        color: TINTA,
        background: "#fff6df",
        border: `4px solid ${TINTA}`,
        boxShadow: `6px 6px 0 ${TINTA}`,
        padding: "12px 24px",
        opacity: P(t, 0, 6),
        transform: `translateX(${(1 - P(t, 0, 10)) * -40}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {antes}
      {chave ? (
        <span style={{ background: "#f2c230", padding: "0 8px" }}>{chave}</span>
      ) : null}
      {depois}
    </div>
  );

// carimbo que bate (cresce, trava e treme o papel)
const CarimboP: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
  rot?: number;
}> = ({ texto, t, x, y, tam = 90, rot = -8 }) => {
  if (t < 0) return null;
  const bate = interpolate(t, [0, 7], [2.1, 1], { ...cl, easing: ease });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${bate})`,
        border: `10px double ${VERM}`,
        borderRadius: 16,
        padding: "10px 36px",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: tam,
        color: VERM,
        opacity: 0.92 * P(t, 0, 3),
        letterSpacing: 3,
        whiteSpace: "nowrap",
        mixBlendMode: "multiply",
      }}
    >
      {texto}
    </div>
  );
};

// tremida do papel quando um carimbo bate
const tremor = (t: number, batidas: number[]) => {
  for (const b of batidas) {
    const d = t - b;
    if (d >= 7 && d < 15) return Math.sin(d * 3.1) * 6 * (1 - (d - 7) / 8);
  }
  return 0;
};

// foto impressa: nítida, colorida, com moldura preta e sombra chapada
const Impressa: React.FC<{
  src: string;
  t: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  zoom?: [number, number];
  foco?: [number, number];
  dur?: number;
}> = ({
  src,
  t,
  x,
  y,
  w,
  h,
  rot = 2,
  zoom = [1, 1.06],
  foco = [50, 50],
  dur = 300,
}) => {
  if (t < 0) return null;
  const z = interpolate(t, [0, dur], zoom, cl);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) translateY(${(1 - P(t, 0, 14)) * 70}px)`,
        opacity: P(t, 0, 8),
        background: "#fff8e8",
        padding: 12,
        boxSizing: "border-box",
        border: `4px solid ${TINTA}`,
        boxShadow: `8px 10px 0 ${TINTA}`,
      }}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${foco[0]}% ${foco[1]}%`,
            transform: `scale(${z})`,
            transformOrigin: `${foco[0]}% ${foco[1]}%`,
            filter: FOTO_OK,
          }}
        />
      </div>
    </div>
  );
};

const FimPap: React.FC<{ credito?: string }> = ({ credito }) => (
  <>
    <PapelPorCima />
    {credito ? <Credito texto={credito} /> : null}
  </>
);

// =====================================================================
// QUADRO EM CAMADAS (profundidade) E LUPA
// =====================================================================
type Chave = [number, number, number, number];
const AR_QUADRO = 3840 / 2054;
const CAMADAS: {
  src: string;
  b: [number, number, number, number];
  d: number;
}[] = [
  { src: "camada_pedro.png", b: [0.1396, 0.1838, 0.4808, 0.5693], d: 0.45 },
  { src: "camada_cavalaria.png", b: [0.37, 0.4813, 0.95, 0.9494], d: 1 },
  { src: "camada_carro.png", b: [0.0, 0.4299, 0.2296, 1.0], d: 1.15 },
];
const Quadro3D: React.FC<{
  t: number;
  chaves: Chave[];
  dur: number;
  forca?: number;
}> = ({ t, chaves, dur, forca = 1 }) => {
  const fr = chaves.map((c) => c[0]);
  const v = (i: number) =>
    chaves.length === 1
      ? chaves[0][i]
      : interpolate(
          t,
          fr,
          chaves.map((c) => c[i]),
          { ...cl, easing: ease },
        );
  const fx = v(1);
  const fy = v(2);
  const s = v(3);
  const baseW = Math.max(1920, 1080 * AR_QUADRO) * 1.04;
  const W = baseW * s;
  const H = (baseW / AR_QUADRO) * s;
  const left = Math.min(0, Math.max(1920 - W, 960 - fx * W));
  const top = Math.min(0, Math.max(1080 - H, 540 - fy * H));
  const u = interpolate(t, [0, dur], [0, 1], cl);
  const k = 1 - 0.01 * u * forca;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: PAINEL }}>
      <Img
        src={staticFile(IMG("q2400.jpg"))}
        style={{
          position: "absolute",
          left: 960 + (left - 960) * k,
          top: 540 + (top - 540) * k,
          width: W * k,
          height: H * k,
          filter: FOTO_OK,
        }}
      />
      {CAMADAS.map((c) => {
        const ze = 1 + c.d * 0.05 * u * forca;
        const dx = -c.d * 26 * u * forca;
        return (
          <Img
            key={c.src}
            src={staticFile(IMG(c.src))}
            style={{
              position: "absolute",
              left: 960 + (left + c.b[0] * W - 960) * ze + dx,
              top: 540 + (top + c.b[1] * H - 540) * ze,
              width: (c.b[2] - c.b[0]) * W * ze,
              height: (c.b[3] - c.b[1]) * H * ze,
              filter: `${FOTO_OK} drop-shadow(0 ${10 * c.d}px ${18 * c.d}px rgba(0,0,0,0.35))`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Lupa: React.FC<{
  src: string;
  x0: number;
  y0: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  r: number;
  m?: number;
}> = ({ src, x0, y0, w, h, cx, cy, r, m = 2.5 }) => (
  <div
    style={{
      position: "absolute",
      left: cx - r,
      top: cy - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      overflow: "hidden",
      boxShadow: `8px 10px 0 ${TINTA}`,
      border: `8px solid ${TINTA}`,
      boxSizing: "border-box",
    }}
  >
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: r - (cx - x0) * m,
        top: r - (cy - y0) * m,
        width: w * m,
        height: h * m,
        filter: FOTO_OK,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        background:
          "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 30%)",
      }}
    />
  </div>
);

// =====================================================================
// CENAS
// =====================================================================

// ---------- C0: gancho — clipe do Kling + quadro em camadas (pontilhado por cima) ----------
const C0Gancho: React.FC<C> = ({ t }) => {
  const clipe = t < 160;
  const someClipe = interpolate(t, [146, 160], [1, 0], cl);
  const tr = tremor(t, [330]);
  return (
    <AbsoluteFill style={{ transform: `translate(${tr}px, ${tr / 2}px)` }}>
      <Quadro3D
        t={t - 150}
        dur={275}
        forca={1.4}
        chaves={[
          [0, 0.5, 0.5, 1.0],
          [140, 0.44, 0.42, 1.3],
          [275, 0.4, 0.36, 1.6],
        ]}
      />
      {clipe ? (
        <AbsoluteFill style={{ opacity: someClipe }}>
          <OffthreadVideo
            src={staticFile(IMG("kling1.mp4"))}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}
      {/* faixa de papel no topo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 270,
          background: CREME,
          borderBottom: `5px solid ${TINTA}`,
          transform: `translateY(${(1 - P(t, 0, 12)) * -280}px)`,
        }}
      >
        <Pontos mascara="linear-gradient(90deg, transparent 55%, black 100%)" />
        <Ficha
          texto={"CASO Nº 1822 · EXIBIÇÃO 1"}
          t={t - 4}
          x={90}
          y={30}
          tam={26}
        />
        <Manchete
          texto={"O QUADRO MAIS FAMOSO\nDA INDEPENDÊNCIA"}
          t={t - 8}
          y={72}
          tam={84}
        />
      </div>
      <Telop t={t - 164} x={90} y={720} antes="pintado na " chave="Itália" />
      <Telop
        t={t - 205}
        x={90}
        y={815}
        antes=""
        chave="66 anos"
        depois=" depois do grito"
      />
      <CarimboP
        texto={"NÃO É UM REGISTRO DO FATO"}
        t={t - 330}
        x={1300}
        y={900}
        tam={58}
        rot={-6}
      />
      <GraoLeve forca={0.04} />
      <Credito texto={clipe ? CRED.kling : CRED.quadro} claro />
    </AbsoluteFill>
  );
};

// ---------- C1: busca (pontilhado) ----------
const C1Busca: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Ficha
      texto={"no meu histórico de busca de hoje:"}
      t={t}
      x={260}
      y={330}
      tam={34}
    />
    <div
      style={{
        position: "absolute",
        left: 260,
        right: 260,
        top: 410,
        height: 120,
        background: "#fff8e8",
        border: `5px solid ${TINTA}`,
        boxShadow: `10px 10px 0 ${TINTA}`,
        opacity: P(t, 0, 8),
        transform: `scale(${0.94 + 0.06 * P(t, 0, 12)})`,
        display: "flex",
        alignItems: "center",
        paddingLeft: 50,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 46,
        color: TINTA,
      }}
    >
      <span style={{ marginRight: 26, fontSize: 44 }}>🔍</span>
      <Digita
        texto={"a verdade por trás do grito do ipiranga"}
        t={t - 70}
        vel={1.5}
        cursor
      />
    </div>
    <FimPap />
  </AbsoluteFill>
);

// ---------- C2: 7 de setembro, o caminho (mapa real de 1877 + rota) ----------
// Mapa: Eduardo Rensburg, "Mappa da Região Principal da Provincia de S. Paulo", 1877 (CC0).
const MAPA_W = 3840;
const MAPA_H = 3264;
// pontos medidos num recorte do mapa (x 8–45 %, y 25–55 %, escala 0,9854)
const mp = (cx: number, cy: number): [number, number] => [
  (0.08 * MAPA_W + cx / 0.9854) / MAPA_W,
  (0.25 * MAPA_H + cy / 0.9854) / MAPA_H,
];
const ROTA: [number, number][] = [
  [1070, 795],
  [1045, 748],
  [1078, 708],
  [1128, 690],
  [1118, 650],
  [1062, 622],
  [995, 596],
  [940, 560],
  [905, 532],
].map(([x, y]) => mp(x, y));
const SANTOS = mp(1070, 795);
const IPIRANGA = mp(905, 532);
const SPAULO = mp(875, 512);
const C2Data: React.FC<C> = ({ t }) => {
  // câmera: mapa inteiro -> região de Santos e São Paulo, seguindo a rota
  const s = interpolate(t, [0, 110, 260, 415], [1.0, 2.6, 3.1, 3.25], { ...cl, easing: ease });
  const fx = interpolate(t, [0, 110, 260, 415], [0.5, 0.345, 0.33, 0.335], { ...cl, easing: ease });
  const fy = interpolate(t, [0, 110, 260, 415], [0.42, 0.47, 0.44, 0.44], { ...cl, easing: ease });
  const W = 1920 * s;
  const H = W * (MAPA_H / MAPA_W);
  const left = Math.min(0, Math.max(1920 - W, 960 - fx * W));
  const top = Math.min(0, Math.max(1080 - H, 540 - fy * H));
  const tela = ([x, y]: [number, number]): [number, number] => [left + x * W, top + y * H];
  const pts = ROTA.map(tela);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  let comp = 0;
  for (let i = 1; i < pts.length; i++) comp += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const trilha = interpolate(t, [140, 255], [0, 1], { ...cl, easing: ease });
  const [sx, sy] = tela(SANTOS);
  const [ix, iy] = tela(IPIRANGA);
  const [px, py] = tela(SPAULO);
  // ponta da rota
  let resto = comp * trilha;
  let ponta = pts[0];
  for (let i = 1; i < pts.length && resto > 0; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const k = Math.min(1, resto / seg);
    ponta = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    resto -= seg;
  }
  const cartas = (ini: number, de: [number, number]) => {
    const p = interpolate(t, [ini, ini + 30], [0, 1], { ...cl, easing: ease });
    const x = de[0] + (ix - de[0]) * p;
    const y = de[1] + (iy - de[1]) * p;
    return { p, x, y };
  };
  const rio = cartas(330, [1980, 300]);
  const lis = cartas(385, [1980, 1000]);
  return (
    <AbsoluteFill style={{ background: "#e9e3d3" }}>
      <Img
        src={staticFile(IMG("mapas/mapa1877.jpg"))}
        style={{ position: "absolute", left, top, width: W, height: H, filter: "contrast(1.08) sepia(0.15)" }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={d} stroke="rgba(0,0,0,0.25)" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={comp} strokeDashoffset={comp * (1 - trilha)} transform="translate(3 4)" />
        <path d={d} stroke={VERM} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={comp} strokeDashoffset={comp * (1 - trilha)} />
        {t >= 140 ? <circle cx={ponta[0]} cy={ponta[1]} r={13} fill={VERM} stroke="#fff" strokeWidth={4} /> : null}
        <circle cx={sx} cy={sy} r={16} fill="none" stroke={VERM} strokeWidth={5} opacity={P(t, 120, 130)} />
        <circle cx={px} cy={py} r={18} fill="none" stroke={TINTA} strokeWidth={5} opacity={P(t, 165, 175)} />
        <circle cx={ix} cy={iy} r={22 + 6 * Math.sin(t / 5) * P(t, 255, 262)} fill="none" stroke={VERM} strokeWidth={6} opacity={P(t, 250, 258)} />
        {[rio, lis].map((c, i) =>
          c.p > 0 ? (
            <line key={i} x1={i ? 1980 : 1980} y1={i ? 1000 : 300} x2={c.x} y2={c.y} stroke={TINTA} strokeWidth={5} strokeDasharray="16 12" />
          ) : null,
        )}
      </svg>
      <Leitura t={t - 125} x={sx} y={sy + 22} texto="SANTOS" acima={false} />
      <Leitura t={t - 172} x={px - 10} y={py - 24} texto="SÃO PAULO" />
      <Leitura t={t - 258} x={ix + 210} y={iy + 30} texto="RIACHO DO IPIRANGA" acima={false} />
      {rio.p > 0.9 ? <Telop t={t - 360} x={1300} y={240} antes="cartas do " chave="Rio de Janeiro" tam={32} /> : null}
      {lis.p > 0.9 ? <Telop t={t - 415} x={1300} y={880} antes="cartas de " chave="Lisboa" tam={32} /> : null}
      {/* data, estilo investigação */}
      <div style={{ position: "absolute", left: 60, top: 50, background: "rgba(27,30,33,0.9)", padding: "18px 30px 22px", opacity: P(t, 0, 10) }}>
        <div style={{ fontFamily: SANS, fontSize: 20, letterSpacing: 3, color: CINZA }}>DATA</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 76, color: CLARO, lineHeight: 1 }}>7 SET 1822</div>
      </div>
      <GraoLeve forca={0.04} />
      <Credito texto={"Mapa da Província de S. Paulo, 1877 · Eduardo Rensburg (CC0) · rota ilustrativa pelo caminho de Santos"} />
    </AbsoluteFill>
  );
};

// ---------- C3: o relato do padre Belchior (investigação) ----------
const Carta: React.FC<{
  t: number;
  x: number;
  y: number;
  rot: number;
  amassa?: number;
  titulo: string;
}> = ({ t, x, y, rot, amassa = 0, titulo }) => {
  if (t < 0) return null;
  const a = amassa;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 380,
        height: 490,
        transform: `translate(-50%,-50%) rotate(${rot + a * 24}deg) scale(${1 - a * 0.55}, ${1 - a * 0.68}) translateY(${(1 - P(t, 0, 14)) * 60}px)`,
        opacity: P(t, 0, 10),
        background: `linear-gradient(${125 + a * 60}deg, #efe4c8 0%, #e2d4b0 ${40 - a * 20}%, #efe4c8 ${60 - a * 20}%, #d8c79f 100%)`,
        boxShadow: "0 20px 40px rgba(0,0,0,0.55)",
        padding: "40px 36px",
        boxSizing: "border-box",
        borderRadius: a * 40,
      }}
    >
      <div
        style={{
          fontFamily: MAQUINA,
          fontSize: 21,
          fontWeight: 700,
          color: TINTA,
          letterSpacing: 2,
        }}
      >
        {titulo}
      </div>
      <svg width={310} height={360} style={{ marginTop: 16 }}>
        {Array.from({ length: 11 }).map((_, i) => (
          <path
            key={i}
            d={`M 0 ${20 + i * 30} q 40 ${-6 + (i % 3) * 3} 75 0 t 75 0 t 75 0 t ${i % 4 === 3 ? 30 : 80} 0`}
            stroke="#3a2d20"
            strokeWidth={2.2}
            fill="none"
            opacity={0.7}
          />
        ))}
      </svg>
    </div>
  );
};
const C3Belchior: React.FC<C> = ({ t }) => {
  const amassa = interpolate(t, [274, 296], [0, 1], { ...cl, easing: ease });
  return (
    <AbsoluteFill>
      <Painel />
      <Rotulo texto={"FONTE 1 · TESTEMUNHA OCULAR"} t={t} x={90} y={80} />
      <Chamada
        texto={"Padre Belchior\nPinheiro de Oliveira"}
        t={t}
        x={90}
        y={115}
        tam={58}
      />
      <Rotulo
        texto={"viajava com D. Pedro · deixou o relato"}
        t={t - 20}
        x={90}
        y={265}
        tam={22}
      />
      <Carta
        t={t - 40}
        x={1330}
        y={560}
        rot={-6}
        titulo="RIO DE JANEIRO"
        amassa={amassa}
      />
      <Carta
        t={t - 70}
        x={1590}
        y={600}
        rot={5}
        titulo="LISBOA"
        amassa={interpolate(t, [284, 306], [0, 1], { ...cl, easing: ease })}
      />
      <Fonte
        t={t - 190}
        x={90}
        y={360}
        w={880}
        nome="O QUE ELE CONTA"
        frase="leu as cartas"
      />
      <Fonte t={t - 232} x={90} y={485} w={880} nome="" frase="ficou furioso" />
      <Fonte
        t={t - 272}
        x={90}
        y={600}
        w={880}
        nome=""
        frase="amassou os papéis"
        grifo={0}
        destaque
      />
      <Fonte
        t={t - 325}
        x={90}
        y={715}
        w={880}
        nome=""
        frase="decidiu ali mesmo"
      />
      <Chamada
        texto={"→ A SEPARAÇÃO DE PORTUGAL NÃO PODIA ESPERAR"}
        t={t - 380}
        x={90}
        y={870}
        tam={36}
        cor={VERM}
      />
      <FimInv />
    </AbsoluteFill>
  );
};

// ---------- C4: olhe para o quadro (camadas + leituras vermelhas) ----------
const C4Olhe: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Quadro3D
      t={t}
      dur={250}
      forca={1.2}
      chaves={[
        [0, 0.5, 0.5, 1.0],
        [60, 0.5, 0.5, 1.02],
        [110, 0.43, 0.42, 1.9],
        [160, 0.42, 0.33, 2.3],
        [205, 0.65, 0.55, 1.7],
        [250, 0.68, 0.58, 1.8],
      ]}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(18,20,22,0.75) 0%, rgba(18,20,22,0) 28%)",
      }}
    />
    <Rotulo
      texto={"EVIDÊNCIA A · PINTURA DE 1888"}
      t={t}
      x={90}
      y={50}
      cor={CLARO}
    />
    <Chamada texto={"O que o quadro mostra"} t={t - 4} x={90} y={85} tam={54} />
    <Leitura t={t - 88} x={480} y={980} texto="CAVALO IMPONENTE" acima />
    <Leitura t={t - 135} x={960} y={980} texto="ESPADA ERGUIDA" acima />
    <Leitura t={t - 210} x={1440} y={980} texto="UNIFORMES DE GALA" acima />
    <FimInv credito={CRED.quadro} />
  </AbsoluteFill>
);

// ---------- C5: outra versão — a mula (pontilhado + lupa) ----------
const C5Barao: React.FC<C> = ({ t }) => {
  const risco = interpolate(t, [250, 272], [0, 1], cl);
  const w = 980;
  const h = w / AR_QUADRO;
  const x0 = 860;
  const y0 = 120;
  const ax = x0 + 0.445 * w;
  const ay = y0 + 0.43 * h;
  const cx = interpolate(t, [150, 205], [1700, ax], { ...cl, easing: ease });
  const cy = interpolate(t, [150, 205], [1000, ay], { ...cl, easing: ease });
  const pouso = interpolate(t, [195, 210], [1.3, 1], cl);
  const tr = tremor(t, [325]);
  return (
    <AbsoluteFill style={{ transform: `translate(${tr}px, ${tr / 2}px)` }}>
      <Papel />
      <Ficha texto={"CASO Nº 1822 · EXIBIÇÃO 2"} t={t} x={90} y={60} />
      <Manchete texto={"OUTRA\nVERSÃO"} t={t} y={110} tam={120} />
      <Ficha
        texto={"testemunha: guarda de honra,"}
        t={t - 70}
        x={90}
        y={380}
        tam={26}
      />
      <Ficha
        texto={"futuro Barão de Pindamonhangaba"}
        t={t - 80}
        x={90}
        y={418}
        tam={26}
      />
      <Impressa
        src={IMG("q2400.jpg")}
        t={t}
        x={x0 - 16}
        y={y0 - 16}
        w={w + 32}
        h={h + 32}
        rot={0}
        zoom={[1, 1]}
      />
      {t >= 150 ? (
        <Lupa
          src={IMG("q2400.jpg")}
          x0={x0}
          y0={y0}
          w={w}
          h={h}
          cx={cx}
          cy={cy}
          r={160 * pouso}
          m={2.6}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 520,
          opacity: P(t, 215, 225),
        }}
      >
        <div
          style={{
            fontFamily: JORNAL,
            fontWeight: 900,
            fontSize: 62,
            color: TINTA,
            position: "relative",
            display: "inline-block",
          }}
        >
          CAVALO IMPONENTE
          <div
            style={{
              position: "absolute",
              left: -8,
              top: "52%",
              height: 10,
              width: `${risco * 104}%`,
              background: VERM,
              transform: "rotate(-2deg)",
            }}
          />
        </div>
      </div>
      <Telop t={t - 250} x={90} y={640} antes="" chave="besta gateada" />
      <CarimboP
        texto={"ERA UMA MULA"}
        t={t - 325}
        x={1340}
        y={800}
        tam={100}
        rot={-8}
      />
      <Telop
        t={t - 395}
        x={90}
        y={900}
        antes="desmontou por causa de "
        chave="cólicas"
        tam={34}
      />
      <FimPap credito={CRED.quadro} />
    </AbsoluteFill>
  );
};

// ---------- C6: os uniformes (investigação — fontes e relógio) ----------
const C6Uniformes: React.FC<C> = ({ t }) => {
  const linha = interpolate(t, [262, 330], [0, 1], { ...cl, easing: ease });
  const dias = Math.round(85 * linha);
  return (
    <AbsoluteFill>
      <Painel />
      <Chamada texto={"E os uniformes?"} t={t} x={90} y={80} tam={64} />
      <Evidencia
        src={IMG("q2400.jpg")}
        t={t - 10}
        x={90}
        y={240}
        w={760}
        h={400}
        zoom={[2.2, 2.4]}
        foco={[68, 56]}
        dur={380}
        rotulo="EVIDÊNCIA A · A GUARDA NO QUADRO"
      />
      <Fonte
        t={t - 150}
        x={960}
        y={250}
        w={860}
        nome="FONTE 3 · DECRETO DE 1º DE DEZEMBRO DE 1822"
        frase="uniforme de gala da guarda de honra passa a ser obrigatório"
        grifo={30}
        destaque
      />
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          top: 860,
          opacity: P(t, 255, 265),
        }}
      >
        <div style={{ height: 4, background: "#4a5258" }} />
        <div
          style={{
            height: 6,
            marginTop: -5,
            width: `${linha * 100}%`,
            background: VERM,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 24,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 28,
            color: CLARO,
          }}
        >
          7 SET 1822 · O GRITO
        </div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 24,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 28,
            color: CLARO,
            opacity: P(t, 322, 332),
          }}
        >
          1º DEZ 1822 · O DECRETO
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 690,
          textAlign: "center",
          fontFamily: MAQUINA,
          fontWeight: 700,
          fontSize: 120,
          color: VERM,
          opacity: P(t, 262, 270),
        }}
      >
        +{dias} DIAS
      </div>
      <Rotulo
        texto={"QUASE 3 MESES DEPOIS DO GRITO"}
        t={t - 300}
        x={1220}
        y={660}
        cor={CLARO}
      />
      <FimInv credito={CRED.quadro} />
    </AbsoluteFill>
  );
};

// ---------- C7: então... de onde veio essa cena? (pontilhado) ----------
const C7Cena: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Pontos
      cor="rgba(29,26,22,0.18)"
      passo={26}
      ang={45}
      r={7}
      mascara="radial-gradient(circle at 50% 50%, black 0%, transparent 60%)"
    />
    <Manchete texto={"ENTÃO..."} t={t - 4} y={300} tam={90} centro />
    <Manchete
      texto={"DE ONDE VEIO\nESSA CENA?"}
      t={t - 24}
      y={430}
      tam={130}
      centro
    />
    <FimPap />
  </AbsoluteFill>
);

// ---------- C8: o quadro (investigação) ----------
const C8Quadro: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Evidencia
      src={IMG("quadro.jpg")}
      t={t}
      x={160}
      y={130}
      w={1600}
      h={856}
      zoom={[1, 1.04]}
      dur={110}
      rotulo="EVIDÊNCIA A"
    />
    <Circulo t={t - 40} cx={832} cy={430} rx={75} ry={125} />
    <Leitura
      t={t - 30}
      x={960}
      y={1010}
      texto="INDEPENDÊNCIA OU MORTE! · 1888"
      acima
    />
    <FimInv credito={CRED.quadro} />
  </AbsoluteFill>
);

// ---------- C9: Museu Paulista (investigação) ----------
const C9Museu: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Evidencia
      src={IMG("museu1.jpg")}
      t={t}
      x={90}
      y={120}
      w={1140}
      h={760}
      zoom={[1, 1.06]}
      dur={100}
      rotulo="LOCAL · SÃO PAULO"
    />
    <Rotulo texto={"ENCOMENDA"} t={t - 30} x={1300} y={300} />
    <Chamada
      texto={"Salão Nobre do\nMuseu Paulista"}
      t={t - 30}
      x={1300}
      y={335}
      tam={52}
      w={560}
    />
    <FimInv credito={CRED.museu1} />
  </AbsoluteFill>
);

// ---------- C10: Pedro Américo (pontilhado — ficha do autor) ----------
const C10Americo: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    {/* régua de altura atrás do retrato */}
    <div
      style={{
        position: "absolute",
        left: 220,
        top: 120,
        width: 640,
        height: 860,
        opacity: P(t, 0, 10),
      }}
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: i * 100,
            borderTop: `3px solid rgba(29,26,22,0.35)`,
          }}
        />
      ))}
    </div>
    <Impressa
      src={IMG("americo.jpg")}
      t={t}
      x={300}
      y={150}
      w={520}
      h={740}
      rot={-2}
      zoom={[1.02, 1.1]}
      foco={[50, 30]}
      dur={290}
    />
    <Ficha texto={"AUTOR"} t={t - 10} x={960} y={200} />
    <Manchete texto={"PEDRO\nAMÉRICO"} t={t - 20} x={960} y={240} tam={120} />
    <Telop
      t={t - 30}
      x={960}
      y={500}
      antes="pintor "
      chave="paraibano"
      tam={36}
    />
    <Telop
      t={t - 98}
      x={960}
      y={600}
      antes="pintou entre "
      chave="1886 e 1888"
      tam={36}
    />
    <Telop
      t={t - 232}
      x={960}
      y={700}
      antes="em "
      chave="Florença, Itália"
      tam={36}
    />
    <FimPap credito={CRED.americo} />
  </AbsoluteFill>
);

// ---------- C11: a acusação de plágio (pontilhado) ----------
const C11Plagio: React.FC<C> = ({ t }) => {
  const tr = tremor(t, [228]);
  return (
    <AbsoluteFill style={{ transform: `translate(${tr}px, ${tr / 2}px)` }}>
      <Papel />
      <Ficha texto={"CASO Nº 1822 · EXIBIÇÃO 3"} t={t} x={90} y={70} />
      <Manchete texto={"8 DE ABRIL\nDE 1888"} t={t} y={120} tam={130} />
      <Telop t={t - 40} x={90} y={420} antes="a tela é " chave="apresentada" />
      <Telop
        t={t - 160}
        x={90}
        y={540}
        antes="alguns críticos acusam o pintor de..."
      />
      <CarimboP
        texto={"PLÁGIO"}
        t={t - 228}
        x={1320}
        y={760}
        tam={190}
        rot={-9}
      />
      <FimPap />
    </AbsoluteFill>
  );
};

// ---------- C12: lado a lado (investigação) ----------
const Seta: React.FC<{
  t: number;
  x: number;
  y: number;
  w: number;
  rot?: number;
}> = ({ t, x, y, w, rot = -10 }) => {
  const p = interpolate(t, [0, 22], [0, 1], { ...cl, easing: ease });
  if (t < 0) return null;
  return (
    <svg
      width={w + 60}
      height={80}
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(${rot}deg)`,
        overflow: "visible",
      }}
    >
      <line
        x1={w}
        y1={40}
        x2={w - w * p}
        y2={40}
        stroke={VERM}
        strokeWidth={8}
        strokeDasharray="22 12"
        strokeLinecap="round"
      />
      {p > 0.95 ? <polygon points={`0,40 34,18 34,62`} fill={VERM} /> : null}
    </svg>
  );
};
const C12Compara: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Evidencia
      src={IMG("friedland.jpg")}
      t={t}
      x={70}
      y={210}
      w={870}
      h={540}
      dur={290}
      rotulo="EVIDÊNCIA B · MEISSONIER, 1807, FRIEDLAND"
    />
    <Evidencia
      src={IMG("quadro.jpg")}
      t={t - 20}
      x={980}
      y={210}
      w={870}
      h={540}
      dur={290}
      rotulo="EVIDÊNCIA A · PEDRO AMÉRICO, 1888"
    />
    <Chamada texto={"O motivo: a semelhança"} t={t} x={70} y={70} tam={56} />
    <Seta t={t - 222} x={170} y={580} w={600} rot={-6} />
    <Seta t={t - 236} x={1090} y={600} w={600} rot={-8} />
    <Fonte
      t={t - 228}
      x={70}
      y={830}
      w={1780}
      nome="O QUE SE REPETE"
      frase="o líder no alto, à distância · a cavalaria passa em diagonal, saudando com as espadas"
    />
    <FimInv credito={CRED.ambos} />
  </AbsoluteFill>
);

// ---------- C13: o que os pesquisadores concluíram (investigação) ----------
const C13Pesquisa: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Rotulo
      texto={"CONCLUSÃO · PESQUISADORES DO MUSEU PAULISTA"}
      t={t}
      x={90}
      y={80}
    />
    <Chamada
      texto={"O que a pesquisa encontrou"}
      t={t}
      x={90}
      y={115}
      tam={58}
    />
    <Evidencia
      src={IMG("museu1.jpg")}
      t={t - 10}
      x={1240}
      y={300}
      w={600}
      h={600}
      zoom={[1, 1.08]}
      foco={[45, 50]}
      dur={450}
      rotulo="MUSEU PAULISTA"
    />
    <Fonte
      t={t - 130}
      x={90}
      y={340}
      w={1060}
      nome="COMPOSIÇÃO"
      frase="o quadro francês serviu, sim, de modelo geral"
      grifo={20}
      destaque
    />
    <Fonte
      t={t - 230}
      x={90}
      y={560}
      w={1060}
      nome="DETALHES"
      frase="vieram de pinturas francesas e italianas"
    />
    <Fonte
      t={t - 350}
      x={90}
      y={780}
      w={1060}
      nome="CONTEXTO"
      frase="na época, era prática comum entre os pintores acadêmicos"
      grifo={20}
    />
    <FimInv credito={CRED.museu1b} />
  </AbsoluteFill>
);

// ---------- C14: a frase de Pedro Américo (pontilhado) ----------
const C14Citacao: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Impressa
      src={IMG("americo.jpg")}
      t={t}
      x={1380}
      y={180}
      w={400}
      h={560}
      rot={4}
      foco={[50, 28]}
      zoom={[1.05, 1.12]}
      dur={256}
    />
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 150,
        fontFamily: JORNAL,
        fontSize: 240,
        color: VERM,
        opacity: P(t, 100, 110),
        lineHeight: 1,
      }}
    >
      “
    </div>
    <Manchete
      texto={"A REALIDADE INSPIRA,\nMAS NÃO ESCRAVIZA\nO PINTOR."}
      t={t - 126}
      x={180}
      y={300}
      tam={98}
    />
    <Telop
      t={t - 200}
      x={180}
      y={720}
      antes="— Pedro Américo, "
      chave="defendendo o quadro"
      tam={34}
    />
    <FimPap credito={CRED.americo} />
  </AbsoluteFill>
);

// ---------- C15: não é uma fotografia (pontilhado) ----------
const C15Escola: React.FC<C> = ({ t }) => {
  const tr = tremor(t, [100]);
  return (
    <AbsoluteFill style={{ transform: `translate(${tr}px, ${tr / 2}px)` }}>
      <Papel />
      <Ficha texto={"CASO Nº 1822 · CONCLUSÃO"} t={t} x={90} y={60} />
      <Impressa
        src={IMG("quadro.jpg")}
        t={t}
        x={250}
        y={150}
        w={1420}
        h={760}
        rot={-1.5}
        zoom={[1, 1.08]}
        dur={350}
      />
      <Telop
        t={t - 40}
        x={300}
        y={110}
        antes="a cena que "
        chave="aprendemos na escola"
        tam={34}
      />
      <CarimboP
        texto={"NÃO É UMA FOTOGRAFIA DE 1822"}
        t={t - 100}
        x={960}
        y={520}
        tam={70}
        rot={-7}
      />
      <Telop
        t={t - 188}
        x={420}
        y={930}
        antes="é uma "
        chave="pintura de 1888"
        depois=", feita para um monumento"
        tam={32}
      />
      <FimPap credito={CRED.quadro} />
    </AbsoluteFill>
  );
};

// ---------- C16: final (investigação) ----------
const C16Final: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Chamada
      texto={"A independência aconteceu."}
      t={t}
      centro
      x={0}
      y={340}
      tam={76}
    />
    <Chamada
      texto={"Mas a imagem dela\nfoi construída depois."}
      t={t - 90}
      centro
      x={0}
      y={480}
      tam={84}
      cor={VERM}
    />
    <FimInv />
  </AbsoluteFill>
);

// ---------- C17: CTA (pontilhado) ----------
const C17Cta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Manchete
      texto={"E VOCÊ, JÁ\nTINHA REPARADO?"}
      t={t}
      y={260}
      tam={110}
      centro
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 560,
        display: "flex",
        justifyContent: "center",
        gap: 40,
      }}
    >
      {t >= 62 ? (
        <div
          style={{
            fontFamily: MAQUINA,
            fontWeight: 700,
            fontSize: 44,
            background: "#f2c230",
            border: `4px solid ${TINTA}`,
            boxShadow: `6px 6px 0 ${TINTA}`,
            padding: "10px 28px",
            opacity: P(t, 62, 68),
          }}
        >
          COMENTA AÍ
        </div>
      ) : null}
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 690,
        textAlign: "center",
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 36,
        color: TINTA,
        opacity: P(t, 110, 124),
      }}
    >
      <Digita texto={"se inscreve: @historicodebusca"} t={t - 110} vel={1.2} />
    </div>
    <FimPap />
  </AbsoluteFill>
);

const CENAS: [number, React.FC<C>][] = [
  [0, C0Gancho],
  [T.busca, C1Busca],
  [T.data, C2Data],
  [T.belchior, C3Belchior],
  [T.olhe, C4Olhe],
  [T.barao, C5Barao],
  [T.uniformes, C6Uniformes],
  [T.cena, C7Cena],
  [T.quadro, C8Quadro],
  [T.museu, C9Museu],
  [T.americo, C10Americo],
  [T.plagio, C11Plagio],
  [T.compara, C12Compara],
  [T.pesquisa, C13Pesquisa],
  [T.citacao, C14Citacao],
  [T.escola, C15Escola],
  [T.final, C16Final],
  [T.cta, C17Cta],
];

// ---------- efeitos sonoros (todos baixos, sem trilha) ----------
const EFEITOS: [number, string, number][] = [
  [150, "whoosh-slow-soft.wav", 0.35],
  [164, "papel.mp3", 0.25],
  [205, "papel.mp3", 0.25],
  [330, "carimbo.mp3", 0.45],
  [425, "whoosh-medium-soft.wav", 0.3],
  [T.busca + 70, "keyboard-typing-quick-short.wav", 0.18],
  [T.data, "whoosh-medium-soft.wav", 0.3],
  [T.data + 130, "foley-paper-slide.wav", 0.3],
  [T.data + 245, "click-button-soft.wav", 0.35],
  [T.data + 330, "click-button-soft.wav", 0.25],
  [T.data + 385, "click-button-soft.wav", 0.25],
  [T.belchior, "whoosh-medium-soft.wav", 0.3],
  [T.belchior + 40, "foley-paper-slide.wav", 0.3],
  [T.belchior + 70, "foley-paper-slide.wav", 0.25],
  [T.belchior + 274, "papel.mp3", 0.55],
  [T.belchior + 380, "boom-hit-soft.wav", 0.3],
  [T.olhe, "whoosh-slow-soft.wav", 0.35],
  [T.olhe + 88, "click-button-soft.wav", 0.25],
  [T.olhe + 135, "click-button-soft.wav", 0.25],
  [T.olhe + 210, "click-button-soft.wav", 0.25],
  [T.barao, "impact-deep-soft.wav", 0.35],
  [T.barao + 150, "whoosh-slow-soft.wav", 0.3],
  [T.barao + 250, "papel.mp3", 0.25],
  [T.barao + 325, "carimbo.mp3", 0.5],
  [T.uniformes, "whoosh-medium-soft.wav", 0.3],
  [T.uniformes + 150, "props-page-turn.wav", 0.35],
  [T.uniformes + 262, "relogio.mp3", 0.3],
  [T.uniformes + 300, "boom-hit-soft.wav", 0.3],
  [T.cena, "boom-hit-soft.wav", 0.4],
  [T.quadro, "whoosh-slow-soft.wav", 0.3],
  [T.museu, "whoosh-medium-soft.wav", 0.25],
  [T.americo, "foley-paper-slide.wav", 0.3],
  [T.americo + 98, "papel.mp3", 0.22],
  [T.americo + 232, "papel.mp3", 0.22],
  [T.plagio, "props-page-turn.wav", 0.35],
  [T.plagio + 228, "carimbo.mp3", 0.55],
  [T.plagio + 228, "boom-hit-soft.wav", 0.35],
  [T.compara, "foley-paper-slide.wav", 0.3],
  [T.compara + 20, "foley-paper-slide.wav", 0.25],
  [T.compara + 222, "whoosh-medium-soft.wav", 0.25],
  [T.pesquisa, "whoosh-medium-soft.wav", 0.25],
  [T.pesquisa + 130, "click-button-soft.wav", 0.25],
  [T.pesquisa + 230, "click-button-soft.wav", 0.25],
  [T.pesquisa + 350, "click-button-soft.wav", 0.25],
  [T.citacao, "whoosh-slow-soft.wav", 0.3],
  [T.escola, "foley-paper-slide.wav", 0.3],
  [T.escola + 100, "carimbo.mp3", 0.5],
  [T.final, "boom-hit-soft.wav", 0.35],
  [T.final + 90, "impact-deep-soft.wav", 0.3],
  [T.cta, "whoosh-medium-soft.wav", 0.25],
];

const TRANS = 12;

export const VideoGritoIpiranga: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = CENAS.reduce((acc, [ini], i) => (frame >= ini ? i : acc), 0);
  const [ini, Comp] = CENAS[idx];
  const tt = frame - ini;
  const emTransicao = idx > 0 && tt < TRANS;
  const [iniAnt, Ant] = emTransicao ? CENAS[idx - 1] : [0, null];
  const p = interpolate(tt, [0, TRANS], [0, 1], { ...cl, easing: ease });
  return (
    <AbsoluteFill style={{ background: PAINEL }}>
      {emTransicao && Ant ? (
        <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * p})` }}>
          <Ant t={frame - iniAnt} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill
        style={{
          opacity: emTransicao ? p : 1,
          transform: emTransicao ? `scale(${1.03 - 0.03 * p})` : undefined,
        }}
      >
        <Comp t={tt} />
      </AbsoluteFill>
      <Audio src={staticFile(IMG("narracao.mp3"))} />
      {EFEITOS.map(([f, arq, vol], i) => (
        <Sequence key={i} from={f} durationInFrames={180} layout="none">
          <Audio src={staticFile(SFX(arq))} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------- capa (pontilhado + quadro nítido) ----------
export const CapaGritoIpiranga: React.FC = () => (
  <AbsoluteFill style={{ background: CREME }}>
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(IMG("quadro.jpg"))}
        style={{
          position: "absolute",
          width: 1280 * 1.9,
          left: -1280 * 1.9 * 0.42 + 980,
          top: -230,
          filter: FOTO_OK,
        }}
      />
    </AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 640,
        background: CREME,
        borderRight: `6px solid ${TINTA}`,
      }}
    >
      <Pontos mascara="linear-gradient(0deg, black 0%, transparent 60%)" />
    </div>
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 60,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 24,
        color: TINTA,
        letterSpacing: 2,
      }}
    >
      CASO Nº 1822
    </div>
    <div style={{ position: "absolute", left: 48, top: 110 }}>
      {[VERM, TINTA].map((c, i) => (
        <div
          key={i}
          style={{
            position: i ? "relative" : "absolute",
            left: i ? 0 : 6,
            top: i ? 0 : 5,
            fontFamily: JORNAL,
            fontWeight: 900,
            fontSize: 70,
            lineHeight: 1.02,
            color: c,
            whiteSpace: "pre",
          }}
        >
          {"A VERDADE\nPOR TRÁS DO\nGRITO DO\nIPIRANGA"}
        </div>
      ))}
    </div>
    <div
      style={{
        position: "absolute",
        left: 980,
        top: 560,
        transform: "translate(-50%,-50%) rotate(-8deg)",
        border: `9px double ${VERM}`,
        borderRadius: 14,
        padding: "6px 28px",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: 66,
        color: VERM,
        background: "rgba(243,236,218,0.88)",
        whiteSpace: "nowrap",
      }}
    >
      ERA UMA MULA?
    </div>
  </AbsoluteFill>
);
