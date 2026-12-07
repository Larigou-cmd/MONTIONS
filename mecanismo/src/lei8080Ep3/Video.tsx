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
import PAL from "../lei8080Ep3_palavras.json";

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

// "Lei 8.080 para concursos — Episódio 3" (Art. 7º), vídeo longo HORIZONTAL 1920×1080, estilo verde da RDC.
// Narração: voz Juliana (ElevenLabs, pelo Ai33.Pro), gravada por ela em 3 partes e unida (public/lei8080ep3/narracao_usuaria.mp3).
// public/lei8080ep3/narracao.mp3 = mesma narração com 5 s de silêncio antes de cada "Gabarito" (pause e responda).
// Tempos em SEGUNDOS da narração original (transcrição com faster-whisper); fr() converte para quadros já somando as pausas.
export const W = 1920;
export const H = 1080;
const FPS = 30;
const PAUSA = 5;
const CORTES = [426.8, 445.8, 464.55, 493.45, 515.15]; // onde entram as pausas (s, narração original)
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

const FIM_S = 561.5;
const FIM_FALA = fr(FIM_S);
export const DURATION = FIM_FALA + 170; // ≈ 592 s

const PARTES: [number, string][] = [
  [0, "ABERTURA"],
  [26.28, "CAPUT"],
  [66.36, "INCISOS I E II"],
  [120.06, "INCISOS III E IV"],
  [158.62, "INCISOS V A VII"],
  [202.86, "INCISOS VIII E IX"],
  [264.44, "INCISOS X A XIII"],
  [323.14, "INCISOS NOVOS"],
  [383.42, "PARÁGRAFO ÚNICO"],
  [411.46, "QUESTÕES"],
  [520.34, "RESUMO"],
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
        LEI Nº 8.080/1990 · EPISÓDIO 3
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
}> = ({ at, x, y, ok, size = 64 }) => {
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
      {ok ? "✓ CERTO" : "✗ ERRADO"}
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

// ========== CENAS (Ep. 3: art. 7º) ==========

// mapa da lei: hoje acende o art. 7º, no começo do Título II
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
const M0 = 13.2; // começa o mapa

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
                  left: MW * 0.62,
                  top: 0,
                  width: MW * 0.12,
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
        EPISÓDIO 3 · Art. 7º
      </Texto>
      <Chip at={16.56} x={450} y={MY + MH + 190} cor={NEON} size={30}>
        princípios e diretrizes
      </Chip>
      <Chip at={18.88} x={960} y={MY + MH + 190} cor={YEL} size={30}>
        16 incisos + parágrafo único
      </Chip>
      <Chip at={21.88} x={1470} y={MY + MH + 190} cor={NEON} size={30}>
        questões no final ✍️
      </Chip>
    </>
  );
};

const Abertura: React.FC = () => (
  <>
    <Fase de={0} ate={13.1}>
      <Texto at={0} y={190} size={30} cor={MINT} weight={600}>
        LEI Nº 8.080/1990 · EPISÓDIO 3
      </Texto>
      <Texto at={0.2} y={250} size={150} weight={800} cor={NEON}>
        Art. 7º
      </Texto>
      <Texto at={1.9} y={450} size={56} font={SERIF} weight={400}>
        o artigo mais cobrado da lei
      </Texto>
      <Texto at={7.8} y={600} size={34} cor={VERM} weight={800}>
        ⚠️ E ELE TEM UMA PEGADINHA
      </Texto>
      <Texto at={10.7} y={680} size={110} weight={800} cor={YEL}>
        “equidade”
      </Texto>
      <Chip at={11.74} x={960} y={900} cor={VERM} size={40}>
        não aparece no art. 7º
      </Chip>
    </Fase>
    <Fase de={M0} ate={26.2}>
      <Mapa />
    </Fase>
  </>
);

const Caput: React.FC = () => (
  <>
    <Fase de={26.28} ate={48.5}>
      <Cabeca at={26.28} titulo="Art. 7º, caput" sub="quem tem que seguir" />
      <LeiSeca at={26.4} size={34} w={1000}>
        Art. 7º As ações e serviços públicos de saúde e os{" "}
        <G at={31.76}>serviços privados contratados ou conveniados</G> que
        integram o Sistema Único de Saúde (SUS), são desenvolvidos de acordo com
        as diretrizes previstas no{" "}
        <G at={37.16}>art. 198 da Constituição Federal</G>, obedecendo ainda aos
        seguintes princípios:
      </LeiSeca>
      <Linha at={29.32} y={270} icone="🏛️">
        serviços públicos de saúde
      </Linha>
      <Linha at={31.76} y={400} icone="🏢">
        privados contratados ou conveniados
      </Linha>
      <Linha at={44.2} y={560} icone="🏥" cor={YEL}>
        hospital particular que atende pelo SUS também segue
      </Linha>
    </Fase>
    <Fase de={48.6} ate={66.2}>
      <Cabeca at={48.6} titulo="CF, art. 198" sub="as 3 diretrizes" />
      {DIRETRIZES.map(([at, ic, nome, txt], i) => (
        <Box
          key={i}
          at={at}
          x={120}
          y={250 + i * 230}
          w={1680}
          h={200}
          borda={rgba(i === 1 ? YEL : NEON, 0.45)}
          style={{ display: "flex", alignItems: "center", gap: 34, padding: "0 40px" }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 86, lineHeight: 1 }}>{ic}</span>
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: 800, fontSize: 46, color: i === 1 ? YEL : NEON }}>
              {i + 1}. {nome}
            </span>
            {txt && (
              <div style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1.15, marginTop: 8 }}>{txt}</div>
            )}
          </div>
        </Box>
      ))}
    </Fase>
  </>
);
const DIRETRIZES: [number, string, string, string][] = [
  [52.98, "🗺️", "Descentralização", "com direção única em cada esfera de governo"],
  [56.46, "🩺", "Atendimento integral", "prioridade para as preventivas, sem prejuízo das assistenciais"],
  [64.16, "🤝", "Participação da comunidade", ""],
];

const Inc1e2: React.FC = () => (
  <>
    <Fase de={66.36} ate={80.6}>
      <Cabeca at={66.36} titulo="Inciso I" sub="universalidade" />
      <LeiSeca at={66.5} size={44} w={1000}>
        I - universalidade de acesso aos serviços de saúde{" "}
        <G at={70.14}>em todos os níveis de assistência</G>;
      </LeiSeca>
      <Linha at={72.58} y={270} icone="🌎">
        todo mundo tem direito
      </Linha>
      <Linha at={74.46} y={410} icone="🏥">
        do posto de saúde ao transplante
      </Linha>
      <Linha at={76.74} y={570} icone="🛂">
        brasileiro ou estrangeiro
      </Linha>
      <Linha at={78.54} y={700} icone="💼">
        com carteira assinada ou sem
      </Linha>
    </Fase>
    <Fase de={80.74} ate={89.1}>
      <Pegadinha
        at={80.74}
        frase="A universalidade garante acesso apenas à atenção básica."
        errado={85.22}
        correcao="É em todos os níveis de assistência."
        corrAt={86.76}
      />
    </Fase>
    <Fase de={89.26} ate={112.8}>
      <Cabeca at={89.26} titulo="Inciso II" sub="integralidade" />
      <LeiSeca at={89.4} size={34} w={1000}>
        II - integralidade de assistência, entendida como conjunto articulado e
        contínuo das ações e serviços{" "}
        <G at={96.4}>preventivos e curativos</G>,{" "}
        <G at={98.4}>individuais e coletivos</G>, exigidos para cada caso{" "}
        <G at={101.86}>em todos os níveis de complexidade</G> do sistema;
      </LeiSeca>
      <Linha at={105.02} y={270} icone="⭐" cor={YEL}>
        essa definição cai muito
      </Linha>
      <Texto at={106.98} x={1190} w={630} y={430} size={28} cor={C.dim} weight={700}>
        MACETE
      </Texto>
      <Chip at={108.06} x={1505} y={530} size={32}>
        preventivo + curativo
      </Chip>
      <Chip at={109.76} x={1505} y={630} size={32} cor={YEL}>
        individual + coletivo
      </Chip>
      <Chip at={111.4} x={1505} y={730} size={32}>
        todos os níveis
      </Chip>
    </Fase>
    <Fase de={112.94} ate={120.0}>
      <Pegadinha
        at={112.94}
        frase="Integralidade é o conjunto de ações apenas curativas."
        errado={117.46}
        correcao="Junta as duas coisas: preventivo e curativo."
        corrAt={118.36}
      />
    </Fase>
  </>
);

const Inc3e4: React.FC = () => (
  <>
    <Fase de={120.06} ate={134.3}>
      <Cabeca at={120.06} titulo="Inciso III" sub="autonomia" />
      <LeiSeca at={120.2} size={44} w={1000}>
        III - preservação da <G at={122.18}>autonomia</G> das pessoas na defesa
        de sua integridade física e moral;
      </LeiSeca>
      <Emo at={126.44} x={1500} y={360} size={140}>
        🙋‍♀️
      </Emo>
      <Texto at={127.42} x={1190} w={630} y={470} size={38}>
        a pessoa decide sobre o próprio corpo
      </Texto>
      <Chip at={130.24} x={1380} y={680} size={36}>
        aceitar
      </Chip>
      <Chip at={131.16} x={1640} y={680} size={36} cor={YEL}>
        recusar
      </Chip>
      <Texto at={132.3} x={1190} w={630} y={770} size={32} cor={C.dim}>
        depois de ser informada
      </Texto>
    </Fase>
    <Fase de={134.38} ate={140.9}>
      <Cabeca at={134.38} titulo="Inciso IV" sub="igualdade" />
      <LeiSeca at={134.5} size={56} w={1500}>
        IV - <G at={135.84}>igualdade</G> da assistência à saúde, sem
        preconceitos ou privilégios de qualquer espécie;
      </LeiSeca>
    </Fase>
    <Fase de={141.0} ate={158.5}>
      <Cabeca at={141.0} titulo="A pegadinha" sub="da abertura" />
      <Box at={143.92} x={160} y={260} w={760} h={330} borda={rgba(NEON, 0.7)} style={{ padding: "30px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: NEON, letterSpacing: 2 }}>✓ ESTÁ NA LEI</div>
        <div style={{ fontFamily: SERIF, fontSize: 96, marginTop: 10, color: NEON }}>igualdade</div>
        <div style={{ fontWeight: 600, fontSize: 32, color: C.dim, marginTop: 8 }}>art. 7º, inciso IV</div>
      </Box>
      <Box at={146.66} x={1000} y={260} w={760} h={330} borda={rgba(VERM, 0.7)} style={{ padding: "30px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: VERM, letterSpacing: 2 }}>✗ NÃO ESTÁ NO ART. 7º</div>
        <div style={{ fontFamily: SERIF, fontSize: 96, marginTop: 10, color: VERM }}>equidade</div>
        <div style={{ fontWeight: 600, fontSize: 32, color: C.dim, marginTop: 8 }}>doutrina e políticas do SUS</div>
      </Box>
      <Texto at={153.54} y={700} size={48} font={SERIF} weight={400}>
        A questão pede a letra da lei? → <span style={{ color: NEON }}>igualdade</span>
      </Texto>
    </Fase>
  </>
);

const Inc5a7: React.FC = () => (
  <>
    <Fase de={158.62} ate={183.0}>
      <Cabeca at={158.62} titulo="Incisos V e VI" sub="não confunda" />
      <LeiSeca at={158.7} x={120} size={30} w={760} rotulo="INCISO V">
        V - direito à informação, às pessoas assistidas, sobre sua saúde;
      </LeiSeca>
      <LeiSeca at={164.68} x={1000} size={30} w={760} rotulo="INCISO VI">
        VI - divulgação de informações quanto ao potencial dos serviços de saúde
        e a sua utilização pelo usuário;
      </LeiSeca>
      <Box at={174.58} x={120} y={640} w={800} h={220} borda={rgba(NEON, 0.6)} style={{ padding: "28px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: NEON }}>V 🧍</div>
        <div style={{ fontFamily: SERIF, fontSize: 44, marginTop: 8 }}>a saúde da própria pessoa</div>
      </Box>
      <Box at={178.24} x={1000} y={640} w={800} h={220} borda={rgba(YEL, 0.6)} style={{ padding: "28px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: YEL }}>VI 🏥</div>
        <div style={{ fontFamily: SERIF, fontSize: 44, marginTop: 8 }}>o que o serviço oferece e como usar</div>
      </Box>
    </Fase>
    <Fase de={183.12} ate={202.7}>
      <Cabeca at={183.12} titulo="Inciso VII" sub="epidemiologia" />
      <LeiSeca at={183.2} size={40} w={1000}>
        VII - utilização da epidemiologia para o estabelecimento de{" "}
        <G at={187.2}>prioridades</G>, a alocação de <G at={189.14}>recursos</G>{" "}
        e a <G at={190.22}>orientação programática</G>;
      </LeiSeca>
      <Emo at={193.64} x={1500} y={350} size={130}>
        📊
      </Emo>
      <Texto at={193.8} x={1190} w={630} y={450} size={34}>
        o SUS olha os dados das doenças para decidir onde gastar e o que fazer primeiro
      </Texto>
      <Texto at={198.48} x={1190} w={630} y={680} size={28} cor={C.dim} weight={700}>
        MACETE
      </Texto>
      <Chip at={199.36} x={1370} y={780} size={30}>
        prioridades
      </Chip>
      <Chip at={200.54} x={1650} y={780} size={30} cor={YEL}>
        recursos
      </Chip>
      <Chip at={201.38} x={1505} y={870} size={30}>
        programação
      </Chip>
    </Fase>
  </>
);

const Inc8e9: React.FC = () => (
  <>
    <Fase de={202.86} ate={215.6}>
      <Cabeca at={202.86} titulo="Inciso VIII" sub="participação da comunidade" />
      <LeiSeca at={203.0} size={60} w={1500}>
        VIII - participação da comunidade;
      </LeiSeca>
      <Texto at={205.96} x={120} w={1500} y={440} size={36} cor={C.dim} align="left">
        curtinho assim mesmo
      </Texto>
      <Linha at={207.62} x={120} w={1000} y={540} icone="📜" cor={YEL}>
        quem detalha: a Lei 8.142/1990
      </Linha>
      <Chip at={213.18} x={420} y={760} size={34}>
        conselhos de saúde
      </Chip>
      <Chip at={214.0} x={860} y={760} size={34}>
        conferências de saúde
      </Chip>
    </Fase>
    <Fase de={215.72} ate={235.9}>
      <Cabeca at={215.72} titulo="Inciso IX" sub="descentralização" />
      <LeiSeca at={215.8} size={34} w={1000}>
        IX - descentralização político-administrativa, com{" "}
        <G at={219.88}>direção única em cada esfera de governo</G>: a) ênfase na
        descentralização dos serviços <G at={227.36}>para os municípios</G>; b){" "}
        <G at={229.82}>regionalização e hierarquização</G> da rede de serviços
        de saúde;
      </LeiSeca>
      <Linha at={219.88} y={270} icone="🏛️">
        uma direção em cada esfera
      </Linha>
      <Linha at={224.16} y={400} icone="🏘️">
        a) ênfase nos municípios
      </Linha>
      <Linha at={228.8} y={530} icone="🗺️">
        b) regionalização e hierarquização
      </Linha>
      <Texto at={233.88} x={1190} w={630} y={700} size={40} cor={YEL} weight={800}>
        🏆 campeão de prova
      </Texto>
    </Fase>
    <Fase de={236.06} ate={246.8}>
      <Pegadinha
        at={236.06}
        frase="Direção única nacional."
        errado={239.0}
        correcao="Direção única em cada esfera de governo."
        corrAt={239.9}
      />
      <Chip at={242.6} x={560} y={790} size={34}>
        União
      </Chip>
      <Chip at={243.76} x={960} y={790} size={34} cor={YEL}>
        cada Estado
      </Chip>
      <Chip at={245.26} x={1360} y={790} size={34}>
        cada Município
      </Chip>
    </Fase>
    <Fase de={246.92} ate={254.1}>
      <Pegadinha
        at={246.92}
        frase="Ênfase na descentralização para os Estados."
        errado={251.12}
        correcao="A ênfase é para os municípios."
        corrAt={252.02}
      />
    </Fase>
    <Fase de={254.26} ate={264.3}>
      <Cabeca at={254.26} titulo="Não confunda" sub="regionalização × hierarquização" />
      <Box at={255.54} x={120} y={260} w={800} h={360} borda={rgba(NEON, 0.6)} style={{ padding: "30px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: NEON, letterSpacing: 1 }}>REGIONALIZAÇÃO</div>
        <div style={{ fontFamily: SERIF, fontSize: 54, marginTop: 10 }}>dividir em regiões</div>
        <div style={{ fontFamily: EMOJI, fontSize: 80, marginTop: 30 }}>🗺️</div>
      </Box>
      <Box at={258.34} x={1000} y={260} w={800} h={360} borda={rgba(YEL, 0.6)} style={{ padding: "30px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: YEL, letterSpacing: 1 }}>HIERARQUIZAÇÃO</div>
        <div style={{ fontFamily: SERIF, fontSize: 54, marginTop: 10 }}>organizar por níveis</div>
        <div style={{ fontWeight: 600, fontSize: 32, color: C.dim, marginTop: 8 }}>
          do mais simples ao mais complexo
        </div>
        <div style={{ fontFamily: EMOJI, fontSize: 64, marginTop: 18 }}>🩹 → 🏥 → 🫀</div>
      </Box>
    </Fase>
  </>
);

const RECURSOS: [number, string, string][] = [
  [295.62, "💰", "dinheiro"],
  [296.46, "💻", "tecnologia"],
  [297.5, "📦", "material"],
  [298.28, "🧑‍⚕️", "pessoas"],
];

const Inc10a13: React.FC = () => (
  <>
    <Fase de={264.44} ate={279.1}>
      <Cabeca at={264.44} titulo="Inciso X" sub="integração" />
      <LeiSeca at={264.5} size={42} w={1000}>
        X - integração <G at={266.34}>em nível executivo</G> das ações de saúde,
        meio ambiente e saneamento básico;
      </LeiSeca>
      <Emo at={271.76} x={1310} y={360} size={110}>
        🩺
      </Emo>
      <Emo at={272.62} x={1505} y={360} size={110}>
        🌳
      </Emo>
      <Emo at={273.72} x={1700} y={360} size={110}>
        🚰
      </Emo>
      <Texto at={274.36} x={1190} w={630} y={460} size={38}>
        andam juntos
      </Texto>
      <Chip at={277.18} x={1505} y={640} size={36} cor={YEL}>
        em nível executivo
      </Chip>
    </Fase>
    <Fase de={279.26} ate={299.4}>
      <Cabeca at={279.26} titulo="Inciso XI" sub="juntar recursos" />
      <LeiSeca at={279.4} size={33} w={1000}>
        XI - conjugação dos recursos financeiros, tecnológicos, materiais e
        humanos da <G at={285.58}>União, dos Estados, do Distrito Federal e dos
        Municípios</G> na prestação de serviços de assistência à saúde da
        população;
      </LeiSeca>
      <Texto at={294.4} x={1190} w={580} y={250} size={32} cor={MINT} weight={700}>
        os 4 entes juntam
      </Texto>
      {RECURSOS.map(([at, ic, nome], i) => (
        <Tile
          key={i}
          at={at}
          x={1230 + (i % 2) * 290}
          y={330 + Math.floor(i / 2) * 230}
          icone={ic}
          nome={nome}
        />
      ))}
    </Fase>
    <Fase de={299.52} ate={312.5}>
      <Cabeca at={299.52} titulo="Inciso XII" sub="resolutividade" />
      <LeiSeca at={299.6} size={44} w={1000}>
        XII - capacidade de resolução dos serviços{" "}
        <G at={302.8}>em todos os níveis de assistência</G>;
      </LeiSeca>
      <Chip at={305.34} x={1505} y={330} size={40} cor={YEL}>
        resolutividade
      </Chip>
      <Linha at={306.78} y={430} icone="✅">
        resolver o problema da pessoa
      </Linha>
      <Linha at={309.8} y={590} icone="🚫" cor={VERM}>
        e não só empurrar para outro lugar
      </Linha>
    </Fase>
    <Fase de={312.58} ate={323.0}>
      <Cabeca at={312.58} titulo="Inciso XIII" sub="sem gastar duas vezes" />
      <LeiSeca at={312.7} size={42} w={1000}>
        XIII - organização dos serviços públicos de modo a{" "}
        <G at={316.16}>evitar duplicidade de meios para fins idênticos</G>.
      </LeiSeca>
      <Emo at={319.36} x={1500} y={370} size={140}>
        💸
      </Emo>
      <Texto at={320.34} x={1190} w={630} y={480} size={38}>
        não gastar duas vezes com a mesma coisa
      </Texto>
    </Fase>
  </>
);

const Novos: React.FC = () => (
  <>
    <Fase de={323.14} ate={328.0}>
      <Texto at={323.14} y={300} size={120} weight={800} cor={NEON}>
        Os incisos novos
      </Texto>
      <Texto at={325.1} y={470} size={52} font={SERIF} weight={400} cor={YEL}>
        é aqui que a prova moderna gosta de pegar
      </Texto>
      <Chip at={325.7} x={560} y={700} size={36}>
        XIV · 2017
      </Chip>
      <Chip at={326.1} x={960} y={700} size={36}>
        XV · 2023
      </Chip>
      <Chip at={326.5} x={1360} y={700} size={36} cor={YEL}>
        XVI · 2025
      </Chip>
    </Fase>
    <Fase de={328.08} ate={353.8}>
      <Cabeca at={328.08} titulo="Inciso XIV" sub="mulheres e vítimas de violência" />
      <LeiSeca at={328.2} size={31} w={1000}>
        XIV - organização de atendimento público específico e especializado para{" "}
        <G at={333.46}>mulheres e vítimas de violência doméstica</G> em geral, que
        garanta, entre outros, atendimento, acompanhamento psicológico e
        cirurgias plásticas reparadoras, em conformidade com a Lei nº 12.845, de
        1º de agosto de 2013;
      </LeiSeca>
      <Linha at={338.7} y={270} icone="🩺">
        atendimento
      </Linha>
      <Linha at={339.6} y={400} icone="🧠">
        acompanhamento psicológico
      </Linha>
      <Linha at={341.24} y={530} icone="🩹">
        cirurgias plásticas reparadoras
      </Linha>
      <Chip at={348.62} x={1505} y={720} size={32} cor={YEL}>
        redação da Lei 13.427/2017
      </Chip>
    </Fase>
    <Fase de={353.92} ate={372.3}>
      <Cabeca at={353.92} titulo="Inciso XV" sub="direitos humanos" />
      <LeiSeca at={354.0} size={33} w={1000}>
        XV - proteção integral dos direitos humanos de todos os usuários e
        especial atenção à identificação de maus-tratos, de negligência e de
        violência sexual praticados contra{" "}
        <G at={365.52}>crianças e adolescentes</G>.
      </LeiSeca>
      <Emo at={365.52} x={1505} y={380} size={140}>
        🧒
      </Emo>
      <Chip at={367.36} x={1505} y={560} size={32} cor={YEL}>
        incluído em 2023 · Lei 14.679
      </Chip>
    </Fase>
    <Fase de={372.38} ate={383.3}>
      <Cabeca at={372.38} titulo="Inciso XVI" sub="o mais novo" />
      <Texto at={373.92} y={340} size={120} font={SERIF} weight={400} cor={NEON}>
        XVI - atenção humanizada.
      </Texto>
      <Chip at={375.4} x={960} y={600} size={42} cor={YEL}>
        incluído em 2025 · Lei 15.126
      </Chip>
      <Texto at={379.36} y={740} size={42}>
        o inciso mais novo: prova nova vai cobrar
      </Texto>
    </Fase>
    <Fase de={383.42} ate={411.3}>
      <Cabeca at={383.42} titulo="Parágrafo único" sub="mulheres vítimas de violência" />
      <LeiSeca at={383.5} size={30} w={1000}>
        Parágrafo único. Para os efeitos do inciso XIV do caput deste artigo, as
        mulheres vítimas de qualquer tipo de violência têm o direito de serem
        acolhidas e atendidas nos serviços de saúde prestados no âmbito do SUS,
        na rede própria ou conveniada, em local e ambiente que garantam sua{" "}
        <G at={398.74}>privacidade</G> e restrição do acesso de terceiros não
        autorizados pela paciente, <G at={404.38} cor={VERM}>em especial o do agressor</G>.
      </LeiSeca>
      <Emo at={398.74} x={1505} y={360} size={130}>
        🔒
      </Emo>
      <Texto at={400.0} x={1190} w={630} y={460} size={36}>
        privacidade e acesso restrito
      </Texto>
      <Linha at={404.38} y={600} icone="🚫" cor={VERM}>
        o agressor não entra
      </Linha>
      <Chip at={406.42} x={1505} y={790} size={32} cor={YEL}>
        incluído em 2024 · Lei 14.847
      </Chip>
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
    <Fase de={411.46} ate={417.9}>
      <Texto at={411.46} y={300} size={130} weight={800} cor={OURO}>
        Questões
      </Texto>
      <Texto at={411.8} y={470} size={46}>
        Agora é a sua vez <span style={{ fontFamily: EMOJI }}>✍️</span>
      </Texto>
      <Chip at={412.6} x={560} y={680} size={34}>
        1. leia a questão
      </Chip>
      <Chip at={413.9} x={960} y={680} size={34} cor={AZUL}>
        2. pause
      </Chip>
      <Chip at={414.9} x={1340} y={680} size={34} cor={VERDE}>
        3. responda
      </Chip>
      <Texto at={416.08} y={800} size={34} cor={C.dim}>
        depois eu dou o gabarito
      </Texto>
    </Fase>
    <Questao
      de={418.06}
      ate={434.2}
      n={1}
      ce
      pausa={0}
      gabAt={427.92}
      ok={false}
      enunciado="Segundo o art. 7º da Lei 8.080/1990, a equidade é um dos princípios do SUS escritos na lei."
      explicacao="A lei fala em IGUALDADE da assistência (art. 7º, IV)."
      explAt={428.9}
    />
    <Questao
      de={434.38}
      ate={454.1}
      n={2}
      ce
      pausa={1}
      gabAt={447.0}
      ok={false}
      enunciado="A descentralização político-administrativa do SUS tem direção única nacional, com ênfase na descentralização dos serviços para os Estados."
      explicacao="Dois erros: direção única em CADA esfera de governo e ênfase nos MUNICÍPIOS."
      explAt={447.82}
    />
    <Questao
      de={454.26}
      ate={468.4}
      n={3}
      ce
      pausa={2}
      gabAt={465.7}
      ok
      enunciado="Os serviços privados contratados ou conveniados que integram o SUS também devem obedecer aos princípios do art. 7º."
      explicacao="Está no começo (caput) do art. 7º."
      explAt={466.62}
    />
    <Questao
      de={468.52}
      ate={496.3}
      n={4}
      pausa={3}
      gabAt={494.3}
      certa="B"
      enunciado="Segundo o art. 7º, a utilização da epidemiologia serve para:"
      opcoes={[
        ["A", "fixar o preço dos medicamentos", 474.0],
        ["B", "estabelecer prioridades, alocar recursos e orientar a programação", 477.2],
        ["C", "contratar serviços privados", 483.82],
        ["D", "escolher os conselheiros de saúde", 486.9],
        ["E", "cobrar taxas dos usuários", 489.9],
      ]}
      explicacao="✓ Letra B — inciso VII"
      explAt={495.22}
    />
    <Questao
      de={496.46}
      ate={520.2}
      n={5}
      pausa={4}
      gabAt={516.0}
      certa="C"
      enunciado="Qual princípio foi incluído no art. 7º pela Lei 15.126/2025?"
      opcoes={[
        ["A", "universalidade", 503.74],
        ["B", "participação da comunidade", 505.4],
        ["C", "atenção humanizada", 507.9],
        ["D", "regionalização", 510.0],
        ["E", "igualdade da assistência", 512.4],
      ]}
      explicacao="✓ Letra C — atenção humanizada (inciso XVI)"
      explAt={517.38}
    />
  </>
);

const RESUMO: [number, string][] = [
  [522.12, "Vale para o público e para o privado contratado ou conveniado."],
  [529.22, "Universalidade e resolução: em todos os níveis de assistência."],
  [534.78, "A lei fala em igualdade, não em equidade."],
  [538.68, "Direção única em cada esfera, com ênfase nos municípios."],
  [544.06, "Incisos novos: XIV, XV e XVI (atenção humanizada, 2025)."],
];

const Resumo: React.FC = () => (
  <>
    <Fase de={520.34} ate={551.9}>
      <Cabeca at={520.34} titulo="Resumo" sub="em 30 segundos" />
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
    <Fase de={552.04} ate={559.2}>
      <Texto at={552.04} y={300} size={36} cor={C.dim} weight={700}>
        NO PRÓXIMO EPISÓDIO
      </Texto>
      <Texto at={553.3} y={370} size={100} weight={800} cor={OURO}>
        Arts. 8º ao 14-B
      </Texto>
      <Texto at={555.0} y={510} size={46}>
        Organização, direção e gestão do SUS
      </Texto>
    </Fase>
  </>
);

const Final: React.FC = () => (
  <>
    <Fase de={559.34} ate={FIM_S + 0.6}>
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
      <Texto at={559.34} y={620} size={96} weight={800}>
        ME SIGA
      </Texto>
      <Texto at={559.8} y={750} size={54} font={SERIF} weight={400} cor={MINT}>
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
const PEGAS = [80.74, 112.94, 141.0, 236.06, 246.92];
const ERRADOS = [85.22, 117.46, 239.0, 251.12, 427.92, 447.0, 465.7];
const SFX: [number, string, number][] = [
  ...[M0, 26.28, 48.6, 66.36, 89.26, 120.06, 134.38, 158.62, 183.12, 202.86, 215.72, 254.26, 264.44, 279.26, 299.52, 312.58, 323.14, 328.08, 353.92, 372.38, 383.42, 411.46, 520.34, 552.04].map(
    (s) => [fr(s), "whoosh", 0.28] as [number, string, number],
  ),
  ...PEGAS.map((s) => [fr(s), "plim", 0.12] as [number, string, number]),
  ...ERRADOS.map((s) => [fr(s), "carimbo", 0.6] as [number, string, number]),
  [FIM_FALA + 12, "sting", 0.7],
  ...MAPA.map((_, i) => [fr(M0 + 0.1 + i * 0.12), "pop", 0.1] as [number, string, number]),
  ...[494.3, 516.0].map((s) => [fr(s), "plim", 0.15] as [number, string, number]),
  ...RECURSOS.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...DIRETRIZES.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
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

export const VideoLei8080Ep3: React.FC = () => {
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
        <Caput />
        <Inc1e2 />
        <Inc3e4 />
        <Inc5a7 />
        <Inc8e9 />
        <Inc10a13 />
        <Novos />
        <Questoes />
        <Resumo />
        <Final />
      </AbsoluteFill>
      <div style={{ opacity: 1 - cam.z }}>
        <Hud />
      </div>
      <Audio src={staticFile("lei8080ep3/narracao.mp3")} />
      <Audio
        src={staticFile("lei8080/musica_deepstudy_longa.wav")}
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
