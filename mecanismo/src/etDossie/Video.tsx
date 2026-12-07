import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  Easing,
} from "remotion";
import falaJson from "./fala.json";
import { JORNAL } from "../fonts";

// ET de Varginha: o que o Exército escreveu — documentário de arquivo, 1920×1080.
// Canal @historicodebusca. Páginas do pedido de arquivamento do IPM 18/97 (ato oficial,
// sem direito autoral) + fotos do Wikimedia Commons com crédito + inserções 2D em sépia.

type Pal = { w: string; f: number };
const FALA = falaJson as Pal[];
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9']/g, "");
const Tw = (w: string, n = 1) => {
  let c = 0;
  for (const p of FALA) if (norm(p.w) === norm(w) && ++c === n) return p.f;
  throw new Error("palavra não achada: " + w + " " + n);
};

export const T = {
  inicio: 0,
  papeis: Tw("papeis") - 4,
  imagina: Tw("imagina"),
  vinte: Tw("vinte") - 6,
  bairro: Tw("bairro") - 6,
  param: Tw("param"),
  perto: Tw("perto") - 4,
  elas: Tw("elas"),
  poucos: Tw("poucos") - 10,
  caminhoes: Tw("caminhoes", 1),
  bombeiros: Tw("bombeiros"),
  capturada: Tw("capturada"),
  outra: Tw("outra") - 4,
  estados: Tw("estados"),
  semanas: Tw("semanas") - 6,
  ligam: Tw("ligam"),
  necropsia: Tw("necropsia"),
  vira: Tw("vira") - 10,
  militares: Tw("militares", 1),
  cita: Tw("cita"),
  reage: Tw("reage") - 46,
  em1997: Tw("1997", 1) - 16,
  numero: Tw("numero"),
  alvo: Tw("alvo") - 8,
  livro3: Tw("livro", 3),
  fatos: Tw("fatos", 1),
  responder: Tw("responder") - 8,
  escalas: Tw("escalas"),
  horarios: Tw("horarios"),
  itinerarios: Tw("itinerarios"),
  dezenas: Tw("dezenas"),
  aparece: Tw("aparece") - 14,
  naquele: Tw("naquele"),
  manutencao: Tw("manutencao"),
  ninguem: Tw("ninguem", 1),
  criatura3: Tw("criatura", 3) - 8,
  morador: Tw("morador", 1),
  promotor: Tw("promotor") - 6,
  reprovavel: Tw("reprovavel"),
  crime: Tw("crime"),
  arquivado: Tw("arquivado"),
  gaveta: Tw("gaveta"),
  ficou: Tw("ficou") - 4,
  superior: Tw("superior"),
  seiscentas: Tw("seiscentas"),
  fechou: Tw("fechou") - 30,
  ufologos3: Tw("ufologos", 3),
  primeiro: Tw("primeiro") - 10,
  acredita: Tw("acredita", 1),
  varginhaQ: Tw("esperou") - 62,
  caixa: Tw("caixa"),
  ponto: Tw("ponto"),
  memorial: Tw("memorial"),
  fim: Tw("fim") - 6,
  quem: Tw("quem", 1),
  cta: Tw("comenta") - 112,
  siga: Tw("siga"),
  final: FALA[FALA.length - 1].f + 30,
};
export const DURACAO_ET_DOSSIE = T.final + 60;

// ---------- cores e letras ----------
export const MESA = "#15221f";
export const PAPEL = "#efe6d0";
export const SEPIA_C = "#cdb98f";
export const SEPIA_E = "#3a2d20";
export const TINTA = "#1b1712";
export const VERMELHO = "#c42a1f";
export const MAQUINA = '"Courier New", Courier, monospace';
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.33, 0, 0.2, 1);
export const P = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { ...cl, easing: ease });
export const h = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- mesa, grão e vinheta ----------
export const Mesa: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 45%, #22342f 0%, ${MESA} 55%, #0b1311 100%)`,
    }}
  />
);
export const Grao: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 9;
  return (
    <AbsoluteFill
      style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.35 }}
    >
      <svg width={1920} height={1080}>
        <filter id={`g${seed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={seed}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1920} height={1080} filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
export const Vinheta: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
    }}
  />
);

// ---------- texto de máquina de escrever ----------
export const Digita: React.FC<{
  texto: string;
  t: number;
  vel?: number;
  cursor?: boolean;
}> = ({ texto, t, vel = 1.4, cursor = false }) => {
  const n = Math.max(0, Math.min(texto.length, Math.floor(t * vel)));
  return (
    <>
      {texto.slice(0, n)}
      {cursor && n < texto.length && Math.floor(t / 8) % 2 === 0 ? "▌" : ""}
      <span style={{ opacity: 0 }}>{texto.slice(n)}</span>
    </>
  );
};

// etiqueta de papel datilografada
export const Etiqueta: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
  rot?: number;
  cor?: string;
}> = ({ texto, t, x, y, tam = 34, rot = -1.5, cor = PAPEL }) => {
  if (t < 0) return null;
  const o = P(t, 0, 4);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) translateY(${(1 - o) * 14}px)`,
        opacity: o,
        background: cor,
        padding: `${tam * 0.32}px ${tam * 0.6}px`,
        boxShadow: "0 8px 18px rgba(0,0,0,0.45)",
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: tam,
        letterSpacing: tam * 0.06,
        color: TINTA,
        whiteSpace: "pre",
        lineHeight: 1.25,
      }}
    >
      <Digita texto={texto} t={t} vel={1.6} />
    </div>
  );
};

// carimbo vermelho
export const Carimbo: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
  rot?: number;
}> = ({ texto, t, x, y, tam = 56, rot = -8 }) => {
  if (t < 0) return null;
  const s = interpolate(t, [0, 5], [1.7, 1], {
    ...cl,
    easing: Easing.out(Easing.cubic),
  });
  const o = interpolate(t, [0, 3], [0, 0.88], cl);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
        opacity: o,
        color: VERMELHO,
        border: `${tam * 0.09}px solid ${VERMELHO}`,
        outline: `${tam * 0.04}px solid ${VERMELHO}`,
        outlineOffset: tam * 0.08,
        padding: `${tam * 0.12}px ${tam * 0.4}px`,
        fontFamily: MAQUINA,
        fontWeight: 900,
        fontSize: tam,
        letterSpacing: tam * 0.08,
        whiteSpace: "pre",
        textAlign: "center",
        lineHeight: 1.1,
        mixBlendMode: "multiply",
      }}
    >
      {texto}
    </div>
  );
};

// crédito de foto/documento no canto
export const Credito: React.FC<{ texto: string }> = ({ texto }) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      bottom: 28,
      fontFamily: MAQUINA,
      fontSize: 20,
      color: "rgba(239,230,208,0.75)",
      textShadow: "0 1px 3px #000",
    }}
  >
    {texto}
  </div>
);

// ---------- foto em moldura branca, com movimento de câmera ----------
export const Foto: React.FC<{
  src: string;
  t: number;
  dur: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rot?: number;
  zoom?: [number, number];
  pan?: [number, number, number, number];
  sepia?: number;
}> = ({
  src,
  t,
  dur,
  x = 960,
  y = 520,
  w = 1500,
  h: hh = 860,
  rot = -1.2,
  zoom = [1.04, 1.16],
  pan = [0, 0, -2, -1],
  sepia = 0.35,
}) => {
  const u = interpolate(t, [0, dur], [0, 1], cl);
  const z = zoom[0] + (zoom[1] - zoom[0]) * u;
  const px = pan[0] + (pan[2] - pan[0]) * u;
  const py = pan[1] + (pan[3] - pan[1]) * u;
  const entra = P(t, 0, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: hh,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.96 + 0.04 * entra})`,
        opacity: entra,
        background: "#f4efe3",
        padding: 18,
        boxSizing: "border-box",
        boxShadow: "0 24px 50px rgba(0,0,0,0.6)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${z}) translate(${px}%, ${py}%)`,
            filter: `sepia(${sepia}) contrast(1.06) saturate(0.85)`,
          }}
        />
      </div>
    </div>
  );
};

// ---------- página do inquérito com câmera, círculos e tarjas ----------
const PAGS: Record<number, [number, number]> = {
  1: [1200, 2339],
  2: [1186, 2317],
  3: [1189, 2319],
};
type Ret = [number, number, number, number];
const TARJAS_P2: Ret[] = [
  [995, 1152, 1102, 1196],
  [150, 1216, 1102, 1260],
  [150, 1279, 1102, 1321],
  [150, 1344, 622, 1385],
];
type Marca = { r: Ret; ini: number; tipo?: "circulo" | "sublinha" };

const circuloPath = (r: Ret, seed: number) => {
  const cx = (r[0] + r[2]) / 2;
  const cy = (r[1] + r[3]) / 2;
  const rx = (r[2] - r[0]) / 2 + 34;
  const ry = (r[3] - r[1]) / 2 + 26;
  const pts: string[] = [];
  const N = 46;
  for (let i = 0; i <= N; i++) {
    const a = -2.6 + (i / N) * Math.PI * 2.15;
    const k = 1 + 0.05 * Math.sin(i * 0.9 + seed) + (i / N) * 0.07;
    pts.push(
      `${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`,
    );
  }
  return "M" + pts.join(" L");
};
const sublinhaPath = (r: Ret, seed: number) => {
  const y = r[3] + 10;
  const pts: string[] = [];
  for (let i = 0; i <= 20; i++) {
    const x = r[0] - 10 + ((r[2] - r[0] + 20) * i) / 20;
    pts.push(
      `${x.toFixed(1)},${(y + Math.sin(i * 1.3 + seed) * 4 + i * 0.4).toFixed(1)}`,
    );
  }
  return "M" + pts.join(" L");
};

const Pagina: React.FC<{
  n: number;
  t: number;
  focos: { t: number; r: Ret }[];
  marcas?: Marca[];
  tarjas?: boolean;
}> = ({ n, t, focos, marcas = [], tarjas = false }) => {
  const [pw, ph] = PAGS[n];
  // foco interpolado entre os quadros-chave
  let r = focos[0].r;
  for (let i = 0; i < focos.length - 1; i++) {
    const a = focos[i];
    const b = focos[i + 1];
    if (t >= a.t) {
      const u = P(t, b.t - 24, b.t);
      r = a.r.map((v, k) => v + (b.r[k] - v) * u) as Ret;
    }
  }
  const rw = r[2] - r[0];
  const rh = r[3] - r[1];
  const s = Math.min(1640 / rw, 900 / rh);
  const cx = (r[0] + r[2]) / 2;
  const cy = (r[1] + r[3]) / 2;
  const entra = P(t, 0, 10);
  return (
    <AbsoluteFill style={{ opacity: entra }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: pw,
          height: ph,
          transformOrigin: "0 0",
          transform: `translate(${960 - cx * s}px, ${540 - cy * s}px) scale(${s}) rotate(-0.6deg)`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
        }}
      >
        <Img
          src={staticFile(`etDossie/pag_${n}.png`)}
          style={{
            width: pw,
            height: ph,
            filter: "sepia(0.28) contrast(1.08) brightness(0.97)",
          }}
        />
        <svg
          width={pw}
          height={ph}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          {tarjas &&
            TARJAS_P2.map((q, i) => (
              <rect
                key={i}
                x={q[0]}
                y={q[1]}
                width={q[2] - q[0]}
                height={q[3] - q[1]}
                fill="#0d0d0d"
              />
            ))}
          {marcas.map((m, i) => {
            const u = interpolate(t, [m.ini, m.ini + 12], [0, 1], cl);
            if (u <= 0) return null;
            const d =
              m.tipo === "sublinha"
                ? sublinhaPath(m.r, i)
                : circuloPath(m.r, i);
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={VERMELHO}
                strokeWidth={m.tipo === "sublinha" ? 7 : 6}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - u}
                opacity={0.9}
                style={{ mixBlendMode: "multiply" }}
              />
            );
          })}
        </svg>
      </div>
      <Credito texto="Documento: Ministério Público Militar, 18/06/1997 · autos do IPM nº 18/97 (STM)" />
    </AbsoluteFill>
  );
};

// ---------- inserções 2D em sépia (lente circular, como filme antigo) ----------
export const Lente: React.FC<{ children: React.ReactNode; t: number }> = ({
  children,
  t,
}) => {
  const f = useCurrentFrame();
  const tremor = (h(Math.floor(f / 2)) - 0.5) * 3;
  const abre = P(t, 0, 10);
  return (
    <AbsoluteFill style={{ background: "#120e0a" }}>
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <radialGradient id="sep" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#dcc9a0" />
            <stop offset="70%" stopColor={SEPIA_C} />
            <stop offset="100%" stopColor="#8c744f" />
          </radialGradient>
          <clipPath id="lente">
            <circle cx={960} cy={540} r={500 * abre + 1} />
          </clipPath>
          <radialGradient id="borda" cx="50%" cy="50%" r="50%">
            <stop offset="80%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <g
          clipPath="url(#lente)"
          transform={`translate(${tremor} ${-tremor * 0.6})`}
        >
          <rect width={1920} height={1080} fill="url(#sep)" />
          {children}
          <circle cx={960} cy={540} r={500} fill="url(#borda)" />
        </g>
        <circle
          cx={960}
          cy={540}
          r={500 * abre + 1}
          fill="none"
          stroke="#000"
          strokeWidth={10}
          opacity={0.6}
        />
      </svg>
    </AbsoluteFill>
  );
};
export const ChuvaS: React.FC<{ forca?: number; granizo?: boolean }> = ({
  forca = 1,
  granizo = false,
}) => {
  const f = Math.floor(useCurrentFrame() / 2) * 2;
  return (
    <g opacity={0.55 * forca}>
      {Array.from({ length: 80 }).map((_, i) => {
        const x = ((i * 157 + f * 5) % 1300) + 300;
        const y = ((i * 263 + f * 34) % 1200) - 60;
        return granizo && i % 4 === 0 ? (
          <circle key={i} cx={x} cy={y} r={6} fill="#f3ead4" />
        ) : (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - 12}
            y2={y + 50}
            stroke="#f3ead4"
            strokeWidth={3}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
// três jovens em silhueta (passo = 0 parado, 1 andando, 2 correndo)
const Jovens: React.FC<{
  x: number;
  y: number;
  passo: number;
  f: number;
  vira?: boolean;
}> = ({ x, y, passo, f, vira = false }) => (
  <g transform={`translate(${x} ${y}) scale(${vira ? -1 : 1} 1)`}>
    {[0, 70, 140].map((dx, i) => {
      const b = passo
        ? Math.sin(f / (passo === 2 ? 2.5 : 5) + i) * (passo === 2 ? 14 : 7)
        : 0;
      return (
        <g
          key={i}
          transform={`translate(${dx} ${Math.abs(b) * -0.4})`}
          fill={SEPIA_E}
        >
          <circle cx={0} cy={-150} r={20} />
          <path d="M-20 -126 L20 -126 L26 -50 L-26 -50 Z" />
          <path
            d="M-22 -128 Q-48 -110 -44 -70"
            stroke={SEPIA_E}
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
          />
          <line
            x1={-10}
            y1={-52}
            x2={-10 + b}
            y2={0}
            stroke={SEPIA_E}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <line
            x1={10}
            y1={-52}
            x2={10 - b}
            y2={0}
            stroke={SEPIA_E}
            strokeWidth={13}
            strokeLinecap="round"
          />
        </g>
      );
    })}
  </g>
);
const MuroS: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={150} fill="#8a714d" />
    {Array.from({ length: 3 }).map((_, r) =>
      Array.from({ length: Math.ceil(w / 90) + 1 }).map((__, c) => (
        <rect
          key={`${r}-${c}`}
          x={Math.max(0, c * 90 - (r % 2 ? 45 : 0))}
          y={r * 50}
          width={Math.min(86, w - Math.max(0, c * 90 - (r % 2 ? 45 : 0)))}
          height={46}
          fill="none"
          stroke={SEPIA_E}
          strokeWidth={3}
          opacity={0.6}
        />
      )),
    )}
  </g>
);
// criatura do relato: só silhueta, com os olhos vermelhos (única cor da cena)
const CriaturaS: React.FC<{
  x: number;
  y: number;
  s?: number;
  olhos?: number;
  homem?: number;
}> = ({ x, y, s = 1, olhos = 1, homem = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g opacity={1 - homem}>
      <path
        d="M-60 0 Q-80 -60 -50 -100 Q-30 -125 0 -122 Q30 -125 50 -100 Q80 -60 60 0 Z"
        fill={SEPIA_E}
      />
      <path
        d="M-70 -170 Q-72 -230 0 -238 Q72 -230 70 -170 Q66 -120 0 -112 Q-66 -120 -70 -170 Z"
        fill={SEPIA_E}
      />
      <path
        d="M-35 -230 Q-32 -262 -20 -236 M-8 -236 Q0 -272 8 -236 M20 -238 Q32 -262 35 -230"
        stroke={SEPIA_E}
        strokeWidth={14}
        fill={SEPIA_E}
      />
      <g opacity={olhos}>
        <ellipse
          cx={-30}
          cy={-172}
          rx={22}
          ry={15}
          fill="#e3271b"
          transform="rotate(14 -30 -172)"
        />
        <ellipse
          cx={30}
          cy={-172}
          rx={22}
          ry={15}
          fill="#e3271b"
          transform="rotate(-14 30 -172)"
        />
        <circle cx={-30} cy={-172} r={34} fill="#ff3b2f" opacity={0.18} />
        <circle cx={30} cy={-172} r={34} fill="#ff3b2f" opacity={0.18} />
      </g>
    </g>
    <g opacity={homem}>
      <path
        d="M-55 0 Q-65 -55 -40 -90 Q-25 -110 0 -110 Q25 -110 40 -90 Q65 -55 55 0 Z"
        fill={SEPIA_E}
      />
      <circle cx={0} cy={-150} r={42} fill={SEPIA_E} />
      <path
        d="M-40 -60 Q0 -30 40 -60"
        stroke="#6b5a42"
        strokeWidth={10}
        fill="none"
      />
    </g>
  </g>
);
const CaminhaoS: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={SEPIA_E}>
    <rect x={0} y={-150} width={260} height={110} rx={6} />
    <path d="M10 -150 Q130 -190 250 -150 Z" />
    <path d="M262 -120 L340 -120 L380 -80 L380 -40 L262 -40 Z" />
    <rect x={292} y={-110} width={38} height={28} fill="#bfa77c" />
    {[60, 190, 330].map((cx) => (
      <circle key={cx} cx={cx} cy={-30} r={28} />
    ))}
  </g>
);

// ---------- cenas ----------
type C = { t: number };

const C0Busca: React.FC<C> = ({ t }) => {
  const txt = "et de varginha documentos do exército";
  const pasta = P(t, 110, 140);
  return (
    <AbsoluteFill>
      <Mesa />
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 200,
          transform: "translateX(-50%)",
          width: 1180,
          height: 96,
          borderRadius: 48,
          background: "#f6f1e4",
          boxShadow: "0 14px 34px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          padding: "0 44px",
          boxSizing: "border-box",
          fontFamily: MAQUINA,
          fontSize: 40,
          fontWeight: 700,
          color: TINTA,
          opacity: P(t, 0, 8),
        }}
      >
        <span style={{ marginRight: 26, fontSize: 44 }}>⌕</span>
        <Digita texto={txt} t={t - 70} vel={0.55} cursor />
      </div>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 470 + (1 - pasta) * 600,
          transform: "translateX(-50%) rotate(-2deg)",
          width: 980,
          height: 560,
          background: "#c9a66b",
          borderRadius: "10px 10px 6px 6px",
          boxShadow: "0 30px 60px rgba(0,0,0,0.6)",
          opacity: pasta,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -46,
            width: 300,
            height: 56,
            background: "#c9a66b",
            borderRadius: "10px 10px 0 0",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 70,
            background: PAPEL,
            padding: "18px 34px",
            fontFamily: MAQUINA,
            fontWeight: 700,
            fontSize: 44,
            color: TINTA,
            letterSpacing: 3,
            whiteSpace: "pre",
            lineHeight: 1.3,
          }}
        >
          {"INQUÉRITO POLICIAL MILITAR\nNº 18/97 · ESCOLA DE SARGENTOS"}
        </div>
      </div>
      <Carimbo
        texto={"CASO\nVARGINHA"}
        t={t - 150}
        x={1260}
        y={860}
        tam={52}
        rot={-10}
      />
    </AbsoluteFill>
  );
};

const C1Papeis: React.FC<C> = ({ t }) => {
  const abre = P(t, T.imagina - T.papeis - 10, T.imagina - T.papeis + 14);
  return (
    <AbsoluteFill>
      <Mesa />
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 560,
          transform: `translate(-50%,-50%) scale(${1 + t * 0.0012})`,
        }}
      >
        <div style={{ position: "relative", width: 1100, height: 680 }}>
          <Img
            src={staticFile("etDossie/pag_1.png")}
            style={{
              position: "absolute",
              left: 140,
              top: 30,
              width: 820,
              height: 640,
              objectFit: "cover",
              objectPosition: "top",
              filter: "sepia(0.3)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#c9a66b",
              borderRadius: 10,
              transformOrigin: "50% 0%",
              transform: `perspective(1600px) rotateX(${abre * 78}deg)`,
              boxShadow: "0 30px 60px rgba(0,0,0,0.6)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 80,
                top: 80,
                background: PAPEL,
                padding: "16px 30px",
                fontFamily: MAQUINA,
                fontWeight: 700,
                fontSize: 40,
                color: TINTA,
              }}
            >
              AUTOS · 2 VOLUMES
            </div>
          </div>
        </div>
      </div>
      <Etiqueta
        texto={"GUARDADO: 1997 → 2026"}
        t={t - 20}
        x={960}
        y={150}
        tam={40}
        rot={1}
      />
    </AbsoluteFill>
  );
};

const C2Varginha: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="etDossie/aerea1.jpg"
      t={t}
      dur={T.bairro - T.vinte}
      zoom={[1.02, 1.14]}
      pan={[2, 1, -2, -1]}
    />
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0, opacity: P(t, 120, 150) }}
    >
      <ChuvaS granizo forca={1.2} />
    </svg>
    <Etiqueta
      texto="VARGINHA · MG · 20 JAN 1996"
      t={t - 8}
      x={560}
      y={150}
      tam={40}
    />
    <Etiqueta
      texto="TARDE · TEMPESTADE COM GRANIZO"
      t={t - 150}
      x={1340}
      y={930}
      tam={32}
      rot={1.5}
    />
    <Credito texto="Foto: DroneFlow · CC BY-SA 4.0 · Wikimedia Commons (vista atual da cidade)" />
  </AbsoluteFill>
);

const C3Terreno: React.FC<C> = ({ t }) => {
  const f = useCurrentFrame();
  const parado = T.param - T.bairro;
  const x = 560 + Math.min(t, parado) * 1.6;
  return (
    <Lente t={t}>
      <rect x={0} y={760} width={1920} height={400} fill="#b39d74" />
      <MuroS x={1050} y={610} w={560} />
      <Jovens x={x} y={800} passo={t < parado ? 1 : 0} f={f} />
      <ChuvaS />
      <text
        x={960}
        y={300}
        textAnchor="middle"
        fontFamily={MAQUINA}
        fontWeight={700}
        fontSize={38}
        fill={SEPIA_E}
        letterSpacing={4}
      >
        JARDIM ANDERE · TERRENO BALDIO
      </text>
    </Lente>
  );
};

const C4Criatura: React.FC<C> = ({ t }) => {
  const f = useCurrentFrame();
  const correr = T.elas - T.perto;
  const xj = 820 - Math.max(0, t - correr) * 9;
  const zoom = 1 + P(t, 0, 140) * 0.18;
  const itens = [
    "PELE ESCURA, OLEOSA",
    "OLHOS VERMELHOS",
    "TRÊS CALOMBOS NA CABEÇA",
    "CHEIRO FORTE",
  ];
  return (
    <AbsoluteFill>
      <Lente t={t}>
        <g transform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
          <rect x={0} y={760} width={1920} height={400} fill="#b39d74" />
          <MuroS x={1050} y={610} w={560} />
          <CriaturaS
            x={1180}
            y={790}
            s={0.9}
            olhos={P(t, 10, 22) * (0.75 + 0.25 * Math.sin(f / 3))}
          />
          <Jovens
            x={xj}
            y={800}
            passo={t > correr ? 2 : 0}
            f={f}
            vira={t > correr}
          />
        </g>
        <ChuvaS forca={0.8} />
      </Lente>
      {itens.map((s, i) => (
        <Etiqueta
          key={s}
          texto={s}
          t={t - 30 - i * 24}
          x={i % 2 ? 1620 : 300}
          y={330 + i * 120}
          tam={28}
          rot={i % 2 ? 2 : -2}
        />
      ))}
      <Etiqueta
        texto="SEGUNDO O RELATO DAS JOVENS"
        t={t - 10}
        x={960}
        y={60}
        tam={26}
        rot={0}
        cor="#d9c9a3"
      />
    </AbsoluteFill>
  );
};

const C5Boatos: React.FC<C> = ({ t }) => {
  const cards: [string, number, number, number][] = [
    ["CAMINHÕES DO\nEXÉRCITO PELA CIDADE", T.caminhoes - T.poucos, 520, 360],
    ["BOMBEIROS", T.bombeiros - T.poucos, 1400, 330],
    ["UMA CRIATURA\nCAPTURADA", T.capturada - T.poucos, 960, 700],
  ];
  return (
    <AbsoluteFill>
      <Mesa />
      <svg
        width={1920}
        height={1080}
        style={{
          position: "absolute",
          inset: 0,
          opacity:
            0.35 * P(t, T.caminhoes - T.poucos, T.caminhoes - T.poucos + 10),
        }}
      >
        <CaminhaoS x={-420 + t * 6} y={1040} s={1.3} />
      </svg>
      <Etiqueta
        texto="DIAS DEPOIS · O QUE SE DIZIA NA CIDADE"
        t={t}
        x={960}
        y={110}
        tam={34}
        rot={0}
      />
      {cards.map(([s, ini, x, y], i) => (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `translate(-50%,-50%) rotate(${i % 2 ? 3 : -3}deg) scale(${0.9 + 0.1 * P(t, ini, ini + 6)})`,
              opacity: P(t, ini, ini + 5),
              background: PAPEL,
              padding: "34px 50px",
              fontFamily: MAQUINA,
              fontWeight: 700,
              fontSize: 46,
              color: TINTA,
              whiteSpace: "pre",
              textAlign: "center",
              boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
            }}
          >
            {s}
          </div>
          <Carimbo
            texto="BOATO"
            t={t - ini - 14}
            x={x + 150}
            y={y + 70}
            tam={44}
            rot={-12}
          />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

const C6Mapa: React.FC<C> = ({ t }) => {
  const VG: [number, number] = [1180, 640];
  const CP: [number, number] = [930, 800];
  const US: [number, number] = [380, 190];
  const u1 = P(t, 6, 30);
  const u2 = P(t, T.estados - T.outra - 10, T.estados - T.outra + 20);
  return (
    <AbsoluteFill>
      <Mesa />
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 90,
          width: 1600,
          height: 900,
          background: "#e6dcc2",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          transform: "rotate(-0.8deg)",
        }}
      >
        <svg width={1600} height={900}>
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={`v${i}`}
              x1={i * 100}
              y1={0}
              x2={i * 100}
              y2={900}
              stroke="#b8a985"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={`h${i}`}
              x1={0}
              y1={i * 100}
              x2={1600}
              y2={i * 100}
              stroke="#b8a985"
              strokeWidth={1}
            />
          ))}
          <path
            d={`M${VG[0] - 160} ${VG[1] - 90} Q${(VG[0] + CP[0]) / 2 - 160} ${VG[1] + 40 - 90} ${CP[0] - 160} ${CP[1] - 90}`}
            fill="none"
            stroke={VERMELHO}
            strokeWidth={6}
            strokeDasharray="18 14"
            pathLength={1}
            style={{ strokeDasharray: `${u1} 1` }}
          />
          <path
            d={`M${CP[0] - 160} ${CP[1] - 90} Q${600 - 160} ${300 - 90} ${US[0] - 160} ${US[1] - 90}`}
            fill="none"
            stroke={VERMELHO}
            strokeWidth={6}
            pathLength={1}
            style={{ strokeDasharray: `${u2} 1` }}
          />
          {[VG, CP].map((p, i) => (
            <circle
              key={i}
              cx={p[0] - 160}
              cy={p[1] - 90}
              r={14}
              fill={TINTA}
            />
          ))}
        </svg>
      </div>
      <Etiqueta
        texto="VARGINHA (MG)"
        t={t}
        x={VG[0] + 150}
        y={VG[1] - 40}
        tam={30}
      />
      <Etiqueta
        texto="CAMPINAS (SP)"
        t={t - 26}
        x={CP[0] + 30}
        y={CP[1] + 60}
        tam={30}
        rot={1.5}
      />
      <Etiqueta
        texto="ESTADOS UNIDOS?"
        t={t - (T.estados - T.outra) - 4}
        x={US[0] + 80}
        y={US[1] - 30}
        tam={30}
        rot={-2}
      />
      <Carimbo
        texto={"SEM\nCONFIRMAÇÃO"}
        t={t - (T.estados - T.outra) - 24}
        x={1420}
        y={820}
        tam={40}
        rot={-9}
      />
      <Credito texto="Ilustração: esquema dos boatos, sem escala" />
    </AbsoluteFill>
  );
};

export const Ficha: React.FC<{
  linhas: string[];
  t: number;
  x: number;
  y: number;
  rot?: number;
  larg?: number;
}> = ({ linhas, t, x, y, rot = -1.5, larg = 1100 }) => {
  if (t < 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: larg,
        transform: `translate(-50%,-50%) rotate(${rot}deg)`,
        opacity: P(t, 0, 5),
        background: "#f3ecda",
        borderTop: `10px solid ${VERMELHO}`,
        padding: "40px 56px",
        boxSizing: "border-box",
        boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
        backgroundImage:
          "repeating-linear-gradient(transparent 0 58px, #9fb7cf 58px 60px)",
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 40,
        lineHeight: "60px",
        color: TINTA,
        whiteSpace: "pre",
      }}
    >
      {linhas.map((l, i) => (
        <div key={i}>
          <Digita texto={l} t={t - i * 14} vel={1.8} />
          {" "}
        </div>
      ))}
    </div>
  );
};

const C7Policial: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Ficha
      t={t}
      x={960}
      y={500}
      linhas={[
        "FEVEREIRO DE 1996",
        "POLICIAL MILITAR DE VARGINHA",
        "CAUSA DA MORTE: INFECÇÃO GENERALIZADA",
        "EXUMAÇÃO: MESMA CAUSA",
      ]}
    />
    <Carimbo
      texto={"LIGAÇÃO COM O ET:\nALEGAÇÃO"}
      t={t - (T.ligam - T.semanas) - 6}
      x={1450}
      y={830}
      tam={38}
      rot={-7}
    />
    <Carimbo
      texto="MESMA CAUSA"
      t={t - (T.necropsia - T.semanas) - 30}
      x={520}
      y={860}
      tam={44}
      rot={6}
    />
  </AbsoluteFill>
);

const Livro: React.FC<{ t: number }> = ({ t }) => (
  <div
    style={{
      position: "absolute",
      left: 560,
      top: 540,
      transform: `translate(-50%,-50%) rotate(-6deg) scale(${0.9 + 0.1 * P(t, 0, 10)})`,
      opacity: P(t, 0, 8),
      width: 470,
      height: 660,
      background: "linear-gradient(90deg,#3a2a1c 0 26px,#5b2b22 26px)",
      boxShadow: "18px 26px 50px rgba(0,0,0,0.65)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      color: PAPEL,
      fontFamily: JORNAL,
      fontWeight: 900,
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: 30, letterSpacing: 6, fontFamily: MAQUINA }}>
      O LIVRO
    </div>
    <div style={{ fontSize: 64, lineHeight: 1.05, margin: "26px 30px" }}>
      INCIDENTE EM VARGINHA
    </div>
    <div style={{ fontSize: 26, fontFamily: MAQUINA }}>DOIS UFÓLOGOS</div>
  </div>
);

const C8Livro: React.FC<C> = ({ t }) => {
  const essa = T.militares - T.vira;
  return (
    <AbsoluteFill>
      <Mesa />
      <Livro t={t} />
      <Foto
        src="etDossie/essa.jpg"
        t={t - essa + 10}
        dur={260}
        x={1310}
        y={470}
        w={980}
        h={640}
        rot={2}
        zoom={[1.0, 1.1]}
      />
      <Etiqueta
        texto={"ESCOLA DE SARGENTOS DAS ARMAS\nTRÊS CORAÇÕES · MG"}
        t={t - essa}
        x={1310}
        y={890}
        tam={30}
        rot={1}
      />
      {t > essa && (
        <Credito texto="Foto: Seção de Fotocinegrafia da ESA · CC BY-SA 4.0 · Wikimedia Commons" />
      )}
    </AbsoluteFill>
  );
};

const C9Nomes: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Pagina n={2} t={t} focos={[{ t: 0, r: [120, 1080, 1120, 1420] }]} tarjas />
    <Etiqueta
      texto="NOMES DE MILITARES CITADOS · OCULTADOS"
      t={t - 8}
      x={960}
      y={110}
      tam={30}
      rot={0}
    />
  </AbsoluteFill>
);

const C10Reage: React.FC<C> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0b0a08" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: 120,
        color: VERMELHO,
        letterSpacing: 6,
        opacity: P(t, 4, 14),
        transform: `scale(${1 + t * 0.0015})`,
      }}
    >
      O EXÉRCITO REAGE
    </div>
  </AbsoluteFill>
);

const C11Inquerito: React.FC<C> = ({ t }) => {
  const b = T.em1997;
  return (
    <AbsoluteFill>
      <Mesa />
      <Pagina
        n={1}
        t={t}
        focos={[
          { t: 0, r: [100, 1040, 1150, 1380] },
          { t: T.alvo - b, r: [100, 1240, 1150, 1500] },
          { t: T.fatos - b, r: [100, 1420, 1150, 1700] },
        ]}
        marcas={[
          {
            r: [687, 1087, 949, 1118],
            ini: T.numero - b - 6,
            tipo: "sublinha",
          },
          { r: [999, 1273, 1095, 1301], ini: T.alvo - b + 20 },
          { r: [608, 1453, 923, 1482], ini: T.livro3 - b - 4 },
          { r: [720, 1636, 892, 1663], ini: T.fatos - b + 2 },
        ]}
      />
    </AbsoluteFill>
  );
};

const C12Fichas: React.FC<C> = ({ t }) => {
  const b = T.responder;
  const fichas: [string, number, number, number, number][] = [
    ["ESCALAS DE SERVIÇO", T.escalas - b, 600, 380, -4],
    ["HORÁRIOS", T.horarios - b, 1320, 330, 3],
    ["ITINERÁRIOS DOS CAMINHÕES", T.itinerarios - b, 760, 700, 2],
    ["DEZENAS DE DEPOIMENTOS", T.dezenas - b, 1330, 760, -3],
  ];
  return (
    <AbsoluteFill>
      <Mesa />
      {fichas.map(([s, ini, x, y, r]) => (
        <Ficha
          key={s}
          t={t - ini}
          x={x}
          y={y}
          rot={r}
          larg={760}
          linhas={[s, "", ""]}
        />
      ))}
      <Credito texto="Ilustração: o que o inquérito levantou (segundo a imprensa)" />
    </AbsoluteFill>
  );
};

const C13Oficina: React.FC<C> = ({ t }) => {
  const b = T.aparece;
  return (
    <AbsoluteFill>
      <Mesa />
      <Pagina
        n={2}
        t={t}
        focos={[
          { t: 0, r: [100, 1450, 1150, 1830] },
          { t: T.naquele - b, r: [100, 1620, 1150, 1840] },
        ]}
        marcas={[
          {
            r: [330, 1707, 801, 1741],
            ini: T.naquele - b + 26,
            tipo: "sublinha",
          },
          { r: [158, 1767, 419, 1797], ini: T.manutencao - b - 2 },
        ]}
        tarjas
      />
      <Carimbo
        texto={"CAPTURA:\nNÃO CONFIRMADA"}
        t={t - (T.ninguem - b) - 4}
        x={1500}
        y={880}
        tam={42}
        rot={-8}
      />
    </AbsoluteFill>
  );
};

const C14Morador: React.FC<C> = ({ t }) => {
  const vira = P(t, T.morador - T.criatura3 - 6, T.morador - T.criatura3 + 30);
  return (
    <AbsoluteFill>
      <Lente t={t}>
        <rect x={0} y={760} width={1920} height={400} fill="#b39d74" />
        <MuroS x={700} y={610} w={700} />
        <CriaturaS x={980} y={790} s={1.05} olhos={1 - vira} homem={vira} />
        <ChuvaS forca={0.7} />
      </Lente>
      <Etiqueta
        texto="SEGUNDO O INQUÉRITO: UM MORADOR DA CIDADE"
        t={t - (T.morador - T.criatura3) + 10}
        x={960}
        y={980}
        tam={30}
        rot={0}
      />
      <Etiqueta
        texto="NOME E ROSTO PRESERVADOS"
        t={t - (T.morador - T.criatura3) - 50}
        x={1560}
        y={140}
        tam={24}
        rot={2}
        cor="#d9c9a3"
      />
    </AbsoluteFill>
  );
};

const C15Promotor: React.FC<C> = ({ t }) => {
  const b = T.promotor;
  return (
    <AbsoluteFill>
      <Mesa />
      <Pagina
        n={3}
        t={t}
        focos={[
          { t: 0, r: [100, 400, 1150, 640] },
          { t: T.crime - b, r: [100, 1000, 1150, 1290] },
        ]}
        marcas={[
          { r: [521, 487, 628, 515], ini: T.reprovavel - b - 4 },
          { r: [860, 1097, 1059, 1129], ini: T.crime - b + 4 },
          { r: [260, 1222, 481, 1251], ini: T.arquivado - b - 6 },
        ]}
      />
      <Carimbo
        texto={"ARQUIVADO\n04 JUL 1997"}
        t={t - (T.arquivado - b) - 14}
        x={1420}
        y={820}
        tam={50}
        rot={-9}
      />
    </AbsoluteFill>
  );
};

const C16Gaveta: React.FC<C> = ({ t }) => {
  const entra = P(t, 0, 14);
  return (
    <Lente t={t}>
      <rect x={560} y={420} width={800} height={420} fill="#6b5338" />
      <rect x={600} y={470} width={720} height={330} fill="#4a3826" />
      <rect x={880} y={600} width={160} height={30} rx={10} fill="#2c2117" />
      <g
        transform={`translate(0 ${-260 * (1 - entra)})`}
        opacity={1 - P(t, 14, 22)}
      >
        <rect x={720} y={300} width={480} height={300} fill="#c9a66b" />
        <text
          x={960}
          y={470}
          textAnchor="middle"
          fontFamily={MAQUINA}
          fontWeight={700}
          fontSize={40}
          fill={SEPIA_E}
        >
          IPM 18/97
        </text>
      </g>
      <text
        x={960}
        y={300}
        textAnchor="middle"
        fontFamily={MAQUINA}
        fontWeight={700}
        fontSize={46}
        fill={SEPIA_E}
        opacity={P(t, 18, 26)}
      >
        ARQUIVADO
      </text>
    </Lente>
  );
};

const C17Stm: React.FC<C> = ({ t }) => {
  const ano = Math.round(
    interpolate(t, [10, T.superior - T.ficou - 20], [1997, 2026], cl),
  );
  const pags = Math.round(
    interpolate(
      t,
      [T.seiscentas - T.ficou - 30, T.seiscentas - T.ficou + 10],
      [0, 600],
      cl,
    ),
  );
  return (
    <AbsoluteFill>
      <Mesa />
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 380,
          transform: "translate(-50%,-50%)",
          fontFamily: MAQUINA,
          fontWeight: 700,
          fontSize: 220,
          color: PAPEL,
          letterSpacing: 10,
          textShadow: "0 10px 30px rgba(0,0,0,0.6)",
        }}
      >
        {ano}
      </div>
      <Etiqueta
        texto="SUPERIOR TRIBUNAL MILITAR · JAN 2026"
        t={t - (T.superior - T.ficou)}
        x={960}
        y={600}
        tam={40}
        rot={-1}
      />
      {pags > 0 && (
        <>
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 960 - 240 + (i % 2) * 6,
                top: 900 - i * Math.min(1, pags / 600) * 14,
                width: 480,
                height: 30,
                background: i % 2 ? "#efe6d0" : "#e4d9bd",
                transform: `rotate(${(h(i) - 0.5) * 3}deg)`,
                boxShadow: "0 4px 8px rgba(0,0,0,0.4)",
              }}
            />
          ))}
          <Etiqueta
            texto={`${pags} PÁGINAS · 2 VOLUMES`}
            t={50}
            x={1480}
            y={860}
            tam={36}
            rot={2}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

const C18Lados: React.FC<C> = ({ t }) => {
  const b = T.fechou;
  return (
    <AbsoluteFill>
      <Mesa />
      <Etiqueta
        texto="O CASO CONTINUA ABERTO PARA QUEM?"
        t={t}
        x={960}
        y={110}
        tam={34}
        rot={0}
      />
      <Ficha
        t={t - (T.ufologos3 - b)}
        x={520}
        y={560}
        rot={-2.5}
        larg={820}
        linhas={["OS UFÓLOGOS:", "AS MENINAS CONHECIAM", "AQUELE MORADOR"]}
      />
      <Ficha
        t={t - (T.primeiro - b)}
        x={1400}
        y={600}
        rot={2.5}
        larg={820}
        linhas={[
          "1º PESQUISADOR DO CASO:",
          "HOJE NÃO ACREDITA MAIS",
          "E ADMITE QUE PODE TER",
          "INFLUENCIADO AS TESTEMUNHAS",
        ]}
      />
      <Credito texto="Declarações ao jornal Estado de Minas, jan/2026" />
    </AbsoluteFill>
  );
};

const NaveOnibus: React.FC<{ t: number }> = ({ t }) => (
  <div
    style={{
      position: "absolute",
      left: 1420,
      top: 470,
      transform: `translate(-50%,-50%) rotate(3deg)`,
      opacity: P(t, 0, 8),
      background: PAPEL,
      padding: 30,
      boxShadow: "0 20px 40px rgba(0,0,0,0.55)",
    }}
  >
    <svg width={520} height={360} viewBox="0 0 520 360">
      <rect width={520} height={360} fill={SEPIA_C} />
      <line
        x1={140}
        y1={180}
        x2={140}
        y2={320}
        stroke={SEPIA_E}
        strokeWidth={12}
      />
      <line
        x1={380}
        y1={180}
        x2={380}
        y2={320}
        stroke={SEPIA_E}
        strokeWidth={12}
      />
      <ellipse cx={260} cy={160} rx={220} ry={46} fill={SEPIA_E} />
      <ellipse cx={260} cy={120} rx={90} ry={56} fill="#6b5a42" />
      <rect x={160} y={250} width={200} height={20} fill={SEPIA_E} />
      <line
        x1={0}
        y1={322}
        x2={520}
        y2={322}
        stroke={SEPIA_E}
        strokeWidth={6}
      />
    </svg>
    <div
      style={{
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 28,
        color: TINTA,
        textAlign: "center",
        marginTop: 14,
      }}
    >
      PONTO DE ÔNIBUS · ILUSTRAÇÃO
    </div>
  </div>
);

const C19Cidade: React.FC<C> = ({ t }) => {
  const b = T.varginhaQ;
  const fase = t < T.caixa - b ? 0 : t < T.memorial - b - 10 ? 1 : 2;
  return (
    <AbsoluteFill>
      <Mesa />
      {fase === 0 && (
        <>
          <Foto
            src="etDossie/aerea1.jpg"
            t={t}
            dur={T.caixa - b}
            zoom={[1.15, 1.05]}
          />
          <Etiqueta
            texto="VARGINHA · HOJE"
            t={t - 6}
            x={480}
            y={150}
            tam={40}
          />
          <Credito texto="Foto: DroneFlow · CC BY-SA 4.0 · Wikimedia Commons" />
        </>
      )}
      {fase === 1 && (
        <>
          <Foto
            src="etDossie/caixa.jpg"
            t={t - (T.caixa - b)}
            dur={200}
            x={640}
            y={520}
            w={980}
            h={740}
            rot={-2.5}
          />
          <Etiqueta
            texto="CAIXA D'ÁGUA"
            t={t - (T.caixa - b) - 6}
            x={640}
            y={940}
            tam={32}
          />
          {t > T.ponto - b && <NaveOnibus t={t - (T.ponto - b)} />}
          <Credito texto="Foto: Paulo JC Nogueira · CC BY-SA 3.0 · Wikimedia Commons" />
        </>
      )}
      {fase === 2 && (
        <>
          <Foto
            src="etDossie/memorial.jpg"
            t={t - (T.memorial - b - 10)}
            dur={140}
            zoom={[1.04, 1.12]}
          />
          <Etiqueta
            texto="MEMORIAL DO ET · DESDE 2022"
            t={t - (T.memorial - b)}
            x={560}
            y={150}
            tam={40}
          />
          <Credito texto="Foto: Então Vamo! · CC BY-SA 4.0 · Wikimedia Commons" />
        </>
      )}
    </AbsoluteFill>
  );
};

const C20Fim: React.FC<C> = ({ t }) => {
  const q = T.quem - T.fim;
  return (
    <AbsoluteFill style={{ background: "#0b0a08" }}>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 430,
          transform: "translate(-50%,-50%)",
          textAlign: "center",
          fontFamily: JORNAL,
          fontWeight: 900,
          color: PAPEL,
          opacity: P(t, 4, 16),
        }}
      >
        <div style={{ fontSize: 58, letterSpacing: 4, whiteSpace: "nowrap" }}>
          O EXÉRCITO INVESTIGOU O ET
        </div>
        <div
          style={{
            fontSize: 96,
            color: VERMELHO,
            marginTop: 40,
            opacity: P(t, q, q + 12),
            letterSpacing: 3,
          }}
        >
          E INVESTIGOU QUEM CONTOU
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 760,
          transform: "translateX(-50%)",
          fontFamily: MAQUINA,
          fontSize: 30,
          color: "rgba(239,230,208,0.7)",
          letterSpacing: 4,
          opacity: P(t, q + 20, q + 34),
        }}
      >
        VARGINHA · MINAS GERAIS · 1996–2026
      </div>
    </AbsoluteFill>
  );
};

const C21Cta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 400,
        transform: "translate(-50%,-50%)",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: 92,
        color: PAPEL,
        textAlign: "center",
        opacity: P(t, 0, 10),
      }}
    >
      E VOCÊ, ACREDITA NO QUÊ?
    </div>
    <Etiqueta
      texto="COMENTA AÍ"
      t={t - 100}
      x={960}
      y={600}
      tam={44}
      rot={-1.5}
    />
    <Etiqueta
      texto="ME SIGA · @HISTORICODEBUSCA"
      t={t - (T.siga - T.cta) + 6}
      x={960}
      y={760}
      tam={44}
      rot={1}
      cor="#e9d9a8"
    />
  </AbsoluteFill>
);

const CENAS: [number, React.FC<C>][] = [
  [0, C0Busca],
  [T.papeis, C1Papeis],
  [T.vinte, C2Varginha],
  [T.bairro, C3Terreno],
  [T.perto, C4Criatura],
  [T.poucos, C5Boatos],
  [T.outra, C6Mapa],
  [T.semanas, C7Policial],
  [T.vira, C8Livro],
  [T.cita - 6, C9Nomes],
  [T.reage, C10Reage],
  [T.em1997, C11Inquerito],
  [T.responder, C12Fichas],
  [T.aparece, C13Oficina],
  [T.criatura3, C14Morador],
  [T.promotor, C15Promotor],
  [T.gaveta - 10, C16Gaveta],
  [T.ficou + 20, C17Stm],
  [T.fechou, C18Lados],
  [T.varginhaQ, C19Cidade],
  [T.fim, C20Fim],
  [T.cta, C21Cta],
];

export const VideoEtDossie: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {CENAS.map(([ini, Cena], i) => {
        const fim =
          i + 1 < CENAS.length ? CENAS[i + 1][0] + 8 : DURACAO_ET_DOSSIE;
        if (frame < ini || frame >= fim) return null;
        const t = frame - ini;
        return (
          <AbsoluteFill key={i} style={{ opacity: i === 0 ? 1 : P(t, 0, 8) }}>
            <Cena t={t} />
          </AbsoluteFill>
        );
      })}
      <Vinheta />
      <Grao />
      <Audio src={staticFile("etDossie/narracao.mp3")} />
    </AbsoluteFill>
  );
};

// capa 1280×720
export const CapaEtDossie: React.FC = () => (
  <AbsoluteFill style={{ background: MESA }}>
    <Mesa />
    <div
      style={{
        position: "absolute",
        left: -120,
        top: -330,
        width: 900,
        transform: "rotate(-4deg)",
      }}
    >
      <Img
        src={staticFile("etDossie/pag_1.png")}
        style={{
          width: 760,
          filter: "sepia(0.35) contrast(1.1)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
        }}
      />
    </div>
    <div
      style={{
        position: "absolute",
        left: 270,
        top: 300,
        width: 330,
        height: 84,
        border: `7px solid ${VERMELHO}`,
        borderRadius: "50%",
        transform: "rotate(-5deg)",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: 60,
        top: 120,
        width: 560,
        textAlign: "right",
        fontFamily: JORNAL,
        fontWeight: 900,
        color: PAPEL,
        lineHeight: 1.02,
      }}
    >
      <div
        style={{
          fontSize: 46,
          fontFamily: MAQUINA,
          letterSpacing: 3,
          color: "#e9d9a8",
        }}
      >
        ET DE VARGINHA
      </div>
      <div style={{ fontSize: 96, marginTop: 18 }}>O QUE O EXÉRCITO</div>
      <div style={{ fontSize: 96, color: VERMELHO }}>ESCREVEU</div>
    </div>
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(1040 640)">
        <CriaturaS x={0} y={0} s={0.55} />
      </g>
    </svg>
    <Vinheta />
  </AbsoluteFill>
);
