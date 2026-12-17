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
import PAL from "../lei8080Ep5_palavras.json";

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

// "Lei 8.080 para concursos — Episódio 5" (arts. 15 a 19), vídeo longo HORIZONTAL 1920×1080, estilo verde da RDC.
// Narração: voz Juliana (ElevenLabs, pelo Ai33.Pro), gravada por ela num arquivo só (public/lei8080ep5/narracao_usuaria.mp3).
// public/lei8080ep4/narracao.mp3 = mesma narração com 5 s de silêncio antes de cada "Gabarito" (pause e responda).
// Tempos em SEGUNDOS da narração original (transcrição com faster-whisper); fr() converte para quadros já somando as pausas.
export const W = 1920;
export const H = 1080;
const FPS = 30;
const PAUSA = 5;
const CORTES = [921.79, 937.97, 952.52, 984.73, 1007.0]; // onde entram as pausas (s, narração original)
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

const FIM_S = 1065.4;
const FIM_FALA = fr(FIM_S);
export const DURATION = FIM_FALA + 170; // ≈ 1096 s

const PARTES: [number, string][] = [
  [0, "ABERTURA"],
  [27.2, "MACETE"],
  [43.52, "ART. 15"],
  [273.62, "ART. 16"],
  [593.84, "ART. 17"],
  [726.12, "ART. 18"],
  [857.36, "ART. 19"],
  [901.86, "QUESTÕES"],
  [1012.8, "RESUMO"],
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
        LEI Nº 8.080/1990 · EPISÓDIO 5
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


// ====================== EPISÓDIO 5 (arts. 15 a 19) ======================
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
const M0 = 12.9; // começa o mapa

const Mapa: React.FC = () => {
  const f = useCurrentFrame();
  const foco = it(f, fr(M0 + 1.1), fr(M0 + 1.1) + 18, 0, 1, OUT);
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
      <Texto at={M0 + 1.1} x={mapaX(2) + MW / 2 - 300} w={600} y={MY + MH + 40} size={32} cor={YEL} weight={800}>
        EPISÓDIO 5 · Arts. 15 a 19
      </Texto>
      <Chip at={18.4} x={300} y={MY + MH + 190} cor={NEON} size={30}>
        atribuições comuns
      </Chip>
      <Chip at={20.9} x={585} y={MY + MH + 190} cor={YEL} size={30}>
        União
      </Chip>
      <Chip at={21.72} x={765} y={MY + MH + 190} cor={NEON} size={30}>
        Estados
      </Chip>
      <Chip at={22.7} x={990} y={MY + MH + 190} cor={YEL} size={30}>
        Municípios
      </Chip>
      <Chip at={23.76} x={1340} y={MY + MH + 190} cor={NEON} size={30}>
        questões no final ✍️
      </Chip>
    </>
  );
};

const QUEM5: [number, string, string][] = [
  [3.44, "🏙️", "a prefeitura?"],
  [4.5, "🏢", "o Estado?"],
  [5.48, "🏛️", "a União?"],
];

// ---------- peças novas ----------
// palavras da lei que acendem no tempo da fala
const Palavras: React.FC<{ at: number; texto: string }> = ({ at, texto }) => {
  const f = useCurrentFrame();
  const ws = React.useMemo(() => texto.split(/\s+/), [texto]);
  const ts = React.useMemo(() => tempos(at, ws), [at, ws]);
  return (
    <>
      {ws.map((w, i) => (
        <span
          key={i}
          style={{
            opacity:
              0.3 + 0.7 * it(f, fr(ts[i] ?? at) - 2, fr(ts[i] ?? at) + 4, 0, 1, OUT),
          }}
        >
          {w}{" "}
        </span>
      ))}
    </>
  );
};

const ROM = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII",
  "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI",
];

// um inciso: numeral + texto da lei
const Inc: React.FC<{
  at: number;
  fim: number;
  n: string;
  texto: string;
  size?: number;
}> = ({ at, fim, n, texto, size = 34 }) => {
  const f = useCurrentFrame();
  const ativo = f >= fr(at) && f < fr(fim);
  const lido = f >= fr(fim);
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "baseline", padding: "6px 0" }}>
      <span
        style={{
          width: 84,
          flexShrink: 0,
          textAlign: "right",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: Math.round(size * 0.8),
          color: ativo ? YEL : lido ? NEON : C.dim,
        }}
      >
        {n}
      </span>
      <span
        style={{
          flex: 1,
          fontFamily: SERIF,
          fontSize: size,
          lineHeight: 1.3,
          color: C.ink,
        }}
      >
        <Palavras at={at} texto={texto} />
      </span>
    </div>
  );
};

// lista de incisos que acendem enquanto são lidos
const Lista: React.FC<{
  de: number;
  ate: number;
  titulo: string;
  sub: string;
  itens: [number, string][];
  n0?: number;
  size?: number;
  y?: number;
  children?: React.ReactNode;
}> = ({ de, ate, titulo, sub, itens, n0 = 0, size = 34, y = 250, children }) => (
  <Fase de={de} ate={ate}>
    <Cabeca at={de} titulo={titulo} sub={sub} />
    <Box
      at={de}
      x={120}
      y={y}
      w={1680}
      borda={rgba(OURO, 0.3)}
      style={{ padding: "20px 36px 24px" }}
    >
      {itens.map(([at, texto], i) => (
        <Inc
          key={i}
          at={at}
          fim={itens[i + 1]?.[0] ?? ate}
          n={ROM[n0 + i]}
          texto={texto}
          size={size}
        />
      ))}
    </Box>
    {children}
  </Fase>
);

// pegadinha compacta: frase falsa riscada + correção
const Mini: React.FC<{
  at: number;
  errado: number;
  frase: string;
  correcao: string;
  corrAt: number;
  x?: number;
  y?: number;
  w?: number;
}> = ({ at, errado, frase, correcao, corrAt, x = 120, y = 850, w = 1680 }) => {
  const f = useCurrentFrame();
  const risco = it(f, fr(errado), fr(errado) + 12, 0, 1, OUT);
  return (
    <Box
      at={at}
      x={x}
      y={y}
      w={w}
      borda={rgba(VERM, 0.7)}
      style={{ padding: "16px 30px 18px", boxShadow: `0 0 30px ${rgba(VERM, 0.15)}` }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ fontFamily: EMOJI, fontSize: 30, lineHeight: 1 }}>⚠️</span>
        <span
          style={{
            position: "relative",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 36,
            lineHeight: 1.25,
            color: mix(C.ink, C.dim, risco),
          }}
        >
          “{frase}”
          {risco > 0 && (
            <span
              style={{
                position: "absolute",
                left: 0,
                top: "54%",
                width: `${risco * 100}%`,
                height: 4,
                background: VERM,
                borderRadius: 2,
              }}
            />
          )}
        </span>
        <span
          style={{
            marginLeft: "auto",
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: 3,
            color: VERM,
            opacity: risco,
            whiteSpace: "nowrap",
          }}
        >
          ✗ ERRADO
        </span>
      </div>
      <div
        style={{
          fontWeight: 700,
          fontSize: 34,
          color: VERDE,
          marginTop: 8,
          marginLeft: 48,
          opacity: it(f, fr(corrAt), fr(corrAt) + 10, 0, 1, OUT),
        }}
      >
        ✓ {correcao}
      </div>
    </Box>
  );
};

const Macete: React.FC<{
  at: number;
  x?: number;
  y?: number;
  w?: number;
  children: React.ReactNode;
}> = ({ at, x = 120, y = 850, w = 1680, children }) => (
  <Box
    at={at}
    x={x}
    y={y}
    w={w}
    borda={rgba(NEON, 0.6)}
    style={{ padding: "18px 32px", display: "flex", alignItems: "center", gap: 24 }}
  >
    <span style={{ fontFamily: EMOJI, fontSize: 44, lineHeight: 1 }}>🧠</span>
    <span style={{ fontWeight: 800, fontSize: 24, letterSpacing: 4, color: NEON }}>
      MACETE
    </span>
    <span style={{ fontWeight: 700, fontSize: 38 }}>{children}</span>
  </Box>
);

const Nota: React.FC<{
  at: number;
  x?: number;
  y?: number;
  w?: number;
  icone?: string;
  children: React.ReactNode;
}> = ({ at, x = 120, y = 850, w = 1680, icone = "💡", children }) => (
  <Box
    at={at}
    x={x}
    y={y}
    w={w}
    borda={rgba(YEL, 0.55)}
    style={{ padding: "20px 32px", display: "flex", alignItems: "center", gap: 24 }}
  >
    <span style={{ fontFamily: EMOJI, fontSize: 46, lineHeight: 1 }}>{icone}</span>
    <span style={{ fontWeight: 600, fontSize: 34, lineHeight: 1.3 }}>{children}</span>
  </Box>
);

// escadinha das três esferas (macete do episódio)
const ESCADA: [number, string, string, string][] = [
  [32.26, "🏛️", "União", "define e coordena"],
  [34.86, "🏢", "Estado", "coordena e complementa"],
  [37.62, "🏙️", "Município", "executa"],
];
const Escada: React.FC<{ at: number; itemAt?: number; y?: number }> = ({
  at,
  itemAt,
  y = 390,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {ESCADA.map(([t, ic, nome, verbo], i) => {
        const forte = itemAt === undefined || i === 0;
        const a = itemAt === undefined ? t : i === 0 ? itemAt : at;
        const k = useK(a, 14, SNAP);
        if (f < fr(a)) return null;
        const cor = i === 1 ? YEL : NEON;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 120 + i * 520,
              top: y + i * 46,
              width: 480,
              height: 250,
              boxSizing: "border-box",
              borderRadius: 26,
              background: C.box,
              border: `2px solid ${rgba(cor, forte ? 0.7 : 0.25)}`,
              opacity: Math.min(1, k * 1.3) * (forte ? 1 : 0.45),
              transform: `translateY(${(1 - k) * 40}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontFamily: SANS,
            }}
          >
            <span style={{ fontFamily: EMOJI, fontSize: 76, lineHeight: 1 }}>{ic}</span>
            <span style={{ fontWeight: 800, fontSize: 46, color: cor }}>{nome}</span>
            {forte && (
              <span style={{ fontFamily: SERIF, fontSize: 42, color: C.ink }}>
                {verbo}
              </span>
            )}
          </div>
        );
      })}
    </>
  );
};

const Abertura: React.FC = () => (
  <>
    <Fase de={0} ate={12.7}>
      <Texto at={0} y={150} size={30} cor={MINT} weight={600}>
        LEI Nº 8.080/1990 · EPISÓDIO 5
      </Texto>
      <Texto at={0.1} y={210} size={58} font={SERIF} weight={400}>
        Remédio que chega pelo aeroporto
      </Texto>
      <Texto at={2.26} y={300} size={110} weight={800} cor={NEON}>
        Quem fiscaliza?
      </Texto>
      {QUEM5.map(([at, ic, txt], i) => (
        <Box
          key={i}
          at={at}
          x={250 + i * 500}
          y={500}
          w={420}
          h={210}
          borda={rgba(YEL, 0.5)}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 86, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontFamily: SERIF, fontSize: 52, color: YEL }}>{txt}</span>
        </Box>
      ))}
      <Texto at={6.7} y={760} size={40}>
        essa pergunta derruba muita gente na prova
      </Texto>
      <Chip at={9.54} x={960} y={880} cor={YEL} size={38}>
        cada esfera do SUS tem uma tarefa diferente
      </Chip>
    </Fase>
    <Fase de={M0} ate={27.0}>
      <Mapa />
    </Fase>
    <Fase de={27.1} ate={43.3}>
      <Texto at={27.2} y={150} size={30} cor={MINT} weight={600}>
        ANTES DE COMEÇAR
      </Texto>
      <Texto at={28.8} y={210} size={100} weight={800} cor={NEON}>
        Um macete
      </Texto>
      <Escada at={32.26} />
      <Texto at={39.62} y={800} size={44}>
        guarde essa escadinha: ela responde boa parte das questões
      </Texto>
    </Fase>
  </>
);

// ---------- Art. 15: atribuições comuns ----------
const QUATRO: [string, string][] = [
  ["🏛️", "União"],
  ["🏢", "Estados"],
  ["🏙️", "Distrito Federal"],
  ["🏘️", "Municípios"],
];

const Art15: React.FC = () => (
  <>
    <Fase de={43.4} ate={62.6}>
      <Cabeca at={43.4} titulo="Art. 15" sub="atribuições comuns" />
      <LeiSeca at={44.4} size={38} w={1640}>
        A <G at={45.06}>União</G>, os <G at={45.88}>Estados</G>, o{" "}
        <G at={46.7}>Distrito Federal</G> e os <G at={47.86}>Municípios</G>{" "}
        exercerão, em seu âmbito administrativo, as seguintes atribuições:
      </LeiSeca>
      {QUATRO.map(([ic, nome], i) => (
        <Box
          key={i}
          at={53.6 + i * 0.45}
          x={120 + i * 420}
          y={500}
          w={380}
          h={180}
          borda={rgba(i === 1 ? YEL : NEON, 0.5)}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 70, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontWeight: 700, fontSize: 34 }}>{nome}</span>
        </Box>
      ))}
      <Texto at={56.44} y={730} size={44}>
        as 4 esferas têm as mesmas atribuições
      </Texto>
      <Chip at={58.6} x={960} y={860} cor={YEL} size={36}>
        21 incisos · vou ler todos, rapidinho
      </Chip>
    </Fase>
    <Lista
      de={62.7}
      ate={109.3}
      titulo="Art. 15"
      sub="incisos I a VI"
      itens={[
        [62.88, "definição das instâncias e mecanismos de controle, avaliação e de fiscalização das ações e serviços de saúde;"],
        [71.36, "administração dos recursos orçamentários e financeiros destinados, em cada ano, à saúde;"],
        [78.72, "acompanhamento, avaliação e divulgação do nível de saúde da população e das condições ambientais;"],
        [86.04, "organização e coordenação do sistema de informação de saúde;"],
        [91.84, "elaboração de normas técnicas e estabelecimento de padrões de qualidade e parâmetros de custos que caracterizam a assistência à saúde;"],
        [101.5, "elaboração de normas técnicas e estabelecimento de padrões de qualidade para promoção da saúde do trabalhador;"],
      ]}
    />
    <Lista
      de={109.4}
      ate={164.3}
      titulo="Art. 15"
      sub="incisos VII a XII"
      n0={6}
      itens={[
        [109.46, "participação de formulação da política e da execução das ações de saneamento básico e colaboração na proteção e recuperação do meio ambiente;"],
        [120.22, "elaboração e atualização periódica do plano de saúde;"],
        [125.54, "participação na formulação e na execução da política de formação e desenvolvimento de recursos humanos para a saúde;"],
        [134.3, "elaboração da proposta orçamentária do Sistema Único de Saúde (SUS), de conformidade com o plano de saúde;"],
        [140.96, "elaboração de normas para regular as atividades de serviços privados de saúde, tendo em vista a sua relevância pública;"],
        [149.52, "realização de operações externas de natureza financeira de interesse da saúde, autorizadas pelo Senado Federal;"],
      ]}
    >
      <Mini
        at={158.02}
        errado={161.7}
        frase="autorizadas pelo Congresso Nacional"
        correcao="É o Senado Federal."
        corrAt={162.4}
      />
    </Lista>
    <Fase de={164.4} ate={208.0}>
      <Cabeca at={164.4} titulo="Art. 15, XIII" sub="requisição" />
      <LeiSeca at={164.5} size={33} w={1560}>
        XIII - para atendimento de necessidades coletivas, urgentes e transitórias,
        decorrentes de situações de perigo iminente, de calamidade pública ou de
        irrupção de epidemias, a autoridade competente da esfera administrativa
        correspondente <G at={179.6}>poderá requisitar bens e serviços</G>, tanto de
        pessoas naturais como de jurídicas, sendo-lhes assegurada{" "}
        <G at={185.04}>justa indenização</G>;
      </LeiSeca>
      <Nota at={187.9} y={590} icone="🏥">
        numa epidemia, o governo pode usar um hospital particular ou os
        respiradores de uma empresa
      </Nota>
      <Mini
        at={197.48}
        errado={198.86}
        frase="sem indenização"
        correcao="é assegurada justa indenização"
        corrAt={199.7}
        x={120}
        y={730}
        w={820}
      />
      <Mini
        at={201.6}
        errado={204.26}
        frase="somente de pessoas jurídicas"
        correcao="vale para pessoas naturais e jurídicas"
        corrAt={205.1}
        x={980}
        y={730}
        w={820}
      />
    </Fase>
    <Lista
      de={208.1}
      ate={273.4}
      titulo="Art. 15"
      sub="incisos XIV a XXI"
      n0={13}
      itens={[
        [208.22, "implementar o Sistema Nacional de Sangue, Componentes e Derivados;"],
        [214.54, "propor a celebração de convênios, acordos e protocolos internacionais relativos à saúde, saneamento e meio ambiente;"],
        [223.88, "elaborar normas técnico-científicas de promoção, proteção e recuperação da saúde;"],
        [231.64, "promover articulação com os órgãos de fiscalização do exercício profissional e outras entidades representativas da sociedade civil para a definição e controle dos padrões éticos para pesquisa, ações e serviços de saúde;"],
        [247.34, "promover a articulação da política e dos planos de saúde;"],
        [252.68, "realizar pesquisas e estudos na área de saúde;"],
        [257.62, "definir as instâncias e mecanismos de controle e fiscalização inerentes ao poder de polícia sanitária;"],
        [265.48, "fomentar, coordenar e executar programas e projetos estratégicos e de atendimento emergencial."],
      ]}
    />
  </>
);

// ---------- Art. 16: direção nacional ----------
const Art16: React.FC = () => (
  <>
    <Fase de={273.5} ate={282.9}>
      <Texto at={273.62} y={250} size={60} weight={800} cor={OURO}>
        As competências de cada esfera
      </Texto>
      <Escada at={273.62} itemAt={276.7} y={400} />
      <Cabeca at={278.42} titulo="Art. 16" sub="à direção nacional do SUS compete" />
    </Fase>
    <Lista
      de={283.0}
      ate={319.2}
      titulo="Art. 16"
      sub="à direção nacional do SUS compete"
      itens={[
        [283.06, "formular, avaliar e apoiar políticas de alimentação e nutrição;"],
        [289.48, "participar na formulação e na implementação das políticas: a) de controle das agressões ao meio ambiente; b) de saneamento básico; e c) relativas às condições e aos ambientes de trabalho;"],
        [301.94, "definir e coordenar os sistemas: a) de redes integradas de assistência de alta complexidade; b) de rede de laboratórios de saúde pública; c) de vigilância epidemiológica; e d) de vigilância sanitária;"],
      ]}
    >
      <Macete at={315.18}>a União define e coordena</Macete>
    </Lista>
    <Lista
      de={319.3}
      ate={371.3}
      titulo="Art. 16"
      sub="à direção nacional do SUS compete"
      n0={3}
      itens={[
        [319.34, "participar da definição de normas e mecanismos de controle, com órgãos afins, de agravo sobre o meio ambiente ou dele decorrentes, que tenham repercussão na saúde humana;"],
        [331.16, "participar da definição de normas, critérios e padrões para o controle das condições e dos ambientes de trabalho e coordenar a política de saúde do trabalhador;"],
        [342.3, "coordenar e participar na execução das ações de vigilância epidemiológica;"],
        [349.12, "estabelecer normas e executar a vigilância sanitária de portos, aeroportos e fronteiras, podendo a execução ser complementada pelos Estados, Distrito Federal e Municípios;"],
      ]}
    >
      <Nota at={362.22} icone="✈️">
        o remédio que chega pelo aeroporto é fiscalizado pela{" "}
        <span style={{ color: NEON, fontWeight: 800 }}>UNIÃO</span>. Estados e
        Municípios só colaboram.
      </Nota>
    </Lista>
    <Lista
      de={371.4}
      ate={444.2}
      titulo="Art. 16"
      sub="à direção nacional do SUS compete"
      n0={7}
      itens={[
        [371.4, "estabelecer critérios, parâmetros e métodos para o controle da qualidade sanitária de produtos, substâncias e serviços de consumo e uso humano;"],
        [382.6, "promover articulação com os órgãos educacionais e de fiscalização do exercício profissional, bem como com entidades representativas de formação de recursos humanos na área de saúde;"],
        [395.12, "formular, avaliar, elaborar normas e participar na execução da política nacional e produção de insumos e equipamentos para a saúde, em articulação com os demais órgãos governamentais;"],
        [408.9, "identificar os serviços estaduais e municipais de referência nacional para o estabelecimento de padrões técnicos de assistência à saúde;"],
        [418.46, "controlar e fiscalizar procedimentos, produtos e substâncias de interesse para a saúde;"],
        [425.62, "prestar cooperação técnica e financeira aos Estados, ao Distrito Federal e aos Municípios para o aperfeiçoamento da sua atuação institucional;"],
        [435.96, "elaborar normas para regular as relações entre o Sistema Único de Saúde (SUS) e os serviços privados contratados de assistência à saúde;"],
      ]}
    />
    <Lista
      de={444.3}
      ate={508.4}
      titulo="Art. 16"
      sub="à direção nacional do SUS compete"
      n0={14}
      itens={[
        [444.3, "promover a descentralização para as Unidades Federadas e para os Municípios, dos serviços e ações de saúde, respectivamente, de abrangência estadual e municipal;"],
        [455.48, "normatizar e coordenar nacionalmente o Sistema Nacional de Sangue, Componentes e Derivados;"],
        [464.18, "acompanhar, controlar e avaliar as ações e os serviços de saúde, respeitadas as competências estaduais e municipais;"],
        [474.1, "elaborar o Planejamento Estratégico Nacional no âmbito do SUS, em cooperação técnica com os Estados, Municípios e Distrito Federal;"],
        [483.68, "estabelecer o Sistema Nacional de Auditoria e coordenar a avaliação técnica e financeira do SUS em todo o Território Nacional em cooperação técnica com os Estados, Municípios e Distrito Federal;"],
        [498.14, "definir as diretrizes e as normas para a estruturação física e organizacional dos serviços de saúde bucal;"],
      ]}
    >
      <Chip at={506.32} x={960} y={870} cor={YEL} size={34}>
        inciso XX · entrou em 2023
      </Chip>
    </Lista>
    <Fase de={508.5} ate={538.0}>
      <Cabeca at={508.5} titulo="Art. 16, § 1º" sub="quando a União executa" />
      <LeiSeca at={510.22} size={33} w={1560}>
        § 1º A União <G at={511.62}>poderá executar</G> ações de vigilância
        epidemiológica e sanitária em{" "}
        <G at={516.6}>circunstâncias especiais</G>, como na ocorrência de agravos
        inusitados à saúde, que possam escapar do controle da direção estadual do
        Sistema Único de Saúde (SUS) ou que representem risco de disseminação
        nacional.
      </LeiSeca>
      <Nota at={528.68} y={700} icone="🦠">
        normalmente quem executa é o Estado ou o Município. A União entra em
        situação especial: uma doença nova se espalhando pelo país.
      </Nota>
    </Fase>
    <Fase de={538.1} ate={553.9}>
      <Cabeca at={538.1} titulo="Art. 16, §§ 2º e 3º" sub="patrimônio genético" />
      <LeiSeca at={538.84} size={31} w={1560}>
        § 2º Em situações epidemiológicas que caracterizem emergência em saúde
        pública, poderá ser adotado procedimento simplificado para a remessa de
        patrimônio genético ao exterior, na forma do regulamento.
        <br />
        § 3º Os benefícios resultantes da exploração econômica de produto acabado
        ou material reprodutivo oriundo de acesso ao patrimônio genético de que
        trata o § 2º deste artigo serão repartidos nos termos da Lei nº 13.123,
        de 20 de maio de 2015.
      </LeiSeca>
      <Nota at={546.12} y={720} icone="🧬">
        os benefícios são repartidos nos termos da Lei 13.123/2015
      </Nota>
    </Fase>
    <Fase de={554.0} ate={593.6}>
      <Cabeca at={554.0} titulo="Art. 16, § 4º" sub="novidade de 2025" />
      <LeiSeca at={554.9} size={31} w={1560}>
        § 4º Em situações de urgência em saúde pública, caracterizadas por grande
        tempo de espera, alta demanda e necessidade de atenção especializada,
        reconhecidas pelo Ministério da Saúde, a União, por intermédio do
        Ministério da Saúde e das entidades da administração pública indireta,
        poderá, <G at={575.6}>por tempo determinado</G>, executar ações, contratar
        e prestar serviços de atenção especializada nos Estados, no Distrito
        Federal e nos Municípios, conforme regulamento do gestor federal do SUS.
      </LeiSeca>
      <Nota at={586.38} y={720} icone="⏳">
        fila enorme para especialista: a União pode entrar e atender direto, por
        um tempo
      </Nota>
    </Fase>
  </>
);

// ---------- Art. 17: direção estadual ----------
const Art17: React.FC = () => (
  <>
    <Lista
      de={593.7}
      ate={637.6}
      titulo="Art. 17"
      sub="à direção estadual do SUS compete"
      itens={[
        [598.06, "promover a descentralização para os Municípios dos serviços e das ações de saúde;"],
        [604.48, "acompanhar, controlar e avaliar as redes hierarquizadas do Sistema Único de Saúde (SUS);"],
        [610.74, "prestar apoio técnico e financeiro aos Municípios e executar supletivamente ações e serviços de saúde;"],
        [619.16, "coordenar e, em caráter complementar, executar ações e serviços: a) de vigilância epidemiológica; b) de vigilância sanitária; c) de alimentação e nutrição; d) de saúde do trabalhador; e) de saúde bucal;"],
      ]}
    >
      <Macete at={633.4}>o Estado coordena e complementa</Macete>
    </Lista>
    <Lista
      de={637.7}
      ate={679.6}
      titulo="Art. 17"
      sub="à direção estadual do SUS compete"
      n0={4}
      itens={[
        [637.78, "participar, junto com os órgãos afins, do controle dos agravos do meio ambiente que tenham repercussão na saúde humana;"],
        [646.26, "participar da formulação da política e da execução de ações de saneamento básico;"],
        [653.14, "participar das ações de controle e avaliação das condições e dos ambientes de trabalho;"],
        [659.98, "em caráter suplementar, formular, executar, acompanhar e avaliar a política de insumos e equipamentos para a saúde;"],
        [669.58, "identificar estabelecimentos hospitalares de referência e gerir sistemas públicos de alta complexidade, de referência estadual e regional;"],
      ]}
    />
    <Lista
      de={679.7}
      ate={726.0}
      titulo="Art. 17"
      sub="à direção estadual do SUS compete"
      n0={9}
      itens={[
        [679.74, "coordenar a rede estadual de laboratórios de saúde pública e hemocentros, e gerir as unidades que permaneçam em sua organização administrativa;"],
        [690.16, "estabelecer normas, em caráter suplementar, para o controle e avaliação das ações e serviços de saúde;"],
        [698.38, "formular normas e estabelecer padrões, em caráter suplementar, de procedimentos de controle de qualidade para produtos e substâncias de consumo humano;"],
        [709.18, "colaborar com a União na execução da vigilância sanitária de portos, aeroportos e fronteiras;"],
        [716.78, "o acompanhamento, a avaliação e divulgação dos indicadores de morbidade e mortalidade no âmbito da unidade federada."],
      ]}
    />
  </>
);

// ---------- Art. 18: direção municipal ----------
const Art18: React.FC = () => (
  <>
    <Lista
      de={727.6}
      ate={773.0}
      titulo="Art. 18"
      sub="à direção municipal do SUS compete"
      itens={[
        [730.58, "planejar, organizar, controlar e avaliar as ações e os serviços de saúde e gerir e executar os serviços públicos de saúde;"],
        [741.18, "participar do planejamento, programação e organização da rede regionalizada e hierarquizada do Sistema Único de Saúde (SUS), em articulação com sua direção estadual;"],
        [752.24, "participar da execução, controle e avaliação das ações referentes às condições e aos ambientes de trabalho;"],
        [761.04, "executar serviços: a) de vigilância epidemiológica; b) vigilância sanitária; c) de alimentação e nutrição; d) de saneamento básico; e) de saúde do trabalhador; f) de saúde bucal."],
      ]}
    />
    <Fase de={773.1} ate={792.3}>
      <Macete at={773.24} y={250}>
        aqui o verbo é <span style={{ color: NEON }}>EXECUTAR</span>: o Município
        executa
      </Macete>
      <Pegadinha
        at={778.02}
        y={400}
        frase="Compete à direção estadual executar os serviços de saneamento básico."
        errado={783.7}
        correcao="Quem executa saneamento básico é o MUNICÍPIO."
        corrAt={784.72}
      />
      <Texto at={787.96} y={835} size={36} cor={C.dim}>
        o Estado participa da formulação da política e da execução de ações
      </Texto>
    </Fase>
    <Lista
      de={792.4}
      ate={830.9}
      titulo="Art. 18"
      sub="à direção municipal do SUS compete"
      n0={4}
      itens={[
        [792.54, "dar execução, no âmbito municipal, à política de insumos e equipamentos para a saúde;"],
        [799.8, "colaborar na fiscalização das agressões ao meio ambiente que tenham repercussão sobre a saúde humana e atuar, junto aos órgãos municipais, estaduais e federais competentes, para controlá-las;"],
        [813.12, "formar consórcios administrativos intermunicipais;"],
        [818.14, "gerir laboratórios públicos de saúde e hemocentros;"],
        [823.0, "colaborar com a União e os Estados na execução da vigilância sanitária de portos, aeroportos e fronteiras;"],
      ]}
    />
    <Lista
      de={831.0}
      ate={857.2}
      titulo="Art. 18"
      sub="à direção municipal do SUS compete"
      n0={9}
      itens={[
        [831.08, "observado o disposto no art. 26 desta Lei, celebrar contratos e convênios com entidades prestadoras de serviços privados de saúde, bem como controlar e avaliar sua execução;"],
        [843.76, "controlar e fiscalizar os procedimentos dos serviços privados de saúde;"],
        [849.56, "normatizar complementarmente as ações e serviços públicos de saúde no seu âmbito de atuação."],
      ]}
    />
  </>
);

// ---------- Art. 19: Distrito Federal ----------
const Art19: React.FC = () => (
  <>
    <Fase de={857.3} ate={875.9}>
      <Cabeca at={857.3} titulo="Art. 19" sub="Distrito Federal" />
      <LeiSeca at={858.2} size={42} w={1560}>
        Ao Distrito Federal competem as atribuições reservadas{" "}
        <G at={862.36}>aos Estados</G> e <G at={863.38}>aos Municípios</G>.
      </LeiSeca>
      <Pegadinha
        at={864.62}
        y={480}
        frase="Ao Distrito Federal competem as atribuições reservadas aos Estados."
        errado={872.12}
        correcao="São as dos Estados E as dos Municípios."
        corrAt={872.94}
      />
      <Chip at={870.4} x={960} y={750} cor={YEL} size={34}>
        incompleto
      </Chip>
    </Fase>
    <Fase de={876.0} ate={893.0}>
      <Cabeca at={876.0} titulo="Não confunda" sub="os laboratórios" />
      {LABS.map(([at, ic, nome, verbo, obj], i) => (
        <Box
          key={i}
          at={at}
          x={120 + i * 570}
          y={290}
          w={540}
          h={520}
          borda={rgba(i === 1 ? YEL : NEON, 0.6)}
          style={{ padding: "34px 40px" }}
        >
          <div style={{ fontFamily: EMOJI, fontSize: 90, lineHeight: 1 }}>{ic}</div>
          <div
            style={{
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: 3,
              color: i === 1 ? YEL : NEON,
              marginTop: 18,
            }}
          >
            {nome}
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 64, marginTop: 12 }}>{verbo}</div>
          <div
            style={{
              fontWeight: 600,
              fontSize: 34,
              color: C.dim,
              marginTop: 20,
              lineHeight: 1.3,
            }}
          >
            {obj}
          </div>
        </Box>
      ))}
    </Fase>
    <Fase de={893.1} ate={901.7}>
      <Pegadinha
        at={893.14}
        frase="Compete aos Estados estabelecer o Sistema Nacional de Auditoria."
        errado={899.08}
        correcao="É a direção nacional."
        corrAt={900.04}
      />
    </Fase>
  </>
);

const LABS: [number, string, string, string, string][] = [
  [880.64, "🏛️", "UNIÃO", "define e coordena", "a rede de laboratórios de saúde pública"],
  [885.12, "🏢", "ESTADO", "coordena", "a rede estadual de laboratórios e hemocentros"],
  [889.44, "🏙️", "MUNICÍPIO", "gere", "laboratórios públicos e hemocentros"],
];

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
    <Fase de={901.86} ate={907.7}>
      <Texto at={901.86} y={300} size={130} weight={800} cor={OURO}>
        Questões
      </Texto>
      <Texto at={902.46} y={470} size={46}>
        Agora é a sua vez <span style={{ fontFamily: EMOJI }}>✍️</span>
      </Texto>
      <Chip at={903.46} x={560} y={680} size={34}>
        1. leia a questão
      </Chip>
      <Chip at={904.56} x={960} y={680} size={34} cor={AZUL}>
        2. pause
      </Chip>
      <Chip at={905.82} x={1340} y={680} size={34} cor={VERDE}>
        3. responda
      </Chip>
      <Texto at={906.62} y={800} size={34} cor={C.dim}>
        depois eu dou o gabarito
      </Texto>
    </Fase>
    <Questao
      de={907.9}
      ate={926.8}
      n={1}
      ce
      pausa={0}
      gabAt={923.5}
      ok
      enunciado="Em situação de epidemia, a autoridade competente poderá requisitar bens e serviços de pessoas naturais e jurídicas, sendo-lhes assegurada justa indenização."
      explicacao="Certo — art. 15, inciso XIII."
      explAt={924.5}
    />
    <Questao
      de={926.94}
      ate={944.6}
      n={2}
      ce
      pausa={1}
      gabAt={939.44}
      ok={false}
      enunciado="Compete à direção estadual do SUS estabelecer normas e executar a vigilância sanitária de portos, aeroportos e fronteiras."
      explicacao="É a direção nacional. O Estado só colabora com a União."
      explAt={940.56}
    />
    <Questao
      de={944.76}
      ate={957.5}
      n={3}
      ce
      pausa={2}
      gabAt={954.32}
      ok
      enunciado="Compete à direção municipal do SUS executar serviços de saneamento básico."
      explicacao="Certo — art. 18, inciso IV."
      explAt={955.12}
    />
    <Questao
      de={957.7}
      ate={989.5}
      n={4}
      pausa={3}
      gabAt={986.6}
      certa="C"
      enunciado="Segundo a Lei 8.080/1990, ao Distrito Federal competem:"
      opcoes={[
        ["A", "apenas as atribuições reservadas aos Estados", 962.92],
        ["B", "apenas as atribuições reservadas aos Municípios", 967.16],
        ["C", "as atribuições reservadas aos Estados e aos Municípios", 971.38],
        ["D", "as atribuições da direção nacional", 976.14],
        ["E", "as atribuições definidas pela Comissão Intergestores Tripartite", 979.62],
      ]}
      explicacao="✓ Letra C — art. 19"
      explAt={987.88}
    />
    <Questao
      de={989.66}
      ate={1012.6}
      n={5}
      pausa={4}
      gabAt={1008.66}
      certa="D"
      enunciado="Estabelecer o Sistema Nacional de Auditoria compete:"
      opcoes={[
        ["A", "à direção municipal", 994.58],
        ["B", "à direção estadual", 996.74],
        ["C", "ao Conass", 999.08],
        ["D", "à direção nacional do SUS", 1001.02],
        ["E", "ao Conselho Nacional de Saúde", 1004.02],
      ]}
      explicacao="✓ Letra D — art. 16, inciso XIX"
      explAt={1009.92}
    />
  </>
);

const RESUMO: [number, string][] = [
  [1014.02, "Art. 15: atribuições comuns às 4 esferas. Senado autoriza; requisição tem indenização."],
  [1026.2, "União define e coordena. Portos, aeroportos e fronteiras são com ela."],
  [1034.54, "Estado coordena e complementa; coordena a rede estadual de laboratórios."],
  [1041.58, "Município executa, inclusive saneamento básico; forma consórcios."],
  [1047.86, "Distrito Federal: atribuições dos Estados e dos Municípios."],
];

const Resumo: React.FC = () => (
  <>
    <Fase de={1012.8} ate={1053.7}>
      <Cabeca at={1012.8} titulo="Resumo" sub="em 40 segundos" />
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
    <Fase de={1053.86} ate={1063.0}>
      <Texto at={1053.86} y={300} size={36} cor={C.dim} weight={700}>
        NO PRÓXIMO EPISÓDIO
      </Texto>
      <Texto at={1055.3} y={370} size={100} weight={800} cor={OURO}>
        Arts. 19-A ao 19-L
      </Texto>
      <Chip at={1058.4} x={560} y={620} size={38}>
        Saúde Indígena
      </Chip>
      <Chip at={1059.62} x={1360} y={620} size={38} cor={YEL}>
        Atendimento em Casa
      </Chip>
      <Chip at={1060.68} x={960} y={760} size={38}>
        Direito da Mulher a um acompanhante
      </Chip>
    </Fase>
  </>
);

const Final: React.FC = () => (
  <>
    <Fase de={1063.2} ate={FIM_S + 0.6}>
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
      <Texto at={1063.2} y={620} size={96} weight={800}>
        ME SIGA
      </Texto>
      <Texto at={1063.88} y={750} size={54} font={SERIF} weight={400} cor={MINT}>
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
const PEGAS = [158.02, 195.8, 778.02, 864.62, 893.84];
const ERRADOS = [161.7, 198.86, 204.26, 783.7, 872.12, 899.08, 923.5, 939.44, 954.32];
const SFX: [number, string, number][] = [
  ...[M0, 27.1, 43.4, 62.7, 109.4, 164.4, 208.1, 273.5, 283.0, 319.3, 371.4, 444.3, 508.5, 538.1, 554.0, 593.7, 637.7, 679.7, 727.6, 773.1, 792.4, 831.0, 857.3, 876.0, 893.1, 901.86, 1012.8, 1053.86].map(
    (s) => [fr(s), "whoosh", 0.28] as [number, string, number],
  ),
  ...PEGAS.map((s) => [fr(s), "plim", 0.12] as [number, string, number]),
  ...ERRADOS.map((s) => [fr(s), "carimbo", 0.6] as [number, string, number]),
  [FIM_FALA + 12, "sting", 0.7],
  ...MAPA.map((_, i) => [fr(M0 + 0.1 + i * 0.12), "pop", 0.1] as [number, string, number]),
  ...[986.6, 1008.66].map((s) => [fr(s), "plim", 0.15] as [number, string, number]),
  ...QUEM5.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...QUATRO.map((_, i) => [fr(53.6 + i * 0.45), "pop", 0.18] as [number, string, number]),
  ...ESCADA.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...LABS.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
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

export const VideoLei8080Ep5: React.FC = () => {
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
        <Art15 />
        <Art16 />
        <Art17 />
        <Art18 />
        <Art19 />
        <Questoes />
        <Resumo />
        <Final />
      </AbsoluteFill>
      <div style={{ opacity: 1 - cam.z }}>
        <Hud />
      </div>
      <Audio src={staticFile("lei8080ep5/narracao.mp3")} />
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
