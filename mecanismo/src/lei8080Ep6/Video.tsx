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
import PAL from "../lei8080Ep6_palavras.json";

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

// "Lei 8.080 para concursos — Episódio 6" (arts. 19-A a 19-L), vídeo longo HORIZONTAL 1920×1080, estilo verde da RDC.
// Narração: voz Juliana (ElevenLabs, pelo Ai33.Pro), gravada por ela num arquivo só (public/lei8080ep5/narracao_usuaria.mp3).
// public/lei8080ep6/narracao.mp3 = mesma narração com 5 s de silêncio antes de cada "Gabarito" (pause e responda).
// Tempos em SEGUNDOS da narração original (transcrição com faster-whisper); fr() converte para quadros já somando as pausas.
export const W = 1920;
export const H = 1080;
const FPS = 30;
const PAUSA = 5;
const CORTES = [612.16, 626.77, 643.29, 680.47, 713.27]; // onde entram as pausas (s, narração original)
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

const FIM_S = 778.5;
const FIM_FALA = fr(FIM_S);
export const DURATION = FIM_FALA + 170; // ≈ 809 s

const PARTES: [number, string][] = [
  [0, "ABERTURA"],
  [28.68, "SAÚDE INDÍGENA"],
  [329.9, "ATENDIMENTO EM CASA"],
  [403.72, "ACOMPANHANTE"],
  [596.92, "QUESTÕES"],
  [720.1, "RESUMO"],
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
        LEI Nº 8.080/1990 · EPISÓDIO 6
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

// ====================== EPISÓDIO 6 (arts. 19-A a 19-L) ======================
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
const M0 = 13.48; // começa o mapa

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
      <Texto at={M0 + 1.1} x={mapaX(2) + MW / 2 - 350} w={700} y={MY + MH + 40} size={32} cor={YEL} weight={800}>
        EPISÓDIO 6 · Arts. 19-A a 19-L
      </Texto>
      <Chip at={18.06} x={290} y={MY + MH + 190} cor={NEON} size={30}>
        saúde indígena
      </Chip>
      <Chip at={20.82} x={690} y={MY + MH + 190} cor={YEL} size={30}>
        atendimento em casa
      </Chip>
      <Chip at={22.96} x={1130} y={MY + MH + 190} cor={NEON} size={30}>
        acompanhante da mulher
      </Chip>
      <Chip at={25.18} x={1590} y={MY + MH + 190} cor={YEL} size={30}>
        questões no final ✍️
      </Chip>
    </>
  );
};

const ABR: [number, string, string][] = [
  [1.84, "🩺", "numa consulta"],
  [3.06, "🔬", "num exame"],
  [4.00, "🏥", "num procedimento"],
];

const Abertura: React.FC = () => (
  <>
    <Fase de={0} ate={13.3}>
      <Texto at={0} y={150} size={30} cor={MINT} weight={600}>
        LEI Nº 8.080/1990 · EPISÓDIO 6
      </Texto>
      <Texto at={0.1} y={210} size={58} font={SERIF} weight={400}>
        Toda mulher pode levar um acompanhante
      </Texto>
      {ABR.map(([at, ic, txt], i) => (
        <Box
          key={i}
          at={at}
          x={200 + i * 520}
          y={360}
          w={480}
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
          <span style={{ fontFamily: EMOJI, fontSize: 86, lineHeight: 1 }}>{ic}</span>
          <span style={{ fontFamily: SERIF, fontSize: 52, color: YEL }}>{txt}</span>
        </Box>
      ))}
      <Carimbo at={5.22} x={W / 2} y={700} ok size={84} texto="PODE!" />
      <Texto at={6.3} y={810} size={42}>
        desde 2023 essa regra está na Lei 8.080
      </Texto>
      <Chip at={10.6} x={960} y={920} cor={YEL} size={36}>
        com detalhes que as bancas adoram cobrar
      </Chip>
    </Fase>
    <Fase de={M0} ate={28.5}>
      <Mapa />
    </Fase>
  </>
);

// ---------- peças ----------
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

const Tile: React.FC<{
  at: number;
  x: number;
  y: number;
  icone: string;
  nome: string;
  cor?: string;
}> = ({ at, x, y, icone, nome, cor = OURO }) => (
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
    <span style={{ fontFamily: EMOJI, fontSize: 70, lineHeight: 1 }}>{icone}</span>
    <span style={{ fontWeight: 700, fontSize: 25, lineHeight: 1.15 }}>{nome}</span>
  </Box>
);

const CENTRO: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
};

// ---------- Parte 1: saúde indígena (arts. 19-A a 19-H) ----------
const SaudeIndigena: React.FC = () => (
  <>
    <Fase de={28.6} ate={40.2}>
      <Texto at={28.68} y={230} size={34} cor={MINT} weight={700}>
        PARTE 1
      </Texto>
      <Texto at={30.02} y={290} size={110} weight={800} cor={NEON}>
        Saúde Indígena
      </Texto>
      <Texto at={31.60} y={500} size={38} cor={C.dim}>
        esses artigos foram incluídos pela
      </Texto>
      <Texto at={33.38} y={560} size={76} weight={800} cor={YEL}>
        Lei nº 9.836, de 1999
      </Texto>
      <Texto at={37.88} y={690} size={64} font={SERIF} weight={400}>
        a “Lei Arouca”
      </Texto>
    </Fase>
    <Fase de={40.3} ate={53.4}>
      <Cabeca at={40.34} titulo="Art. 19-A" sub="saúde indígena" />
      <LeiSeca at={42.42} size={38} w={1560}>
        As ações e serviços de saúde voltados para o atendimento das{" "}
        <G at={45.78}>populações indígenas</G>,{" "}
        <G at={47.04}>em todo o território nacional</G>,{" "}
        <G at={49.14}>coletiva ou individualmente</G>,
        obedecerão ao disposto nesta Lei.
      </LeiSeca>
      <Chip at={47.04} x={520} y={640} cor={NEON} size={34}>
        todo o território nacional
      </Chip>
      <Chip at={49.14} x={1300} y={640} cor={YEL} size={34}>
        coletiva ou individualmente
      </Chip>
    </Fase>
    <Fase de={53.6} ate={75.2}>
      <Cabeca at={53.62} titulo="Art. 19-B" sub="saúde indígena" />
      <LeiSeca at={55.42} size={36} w={1560}>
        É instituído um{" "}
        <G at={56.38}>Subsistema de Atenção à Saúde Indígena</G>,{" "}
        <G at={59.20}>componente do SUS</G>, criado e definido por
        esta Lei e pela Lei nº 8.142, de 1990, com o qual funcionará em perfeita
        integração.
      </LeiSeca>
      <Box
        at={59.20}
        x={120}
        y={560}
        w={1680}
        h={250}
        borda={rgba(YEL, 0.5)}
        style={{ padding: "22px 34px" }}
      >
        <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 4, color: YEL }}>
          SUS
        </div>
        <Box
          at={60.68}
          x={340}
          y={110}
          w={1000}
          h={110}
          borda={rgba(NEON, 0.7)}
          style={{ ...CENTRO }}
        >
          <span style={{ fontWeight: 700, fontSize: 36 }}>
            Subsistema de Atenção à Saúde Indígena
          </span>
        </Box>
      </Box>
      <Nota at={69.74} y={850} icone="🔗">
        o subsistema é componente do SUS. Não é um sistema separado.
      </Nota>
    </Fase>
    <Fase de={75.4} ate={92.6}>
      <Cabeca at={75.5} titulo="Art. 19-C" sub="quem financia" />
      <LeiSeca at={77.54} size={40} w={1560}>
        Caberá à <G at={77.54}>União</G>, com seus{" "}
        <G at={78.52}>recursos próprios</G>, financiar o Subsistema
        de Atenção à Saúde Indígena.
      </LeiSeca>
      <Box
        at={80.02}
        x={460}
        y={500}
        w={1000}
        h={240}
        borda={rgba(NEON, 0.6)}
        style={{ ...CENTRO, gap: 6 }}
      >
        <span style={{ fontFamily: EMOJI, fontSize: 76, lineHeight: 1 }}>🏛️</span>
        <span style={{ fontWeight: 800, fontSize: 50, color: NEON }}>
          A UNIÃO FINANCIA
        </span>
        <span style={{ fontFamily: SERIF, fontSize: 40 }}>com recursos próprios</span>
      </Box>
      <Mini
        at={83.5}
        errado={88.26}
        frase="caberá aos Estados e Municípios financiar o subsistema"
        correcao="Quem financia é a União, com recursos próprios."
        corrAt={89.28}
        y={790}
      />
    </Fase>
    <Fase de={92.8} ate={102.5}>
      <Cabeca at={92.84} titulo="Art. 19-D" sub="articulação" />
      <LeiSeca at={94.74} size={38} w={1560}>
        O SUS promoverá a <G at={95.78}>articulação</G> do Subsistema
        instituído por esta Lei com os{" "}
        <G at={99.00}>
          órgãos responsáveis pela Política Indígena do País
        </G>
        .
      </LeiSeca>
      <Box
        at={95.78}
        x={140}
        y={600}
        w={680}
        h={190}
        borda={rgba(NEON, 0.6)}
        style={{ ...CENTRO, gap: 8 }}
      >
        <span style={{ fontFamily: EMOJI, fontSize: 60, lineHeight: 1 }}>🪶</span>
        <span style={{ fontWeight: 700, fontSize: 34, lineHeight: 1.2 }}>
          Subsistema de Atenção à Saúde Indígena
        </span>
      </Box>
      <Chip at={95.78} x={960} y={695} cor={YEL} size={30}>
        articulação
      </Chip>
      <Box
        at={99.00}
        x={1100}
        y={600}
        w={680}
        h={190}
        borda={rgba(YEL, 0.6)}
        style={{ ...CENTRO, gap: 8 }}
      >
        <span style={{ fontFamily: EMOJI, fontSize: 60, lineHeight: 1 }}>🏛️</span>
        <span style={{ fontWeight: 700, fontSize: 34, lineHeight: 1.2 }}>
          Órgãos da Política Indígena do País
        </span>
      </Box>
    </Fase>
    <Fase de={102.6} ate={120.6}>
      <Cabeca at={102.7} titulo="Art. 19-E" sub="atuação complementar" />
      <LeiSeca at={104.70} size={38} w={1560}>
        Os <G at={104.70}>Estados, Municípios</G>, outras instituições
        governamentais e não governamentais{" "}
        <G at={109.60}>poderão atuar complementarmente</G> no custeio
        e execução das ações.
      </LeiSeca>
      <Nota at={114.3} y={620} icone="🤝">
        a União financia. Os outros poderão ajudar, de forma complementar.
      </Nota>
    </Fase>
    <Fase de={120.8} ate={173.3}>
      <Cabeca at={120.94} titulo="Art. 19-E" sub="parágrafos" />
      <LeiSeca at={122.46} size={31} w={1560}>
        § 1º A União instituirá{" "}
        <G at={123.60}>
          mecanismo de financiamento específico
        </G>{" "}
        para os Estados, o Distrito Federal e os Municípios, sempre que houver
        necessidade de atenção secundária e terciária fora dos territórios
        indígenas.
      </LeiSeca>
      <LeiSeca at={136.64} y={480} size={31} w={1560}>
        § 2º Em situações emergenciais e de calamidade pública:
      </LeiSeca>
      <LeiSeca at={141.60} x={120} y={590} size={28} w={780} rotulo="">
        I - a União deverá assegurar{" "}
        <G at={142.89}>aporte adicional de recursos</G> não
        previstos nos planos de saúde dos Distritos Sanitários Especiais
        Indígenas (Dsei), ao Subsistema de Atenção à Saúde Indígena;
      </LeiSeca>
      <LeiSeca at={155.00} x={980} y={590} size={28} w={780} rotulo="">
        II - deverá ser garantida a{" "}
        <G at={156.14}>inclusão dos povos indígenas</G> nos
        planos emergenciais para atendimento dos pacientes graves das
        Secretarias Municipais e Estaduais de Saúde, explicitados os fluxos e as
        referências para o atendimento em tempo oportuno.
      </LeiSeca>
      <Chip at={170.68} x={960} y={940} cor={YEL} size={32}>
        § 2º · entrou em 2020, na pandemia
      </Chip>
    </Fase>
    <Fase de={173.5} ate={212.0}>
      <Cabeca at={173.6} titulo="Art. 19-F" sub="realidade local e cultura" />
      <LeiSeca at={175.56} size={31} w={1560}>
        Dever-se-á obrigatoriamente levar em consideração a{" "}
        <G at={178.90}>realidade local</G> e as especificidades
        da cultura dos povos indígenas e o modelo a ser adotado para a atenção à
        saúde indígena, que se deve pautar por uma abordagem{" "}
        <G at={189.06}>diferenciada e global</G>, contemplando
        os aspectos de assistência à saúde, saneamento básico, nutrição,
        habitação, meio ambiente,{" "}
        <G at={198.44}>demarcação de terras</G>, educação
        sanitária e integração institucional.
      </LeiSeca>
      <Nota at={203.4} y={700} icone="🔑">
        duas palavras-chave: diferenciada e global. E repare que até a demarcação
        de terras aparece como aspecto de saúde.
      </Nota>
    </Fase>
    <Fase de={212.2} ate={228.4}>
      <Cabeca at={212.3} titulo="Art. 19-G" sub="como o SUS" />
      <LeiSeca at={213.82} size={36} w={1560}>
        O Subsistema de Atenção à Saúde Indígena deverá ser, como o SUS,{" "}
        <G at={218.68}>descentralizado</G>,{" "}
        <G at={219.92}>hierarquizado</G> e{" "}
        <G at={221.00}>regionalizado</G>.
      </LeiSeca>
      <Chip at={218.68} x={480} y={540} cor={NEON} size={34}>
        descentralizado
      </Chip>
      <Chip at={219.92} x={960} y={540} cor={YEL} size={34}>
        hierarquizado
      </Chip>
      <Chip at={221.00} x={1440} y={540} cor={NEON} size={34}>
        regionalizado
      </Chip>
      <LeiSeca at={223.78} y={620} size={34} w={1560}>
        § 1º O Subsistema terá como base os{" "}
        <G at={225.68}>
          Distritos Sanitários Especiais Indígenas
        </G>
        .
      </LeiSeca>
    </Fase>
    <Fase de={228.6} ate={241.0}>
      <Pegadinha
        at={228.68}
        frase="o subsistema é centralizado na União"
        errado={232.86}
        correcao="A União financia, mas o subsistema é descentralizado, hierarquizado e regionalizado, com base nos Dseis."
        corrAt={233.9}
      />
    </Fase>
    <Fase de={241.1} ate={264.9}>
      <Cabeca at={241.16} titulo="Art. 19-G" sub="§§ 1º-A e 1º-B · registro e informação" />
      <LeiSeca at={243.46} size={33} w={1560}>
        § 1º-A A rede do SUS deverá obrigatoriamente fazer o{" "}
        <G at={246.28}>registro e a notificação</G> da{" "}
        <G at={248.10}>declaração de raça ou cor</G>, garantindo
        a identificação de todos os indígenas atendidos nos sistemas públicos de
        saúde.
      </LeiSeca>
      <LeiSeca at={257.68} y={560} size={33} w={1560}>
        § 1º-B A União deverá{" "}
        <G at={258.50}>
          integrar os sistemas de informação
        </G>{" "}
        da rede do SUS com os dados do Subsistema de Atenção à Saúde Indígena.
      </LeiSeca>
    </Fase>
    <Fase de={265.1} ate={286.4}>
      <Cabeca at={265.16} titulo="Art. 19-G, § 2º" sub="o SUS como retaguarda" />
      <LeiSeca at={266.02} size={33} w={1560}>
        § 2º O SUS servirá de{" "}
        <G at={267.74}>retaguarda e referência</G> ao
        Subsistema de Atenção à Saúde Indígena, devendo, para isso, ocorrer
        adaptações na estrutura e organização do SUS nas regiões onde residem as
        populações indígenas, para propiciar essa integração e o atendimento
        necessário em todos os níveis,{" "}
        <G at={284.84}>sem discriminações</G>.
      </LeiSeca>
    </Fase>
    <Fase de={286.5} ate={311.5}>
      <Cabeca at={286.62} titulo="Art. 19-G, § 3º" sub="acesso garantido" />
      <LeiSeca at={288.34} size={34} w={1560}>
        § 3º As populações indígenas devem ter{" "}
        <G at={290.26}>acesso garantido</G> ao SUS, em âmbito
        local, regional e de centros especializados, de acordo com suas
        necessidades, compreendendo a atenção{" "}
        <G at={298.98}>primária</G>,{" "}
        <G at={300.28}>secundária</G> e{" "}
        <G at={301.14}>terciária</G> à saúde.
      </LeiSeca>
      <Chip at={298.98} x={560} y={590} cor={NEON} size={34}>
        atenção primária
      </Chip>
      <Chip at={300.28} x={960} y={590} cor={YEL} size={34}>
        atenção secundária
      </Chip>
      <Chip at={301.14} x={1360} y={590} cor={NEON} size={34}>
        atenção terciária
      </Chip>
      <Nota at={303.02} y={720} icone="🏘️">
        o atendimento básico acontece na aldeia. Quando precisa de exame,
        cirurgia ou hospital, o SUS é a retaguarda.
      </Nota>
    </Fase>
    <Fase de={311.8} ate={329.5}>
      <Cabeca at={311.94} titulo="Art. 19-H" sub="participação" />
      <LeiSeca at={314.22} size={36} w={1560}>
        As populações indígenas terão direito a{" "}
        <G at={316.36}>
          participar dos organismos colegiados
        </G>{" "}
        de formulação, acompanhamento e avaliação das políticas de saúde, tais
        como o Conselho Nacional de Saúde e os Conselhos Estaduais e Municipais
        de Saúde, quando for o caso.
      </LeiSeca>
      <Tile at={323.82} x={330} y={640} icone="🏛️" nome="Conselho Nacional de Saúde" cor={NEON} />
      <Tile at={325.72} x={835} y={640} icone="🏢" nome="Conselhos Estaduais de Saúde" cor={YEL} />
      <Tile at={327.04} x={1340} y={640} icone="🏙️" nome="Conselhos Municipais de Saúde" cor={NEON} />
    </Fase>
  </>
);

// ---------- Parte 2: atendimento em casa (art. 19-I) ----------
const EmCasa: React.FC = () => (
  <>
    <Fase de={329.8} ate={337.3}>
      <Texto at={329.9} y={230} size={34} cor={MINT} weight={700}>
        PARTE 2
      </Texto>
      <Texto at={330.80} y={290} size={110} weight={800} cor={NEON}>
        Atendimento em casa
      </Texto>
      <Texto at={332.62} y={500} size={38} cor={C.dim}>
        esse capítulo veio com a
      </Texto>
      <Texto at={333.92} y={560} size={76} weight={800} cor={YEL}>
        Lei nº 10.424, de 2002
      </Texto>
    </Fase>
    <Fase de={337.5} ate={375.6}>
      <Cabeca at={337.62} titulo="Art. 19-I" sub="atendimento e internação domiciliares" />
      <LeiSeca at={339.68} size={36} w={1560}>
        São estabelecidos, no âmbito do SUS, o{" "}
        <G at={342.14}>atendimento domiciliar</G> e a{" "}
        <G at={343.86}>internação domiciliar</G>.
      </LeiSeca>
      <LeiSeca at={346.82} y={470} size={31} w={1560}>
        § 1º Na modalidade de assistência de atendimento e internação
        domiciliares incluem-se, principalmente, os{" "}
        <G at={352.78}>
          procedimentos médicos, de enfermagem, fisioterapêuticos, psicológicos e
          de assistência social
        </G>
        , entre outros necessários ao cuidado integral dos pacientes em seu
        domicílio.
      </LeiSeca>
      <LeiSeca at={366.14} y={700} size={31} w={1560}>
        § 2º O atendimento e a internação domiciliares serão realizados por{" "}
        <G at={369.70}>equipes multidisciplinares</G>{" "}
        que atuarão nos níveis da medicina preventiva, terapêutica e
        reabilitadora.
      </LeiSeca>
    </Fase>
    <Fase de={375.8} ate={403.4}>
      <Cabeca at={375.88} titulo="Art. 19-I, § 3º" sub="indicação e concordância" />
      <LeiSeca at={378.10} size={34} w={1560}>
        § 3º O atendimento e a internação domiciliares só poderão ser realizados
        por <G at={382.28}>indicação médica</G>, com expressa
        concordância do{" "}
        <G at={383.62}>paciente e de sua família</G>.
      </LeiSeca>
      <Mini
        at={387.22}
        errado={391.58}
        frase="com a concordância do paciente ou de sua família"
        correcao="É do paciente E da família. As duas concordâncias."
        corrAt={392.48}
        y={470}
      />
      <Mini
        at={396.8}
        errado={400.64}
        frase="por indicação de qualquer profissional da equipe"
        correcao="A lei diz: indicação médica."
        corrAt={401.54}
        y={630}
      />
    </Fase>
  </>
);

// ---------- Parte 3: acompanhante da mulher (art. 19-J e 19-L) ----------
const Acompanhante: React.FC = () => (
  <>
    <Fase de={403.6} ate={421.9}>
      <Texto at={403.72} y={230} size={34} cor={MINT} weight={700}>
        PARTE 3
      </Texto>
      <Texto at={406.96} y={290} size={110} weight={800} cor={NEON}>
        Acompanhante da mulher
      </Texto>
      <Texto at={404.86} y={445} size={38} cor={C.dim}>
        o capítulo que mais mudou
      </Texto>
      <Box at={408.68} x={160} y={540} w={760} h={250} borda={C.boxBorder} style={{ padding: "28px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: 4, color: MINT }}>
          ANTES
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 60, marginTop: 14 }}>só no parto</div>
      </Box>
      <Box at={412.54} x={1000} y={540} w={760} h={250} borda={rgba(YEL, 0.7)} style={{ padding: "28px 40px" }}>
        <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: 4, color: YEL }}>
          2023 · LEI Nº 14.737
        </div>
        <div style={{ fontWeight: 700, fontSize: 36, lineHeight: 1.25, marginTop: 14 }}>
          toda mulher, em qualquer consulta, exame ou procedimento
        </div>
      </Box>
    </Fase>
    <Fase de={422.0} ate={454.7}>
      <Cabeca at={422.12} titulo="Art. 19-J" sub="acompanhante da mulher" />
      <LeiSeca at={424.22} size={33} w={1560}>
        Em consultas, exames e procedimentos realizados em unidades de saúde{" "}
        <G at={428.34}>públicas ou privadas</G>,{" "}
        <G at={430.16}>toda mulher</G> tem o direito de fazer-se
        acompanhar por{" "}
        <G at={432.96}>pessoa maior de idade</G>,{" "}
        <G at={434.40}>
          durante todo o período do atendimento
        </G>
        , <G at={436.90}>independentemente de notificação prévia</G>.
      </LeiSeca>
      <Texto at={439.70} y={540} size={30} cor={MINT} weight={700}>
        QUATRO DETALHES
      </Texto>
      <Chip at={440.98} x={330} y={630} cor={NEON} size={32}>
        públicas ou privadas
      </Chip>
      <Chip at={442.62} x={790} y={630} cor={YEL} size={32}>
        pessoa maior de idade
      </Chip>
      <Chip at={444.32} x={1230} y={630} cor={NEON} size={32}>
        todo o período
      </Chip>
      <Chip at={445.92} x={1600} y={630} cor={YEL} size={32}>
        sem avisar antes
      </Chip>
      <Mini
        at={448.44}
        errado={451.6}
        frase="somente nas unidades do SUS"
        correcao="Vale também para unidades privadas."
        corrAt={452.44}
        y={760}
      />
    </Fase>
    <Fase de={454.9} ate={472.3}>
      <Cabeca at={455.02} titulo="Art. 19-J, § 1º" sub="livre indicação e sigilo" />
      <LeiSeca at={455.94} size={33} w={1560}>
        § 1º O acompanhante será de{" "}
        <G at={457.62}>livre indicação da paciente</G> ou, nos
        casos em que ela esteja impossibilitada de manifestar sua vontade, de seu
        representante legal, e estará obrigado a preservar o{" "}
        <G at={467.64}>sigilo das informações de saúde</G> de que tiver
        conhecimento em razão do acompanhamento.
      </LeiSeca>
      <Chip at={457.62} x={520} y={660} cor={NEON} size={34}>
        livre indicação da paciente
      </Chip>
      <Chip at={467.64} x={1320} y={660} cor={YEL} size={34}>
        sigilo das informações
      </Chip>
    </Fase>
    <Fase de={472.5} ate={516.5}>
      <Cabeca at={472.7} titulo="Art. 19-J, § 2º" sub="sedação" />
      <LeiSeca at={474.32} size={30} w={1560}>
        § 2º No caso de atendimento que envolva qualquer tipo de sedação ou
        rebaixamento do nível de consciência, caso a paciente não indique
        acompanhante, a unidade de saúde responsável pelo atendimento indicará
        pessoa para acompanhá-la,{" "}
        <G at={487.76}>
          preferencialmente profissional de saúde do sexo feminino
        </G>
        , <G at={491.32}>sem custo adicional</G> para a paciente, que
        poderá recusar o nome indicado e solicitar a indicação de outro,
        independentemente de justificativa, registrando-se o nome escolhido no
        documento gerado durante o atendimento.
      </LeiSeca>
      <Nota at={504.6} y={690} icone="💡">
        se vai ter sedação e ela não levou ninguém, a própria unidade indica
        alguém, de preferência uma profissional mulher. E ela pode recusar e
        pedir outra pessoa, sem explicar o motivo.
      </Nota>
    </Fase>
    <Fase de={516.8} ate={541.8}>
      <Cabeca at={516.94} titulo="Art. 19-J, § 2º-A" sub="renúncia" />
      <LeiSeca at={518.86} size={33} w={1560}>
        § 2º-A Em caso de atendimento com sedação, a eventual renúncia da
        paciente ao direito previsto neste artigo deverá ser feita{" "}
        <G at={525.62}>por escrito</G>, após o esclarecimento dos seus
        direitos, com no mínimo{" "}
        <G at={529.51}>
          vinte e quatro horas de antecedência
        </G>
        , <G at={531.82}>assinada por ela</G> e{" "}
        <G at={533.04}>arquivada em seu prontuário</G>.
      </LeiSeca>
      <Box
        at={529.51}
        x={610}
        y={570}
        w={700}
        h={210}
        borda={rgba(YEL, 0.7)}
        style={{ ...CENTRO, gap: 4 }}
      >
        <span style={{ fontWeight: 900, fontSize: 96, color: YEL, lineHeight: 1 }}>
          24 HORAS
        </span>
        <span style={{ fontWeight: 600, fontSize: 32 }}>
          de antecedência, no mínimo
        </span>
      </Box>
      <Nota at={534.94} y={820} icone="⏳">
        esse número cai muito: renúncia por escrito, com no mínimo 24 horas de
        antecedência.
      </Nota>
    </Fase>
    <Fase de={542.0} ate={553.7}>
      <Cabeca at={542.12} titulo="Art. 19-J, § 3º" sub="aviso obrigatório" />
      <LeiSeca at={543.30} size={35} w={1560}>
        § 3º As unidades de saúde de todo o País ficam obrigadas a manter,{" "}
        <G at={547.88}>em local visível</G> de suas dependências,
        aviso que informe sobre o direito estabelecido neste artigo.
      </LeiSeca>
      <Box
        at={547.88}
        x={460}
        y={600}
        w={1000}
        h={220}
        borda={rgba(NEON, 0.7)}
        style={{ ...CENTRO, gap: 10 }}
      >
        <span style={{ fontWeight: 800, fontSize: 28, letterSpacing: 4, color: NEON }}>
          <span style={{ fontFamily: EMOJI }}>📢</span> AVISO
        </span>
        <span style={{ fontFamily: SERIF, fontSize: 46 }}>
          Toda mulher tem direito a acompanhante
        </span>
      </Box>
    </Fase>
    <Fase de={553.9} ate={572.3}>
      <Cabeca at={554.02} titulo="Art. 19-J, § 4º" sub="centro cirúrgico e UTI" />
      <LeiSeca at={555.02} size={34} w={1560}>
        § 4º No caso de atendimento realizado em centro cirúrgico ou unidade de
        terapia intensiva com restrições relacionadas à segurança ou à saúde dos
        pacientes, devidamente justificadas pelo corpo clínico,{" "}
        <G at={568.16}>
          somente será admitido acompanhante que seja profissional de saúde
        </G>
        .
      </LeiSeca>
      <Chip at={568.16} x={960} y={680} cor={YEL} size={36}>
        só acompanhante profissional de saúde
      </Chip>
    </Fase>
    <Fase de={572.5} ate={591.3}>
      <Cabeca at={572.78} titulo="Art. 19-J, § 5º" sub="urgência e emergência" />
      <LeiSeca at={573.70} size={35} w={1560}>
        § 5º Em casos de urgência e emergência, os profissionais de saúde ficam
        autorizados a agir na proteção e defesa da saúde e da vida da paciente,{" "}
        <G at={583.50}>
          ainda que na ausência do acompanhante
        </G>{" "}
        requerido.
      </LeiSeca>
      <Nota at={586.42} y={640} icone="🚑">
        numa emergência, ninguém vai esperar o acompanhante chegar para salvar a
        vida dela.
      </Nota>
    </Fase>
    <Fase de={591.5} ate={596.6}>
      <Cabeca at={591.54} titulo="Art. 19-L" sub="o que diz a lei" />
      <Texto at={594.20} y={400} size={150} weight={900} cor={VERM}>
        VETADO
      </Texto>
      <Texto at={595.38} y={620} size={46} cor={C.dim}>
        não existe texto
      </Texto>
    </Fase>
  </>
);

// ---------- questões ----------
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
        x={120}
        y={240}
        w={1680}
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
              x={120}
              y={(enunciado.length > 70 ? 450 : 400) + i * 92}
              w={1680}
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
              <span
                style={{
                  fontSize: txt.length > 78 ? 29 : 34,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                {txt}
              </span>
            </Box>
          </div>
        );
      })}
      <Pausa i={pausa} />
      {ce && <Carimbo at={gabAt} x={W / 2} y={650} ok={!!ok} size={80} />}
      <Texto
        at={explAt}
        y={ce ? 790 : 935}
        x={120}
        w={1680}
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
    <Fase de={596.9} ate={603.2}>
      <Texto at={596.92} y={300} size={130} weight={800} cor={OURO}>
        Questões
      </Texto>
      <Texto at={596.92} y={470} size={46}>
        Agora é a sua vez <span style={{ fontFamily: EMOJI }}>✍️</span>
      </Texto>
      <Chip at={598.38} x={560} y={680} size={34}>
        1. leia a questão
      </Chip>
      <Chip at={599.44} x={960} y={680} size={34} cor={AZUL}>
        2. pause
      </Chip>
      <Chip at={600.70} x={1340} y={680} size={34} cor={VERDE}>
        3. responda
      </Chip>
      <Texto at={601.52} y={800} size={34} cor={C.dim}>
        depois eu dou o gabarito
      </Texto>
    </Fase>
    <Questao
      de={603.38}
      ate={617.2}
      n={1}
      ce
      pausa={0}
      gabAt={613.68}
      ok={false}
      enunciado="Caberá aos Estados, com seus recursos próprios, financiar o Subsistema de Atenção à Saúde Indígena."
      explicacao="É a União — art. 19-C."
      explAt={614.52}
    />
    <Questao
      de={617.32}
      ate={631.7}
      n={2}
      ce
      pausa={1}
      gabAt={628.00}
      ok
      enunciado="O Subsistema de Atenção à Saúde Indígena terá como base os Distritos Sanitários Especiais Indígenas."
      explicacao="Certo — art. 19-G, § 1º."
      explAt={628.92}
    />
    <Questao
      de={631.82}
      ate={650.7}
      n={3}
      ce
      pausa={2}
      gabAt={644.66}
      ok={false}
      enunciado="O atendimento e a internação domiciliares só poderão ser realizados por indicação médica, com expressa concordância do paciente ou de sua família."
      explicacao="É do paciente E da família — art. 19-I, § 3º."
      explAt={645.12}
    />
    <Questao
      de={650.8}
      ate={686.1}
      n={4}
      pausa={3}
      gabAt={682.92}
      certa="B"
      enunciado="Segundo a Lei 8.080/1990, em consultas, exames e procedimentos, toda mulher tem o direito de fazer-se acompanhar:"
      opcoes={[
        ["A", "apenas durante o parto", 659.88],
        ["B", "por pessoa maior de idade, durante todo o período do atendimento, independentemente de notificação prévia", 662.64],
        ["C", "apenas em unidades públicas de saúde", 669.54],
        ["D", "desde que avise a unidade com 24 horas de antecedência", 673.68],
        ["E", "apenas por profissional de saúde", 677.8],
      ]}
      explicacao="✓ Letra B — art. 19-J"
      explAt={683.96}
    />
    <Questao
      de={686.22}
      ate={719.9}
      n={5}
      pausa={4}
      gabAt={715.46}
      certa="B"
      enunciado="Em atendimento com sedação, a renúncia da paciente ao direito ao acompanhante deverá ser feita:"
      opcoes={[
        ["A", "verbalmente, no dia do procedimento", 693.5],
        ["B", "por escrito, com no mínimo 24 horas de antecedência, assinada por ela e arquivada em seu prontuário", 696.66],
        ["C", "pelo médico responsável", 703.96],
        ["D", "por escrito, com no mínimo 48 horas de antecedência", 706.44],
        ["E", "a renúncia não é permitida", 710.82],
      ]}
      explicacao="✓ Letra B — art. 19-J, § 2º-A"
      explAt={716.60}
    />
  </>
);

// ---------- resumo e final ----------
const RESUMO: [number, string][] = [
  [721.06, "Subsistema de Saúde Indígena: componente do SUS, financiado pela União. Os outros só complementam."],
  [732.49, "Descentralizado, hierarquizado e regionalizado, com base nos Dseis. O SUS é a retaguarda."],
  [742.52, "Atendimento e internação em casa: só com indicação médica e concordância do paciente e da família."],
  [750.07, "Acompanhante maior de idade, em unidade pública ou privada, sem aviso prévio. Com sedação, renúncia por escrito 24 h antes."],
  [762.03, "O art. 19-L foi vetado."],
];

const Resumo: React.FC = () => (
  <>
    <Fase de={720.1} ate={765.5}>
      <Cabeca at={720.1} titulo="Resumo" sub="em 45 segundos" />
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
    <Fase de={765.8} ate={776.4}>
      <Texto at={765.8} y={300} size={36} cor={C.dim} weight={700}>
        NO PRÓXIMO EPISÓDIO
      </Texto>
      <Texto at={767.14} y={370} size={100} weight={800} cor={OURO}>
        Arts. 19-M ao 19-W
      </Texto>
      <Chip at={770.42} x={480} y={620} size={36}>
        Como um remédio entra no SUS
      </Chip>
      <Chip at={772.42} x={1080} y={620} size={36} cor={YEL}>
        Conitec
      </Chip>
      <Chip at={773.50} x={1450} y={760} size={36}>
        Nova regra contra a automedicação
      </Chip>
    </Fase>
  </>
);

const Final: React.FC = () => (
  <>
    <Fase de={776.66} ate={FIM_S + 0.6}>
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
      <Texto at={776.66} y={620} size={96} weight={800}>
        ME SIGA
      </Texto>
      <Texto at={777.16} y={750} size={54} font={SERIF} weight={400} cor={MINT}>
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
const PEGAS = [83.5, 228.68, 387.22, 396.8, 448.44];
const ERRADOS = [88.26, 232.86, 391.58, 400.64, 451.6, 613.68, 628.00, 644.66];
const SFX: [number, string, number][] = [
  ...[
    M0, 28.6, 40.3, 53.6, 75.4, 92.8, 102.6, 120.8, 173.5, 212.2, 228.6, 241.1, 265.1,
    286.5, 311.8, 329.8, 337.5, 375.8, 403.6, 422.0, 454.9, 472.5, 516.8, 542.0, 553.9,
    572.5, 591.5, 596.9, 720.1, 765.8,
  ].map((s) => [fr(s), "whoosh", 0.28] as [number, string, number]),
  ...PEGAS.map((s) => [fr(s), "plim", 0.12] as [number, string, number]),
  ...ERRADOS.map((s) => [fr(s), "carimbo", 0.6] as [number, string, number]),
  [FIM_FALA + 12, "sting", 0.7],
  ...MAPA.map((_, i) => [fr(M0 + 0.1 + i * 0.12), "pop", 0.1] as [number, string, number]),
  ...ABR.map(([s]) => [fr(s), "pop", 0.18] as [number, string, number]),
  ...[682.92, 715.46].map((s) => [fr(s), "plim", 0.15] as [number, string, number]),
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

export const VideoLei8080Ep6: React.FC = () => {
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
        <SaudeIndigena />
        <EmCasa />
        <Acompanhante />
        <Questoes />
        <Resumo />
        <Final />
      </AbsoluteFill>
      <div style={{ opacity: 1 - cam.z }}>
        <Hud />
      </div>
      <Audio src={staticFile("lei8080ep6/narracao.mp3")} />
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
