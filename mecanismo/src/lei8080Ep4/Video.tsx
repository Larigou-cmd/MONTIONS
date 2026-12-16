import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "../config";
import { SANS } from "../fonts";
import { loadFont } from "@remotion/fonts";
import PAL from "../lei8080Ep4_palavras.json";

// Instrument Serif (mesma letra da lei seca da RDC 1.000)
for (const [st, sub] of [
  ["normal", "latin"],
  ["normal", "latin-ext"],
  ["italic", "latin"],
  ["italic", "latin-ext"],
] as const)
  loadFont({
    family: "Instrument Serif",
    url: staticFile(`fonts/InstrumentSerif-400-${st}-${sub}.woff2`),
    style: st,
    weight: "400",
    format: "woff2",
    unicodeRange: sub === "latin-ext" ? "U+0100-024F" : undefined,
  });
const SERIF = "'Instrument Serif', serif";
import { IN, OUT, P, SNAP, it, mix, rgba } from "../lib";

// "Lei 8.080 para concursos — Episódio 4" (arts. 8º a 14-B), vídeo longo HORIZONTAL 1920×1080, estilo verde da RDC.
// Narração: voz Juliana (ElevenLabs, pelo Ai33.Pro), gravada por ela em 3 partes e unida (public/lei8080ep4/narracao_usuaria.mp3).
// public/lei8080ep4/narracao.mp3 = mesma narração com 5 s de silêncio antes de cada "Gabarito" (pause e responda).
// Tempos em SEGUNDOS da narração original (transcrição com faster-whisper); fr() converte para quadros já somando as pausas.
export const W = 1920;
export const H = 1080;
const FPS = 30;
const PAUSA = 5;
const CORTES = [577.44, 591.02, 608.57, 632.41, 668.87]; // onde entram as pausas (s, narração original)
const fr = (s: number) =>
  Math.round((s + PAUSA * CORTES.filter((c) => s >= c).length) * FPS);
const inicioPausa = (i: number) => Math.round((CORTES[i] + PAUSA * i) * FPS);

// paleta "verde" da RDC 1.000
const NEON = "#3dff8f";
const YEL = "#f2e52e";
const MINT = "#8fc4ae";
const BG0 = "#04120f";
const BG1 = "#0a2a22";
const OURO = NEON; // títulos e destaques
const AZUL = YEL; // SUS
const VERM = "#ff6b6b"; // pegadinha / errado
const VERDE = NEON; // certo
const EMOJI = "'Noto Color Emoji','Segoe UI Emoji',sans-serif";

const FIM_S = 725.8;
const FIM_FALA = fr(FIM_S);
export const DURATION = FIM_FALA + 170; // ≈ 757 s

const PARTES: [number, string][] = [
  [0, "ABERTURA"],
  [24.12, "ART. 8º"],
  [73.26, "ART. 9º"],
  [141.14, "ARTS. 10 E 11"],
  [219.36, "ARTS. 12 E 13"],
  [323.04, "ART. 14"],
  [360.52, "ART. 14-A"],
  [483.02, "ART. 14-B"],
  [558.0, "QUESTÕES"],
  [674.38, "RESUMO"],
];

// ---------- fundo horizontal (igual à RDC: verde-escuro radial) ----------
const Fundo: React.FC<{ cor: string; pulsos: number[] }> = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle 1500px at 560px 320px, ${BG1} 0%, ${BG0} 100%)`,
    }}
  />
);

// ---------- topo e barra de progresso ----------
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  let idx = 0;
  PARTES.forEach(([s], i) => {
    if (f >= fr(s)) idx = i;
  });
  const from = fr(PARTES[idx][0]);
  const k = it(f, from, from + 14, 0, 1, OUT);
  const fade = 1 - P(f, FIM_FALA, FIM_FALA + 12);
  const x0 = 120,
    x1 = W - 120,
    y = 1018;
  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: SANS }}>
      <div
        style={{
          position: "absolute",
          left: x0,
          top: 64,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: 3,
          color: MINT,
          whiteSpace: "nowrap",
        }}
      >
        LEI Nº 8.080/1990 · EPISÓDIO 4
        <span style={{ opacity: k }}> · {PARTES[idx][1]}</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: x0,
          top: y,
          width: x1 - x0,
          height: 6,
          borderRadius: 3,
          background: "rgba(255,255,255,.08)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x0,
          top: y,
          width: (x1 - x0) * Math.min(1, f / FIM_FALA),
          height: 6,
          borderRadius: 3,
          background: NEON,
        }}
      />
      {PARTES.slice(1).map(([s0]) => (
        <div
          key={s0}
          style={{
            position: "absolute",
            left: x0 + ((x1 - x0) * fr(s0)) / FIM_FALA - 1,
            top: y - 6,
            width: 2,
            height: 18,
            background: "rgba(143,196,174,.7)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------- peças ----------
// trecho que entra e sai com desfoque (de/ate em segundos da narração)
const Fase: React.FC<{
  de: number;
  ate: number;
  children: React.ReactNode;
}> = ({ de, ate, children }) => {
  const f = useCurrentFrame();
  const a0 = fr(de),
    b0 = fr(ate);
  if (f < a0 - 2 || f > b0) return null;
  const a = Math.min(
    it(f, a0 - 2, a0 + 12, 0, 1, OUT),
    1 - it(f, b0 - 12, b0, 0, 1, IN),
  );
  return (
    <AbsoluteFill
      style={{
        opacity: a,
        filter: a < 1 ? `blur(${(1 - a) * 12}px)` : undefined,
        transform: `translateY(${(1 - a) * 20}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// aparece em "at" (segundos)
const useK = (at: number, dur = 14, e = OUT) => {
  const f = useCurrentFrame();
  return it(f, fr(at), fr(at) + dur, 0, 1, e);
};

const Box: React.FC<{
  at: number;
  x: number;
  y: number;
  w: number;
  h?: number;
  borda?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, x, y, w, h, borda = C.boxBorder, children, style }) => {
  const k = useK(at, 14, SNAP);
  const f = useCurrentFrame();
  if (f < fr(at)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        borderRadius: 26,
        background: C.box,
        border: `2px solid ${borda}`,
        boxShadow: "none",
        opacity: Math.min(1, k * 1.3),
        transform: `translateY(${(1 - k) * 40}px)`,
        fontFamily: SANS,
        color: C.ink,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// título no topo (Inter 800 neon + rótulo menta, como "Art. 2º  DISPOSIÇÕES GERAIS" da RDC)
const Cabeca: React.FC<{
  at: number;
  titulo: string;
  sub?: string;
  cor?: string;
}> = ({ at, titulo, sub }) => {
  const cor = NEON;
  const k = useK(at, 16);
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 112,
        opacity: k,
        transform: `translateX(${(1 - k) * -30}px)`,
        display: "flex",
        alignItems: "baseline",
        gap: 36,
        fontFamily: SANS,
      }}
    >
      <span style={{ fontWeight: 800, fontSize: 96, color: cor }}>
        {titulo}
      </span>
      {sub && (
        <span
          style={{
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: 2,
            color: MINT,
            textTransform: "uppercase",
          }}
        >
          {sub}
        </span>
      )}
    </div>
  );
};

// trecho destacado: fica amarelo quando é lido (vermelho nas pegadinhas), sem marca-texto
const G: React.FC<{ at: number; cor?: string; children: React.ReactNode }> = ({
  at,
  cor,
  children,
}) => {
  const f = useCurrentFrame();
  const k = it(f, fr(at), fr(at) + 8, 0, 1, OUT);
  const c = cor === VERM ? VERM : YEL;
  return <span style={{ color: mix(C.ink, c, k) }}>{children}</span>;
};

// lei seca solta na tela (sem cartão): palavras apagadas que acendem no tempo da narração
type Pal = { w: string; s: number };
const PALAVRAS = PAL as Pal[];
const nrm = (w: string) =>
  w
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
// tempo (s, narração original) de cada palavra do trecho, procurando na transcrição a partir de "at"
const tempos = (at: number, ws: string[]): number[] => {
  let j = PALAVRAS.findIndex((p) => p.s >= at - 1.2);
  if (j < 0) j = PALAVRAS.length;
  const t: (number | null)[] = ws.map(() => null);
  ws.forEach((w, i) => {
    const n = nrm(w);
    if (!n) return;
    for (let k = j; k < Math.min(PALAVRAS.length, j + 6); k++) {
      if (nrm(PALAVRAS[k].w) === n) {
        t[i] = PALAVRAS[k].s;
        j = k + 1;
        return;
      }
    }
  });
  // palavras que o whisper ouviu diferente: interpola entre as vizinhas
  const out: number[] = [];
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== null) {
      out.push(t[i] as number);
      continue;
    }
    let a = i - 1;
    while (a >= 0 && t[a] === null) a--;
    let b = i + 1;
    while (b < t.length && t[b] === null) b++;
    const ta = a >= 0 ? (t[a] as number) : at;
    const tb = b < t.length ? (t[b] as number) : ta + 0.35 * (b - a);
    out.push(ta + ((tb - ta) * (i - a)) / (b - a));
  }
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i], out[i - 1]);
  return out;
};
const listaPalavras = (n: React.ReactNode, out: string[] = []): string[] => {
  if (typeof n === "string")
    n.split(/\s+/)
      .filter((w) => w)
      .forEach((w) => out.push(w));
  else if (Array.isArray(n)) n.forEach((c) => listaPalavras(c, out));
  else if (React.isValidElement(n))
    listaPalavras((n.props as { children?: React.ReactNode }).children, out);
  return out;
};

const LeiSeca: React.FC<{
  at: number;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  rotulo?: string;
  children: React.ReactNode;
}> = ({
  at,
  x = 120,
  y = 250,
  w = 1000,
  size = 36,
  rotulo = "LEI SECA",
  children,
}) => {
  const f = useCurrentFrame();
  const ts = React.useMemo(
    () => tempos(at, listaPalavras(children)),
    [at, children],
  );
  const k = useK(at, 12);
  if (f < fr(at) - 1) return null;
  const vis = (i: number) =>
    0.28 + 0.72 * it(f, fr(ts[i] ?? at) - 2, fr(ts[i] ?? at) + 4, 0, 1, OUT);
  return (
    <div
      style={{
        position: "absolute",
        left: Math.max(120, x),
        top: Math.max(262, y),
        width: w + 40,
        opacity: k,
        transform: `translateY(${(1 - k) * 20}px)`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: 4,
          color: MINT,
          marginBottom: 18,
        }}
      >
        {rotulo}
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: Math.round(size * 1.3),
          lineHeight: 1.36,
          color: C.ink,
        }}
      >
        {digita(children, { i: 0 }, vis)}
      </div>
    </div>
  );
};

const digita = (
  n: React.ReactNode,
  ctx: { i: number },
  vis: (i: number) => number,
): React.ReactNode => {
  if (typeof n === "string")
    return n.split(/(\s+)/).map((w, j) =>
      w.trim() ? (
        <span key={j} style={{ opacity: vis(ctx.i++) }}>
          {w}
        </span>
      ) : (
        w
      ),
    );
  if (Array.isArray(n))
    return n.map((c, j) => (
      <React.Fragment key={j}>{digita(c, ctx, vis)}</React.Fragment>
    ));
  if (React.isValidElement(n)) {
    const el = n as React.ReactElement<{ children?: React.ReactNode }>;
    if (el.props.children === undefined) return el;
    return React.cloneElement(
      el,
      undefined,
      digita(el.props.children, ctx, vis),
    );
  }
  return n;
};

// linha com emoji + texto (painel da direita)
const Linha: React.FC<{
  at: number;
  x?: number;
  y: number;
  w?: number;
  icone: string;
  cor?: string;
  size?: number;
  children: React.ReactNode;
}> = ({ at, x = 1190, y, w = 630, icone, cor = OURO, size = 32, children }) => (
  <Box
    at={at}
    x={x}
    y={y}
    w={w}
    borda={rgba(cor, 0.55)}
    style={{
      padding: "20px 26px",
      display: "flex",
      alignItems: "center",
      gap: 20,
    }}
  >
    <span style={{ fontFamily: EMOJI, fontSize: size * 1.3, lineHeight: 1 }}>
      {icone}
    </span>
    <span style={{ fontWeight: 600, fontSize: size, lineHeight: 1.25 }}>
      {children}
    </span>
  </Box>
);

const Chip: React.FC<{
  at: number;
  x: number;
  y: number;
  cor?: string;
  size?: number;
  children: React.ReactNode;
}> = ({ at, x, y, cor = OURO, size = 34, children }) => {
  const k = useK(at, 14, SNAP);
  const f = useCurrentFrame();
  if (f < fr(at)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * k})`,
        opacity: Math.min(1, k * 1.4),
        padding: `${size * 0.4}px ${size * 0.8}px`,
        borderRadius: 999,
        border: `2.5px solid ${cor}`,
        background: rgba(cor, 0.14),
        color: cor,
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: size,
        whiteSpace: "nowrap",
        boxShadow: `0 0 ${18 * k}px ${rgba(cor, 0.25)}`,
      }}
    >
      {children}
    </div>
  );
};

const Emo: React.FC<{
  at: number;
  x: number;
  y: number;
  size: number;
  children: string;
}> = ({ at, x, y, size, children }) => {
  const f = useCurrentFrame();
  const k = useK(at, 14, SNAP);
  if (f < fr(at)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + Math.sin(f / 22) * 5,
        transform: `translate(-50%,-50%) scale(${0.4 + 0.6 * k})`,
        opacity: Math.min(1, k * 1.5),
        fontFamily: EMOJI,
        fontSize: size,
        lineHeight: 1,
      }}
    >
      {children}
    </div>
  );
};

const Texto: React.FC<{
  at: number;
  x?: number;
  y: number;
  w?: number;
  size?: number;
  cor?: string;
  font?: string;
  weight?: number;
  align?: "center" | "left";
  children: React.ReactNode;
}> = ({
  at,
  x = 0,
  y,
  w = W,
  size = 40,
  cor = C.ink,
  font = SANS,
  weight = 600,
  align = "center",
  children,
}) => {
  const f = useCurrentFrame();
  const k = useK(at, 14);
  if (f < fr(at) - 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        textAlign: align,
        fontFamily: font,
        fontSize: size,
        fontWeight: weight,
        color: cor,
        lineHeight: 1.3,
        opacity: k,
        transform: `translateY(${(1 - k) * 24}px)`,
        filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

// carimbo CERTO / ERRADO
const Carimbo: React.FC<{
  at: number;
  x: number;
  y: number;
  ok: boolean;
  size?: number;
  texto?: string;
}> = ({ at, x, y, ok, size = 64, texto }) => {
  const f = useCurrentFrame();
  if (f < fr(at)) return null;
  const k = it(f, fr(at), fr(at) + 10, 0, 1, OUT);
  const cor = ok ? VERDE : VERM;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(-8deg) scale(${1.8 - 0.8 * k})`,
        opacity: k,
        padding: `${size * 0.18}px ${size * 0.5}px`,
        border: `${size * 0.09}px solid ${cor}`,
        borderRadius: 16,
        color: cor,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: 6,
        whiteSpace: "nowrap",
        background: rgba(cor, 0.1),
        boxShadow: `0 0 40px ${rgba(cor, 0.35)}`,
      }}
    >
      {texto ?? (ok ? "✓ CERTO" : "✗ ERRADO")}
    </div>
  );
};

// pegadinha: frase falsa → riscada + ERRADO → correção
const Pegadinha: React.FC<{
  at: number;
  x?: number;
  y?: number;
  w?: number;
  frase: string;
  errado: number;
  correcao?: string;
  corrAt?: number;
  size?: number;
}> = ({
  at,
  x = 260,
  y = 300,
  w = 1400,
  frase,
  errado,
  correcao,
  corrAt,
  size = 50,
}) => {
  const f = useCurrentFrame();
  const risco = it(f, fr(errado), fr(errado) + 12, 0, 1, OUT);
  return (
    <>
      <Box
        at={at}
        x={x}
        y={y}
        w={w}
        borda={rgba(VERM, 0.75)}
        style={{
          padding: "40px 56px 46px",
          boxShadow: `0 0 40px ${rgba(VERM, 0.2)}`,
        }}
      >
        <div
          style={{
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 4,
            color: VERM,
            marginBottom: 20,
          }}
        >
          <span style={{ fontFamily: EMOJI }}>⚠️</span> PEGADINHA DE BANCA
        </div>
        <div
          style={{
            position: "relative",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: size,
            lineHeight: 1.35,
            color: mix(C.ink, C.dim, risco),
          }}
        >
          “{frase}”
          {risco > 0 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: "52%",
                width: `${risco * 100}%`,
                height: 5,
                background: VERM,
                borderRadius: 3,
                boxShadow: `0 0 12px ${VERM}`,
              }}
            />
          )}
        </div>
      </Box>
      <Carimbo at={errado} x={x + w - 150} y={y - 18} ok={false} size={44} />
      {correcao && corrAt !== undefined && (
        <Texto
          at={corrAt}
          x={x}
          y={y + 330}
          w={w}
          size={46}
          cor={VERDE}
          weight={700}
        >
          ✓ {correcao}
        </Texto>
      )}
    </>
  );
};

// contador "pause e responda" (5 s)
const Pausa: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const a = inicioPausa(i),
    b = a + PAUSA * FPS;
  if (f < a || f > b + 8) return null;
  const k = Math.min(
    it(f, a, a + 10, 0, 1, OUT),
    1 - it(f, b - 2, b + 8, 0, 1, IN),
  );
  const prog = P(f, a, b);
  const n = Math.max(1, Math.ceil(PAUSA - (f - a) / FPS));
  const R = 46,
    circ = 2 * Math.PI * R;
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2,
        top: 960,
        transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`,
        opacity: k,
        display: "flex",
        alignItems: "center",
        gap: 26,
        padding: "14px 40px 14px 18px",
        borderRadius: 999,
        background: "rgba(4,18,15,0.92)",
        border: `2px solid ${rgba(OURO, 0.7)}`,
        fontFamily: SANS,
      }}
    >
      <svg width={110} height={110}>
        <circle
          cx={55}
          cy={55}
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={8}
        />
        <circle
          cx={55}
          cy={55}
          r={R}
          fill="none"
          stroke={OURO}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * prog}
          transform="rotate(-90 55 55)"
        />
        <text
          x={55}
          y={70}
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight={800}
          fontSize={44}
          fill={C.ink}
        >
          {n}
        </text>
      </svg>
      <span
        style={{ fontWeight: 800, fontSize: 40, letterSpacing: 3, color: OURO }}
      >
        ⏸ PAUSE E RESPONDA
      </span>
    </div>
  );
};

// ========== CENAS (Ep. 4: arts. 8º a 14-B) ==========

// mapa da lei: hoje acende o começo do Título II (arts. 8º a 14-B)
const MAPA: [string, string, string][] = [
  ["DISPOSIÇÃO", "Preliminar", "Art. 1º"],
  ["TÍTULO I", "Disposições gerais", "Arts. 2º e 3º"],
  ["TÍTULO II", "Do SUS", "Arts. 4º a 19-Z"],
  ["TÍTULO III", "Serviços privados", "Arts. 20 a 26"],
  ["TÍTULO III-A", "Telessaúde", "Arts. 26-A a 26-H"],
  ["TÍTULO IV", "Recursos humanos", "Arts. 27 a 30"],
  ["TÍTULO V", "Financiamento", "Arts. 31 a 38"],
  ["FINAIS", "Disposições finais", "Arts. 39 a 55"],
];
const MX = 97,
  MW = 200,
  MG = 18,
  MY = 330,
  MH = 260;
const mapaX = (i: number) => MX + i * (MW + MG);
const M0 = 10.74; // começa o mapa

const Mapa: React.FC = () => {
  const f = useCurrentFrame();
  const foco = it(f, fr(M0 + 1.4), fr(M0 + 1.4) + 18, 0, 1, OUT);
  return (
    <>
      <Cabeca at={M0} titulo="Mapa da lei" sub="onde estamos hoje" />
      {MAPA.map(([tit, nome, arts], i) => {
        const at = M0 + 0.1 + i * 0.12;
        const k = useK(at, 14, SNAP);
        if (f < fr(at)) return null;
        const hoje = i === 2;
        const cor = hoje ? YEL : NEON;
        const op = hoje ? 1 : i < 2 ? 1 - 0.65 * foco : 1 - 0.5 * foco;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: mapaX(i),
              top: MY,
              width: MW,
              height: MH,
              boxSizing: "border-box",
              borderRadius: 22,
              padding: "22px 14px",
              background: hoje ? "rgba(14,52,40,0.95)" : C.box,
              border: `2px solid ${hoje ? rgba(cor, 0.35 + 0.55 * foco) : C.boxBorder}`,
              boxShadow: hoje ? `0 0 ${30 * foco}px ${rgba(cor, 0.3)}` : "none",
              opacity: Math.min(1, k * 1.3) * op,
              transform: `translateY(${(1 - k) * 40}px)`,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              fontFamily: SANS,
              overflow: "hidden",
            }}
          >
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: 2, color: cor }}>
              {tit}
            </span>
            <span style={{ fontFamily: SERIF, fontSize: 28, lineHeight: 1.1, color: C.ink }}>
              {nome}
            </span>
            <span style={{ marginTop: "auto", fontWeight: 600, fontSize: 21, color: C.dim }}>
              {arts}
            </span>
            {hoje && (
              <div
                style={{
                  position: "absolute",
                  left: MW * 0.66,
                  top: 0,
                  width: MW * 0.16,
                  height: "100%",
                  background: rgba(YEL, 0.16 * foco),
                  borderLeft: `2px dashed ${rgba(YEL, 0.7 * foco)}`,
                  borderRight: `2px dashed ${rgba(YEL, 0.7 * foco)}`,
                }}
              />
            )}
          </div>
        );
      })}
      <Texto at={M0 + 1.4} x={mapaX(2) + MW / 2 - 300} w={600} y={MY + MH + 40} size={32} cor={YEL} weight={800}>
        EPISÓDIO 4 · Arts. 8º a 14-B
      </Texto>
      <Chip at={16.62} x={420} y={MY + MH + 190} cor={NEON} size={30}>
        organização
      </Chip>
      <Chip at={17.74} x={760} y={MY + MH + 190} cor={YEL} size={30}>
        direção
      </Chip>
      <Chip at={18.74} x={1080} y={MY + MH + 190} cor={NEON} size={30}>
        gestão
      </Chip>
      <Chip at={20.24} x={1470} y={MY + MH + 190} cor={NEON} size={30}>
        questões no final ✍️
      </Chip>
    </>
  );
};

const QUEM: [number, string, string][] = [
  [1.48, "🏛️", "o presidente?"],
  [2.54, "🏢", "o governador?"],
  [3.56, "🏙️", "o prefeito?"],
];

const Abertura: React.FC = () => (
  <>
    <Fase de={0} ate={10.6}>
      <Texto at={0} y={150} size={30} cor={MINT} weight={600}>
        LEI Nº 8.080/1990 · EPISÓDIO 4
      </Texto>
      <Texto at={0.1} y={210} size={120} weight={800} cor={NEON}>
        Quem manda no SUS?
      </Texto>
      {QUEM.map(([at, ic, txt], i) => (
        <Box
          key={i}
          at={at}
          x={250 + i * 500}
          y={420}
          w={420}
          h={220}
          borda={rgba(YEL, 0.5)}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 90, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontFamily: SERIF, fontSize: 52, color: YEL }}>{txt}</span>
        </Box>
      ))}
      <Texto at={4.94} y={720} size={40}>
        cai em toda prova, e muita gente erra
      </Texto>
      <Chip at={8.5} x={960} y={880} cor={VERM} size={40}>
        ✗ achar que o SUS tem um chefe só
      </Chip>
    </Fase>
    <Fase de={M0} ate={24.0}>
      <Mapa />
    </Fase>
  </>
);

// degraus da hierarquização (art. 8º)
const DEGRAUS: [number, string, string][] = [
  [52.16, "🏠", "posto de saúde"],
  [54.06, "👩‍⚕️", "especialista"],
  [55.74, "🏥", "hospital de alta complexidade"],
];

const Art8: React.FC = () => (
  <>
    <Fase de={24.12} ate={46.0}>
      <Cabeca at={24.12} titulo="Art. 8º" sub="como o SUS se organiza" />
      <LeiSeca at={24.2} size={36} w={1000}>
        Art. 8º As ações e serviços de saúde, executados pelo Sistema Único de
        Saúde (SUS), seja diretamente ou mediante{" "}
        <G at={30.3}>participação complementar da iniciativa privada</G>, serão
        organizados de forma <G at={35.34}>regionalizada</G> e{" "}
        <G at={36.76}>hierarquizada</G> em{" "}
        <G at={37.92}>níveis de complexidade crescente</G>.
      </LeiSeca>
      <Texto at={40.34} x={1190} w={630} y={300} size={28} cor={C.dim} weight={700}>
        REPARE EM 3 PALAVRAS
      </Texto>
      <Chip at={42.32} x={1505} y={420} size={36}>
        regionalizada
      </Chip>
      <Chip at={43.68} x={1505} y={530} size={36} cor={YEL}>
        hierarquizada
      </Chip>
      <Chip at={44.96} x={1505} y={640} size={36}>
        crescente
      </Chip>
    </Fase>
    <Fase de={46.1} ate={58.5}>
      <Cabeca at={46.1} titulo="Na prática" sub="regiões e níveis" />
      <Box at={46.1} x={120} y={270} w={620} h={560} borda={rgba(NEON, 0.6)} style={{ padding: "36px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: NEON }}>Regionalizada</div>
        <div style={{ fontFamily: EMOJI, fontSize: 150, lineHeight: 1, marginTop: 50, textAlign: "center" }}>🗺️</div>
        <div style={{ fontFamily: SERIF, fontSize: 46, marginTop: 50 }}>dividir o atendimento por regiões</div>
      </Box>
      <Texto at={49.02} x={820} w={980} y={270} size={40} cor={YEL} weight={800} align="left">
        Hierarquizada: organizar por níveis
      </Texto>
      {DEGRAUS.map(([at, ic, txt], i) => (
        <Box
          key={i}
          at={at}
          x={820 + i * 330}
          y={720 - i * 150}
          w={310}
          h={110 + i * 150}
          borda={rgba(i === 2 ? YEL : NEON, 0.55)}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: 8, paddingTop: 18, textAlign: "center" }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 48, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontWeight: 700, fontSize: 26, lineHeight: 1.15, padding: "0 10px" }}>{txt}</span>
        </Box>
      ))}
      <Texto at={57.24} x={820} w={980} y={870} size={32} cor={C.dim} align="left">
        do mais simples → para o mais complexo ↗
      </Texto>
    </Fase>
    <Fase de={58.66} ate={67.2}>
      <Pegadinha
        at={58.66}
        frase="Os serviços do SUS são organizados em níveis de complexidade decrescente."
        errado={62.56}
        correcao="É crescente: do mais simples para o mais complexo."
        corrAt={63.54}
      />
    </Fase>
    <Fase de={67.34} ate={73.1}>
      <Emo at={67.34} x={960} y={330} size={150}>
        🏢
      </Emo>
      <Texto at={67.44} y={460} size={44} font={SERIF} weight={400}>
        Guarde: essa regra vale também para o
      </Texto>
      <Texto at={69.92} y={560} size={56} weight={800} cor={YEL}>
        serviço privado que participa do SUS
      </Texto>
      <Chip at={72.08} x={960} y={760} size={36}>
        de forma complementar
      </Chip>
    </Fase>
  </>
);

const ESFERAS: [number, string, string, string][] = [
  [110.46, "🏛️", "União", "Ministério da Saúde"],
  [112.66, "🏢", "Estado e DF", "Secretaria Estadual de Saúde"],
  [116.82, "🏙️", "Município", "Secretaria Municipal de Saúde"],
];

const Art9: React.FC = () => (
  <>
    <Fase de={73.26} ate={102.9}>
      <Cabeca at={73.26} titulo="Art. 9º" sub="quem dirige o SUS" />
      <LeiSeca at={73.4} size={29} w={1000}>
        Art. 9º A direção do Sistema Único de Saúde (SUS) é{" "}
        <G at={75.92}>única</G>, de acordo com o inciso I do art. 198 da
        Constituição Federal, sendo exercida{" "}
        <G at={82.02}>em cada esfera de governo</G> pelos seguintes órgãos:
        <br />
        I - no âmbito da União, pelo <G at={87.66}>Ministério da Saúde</G>;
        <br />
        II - no âmbito dos Estados e do Distrito Federal, pela respectiva{" "}
        <G at={93.86}>Secretaria de Saúde</G> ou órgão equivalente; e
        <br />
        III - no âmbito dos Municípios, pela respectiva{" "}
        <G at={100.36}>Secretaria de Saúde</G> ou órgão equivalente.
      </LeiSeca>
      <Linha at={86.42} y={300} icone="🏛️">
        União → Ministério da Saúde
      </Linha>
      <Linha at={90.56} y={450} icone="🏢" cor={YEL}>
        Estados e DF → Secretaria de Saúde
      </Linha>
      <Linha at={98.14} y={600} icone="🏙️">
        Municípios → Secretaria de Saúde
      </Linha>
    </Fase>
    <Fase de={103.26} ate={120.3}>
      <Texto at={103.26} y={150} size={34} cor={C.dim} weight={700}>
        RESPONDENDO À PERGUNTA DO COMEÇO
      </Texto>
      <Texto at={105.98} y={210} size={76} weight={800} cor={NEON}>
        O SUS não tem um chefe só
      </Texto>
      <Texto at={108.24} y={340} size={44} font={SERIF} weight={400} cor={YEL}>
        tem uma direção em cada esfera
      </Texto>
      {ESFERAS.map(([at, ic, nome, orgao], i) => (
        <Box
          key={i}
          at={at}
          x={160 + i * 545}
          y={470}
          w={510}
          h={360}
          borda={rgba(i === 1 ? YEL : NEON, 0.55)}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center", padding: 20 }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 100, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontWeight: 800, fontSize: 44, color: i === 1 ? YEL : NEON }}>{nome}</span>
          <span style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1.15 }}>{orgao}</span>
        </Box>
      ))}
    </Fase>
    <Fase de={120.46} ate={129.9}>
      <Pegadinha
        at={120.46}
        frase="A direção do SUS nos Estados é exercida pelo Ministério da Saúde."
        errado={126.0}
        correcao="O Ministério só dirige no âmbito da União."
        corrAt={126.96}
      />
    </Fase>
    <Fase de={130.08} ate={141.0}>
      <Pegadinha
        at={130.08}
        frase="A direção do SUS é única nacional."
        errado={133.52}
        correcao="Direção única em CADA esfera de governo (mesma ideia do art. 7º)."
        corrAt={135.24}
      />
    </Fase>
  </>
);

const DISTRITOS = [207.5, 207.84, 208.0, 208.44];

const Art10e11: React.FC = () => (
  <>
    <Fase de={141.14} ate={164.8}>
      <Cabeca at={141.14} titulo="Art. 10" sub="consórcios" />
      <LeiSeca at={141.3} size={40} w={1000}>
        Art. 10. Os municípios <G at={143.18}>poderão</G> constituir{" "}
        <G at={144.22}>consórcios</G> para desenvolver em conjunto as ações e os
        serviços de saúde que lhes correspondam.
      </LeiSeca>
      <Emo at={150.34} x={1500} y={330} size={120}>
        🏘️
      </Emo>
      <Texto at={150.34} x={1190} w={630} y={430} size={36}>
        cidades vizinhas se juntam
      </Texto>
      <Linha at={153.32} y={520} icone="🏥" size={30}>
        3 cidades pequenas dividem um mesmo hospital
      </Linha>
      <Chip at={159.6} x={1505} y={740} size={34} cor={YEL}>
        PODERÃO = possibilidade
      </Chip>
      <Chip at={163.44} x={1505} y={840} size={34} cor={VERM}>
        não é obrigação
      </Chip>
    </Fase>
    <Fase de={164.96} ate={172.2}>
      <Pegadinha
        at={164.96}
        frase="Os municípios deverão constituir consórcios."
        errado={169.3}
        correcao="A lei diz PODERÃO."
        corrAt={170.26}
      />
    </Fase>
    <Fase de={172.32} ate={192.2}>
      <Cabeca at={172.32} titulo="Art. 10, § 1º" sub="direção única no consórcio" />
      <LeiSeca at={172.4} size={38} w={1000}>
        § 1º Aplica-se aos consórcios administrativos intermunicipais o{" "}
        <G at={177.34}>princípio da direção única</G>, e os respectivos atos
        constitutivos disporão sobre sua observância.
      </LeiSeca>
      <Linha at={183.74} y={300} icone="🤝">
        mesmo juntas, as cidades seguem a direção única
      </Linha>
      <Linha at={188.24} y={460} icone="📄" cor={YEL}>
        o documento que cria o consórcio diz como funciona
      </Linha>
    </Fase>
    <Fase de={192.32} ate={210.5}>
      <Cabeca at={192.32} titulo="Art. 10, § 2º" sub="distritos" />
      <LeiSeca at={192.4} size={36} w={1000}>
        § 2º No nível municipal, o Sistema Único de Saúde (SUS), poderá
        organizar-se em <G at={196.88}>distritos</G> de forma a integrar e
        articular recursos, técnicas e práticas voltadas para a{" "}
        <G at={202.78}>cobertura total</G> das ações de saúde.
      </LeiSeca>
      <Texto at={205.38} x={1190} w={630} y={290} size={40} cor={YEL} weight={800}>
        distritos sanitários
      </Texto>
      {DISTRITOS.map((at, i) => (
        <Box
          key={i}
          at={at}
          x={1230 + (i % 2) * 290}
          y={380 + Math.floor(i / 2) * 210}
          w={270}
          h={190}
          borda={rgba(NEON, 0.5)}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 60, lineHeight: 1 }}>📍</span>
          <span style={{ fontWeight: 700, fontSize: 28 }}>Distrito {i + 1}</span>
        </Box>
      ))}
      <Texto at={208.88} x={1190} w={630} y={830} size={30} cor={C.dim}>
        a cidade dividida em áreas para cobrir todo mundo
      </Texto>
    </Fase>
    <Fase de={210.62} ate={219.2}>
      <Texto at={210.62} y={150} size={190} weight={800} cor={C.dim}>
        Art. 11
      </Texto>
      <Carimbo at={212.36} x={960} y={500} ok={false} size={90} texto="VETADO" />
      <Texto at={213.28} y={630} size={52} font={SERIF} weight={400}>
        não existe texto
      </Texto>
      <Chip at={214.82} x={960} y={820} cor={VERM} size={38}>
        ⚠️ questão citando o conteúdo do art. 11? desconfie
      </Chip>
    </Fase>
  </>
);

const SETORES: [number, string, string][] = [
  [251.26, "🍽️", "comida"],
  [252.16, "💧", "água"],
  [252.88, "🚽", "esgoto"],
  [253.68, "🏫", "escola"],
];

const Art12: React.FC = () => (
  <>
    <Fase de={219.36} ate={246.3}>
      <Cabeca at={219.36} titulo="Art. 12" sub="comissões intersetoriais" />
      <LeiSeca at={219.5} size={27} w={1000}>
        Art. 12. Serão criadas <G at={221.56}>comissões intersetoriais</G> de{" "}
        <G at={223.42}>âmbito nacional</G>,{" "}
        <G at={224.66}>subordinadas ao Conselho Nacional de Saúde</G>,
        integradas pelos Ministérios e órgãos competentes e por entidades
        representativas da sociedade civil.
        <br />
        Parágrafo único. As comissões intersetoriais terão a finalidade de
        articular políticas e programas de interesse para a saúde, cuja execução
        envolva <G at={243.5}>áreas não compreendidas no âmbito do SUS</G>.
      </LeiSeca>
      <Linha at={227.48} y={300} icone="🏛️">
        Ministérios e órgãos competentes
      </Linha>
      <Linha at={231.02} y={440} icone="👥" cor={YEL}>
        entidades da sociedade civil
      </Linha>
      <Linha at={237.62} y={600} icone="🧩">
        articular políticas de áreas fora do SUS
      </Linha>
    </Fase>
    <Fase de={246.5} ate={266.6}>
      <Cabeca at={246.5} titulo="Em palavras simples" />
      <Texto at={247.88} y={250} size={44} font={SERIF} weight={400}>
        muita coisa que afeta a saúde não é do SUS
      </Texto>
      {SETORES.map(([at, ic, nome], i) => (
        <Box
          key={i}
          at={at}
          x={300 + i * 340}
          y={340}
          w={300}
          h={190}
          borda={rgba(YEL, 0.5)}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 70, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontWeight: 700, fontSize: 32 }}>{nome}</span>
        </Box>
      ))}
      <Texto at={254.68} y={570} size={40}>
        a comissão intersetorial junta esses setores
      </Texto>
      <Texto at={258.02} y={690} size={30} cor={C.dim} weight={700}>
        AS 3 MARCAS DELA
      </Texto>
      <Chip at={259.74} x={430} y={820} size={34}>
        nacional
      </Chip>
      <Chip at={261.38} x={960} y={820} size={34} cor={YEL}>
        subordinada ao CNS
      </Chip>
      <Chip at={264.3} x={1490} y={820} size={34}>
        áreas fora do SUS
      </Chip>
    </Fase>
  </>
);

// art. 13: as 6 atividades [tempo, emoji, nome, macete, tempo do macete]
const ATIVIDADES: [number, string, string, string, number][] = [
  [276.6, "🍎", "alimentação e nutrição", "comida", 300.12],
  [279.86, "💧", "saneamento e meio ambiente", "água", 300.96],
  [283.24, "💊", "vigilância sanitária e farmacoepidemiologia", "remédio", 301.66],
  [287.5, "👩‍⚕️", "recursos humanos", "gente", 302.5],
  [291.04, "🔬", "ciência e tecnologia", "pesquisa", 303.24],
  [294.44, "👷", "saúde do trabalhador", "trabalho", 304.12],
];

const Art13: React.FC = () => (
  <>
    <Fase de={266.76} ate={304.9}>
      <Cabeca at={266.76} titulo="Art. 13" sub="6 atividades" />
      <LeiSeca at={266.9} size={30} w={760}>
        Art. 13. A articulação das políticas e programas, a cargo das comissões
        intersetoriais, abrangerá, em especial, as seguintes atividades:
      </LeiSeca>
      <Texto at={297.4} x={120} w={760} y={640} size={44} cor={YEL} weight={800} align="left">
        São seis. Macete 👉
      </Texto>
      {ATIVIDADES.map(([at, ic, nome, mac, macAt], i) => (
        <Tile
          key={i}
          at={at}
          x={980 + (i % 3) * 280}
          y={290 + Math.floor(i / 3) * 280}
          icone={ic}
          nome={`${["I", "II", "III", "IV", "V", "VI"][i]} · ${nome}`}
          cor={i === 2 ? YEL : NEON}
          selo={mac}
          seloAt={macAt}
        />
      ))}
    </Fase>
    <Fase de={305.08} ate={314.4}>
      <Cabeca at={305.08} titulo="Inciso III" sub="interessa a quem é da farmácia" />
      <Emo at={309.72} x={960} y={400} size={150}>
        💊
      </Emo>
      <Texto at={309.72} y={520} size={64} weight={800} cor={YEL}>
        farmacoepidemiologia
      </Texto>
      <Texto at={310.74} y={640} size={46} font={SERIF} weight={400}>
        o estudo do uso e dos efeitos dos remédios na população
      </Texto>
    </Fase>
    <Fase de={314.56} ate={322.9}>
      <Pegadinha
        at={314.56}
        frase="Vigilância epidemiológica e farmacoepidemiologia."
        errado={319.2}
        correcao="O inciso III fala em vigilância SANITÁRIA."
        corrAt={320.1}
      />
    </Fase>
  </>
);

const Art14: React.FC = () => (
  <>
    <Fase de={323.04} ate={360.3}>
      <Cabeca at={323.04} titulo="Art. 14" sub="SUS + ensino" />
      <LeiSeca at={323.2} size={27} w={1000}>
        Art. 14. Deverão ser criadas{" "}
        <G at={325.58}>Comissões Permanentes de integração</G> entre os serviços
        de saúde e as{" "}
        <G at={329.76}>instituições de ensino profissional e superior</G>.
        <br />
        Parágrafo único. Cada uma dessas comissões terá por finalidade propor
        prioridades, métodos e estratégias para a formação e{" "}
        <G at={341.44}>educação continuada</G> dos recursos humanos do Sistema
        Único de Saúde (SUS), na esfera correspondente, assim como em relação à{" "}
        <G at={347.56}>pesquisa</G> e à cooperação técnica entre essas
        instituições.
      </LeiSeca>
      <Emo at={351.76} x={1370} y={340} size={90}>
        🏥
      </Emo>
      <Emo at={352.3} x={1505} y={340} size={90}>
        🤝
      </Emo>
      <Emo at={352.9} x={1640} y={340} size={90}>
        🎓
      </Emo>
      <Texto at={352.92} x={1190} w={630} y={440} size={38}>
        a ponte entre o SUS e a faculdade
      </Texto>
      <Chip at={356.22} x={1360} y={640} size={32}>
        formar
      </Chip>
      <Chip at={356.94} x={1640} y={640} size={32} cor={YEL}>
        atualizar
      </Chip>
      <Chip at={359.16} x={1505} y={750} size={32}>
        pesquisar junto
      </Chip>
    </Fase>
    <Fase de={360.52} ate={368.5}>
      <Texto at={360.52} y={330} size={96} weight={800} cor={NEON}>
        Os artigos que mais caem 🔥
      </Texto>
      <Texto at={363.22} y={500} size={50} font={SERIF} weight={400}>
        14-A e 14-B
      </Texto>
      <Chip at={364.66} x={960} y={680} size={36} cor={YEL}>
        incluídos pela Lei 12.466/2011
      </Chip>
    </Fase>
  </>
);

const VERBOS: [number, string, string][] = [
  [409.64, "I", "decidir"],
  [424.94, "II", "definir diretrizes"],
  [443.0, "III", "fixar diretrizes"],
];

const Art14A: React.FC = () => (
  <>
    <Fase de={368.7} ate={390.0}>
      <Cabeca at={368.7} titulo="Art. 14-A" sub="Comissões Intergestores" />
      <LeiSeca at={368.8} size={38} w={1000}>
        Art. 14-A. As Comissões Intergestores{" "}
        <G at={372.3}>Bipartite e Tripartite</G> são reconhecidas como{" "}
        <G at={375.38}>foros de negociação e pactuação entre gestores</G>, quanto
        aos <G at={379.28}>aspectos operacionais</G> do Sistema Único de Saúde
        (SUS).
      </LeiSeca>
      <Linha at={381.72} y={300} icone="🧑‍💼">
        gestor = Ministério e Secretarias de Saúde
      </Linha>
      <Linha at={386.86} y={470} icone="🤝" cor={YEL}>
        pactuar = combinar e assinar embaixo
      </Linha>
    </Fase>
    <Fase de={390.16} ate={404.3}>
      <Cabeca at={390.16} titulo="Na prática" sub="a lei não diz quem compõe" />
      <Box at={394.24} x={160} y={290} w={760} h={480} borda={rgba(NEON, 0.6)} style={{ padding: "34px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: NEON }}>TRIPARTITE · CIT</div>
        <div style={{ fontFamily: SERIF, fontSize: 56, marginTop: 10 }}>as 3 esferas</div>
        <div style={{ fontFamily: EMOJI, fontSize: 80, marginTop: 30 }}>🏛️ 🏢 🏙️</div>
        <div style={{ fontWeight: 600, fontSize: 34, color: C.dim, marginTop: 20 }}>União + Estados + Municípios</div>
      </Box>
      <Box at={399.68} x={1000} y={290} w={760} h={480} borda={rgba(YEL, 0.6)} style={{ padding: "34px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: YEL }}>BIPARTITE · CIB</div>
        <div style={{ fontFamily: SERIF, fontSize: 56, marginTop: 10 }}>2 esferas</div>
        <div style={{ fontFamily: EMOJI, fontSize: 80, marginTop: 30 }}>🏢 🏙️</div>
        <div style={{ fontWeight: 600, fontSize: 34, color: C.dim, marginTop: 20 }}>o Estado + os municípios daquele Estado</div>
      </Box>
    </Fase>
    <Fase de={404.52} ate={457.4}>
      <Cabeca at={404.52} titulo="Art. 14-A, parágrafo único" sub="objetivos" />
      <LeiSeca at={404.6} size={30} w={1640} rotulo="AS COMISSÕES TÊM POR OBJETIVO">
        I - <G at={409.64}>decidir</G> sobre os aspectos{" "}
        <G at={411.08}>operacionais, financeiros e administrativos</G> da gestão
        compartilhada do SUS, em conformidade com a definição da política
        consubstanciada em planos de saúde,{" "}
        <G at={420.98}>aprovados pelos conselhos de saúde</G>;
        <br />
        II - <G at={424.94}>definir diretrizes</G>, de âmbito nacional, regional e
        intermunicipal, a respeito da organização das redes de ações e serviços
        de saúde, principalmente no tocante à sua governança institucional e à
        integração das ações e serviços dos entes federados;
        <br />
        III - <G at={443.0}>fixar diretrizes</G> sobre as regiões de saúde,
        distrito sanitário, integração de territórios,{" "}
        <G at={448.8}>referência e contrarreferência</G> e demais aspectos
        vinculados à integração das ações e serviços de saúde entre os entes
        federados.
      </LeiSeca>
      {VERBOS.map(([at, n, v], i) => (
        <Chip key={i} at={at} x={430 + i * 530} y={930} size={32} cor={i === 1 ? YEL : NEON}>
          {n} · {v}
        </Chip>
      ))}
    </Fase>
    <Fase de={457.58} ate={469.6}>
      <Pegadinha
        at={457.58}
        frase="As Comissões Intergestores aprovam os planos de saúde."
        errado={462.28}
        correcao="Quem aprova os planos são os CONSELHOS de saúde."
        corrAt={463.28}
      />
    </Fase>
    <Fase de={469.72} ate={482.9}>
      <Cabeca at={469.72} titulo="Não confunda" sub="as duas comissões" />
      <Box at={471.88} x={160} y={290} w={760} h={500} borda={rgba(NEON, 0.6)} style={{ padding: "34px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: NEON }}>ART. 12</div>
        <div style={{ fontFamily: SERIF, fontSize: 64, marginTop: 6, color: NEON }}>Intersetorial</div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 30, lineHeight: 1.3 }}>🧩 junta setores de fora do SUS</div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 20, lineHeight: 1.3 }}>🏛️ subordinada ao Conselho Nacional de Saúde</div>
      </Box>
      <Box at={479.08} x={1000} y={290} w={760} h={500} borda={rgba(YEL, 0.6)} style={{ padding: "34px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: YEL }}>ART. 14-A</div>
        <div style={{ fontFamily: SERIF, fontSize: 64, marginTop: 6, color: YEL }}>Intergestores</div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 30, lineHeight: 1.3 }}>🧑‍💼 junta os gestores do próprio SUS</div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 20, lineHeight: 1.3 }}>🤝 negociação e pactuação</div>
      </Box>
    </Fase>
  </>
);

const Art14B: React.FC = () => (
  <>
    <Fase de={483.02} ate={514.9}>
      <Cabeca at={483.02} titulo="Art. 14-B" sub="Conass e Conasems" />
      <LeiSeca at={483.1} size={28} w={1000}>
        Art. 14-B. O Conselho Nacional de Secretários de Saúde (
        <G at={488.12}>Conass</G>) e o Conselho Nacional de Secretarias
        Municipais de Saúde (<G at={492.64}>Conasems</G>) são reconhecidos como
        entidades representativas dos entes estaduais e municipais para tratar de
        matérias referentes à saúde e declarados de{" "}
        <G at={502.5}>utilidade pública e de relevante função social</G>, na
        forma do regulamento.
      </LeiSeca>
      <Texto at={507.44} x={1190} w={630} y={290} size={28} cor={C.dim} weight={700}>
        MACETE
      </Texto>
      <Box at={508.56} x={1190} y={360} w={630} h={220} borda={rgba(NEON, 0.6)} style={{ padding: "26px 34px" }}>
        <div style={{ fontWeight: 800, fontSize: 56 }}>
          CONA<span style={{ color: NEON }}>SS</span>
        </div>
        <div style={{ fontWeight: 600, fontSize: 34, marginTop: 10 }}>
          <span style={{ fontFamily: EMOJI }}>🏢</span> dois esses → E<span style={{ color: NEON }}>s</span>tado<span style={{ color: NEON }}>s</span>
        </div>
      </Box>
      <Box at={511.26} x={1190} y={620} w={630} h={220} borda={rgba(YEL, 0.6)} style={{ padding: "26px 34px" }}>
        <div style={{ fontWeight: 800, fontSize: 56 }}>
          CONASE<span style={{ color: YEL }}>M</span>S
        </div>
        <div style={{ fontWeight: 600, fontSize: 34, marginTop: 10 }}>
          <span style={{ fontFamily: EMOJI }}>🏙️</span> com M → <span style={{ color: YEL }}>M</span>unicípios
        </div>
      </Box>
    </Fase>
    <Fase de={515.02} ate={548.8}>
      <Cabeca at={515.02} titulo="Art. 14-B, §§ 1º e 2º" sub="dinheiro e Cosems" />
      <LeiSeca at={515.1} x={120} size={29} w={780} rotulo="§ 1º">
        O Conass e o Conasems receberão recursos do orçamento geral da União por
        meio do <G at={521.3}>Fundo Nacional de Saúde</G>, para auxiliar no
        custeio de suas despesas institucionais, podendo ainda celebrar{" "}
        <G at={527.78}>convênios com a União</G>.
      </LeiSeca>
      <LeiSeca at={529.46} x={1000} size={29} w={780} rotulo="§ 2º">
        Os Conselhos de Secretarias Municipais de Saúde (
        <G at={534.06}>Cosems</G>) são reconhecidos como entidades que
        representam os entes municipais, no âmbito estadual, para tratar de
        matérias referentes à saúde, desde que{" "}
        <G at={543.4}>vinculados institucionalmente ao Conasems</G>, na forma que
        dispuserem seus estatutos.
      </LeiSeca>
    </Fase>
    <Fase de={548.94} ate={557.8}>
      <Pegadinha
        at={548.94}
        frase="Os Cosems devem estar vinculados ao Conass."
        errado={553.22}
        correcao="Cosems é de município → vincula-se ao CONASEMS."
        corrAt={554.14}
      />
    </Fase>
  </>
);

const Tile: React.FC<{
  at: number;
  x: number;
  y: number;
  icone: string;
  nome: string;
  cor?: string;
  selo?: string;
  seloAt?: number;
}> = ({ at, x, y, icone, nome, cor = OURO, selo, seloAt }) => (
  <>
    <Box
      at={at}
      x={x}
      y={y}
      w={250}
      h={190}
      borda={rgba(cor, 0.5)}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        textAlign: "center",
        padding: 10,
      }}
    >
      <span style={{ fontFamily: EMOJI, fontSize: 70, lineHeight: 1 }}>
        {icone}
      </span>
      <span style={{ fontWeight: 700, fontSize: 25, lineHeight: 1.15 }}>
        {nome}
      </span>
    </Box>
    {selo && seloAt !== undefined && (
      <Chip at={seloAt} x={x + 225} y={y + 10} size={22} cor={VERDE}>
        {selo}
      </Chip>
    )}
  </>
);

type Opcao = [string, string, number];
const Questao: React.FC<{
  de: number;
  ate: number;
  n: number;
  ce?: boolean;
  enunciado: string;
  opcoes?: Opcao[];
  pausa: number;
  gabAt: number;
  ok?: boolean;
  certa?: string;
  explicacao: string;
  explAt: number;
}> = ({
  de,
  ate,
  n,
  ce,
  enunciado,
  opcoes,
  pausa,
  gabAt,
  ok,
  certa,
  explicacao,
  explAt,
}) => {
  const f = useCurrentFrame();
  const revel = f >= fr(gabAt);
  return (
    <Fase de={de} ate={ate}>
      <Cabeca
        at={de}
        titulo={`Questão ${n}`}
        sub={ce ? "Certo ou errado?" : "Múltipla escolha"}
      />
      <Box
        at={de + 1.5}
        x={160}
        y={240}
        w={1600}
        borda={rgba(OURO, 0.4)}
        style={{ padding: "36px 50px" }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontSize: opcoes ? 42 : 50,
            lineHeight: 1.4,
          }}
        >
          {enunciado}
        </div>
      </Box>
      {opcoes?.map(([l, txt, at], i) => {
        const certaK = revel && l === certa;
        const apaga = revel && l !== certa;
        return (
          <div key={l} style={{ opacity: apaga ? 0.35 : 1 }}>
            <Box
              at={at}
              x={160}
              y={(enunciado.length > 70 ? 450 : 400) + i * 92}
              w={1600}
              h={78}
              borda={certaK ? VERDE : C.boxBorder}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "0 30px",
                background: certaK ? rgba(VERDE, 0.16) : C.box,
              }}
            >
              <span
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: certaK ? VERDE : rgba(OURO, 0.18),
                  color: certaK ? BG0 : OURO,
                  fontWeight: 800,
                  fontSize: 30,
                }}
              >
                {l}
              </span>
              <span style={{ fontSize: 34, fontWeight: 600 }}>{txt}</span>
            </Box>
          </div>
        );
      })}
      <Pausa i={pausa} />
      {ce && <Carimbo at={gabAt} x={W / 2} y={650} ok={!!ok} size={80} />}
      <Texto
        at={explAt}
        y={ce ? 790 : 935}
        x={160}
        w={1600}
        size={ce ? 40 : 34}
        cor={ce ? C.ink : VERDE}
        weight={600}
      >
        {explicacao}
      </Texto>
    </Fase>
  );
};


const Questoes: React.FC = () => (
  <>
    <Fase de={558.0} ate={564.2}>
      <Texto at={558.0} y={300} size={130} weight={800} cor={OURO}>
        Questões
      </Texto>
      <Texto at={558.3} y={470} size={46}>
        Agora é a sua vez <span style={{ fontFamily: EMOJI }}>✍️</span>
      </Texto>
      <Chip at={559.52} x={560} y={680} size={34}>
        1. leia a questão
      </Chip>
      <Chip at={560.54} x={960} y={680} size={34} cor={AZUL}>
        2. pause
      </Chip>
      <Chip at={561.6} x={1340} y={680} size={34} cor={VERDE}>
        3. responda
      </Chip>
      <Texto at={562.66} y={800} size={34} cor={C.dim}>
        depois eu dou o gabarito
      </Texto>
    </Fase>
    <Questao
      de={564.36}
      ate={583.1}
      n={1}
      ce
      pausa={0}
      gabAt={578.94}
      ok={false}
      enunciado="Segundo a Lei 8.080/1990, as ações e serviços do SUS são organizados de forma regionalizada e hierarquizada, em níveis de complexidade decrescente."
      explicacao="É complexidade CRESCENTE (art. 8º)."
      explAt={579.98}
    />
    <Questao
      de={583.28}
      ate={599.4}
      n={2}
      ce
      pausa={1}
      gabAt={592.68}
      ok={false}
      enunciado="No âmbito dos Estados, a direção do SUS é exercida pelo Ministério da Saúde."
      explicacao="Nos Estados: a respectiva Secretaria de Saúde ou órgão equivalente (art. 9º, II)."
      explAt={593.54}
    />
    <Questao
      de={599.56}
      ate={615.6}
      n={3}
      ce
      pausa={2}
      gabAt={609.96}
      ok={false}
      enunciado="Os municípios deverão constituir consórcios para desenvolver em conjunto as ações e serviços de saúde."
      explicacao="A lei diz PODERÃO, e ao consórcio se aplica a direção única (art. 10)."
      explAt={610.92}
    />
    <Questao
      de={615.82}
      ate={637.9}
      n={4}
      pausa={3}
      gabAt={633.6}
      certa="C"
      enunciado="As comissões intersetoriais de âmbito nacional são subordinadas:"
      opcoes={[
        ["A", "ao Ministério da Saúde", 620.78],
        ["B", "à Comissão Intergestores Tripartite", 623.46],
        ["C", "ao Conselho Nacional de Saúde", 626.38],
        ["D", "ao Conass", 629.2],
        ["E", "ao Conasems", 630.92],
      ]}
      explicacao="✓ Letra C — art. 12"
      explAt={634.66}
    />
    <Questao
      de={638.06}
      ate={674.2}
      n={5}
      pausa={4}
      gabAt={671.24}
      certa="B"
      enunciado="Segundo a Lei 8.080, as Comissões Intergestores Bipartite e Tripartite são reconhecidas como:"
      opcoes={[
        ["A", "órgãos de controle social", 647.46],
        ["B", "foros de negociação e pactuação entre gestores (aspectos operacionais)", 650.24],
        ["C", "instâncias que aprovam os planos de saúde", 657.02],
        ["D", "comissões subordinadas ao Conselho Nacional de Saúde", 660.82],
        ["E", "entidades de utilidade pública", 665.34],
      ]}
      explicacao="✓ Letra B — art. 14-A"
      explAt={672.48}
    />
  </>
);

const RESUMO: [number, string][] = [
  [675.68, "Regionalizado e hierarquizado, em complexidade crescente."],
  [682.28, "Direção única em cada esfera: Ministério e Secretarias de Saúde."],
  [692.38, "Municípios PODERÃO formar consórcios. Art. 11: vetado."],
  [698.0, "Intersetorial: subordinada ao CNS. Intergestores: pactuação."],
  [707.78, "Conass: Estados. Conasems: Municípios. Cosems → Conasems."],
];

const Resumo: React.FC = () => (
  <>
    <Fase de={674.38} ate={716.1}>
      <Cabeca at={674.38} titulo="Resumo" sub="em 40 segundos" />
      {RESUMO.map(([at, txt], i) => (
        <Box
          key={i}
          at={at}
          x={160}
          y={240 + i * 150}
          w={1600}
          h={124}
          borda={rgba(OURO, 0.4)}
          style={{ display: "flex", alignItems: "center", gap: 32, padding: "0 40px" }}
        >
          <span
            style={{
              width: 70,
              height: 70,
              flexShrink: 0,
              borderRadius: 35,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: OURO,
              color: BG0,
              fontWeight: 900,
              fontSize: 38,
            }}
          >
            {i + 1}
          </span>
          <span style={{ fontSize: 40, fontWeight: 600 }}>{txt}</span>
        </Box>
      ))}
    </Fase>
    <Fase de={716.28} ate={723.4}>
      <Texto at={716.28} y={300} size={36} cor={C.dim} weight={700}>
        NO PRÓXIMO EPISÓDIO
      </Texto>
      <Texto at={717.78} y={370} size={100} weight={800} cor={OURO}>
        Arts. 15 ao 19
      </Texto>
      <Texto at={719.92} y={510} size={46}>
        Competências da União, dos Estados e dos Municípios
      </Texto>
    </Fase>
  </>
);

const Final: React.FC = () => (
  <>
    <Fase de={723.56} ate={FIM_S + 0.6}>
      <Img
        src={staticFile("lei8080/logo.jpg")}
        style={{
          position: "absolute",
          left: W / 2 - 170,
          top: 230,
          width: 340,
          height: 340,
          borderRadius: "50%",
          border: `6px solid ${NEON}`,
          boxSizing: "border-box",
        }}
      />
      <Texto at={723.56} y={620} size={96} weight={800}>
        ME SIGA
      </Texto>
      <Texto at={724.04} y={750} size={54} font={SERIF} weight={400} cor={MINT}>
        para mais dicas sobre leis
      </Texto>
    </Fase>
    <Sequence from={FIM_FALA + 12}>
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 30 }}
      >
        <BonsEstudos />
      </AbsoluteFill>
    </Sequence>
  </>
);

// câmera: aproxima no trecho grifado e volta [segundos, quanto tempo fica perto, x, y do ponto]
const ZOOMS: [number, number, number, number][] = [];
// ---------- efeitos sonoros ----------
const PEGAS = [58.66, 120.46, 130.08, 164.96, 314.56, 457.58, 548.94];
const ERRADOS = [62.56, 126.0, 133.52, 169.3, 212.36, 319.2, 462.28, 553.22, 578.94, 592.68, 609.96];
const SFX: [number, string, number][] = [
  ...[M0, 24.12, 46.1, 67.34, 73.26, 103.26, 141.14, 172.32, 192.32, 210.62, 219.36, 246.5, 266.76, 305.08, 323.04, 360.52, 368.7, 390.16, 404.52, 469.72, 483.02, 515.02, 558.0, 674.38, 716.28].map(
    (s) => [fr(s), "whoosh", 0.28] as [number, string, number],
  ),
  ...PEGAS.map((s) => [fr(s), "plim", 0.12] as [number, string, number]),
  ...ERRADOS.map((s) => [fr(s), "carimbo", 0.6] as [number, string, number]),
  [FIM_FALA + 12, "sting", 0.7],
  ...MAPA.map((_, i) => [fr(M0 + 0.1 + i * 0.12), "pop", 0.1] as [number, string, number]),
  ...[633.6, 671.24].map((s) => [fr(s), "plim", 0.15] as [number, string, number]),
  ...ATIVIDADES.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...ESFERAS.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...QUEM.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...CORTES.flatMap((_, i) =>
    [0, 1, 2, 3, 4].map((j) => [inicioPausa(i) + j * FPS, "bip", 0.16] as [number, string, number]),
  ),
];


const BonsEstudos: React.FC = () => {
  const f = useCurrentFrame();
  const k = it(f, 0, 18, 0, 1, OUT);
  const k2 = it(f, 14, 32, 0, 1, OUT);
  return (
    <>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 130,
          color: OURO,
          opacity: k,
          transform: `translateY(${(1 - k) * 40}px)`,
          filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined,
        }}
      >
        Bons estudos!
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 30,
          color: C.dim,
          opacity: k2,
        }}
      >
        Fonte: Lei nº 8.080/1990, texto atualizado
      </div>
    </>
  );
};

// efeitos reais do Openverse (todos CC0)
const ARQ: Record<string, string> = {
  whoosh: "whoosh",
  plim: "ding",
  pop: "pop",
  carimbo: "carimbo",
  bip: "tique",
  sting: "sting",
};

// trilha só nos respiros: some enquanto ela fala e volta na abertura, nas pausas
// de "pause e responda", nos silêncios de 1,5 s ou mais e no final.
const FALA_FR = PALAVRAS.map((p) => fr(p.s));
const BLOCOS_FALA: [number, number][] = [];
FALA_FR.forEach((f) => {
  const ult = BLOCOS_FALA[BLOCOS_FALA.length - 1];
  if (ult && f - ult[1] < 45) ult[1] = f;
  else BLOCOS_FALA.push([f, f]);
});
const falando = (f: number) =>
  BLOCOS_FALA.some(([a, b]) => f >= a - 10 && f <= b + 20);
const NIVEL: number[] = [];
for (let f = 0, v = 0.22; f < DURATION + 30; f++) {
  const alvo = f > FIM_FALA ? 0.4 : falando(f) ? 0 : 0.22;
  v += (alvo - v) * (alvo < v ? 0.2 : 0.07);
  NIVEL.push(v);
}

const camera = (f: number) => {
  for (const [s, hold, x, y] of ZOOMS) {
    const a = fr(s),
      b = fr(s + hold);
    if (f >= a - 1 && f <= b + 24) {
      const z = it(f, a, a + 16, 0, 1, OUT) * (1 - it(f, b, b + 22, 0, 1, IN));
      return { s: 1 + 0.12 * z, ox: x, oy: y, z };
    }
  }
  return { s: 1, ox: W / 2, oy: H / 2, z: 0 };
};
// tremida curta quando o carimbo bate
const CARIMBOS = ERRADOS;
const tremida = (f: number) => {
  for (const s of CARIMBOS) {
    const d = f - fr(s);
    if (d >= 0 && d < 14) {
      const amp = 11 * (1 - d / 14);
      return [amp * Math.sin(d * 2.3), amp * 0.6 * Math.cos(d * 3.1)];
    }
  }
  return [0, 0];
};

export const VideoLei8080Ep4: React.FC = () => {
  const f = useCurrentFrame();
  const cor = OURO;
  const cam = camera(f);
  const [dx, dy] = tremida(f);
  return (
    <AbsoluteFill>
      <Fundo
        cor={cor}
        pulsos={[]}
      />
      <AbsoluteFill
        style={{
          transform: `translate(${dx}px,${dy}px) scale(${cam.s})`,
          transformOrigin: `${cam.ox}px ${cam.oy}px`,
        }}
      >
        <Abertura />
        <Art8 />
        <Art9 />
        <Art10e11 />
        <Art12 />
        <Art13 />
        <Art14 />
        <Art14A />
        <Art14B />
        <Questoes />
        <Resumo />
        <Final />
      </AbsoluteFill>
      <div style={{ opacity: 1 - cam.z }}>
        <Hud />
      </div>
      <Audio src={staticFile("lei8080ep4/narracao.mp3")} />
      <Audio
        src={staticFile("lei8080/musica_deepstudy_longa.wav")}
        loop
        volume={(x) => (NIVEL[x] ?? 0.22) * (1 - P(x, DURATION - 40, DURATION))}
      />
      {SFX.map(([at, name, vol], i) => (
        <Sequence key={i} from={at} durationInFrames={60}>
          <Audio
            src={staticFile(`sfx_openverse/${ARQ[name]}.mp3`)}
            volume={vol * 0.6}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
