// "Laxante todo dia faz mal?" — Modelo 12 · HUD Neon (vídeo 103, versão corrigida em 27/12/2026).
// Texto falado e fontes: roteiros/laxante_colon.md. Tempos: fala.json (30 fps), palavra por palavra.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS } from "../fonts";
import { H, OUT, P, W, it, rgba } from "../lib";
import FALA from "./fala.json";
import {
  CabecalhoHud12,
  COR12,
  EtiquetaHud12,
  FinaisPadrao12,
  frasesHud12,
  Fundo12,
  LegendaHud12,
  Mira12,
  TransicaoScan12,
} from "../modelo12/kit";

const { BG0, PAINEL, CIANO, NEON, OURO, VERM, BRANCO, MINT } = COR12;
const PALAVRAS = FALA as { w: string; f: number }[];
const limpa = (s: string) => s.toLowerCase().replace(/[.,?!:;]/g, "");
// quadro em que a palavra é dita, procurando a partir de um quadro
const t = (palavra: string, desde = 0) => {
  const p = PALAVRAS.find((x) => x.f >= desde && limpa(x.w) === palavra);
  if (!p) throw new Error(`palavra não encontrada na fala: ${palavra}`);
  return p.f;
};

const C1 = t("começa") - 4;
const C2 = t("parece") - 4;
const C3 = t("tudo") - 40;
const C4 = t("agora") - 4;
const C5 = t("isso") - 9;
const C6 = t("fibra") - 4;
const C5B = t("toma", C5) - 9;
const C7 = t("tiver") - 7;
const ME_SIGA = t("siga") - 4;
const FINAL = 2545;
export const DURATION_LAXANTE = 2635;

const CORTES = [C1, C2, C3, C4, C5, C5B, C6, C7, ME_SIGA];
const FRASES = frasesHud12(PALAVRAS, ME_SIGA, 3);
const CHAVES = [
  "preguiçoso",
  "outro",
  "viciou",
  "investigou",
  "volume",
  "estimulantes",
  "potássio",
  "coração",
  "sete",
  "cinco",
  "reduzir",
  "fibra",
  "água",
  "movimento",
  "médico",
];

const SFX: [number, string, number][] = [
  ...CORTES.map((c) => [c - 2, "KIT_WHOOSH", 0.12] as [number, string, number]),
  [t("risco") - 2, "grave_curto", 0.16],
  [t("funciona"), "ding", 0.14],
  [t("nada"), "grave_curto", 0.16],
  [t("não", C2), "tique", 0.15],
  [t("própria"), "pop", 0.14],
  [t("aumentam"), "pop", 0.14],
  [t("puxam"), "pop", 0.14],
  [t("estimulantes"), "pop", 0.14],
  [t("água", C4), "pop", 0.14],
  [t("cansaço"), "tique", 0.14],
  [t("fraqueza"), "tique", 0.14],
  [t("ritmo"), "grave_curto", 0.16],
  [t("sete"), "ding", 0.15],
  [t("cinco"), "ding", 0.15],
  [t("reduzir"), "pop", 0.14],
  [t("voltar"), "ding", 0.14],
  [t("não", t("receitou")), "tique", 0.15],
  [t("sangue"), "tique", 0.14],
  [t("dor", C7), "tique", 0.14],
  [t("perda"), "tique", 0.14],
  [t("procure"), "ding", 0.15],
];

const entra = (f: number, at: number, ate: number, d = 12) =>
  Math.min(it(f, at, at + d, 0, 1, OUT), 1 - P(f, ate - 8, ate));

type Peca = { f: number; at: number; ate: number };
const Tela: React.FC<{ k: number; children: React.ReactNode }> = ({
  k,
  children,
}) => (
  <svg
    width={W}
    height={H}
    style={{ position: "absolute", left: 0, top: 0, opacity: k }}
  >
    {children}
  </svg>
);
const Txt: React.FC<{
  x: number;
  y: number;
  s: number;
  cor?: string;
  w?: number;
  ancora?: "start" | "middle" | "end";
  o?: number;
  children: React.ReactNode;
}> = ({
  x,
  y,
  s,
  cor = BRANCO,
  w = 800,
  ancora = "middle",
  o = 1,
  children,
}) => (
  <text
    x={x}
    y={y}
    textAnchor={ancora}
    fill={cor}
    fontFamily={SANS}
    fontWeight={w}
    fontSize={s}
    opacity={o}
  >
    {children}
  </text>
);

// ---------------- Cólon: gomos arredondados e uma onda que caminha ----------------
type Pt = [number, number];
const TRECHOS: Pt[][] = [
  [
    [330, 930],
    [330, 590],
  ],
  [
    [330, 590],
    [330, 480],
    [440, 480],
  ],
  [
    [440, 480],
    [640, 480],
  ],
  [
    [640, 480],
    [750, 480],
    [750, 590],
  ],
  [
    [750, 590],
    [750, 790],
  ],
  [
    [750, 790],
    [750, 900],
    [650, 900],
  ],
  [
    [650, 900],
    [540, 900],
    [540, 985],
  ],
];
const GOMOS: Pt[] = (() => {
  const fino: Pt[] = TRECHOS.flatMap((tr) =>
    Array.from({ length: 80 }, (_, i) => {
      const u = i / 80;
      if (tr.length === 2)
        return [
          tr[0][0] + (tr[1][0] - tr[0][0]) * u,
          tr[0][1] + (tr[1][1] - tr[0][1]) * u,
        ] as Pt;
      const q = (n: 0 | 1) =>
        (1 - u) ** 2 * tr[0][n] + 2 * (1 - u) * u * tr[1][n] + u * u * tr[2][n];
      return [q(0), q(1)] as Pt;
    }),
  );
  const out: Pt[] = [fino[0]];
  let d = 0;
  for (let i = 1; i < fino.length; i++) {
    d += Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]);
    if (d >= 62) {
      out.push(fino[i]);
      d = 0;
    }
  }
  return out;
})();
const Colon: React.FC<{
  f: number;
  cor: string;
  onda?: number;
  escala?: number;
}> = ({ f, cor, onda = 1, escala = 1 }) => {
  const pos = (f * 0.22) % (GOMOS.length + 5);
  // a onda aperta o gomo por onde passa e acende o seguinte
  const perto = (i: number) => onda * Math.max(0, 1 - Math.abs(i - pos) / 1.8);
  const r = (i: number) =>
    (i === GOMOS.length - 1 ? 42 : 55) * (1 - 0.22 * perto(i));
  return (
    <g transform={`translate(540 700) scale(${escala}) translate(-540 -700)`}>
      <g style={{ filter: `drop-shadow(0 0 16px ${rgba(cor, 0.45)})` }}>
        {GOMOS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={r(i) + 5} fill={cor} />
        ))}
      </g>
      {GOMOS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r(i)} fill="#0c3a40" />
      ))}
      {GOMOS.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={r(i) * 0.86}
            fill={rgba(cor, 0.2 + 0.5 * perto(i))}
          />
          <circle
            cx={x - 14}
            cy={y - 16}
            r={r(i) * 0.24}
            fill={BRANCO}
            opacity={0.22}
          />
        </g>
      ))}
    </g>
  );
};

// cartão vazio com "?", até a fala chegar no assunto dele
const Espera: React.FC<{
  f: number;
  at: number;
  o: number;
  x: number;
  y: number;
  w: number;
  h: number;
  s: number;
}> = ({ f, at, o, x, y, w, h, s }) => {
  const k = it(f, at, at + 10, 0, 1, OUT) * o;
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={30}
        fill={rgba(PAINEL, 0.7)}
        stroke={CIANO}
        strokeOpacity={0.6}
        strokeWidth={3}
        strokeDasharray="16 12"
        strokeDashoffset={-f * 0.8}
      />
      <Txt
        x={x + w / 2}
        y={y + h / 2 + s * 0.36}
        s={s}
        w={900}
        cor={CIANO}
        o={0.65 + 0.2 * Math.sin(f / 7)}
      >
        ?
      </Txt>
    </g>
  );
};

// ---------------- 0. Gancho: contador de dias ----------------
const ContadorDias: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const dia = Math.round(it(f, 4, 34, 3, 30, OUT));
  return (
    <div
      style={{
        position: "absolute",
        top: 450,
        left: 140,
        width: 800,
        height: 400,
        borderRadius: 32,
        background: rgba(PAINEL, 0.92),
        border: `3px solid ${OURO}`,
        boxShadow: `0 0 50px ${rgba(OURO, 0.28)}`,
        opacity: k,
        padding: "36px 46px",
        boxSizing: "border-box",
        fontFamily: SANS,
      }}
    >
      <div
        style={{ fontWeight: 800, fontSize: 34, color: MINT, letterSpacing: 1 }}
      >
        TOMANDO LAXANTE
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 20,
          marginTop: 4,
        }}
      >
        <span style={{ fontWeight: 800, fontSize: 70, color: BRANCO }}>
          DIA
        </span>
        <span
          style={{
            fontWeight: 900,
            fontSize: 230,
            lineHeight: 1.05,
            letterSpacing: -8,
            color: OURO,
            textShadow: `0 0 34px ${rgba(OURO, 0.5)}`,
          }}
        >
          {dia}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          right: 56,
          top: 130,
          width: 118,
          height: 210,
          borderRadius: 60,
          overflow: "hidden",
          border: `5px solid ${BRANCO}`,
          transform: `rotate(${18 + 3 * Math.sin(f / 9)}deg)`,
        }}
      >
        <div style={{ height: "50%", background: rgba(CIANO, 0.75) }} />
        <div style={{ height: "50%", background: rgba(OURO, 0.8) }} />
      </div>
    </div>
  );
};

// ---------------- 1. Dia após dia ----------------
const DiaADia: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const linhas = [
    {
      r: "DIA 1",
      s: f < t("toma", C1) ? "intestino preso" : "com laxante",
      em: C1 + 3,
      v: t("funciona"),
      ok: true,
    },
    {
      r: "DIA 2",
      s: "com laxante",
      em: t("toma", t("funciona")),
      v: t("dia", C1),
      ok: true,
    },
    {
      r: "DIA 3",
      s: "com laxante",
      em: t("outro", t("dia", C1)) - 6,
      v: t("outro", t("dia", C1)) + 6,
      ok: true,
    },
    { r: "DIA 4", s: "SEM laxante", em: t("tenta"), v: t("nada"), ok: false },
  ];
  return (
    <Tela k={k}>
      {linhas.map((l, i) => {
        const e = it(f, l.em, l.em + 10, 0, 1, OUT);
        const v = it(f, l.v, l.v + 8, 0, 1, OUT);
        const cor = l.ok ? NEON : VERM;
        const y = 350 + i * 172;
        return (
          <React.Fragment key={l.r}>
            {i > 0 && (
              <Espera
                f={f}
                at={at + 6 + i * 6}
                o={1 - e}
                x={130}
                y={y}
                w={820}
                h={146}
                s={80}
              />
            )}
            <g opacity={e} transform={`translate(${(1 - e) * -40} 0)`}>
              <rect
                x={130}
                y={y}
                width={820}
                height={146}
                rx={26}
                fill={rgba(PAINEL, 0.92)}
                stroke={v > 0.5 ? cor : CIANO}
                strokeWidth={3}
              />
              <Txt x={175} y={y + 68} s={52} w={900} ancora="start">
                {l.r}
              </Txt>
              <Txt
                x={175}
                y={y + 114}
                s={40}
                cor={l.ok ? MINT : VERM}
                ancora="start"
              >
                {l.s}
              </Txt>
              <g opacity={v}>
                <Txt x={800} y={y + 90} s={46} w={900} cor={cor} ancora="end">
                  {l.ok ? "FUNCIONA" : "NADA"}
                </Txt>
                <circle
                  cx={872}
                  cy={y + 73}
                  r={36}
                  fill={rgba(cor, 0.2)}
                  stroke={cor}
                  strokeWidth={4}
                />
                <path
                  d={
                    l.ok
                      ? `M 856 ${y + 74} l 12 13 l 22 -27`
                      : `M 859 ${y + 60} l 26 26 M 885 ${y + 60} l -26 26`
                  }
                  fill="none"
                  stroke={cor}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </React.Fragment>
        );
      })}
    </Tela>
  );
};

// ---------------- 3. Os três tipos ----------------
const TresTipos: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const A = t("aumentam") - 8,
    B = t("puxam") - 8,
    D = t("estimulantes") - 4;
  const cartoes = [
    { em: A, cor: NEON, a: "AUMENTA O VOLUME", b: "das fezes" },
    { em: B, cor: CIANO, a: "PUXA ÁGUA", b: "para dentro do intestino" },
    { em: D, cor: OURO, a: "ESTIMULANTE", b: "faz o músculo empurrar" },
  ];
  const ativo = f >= D ? 2 : f >= B ? 1 : 0;
  return (
    <Tela k={k}>
      {cartoes.map((c, i) => {
        const e = it(f, c.em, c.em + 11, 0, 1, OUT);
        const y = 340 + i * 232;
        const o = e * (i === ativo ? 1 : 0.62);
        const cx = 235,
          cy = y + 100;
        return (
          <React.Fragment key={c.a}>
            <Espera
              f={f}
              at={at + 4 + i * 7}
              o={1 - e}
              x={110}
              y={y}
              w={860}
              h={200}
              s={110}
            />
            <g opacity={o} transform={`translate(${(1 - e) * 50} 0)`}>
              <rect
                x={110}
                y={y}
                width={860}
                height={200}
                rx={28}
                fill={rgba(PAINEL, 0.92)}
                stroke={c.cor}
                strokeWidth={i === ativo ? 4 : 2.5}
              />
              {i === 0 &&
                (() => {
                  const g = it(f, c.em + 8, c.em + 50, 26, 58, OUT);
                  return [0, 1, 2, 3, 4, 5].map((n) => (
                    <circle
                      key={n}
                      cx={cx + Math.cos(n * 1.047) * g * 0.72}
                      cy={cy + Math.sin(n * 1.047) * g * 0.72}
                      r={g * 0.5}
                      fill={rgba(NEON, 0.28)}
                      stroke={NEON}
                      strokeWidth={3}
                    />
                  ));
                })()}
              {i === 1 && (
                <>
                  <path
                    d={`M ${cx - 70} ${cy + 46} H ${cx + 70} M ${cx - 70} ${cy + 78} H ${cx + 70}`}
                    stroke={CIANO}
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                  {[-42, 0, 42].map((dx, n) => {
                    const p = ((f + n * 11) % 34) / 34;
                    const gy = cy - 62 + p * 104;
                    return (
                      <path
                        key={n}
                        d={`M ${cx + dx} ${gy - 20} q 15 21 0 33 q -15 -12 0 -33 Z`}
                        fill={CIANO}
                        opacity={1 - p * 0.5}
                      />
                    );
                  })}
                </>
              )}
              {i === 2 &&
                [0, 1, 2, 3].map((n) => (
                  <rect
                    key={n}
                    x={cx - 74 + n * 38}
                    y={cy - 48 + 13 * Math.sin(f / 3.5 - n)}
                    width={31}
                    height={96}
                    rx={13}
                    fill={rgba(OURO, 0.3)}
                    stroke={OURO}
                    strokeWidth={3.5}
                  />
                ))}
              <Txt x={345} y={y + 92} s={50} w={900} cor={c.cor} ancora="start">
                {c.a}
              </Txt>
              <Txt x={345} y={y + 144} s={44} ancora="start">
                {c.b}
              </Txt>
            </g>
          </React.Fragment>
        );
      })}
    </Tela>
  );
};

// ---------------- 4. Gota perdendo água e potássio; depois o traço do coração ----------------
const Gota: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const ini = t("perder");
  const cx = 540,
    cy = 545,
    topo = 385,
    fundo = 690;
  const nivel = it(f, ini - 10, ini + 90, 0.95, 0.3, OUT);
  const nY = fundo - (fundo - topo) * nivel;
  const d = `M ${cx} ${topo} C ${cx + 40} ${topo + 80} ${cx + 118} ${cy + 10} ${cx + 118} ${cy + 45} A 118 100 0 0 1 ${cx - 118} ${cy + 45} C ${cx - 118} ${cy + 10} ${cx - 40} ${topo + 80} ${cx} ${topo} Z`;
  return (
    <Tela k={k}>
      <defs>
        <clipPath id="gotaLax">
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={rgba(PAINEL, 0.8)} />
      <rect
        x={cx - 140}
        y={nY + Math.sin(f / 6) * 5}
        width={280}
        height={360}
        fill={rgba(CIANO, 0.5)}
        clipPath="url(#gotaLax)"
      />
      <path
        d={d}
        fill="none"
        stroke={CIANO}
        strokeWidth={5}
        style={{ filter: `drop-shadow(0 0 14px ${rgba(CIANO, 0.5)})` }}
      />
      {f >= ini - 6 &&
        ["K⁺", "H₂O", "K⁺", "H₂O", "K⁺", "H₂O"].map((s, i) => {
          const p = ((f - ini + 6 + i * 20) % 120) / 120;
          if (f - ini + 6 < 12) return null;
          const lado = i % 2 ? 1 : -1;
          return (
            <Txt
              key={i}
              x={cx + lado * (140 + p * 250)}
              y={cy - 40 + (i % 3) * 52 + p * 46}
              s={44}
              cor={s === "K⁺" ? OURO : CIANO}
              o={Math.sin(p * Math.PI)}
            >
              {s}
            </Txt>
          );
        })}
    </Tela>
  );
};
const Traco: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  // batidas em intervalos desiguais: só ilustra "ritmo alterado"
  const pts: string[] = ["M 150 1005"];
  [0, 250, 390, 640].forEach((x) =>
    pts.push(
      `L ${190 + x} 1005 l 14 -14 l 12 14 l 10 0 l 12 -78 l 16 112 l 12 -34`,
    ),
  );
  pts.push("L 930 1005");
  return (
    <Tela k={k}>
      <path
        d={pts.join(" ")}
        pathLength={100}
        fill="none"
        stroke={VERM}
        strokeWidth={5}
        strokeLinejoin="round"
        strokeDasharray="100 200"
        strokeDashoffset={it(f, at, at + 34, 100, 0, OUT)}
        style={{ filter: `drop-shadow(0 0 12px ${VERM})` }}
      />
    </Tela>
  );
};

// ---------------- 5. Limites de dias ----------------
const Limites: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const cart = [
    {
      em: t("receita") - 4,
      num: t("sete"),
      n: 7,
      tit: "SEM RECEITA",
      sub: "no máximo",
      cor: NEON,
      x: 305,
    },
    {
      em: t("bisacodil", C5) - 4,
      num: t("cinco"),
      n: 5,
      tit: "BISACODIL",
      sub: "seguidos, no máximo",
      cor: OURO,
      x: 775,
    },
  ];
  return (
    <Tela k={k}>
      {cart.map((c) => {
        const e = it(f, c.em, c.em + 11, 0, 1, OUT);
        const v = it(f, c.num - 12, c.num + 4, 0, 1, OUT);
        return (
          <React.Fragment key={c.tit}>
            <Espera
              f={f}
              at={at + 4}
              o={1 - e}
              x={c.x - 215}
              y={390}
              w={430}
              h={520}
              s={230}
            />
            <g opacity={e} transform={`translate(0 ${(1 - e) * 36})`}>
              <rect
                x={c.x - 215}
                y={390}
                width={430}
                height={520}
                rx={32}
                fill={rgba(PAINEL, 0.92)}
                stroke={c.cor}
                strokeWidth={4}
                style={{ filter: `drop-shadow(0 0 20px ${rgba(c.cor, 0.3)})` }}
              />
              <Txt x={c.x} y={462} s={44} w={900} cor={c.cor}>
                {c.tit}
              </Txt>
              <Txt x={c.x} y={690} s={230} w={900} cor={BRANCO} o={v}>
                {Math.max(1, Math.round(c.n * v))}
              </Txt>
              <Txt x={c.x} y={765} s={58} w={900} cor={c.cor} o={v}>
                DIAS
              </Txt>
              <Txt x={c.x} y={818} s={33} cor={MINT} o={v}>
                {c.sub}
              </Txt>
              {Array.from({ length: 7 }, (_, i) => (
                <rect
                  key={i}
                  x={c.x - 171 + i * 50}
                  y={848}
                  width={40}
                  height={32}
                  rx={8}
                  fill={i < c.n * v ? c.cor : "none"}
                  fillOpacity={0.85}
                  stroke={i < c.n ? c.cor : COR12.CINZA}
                  strokeWidth={2.5}
                />
              ))}
            </g>
          </React.Fragment>
        );
      })}
    </Tela>
  );
};

// ---------------- 5b. Reduzir aos poucos ----------------
const Degraus: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const base = 900,
    r = t("reduzir"),
    v = t("tempo", C5B);
  const sobe = it(f, v, t("funcionar") + 8, 0, 1);
  return (
    <Tela k={k}>
      <line
        x1={150}
        y1={base}
        x2={930}
        y2={base}
        stroke={CIANO}
        strokeWidth={3}
        strokeOpacity={0.7}
      />
      {[300, 240, 180, 120, 60].map((h0, i) => {
        const hk = it(f, at + 4 + i * 5, at + 18 + i * 5, 0, 1, OUT);
        const h =
          300 + (h0 - 300) * it(f, r - 8 + i * 7, r + 10 + i * 7, 0, 1, OUT);
        return (
          <rect
            key={i}
            x={185 + i * 146}
            y={base - h * hk}
            width={120}
            height={h * hk}
            rx={12}
            fill={rgba(OURO, 0.24)}
            stroke={OURO}
            strokeWidth={3}
            opacity={Math.min(1, hk * 2)}
          />
        );
      })}
      <Txt
        x={245}
        y={base + 44}
        s={40}
        cor={OURO}
        o={it(f, at + 6, at + 18, 0, 1)}
      >
        laxante
      </Txt>
      <path
        d="M 185 870 C 420 860 600 800 900 610"
        pathLength={100}
        fill="none"
        stroke={NEON}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray="100 200"
        strokeDashoffset={100 - 100 * sobe}
        opacity={sobe > 0.01 ? 1 : 0}
        style={{ filter: `drop-shadow(0 0 14px ${NEON})` }}
      />
      <Txt
        x={920}
        y={580}
        s={40}
        cor={NEON}
        ancora="end"
        o={P(f, t("intestino", v), t("intestino", v) + 12)}
      >
        intestino voltando
      </Txt>
    </Tela>
  );
};

// ---------------- 7. Sinais de alerta ----------------
const Alerta: React.FC<Peca> = ({ f, at, ate }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const l = [
    { em: t("sangue"), s: "SANGUE NAS FEZES" },
    { em: t("dor", C7), s: "DOR QUE NÃO PASSA" },
    { em: t("perda"), s: "PERDA DE PESO SEM MOTIVO" },
  ];
  return (
    <Tela k={k}>
      {l.map((x, i) => {
        const e = it(f, x.em - 4, x.em + 8, 0, 1, OUT);
        const y = 370 + i * 160;
        return (
          <g key={x.s} opacity={e} transform={`translate(${(1 - e) * -40} 0)`}>
            <rect
              x={110}
              y={y}
              width={860}
              height={130}
              rx={26}
              fill={rgba(PAINEL, 0.92)}
              stroke={VERM}
              strokeWidth={3.5}
            />
            <path
              d={`M 190 ${y + 32} l 38 66 h -76 Z`}
              fill={rgba(VERM, 0.2)}
              stroke={VERM}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <Txt x={190} y={y + 90} s={40} w={900} cor={VERM}>
              !
            </Txt>
            <Txt x={262} y={y + 80} s={43} w={900} ancora="start">
              {x.s}
            </Txt>
          </g>
        );
      })}
    </Tela>
  );
};

// ---------------- Vídeo ----------------
// A pedido dela (27/12/2026): tudo longe dos ícones e do texto do TikTok.
// As cenas foram desenhadas em x 90..990; aqui encolhem para x 100..850, com a legenda logo abaixo.
const ESCALA = 0.833;
const AreaLivre: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      transformOrigin: "0 0",
      transform: `translate(${475 - 540 * ESCALA}px, 100px) scale(${ESCALA})`,
    }}
  >
    {children}
  </AbsoluteFill>
);

export const VideoLaxanteHud: React.FC<{ comVoz?: boolean }> = ({
  comVoz = true,
}) => {
  const f = useCurrentFrame();
  const E = (p: Omit<React.ComponentProps<typeof EtiquetaHud12>, "f">) => (
    <EtiquetaHud12 f={f} {...p} />
  );
  const provaram = t("não", C2),
    voltou = t("voltou");

  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />

      <AreaLivre>
        {/* 0. gancho */}
        {f < C1 && (
          <>
            <CabecalhoHud12
              f={f}
              at={-20}
              ate={C1 - 2}
              texto="LAXANTE"
              destaque="TODO DIA?"
              modo="pergunta"
            />
            <ContadorDias f={f} at={-20} ate={C1 - 2} />
            {E({
              at: t("intestino") - 4,
              ate: t("risco") - 6,
              x: 540,
              y: 940,
              texto: "INTESTINO PREGUIÇOSO?",
              variante: "ciano",
              size: 46,
            })}
            {E({
              at: t("risco") - 2,
              ate: C1 - 2,
              x: 540,
              y: 940,
              texto: "O MAIOR RISCO É OUTRO",
              variante: "verm",
              size: 46,
            })}
          </>
        )}

        {/* 1. dia após dia */}
        {f >= C1 && f < C2 && (
          <>
            <CabecalhoHud12
              f={f}
              at={C1 + 2}
              ate={C2 - 2}
              texto="COMEÇA"
              destaque="ASSIM"
              modo="pergunta"
            />
            <DiaADia f={f} at={C1} ate={C2 - 2} />
          </>
        )}

        {/* 2. viciou? */}
        {f >= C2 && f < C3 && (
          <>
            <CabecalhoHud12
              f={f}
              at={C2 + 2}
              ate={voltou - 8}
              texto="O INTESTINO"
              destaque="VICIOU?"
              modo="pergunta"
            />
            <CabecalhoHud12
              f={f}
              at={voltou - 6}
              ate={C3 - 2}
              texto="O QUE"
              destaque="VOLTOU?"
              modo="pergunta"
            />
            <Tela k={entra(f, C2 + 2, C3 - 2)}>
              <Colon
                f={f}
                cor={f < voltou ? CIANO : OURO}
                onda={f < voltou ? 1 : 0}
                escala={0.9}
              />
              {f >= voltou && (
                <Mira12
                  cx={540}
                  cy={690}
                  r={78}
                  cor={OURO}
                  f={f}
                  k={P(f, voltou, voltou + 10)}
                />
              )}
            </Tela>
            {E({
              at: provaram,
              ate: voltou - 6,
              x: 540,
              y: 370,
              texto: "LAXANTE ESTRAGA O CÓLON?",
              variante: "verm",
              size: 42,
            })}
            {E({
              at: t("provaram"),
              ate: voltou - 6,
              x: 540,
              y: 1035,
              texto: "NÃO FOI PROVADO",
              variante: "cheia",
              size: 46,
            })}
            <Tela k={entra(f, t("dose"), voltou - 6)}>
              <Txt x={540} y={690} s={54} w={900} cor={NEON}>
                DOSE
              </Txt>
              <Txt x={540} y={750} s={54} w={900} cor={NEON}>
                CERTA
              </Txt>
            </Tela>
            {E({
              at: t("prisão") - 8,
              ate: C3 - 2,
              x: 540,
              y: 370,
              texto: "A PRISÃO DE VENTRE",
              variante: "ouro",
              size: 46,
            })}
            {E({
              at: t("ninguém"),
              ate: C3 - 2,
              x: 540,
              y: 1035,
              texto: "SEM INVESTIGAR A CAUSA",
              variante: "verm",
              size: 42,
            })}
          </>
        )}

        {/* 3. três tipos */}
        {f >= C3 && f < C4 && (
          <>
            <CabecalhoHud12
              f={f}
              at={C3 + 2}
              ate={C4 - 2}
              texto="LAXANTE NÃO É"
              destaque="TUDO IGUAL"
              modo="pergunta"
            />
            <TresTipos f={f} at={C3} ate={C4 - 2} />
            {E({
              at: t("bisacodil"),
              ate: C4 - 2,
              x: 780,
              y: 1012,
              texto: "ex.: bisacodil",
              variante: "ouro",
              size: 42,
            })}
          </>
        )}

        {/* 4. o risco */}
        {f >= C4 && f < C5 && (
          <>
            <CabecalhoHud12
              f={f}
              at={C4 + 2}
              ate={C5 - 2}
              texto="O RISCO"
              destaque="DE VERDADE"
              modo="pergunta"
            />
            <Gota f={f} at={C4} ate={C5 - 2} />
            {E({
              at: t("demais", C4),
              ate: t("cansaço") - 8,
              x: 540,
              y: 780,
              texto: "DEMAIS OU POR TEMPO DEMAIS",
              variante: "ouro",
              size: 40,
            })}
            {E({
              at: t("água", C4),
              ate: t("cansaço") - 8,
              x: 330,
              y: 890,
              texto: "− ÁGUA",
              variante: "ciano",
              size: 46,
            })}
            {E({
              at: t("potássio", C4),
              ate: t("cansaço") - 8,
              x: 700,
              y: 890,
              texto: "− POTÁSSIO",
              variante: "ouro",
              size: 46,
            })}
            {E({
              at: t("cansaço"),
              ate: C5 - 2,
              x: 270,
              y: 780,
              texto: "CANSAÇO",
              variante: "verm",
              size: 38,
            })}
            {E({
              at: t("fraqueza"),
              ate: C5 - 2,
              x: 705,
              y: 780,
              texto: "FRAQUEZA MUSCULAR",
              variante: "verm",
              size: 38,
            })}
            {E({
              at: t("ritmo") - 6,
              ate: C5 - 2,
              x: 540,
              y: 868,
              texto: "RITMO DO CORAÇÃO ALTERADO",
              variante: "verm",
              size: 40,
            })}
            <Traco f={f} at={t("alterar")} ate={C5 - 2} />
          </>
        )}

        {/* 5. limites */}
        {f >= C5 && f < C5B && (
          <>
            <CabecalhoHud12
              f={f}
              at={C5 + 2}
              ate={C5B - 2}
              texto="POR QUANTO"
              destaque="TEMPO?"
              modo="pergunta"
            />
            <Limites f={f} at={C5} ate={C5B - 2} />
            {E({
              at: t("britânico") - 8,
              ate: C5B - 2,
              x: 540,
              y: 985,
              texto: "Fonte: NHS, saúde pública britânica",
              variante: "ciano",
              size: 40,
            })}
          </>
        )}

        {/* 5b. reduzir */}
        {f >= C5B && f < C6 && (
          <>
            <CabecalhoHud12
              f={f}
              at={C5B + 2}
              ate={C6 - 2}
              texto="JÁ TOMA"
              destaque="HÁ MESES?"
              modo="pergunta"
            />
            <Degraus f={f} at={C5B} ate={C6 - 2} />
            {E({
              at: t("médico", C5B) - 2,
              ate: C6 - 2,
              x: 540,
              y: 365,
              texto: "COM MÉDICO OU FARMACÊUTICO",
              variante: "ciano",
              size: 38,
            })}
            {E({
              at: t("reduzir"),
              ate: C6 - 2,
              x: 540,
              y: 455,
              texto: "REDUZIR AOS POUCOS",
              variante: "cheia",
              size: 44,
            })}
            {E({
              at: t("receitou") - 4,
              ate: C6 - 2,
              x: 540,
              y: 1015,
              texto: "RECEITADO? NÃO PARE SOZINHO",
              variante: "verm",
              size: 40,
            })}
          </>
        )}

        {/* 6. hábitos */}
        {f >= C6 && f < C7 && (
          <>
            <CabecalhoHud12
              f={f}
              at={C6 + 2}
              ate={C7 - 2}
              texto="O QUE"
              destaque="AJUDA"
              modo="pergunta"
            />
            <Tela k={entra(f, C6 + 2, C7 - 2)}>
              <Colon f={f * 1.6} cor={NEON} escala={0.9} />
            </Tela>
            {E({
              at: C6 + 4,
              ate: C7 - 2,
              x: 205,
              y: 365,
              texto: "+ FIBRA",
              variante: "neon",
              size: 40,
            })}
            {E({
              at: t("água", C6),
              ate: C7 - 2,
              x: 455,
              y: 365,
              texto: "+ ÁGUA",
              variante: "neon",
              size: 40,
            })}
            {E({
              at: t("movimento"),
              ate: C7 - 2,
              x: 800,
              y: 365,
              texto: "+ MOVIMENTO",
              variante: "neon",
              size: 40,
            })}
          </>
        )}

        {/* 7. alerta */}
        {f >= C7 && f < ME_SIGA && (
          <>
            <CabecalhoHud12
              f={f}
              at={C7 + 2}
              ate={ME_SIGA - 1}
              texto="SINAIS DE"
              destaque="ALERTA"
              modo="pergunta"
            />
            <Alerta f={f} at={C7} ate={ME_SIGA - 1} />
            {E({
              at: t("procure"),
              ate: ME_SIGA - 1,
              x: 540,
              y: 930,
              texto: "PROCURE UM MÉDICO",
              variante: "cheia",
              size: 50,
            })}
          </>
        )}
      </AreaLivre>

      <TransicaoScan12 f={f} cortes={CORTES} />
      {f < ME_SIGA - 4 && (
        <LegendaHud12
          f={f}
          frases={FRASES}
          chaves={CHAVES}
          y={1045}
          margemEsq={100}
          margemDir={230}
        />
      )}
      <FinaisPadrao12
        f={f}
        meSiga={ME_SIGA}
        final={FINAL}
        duracao={DURATION_LAXANTE}
        centroLivre
      />

      {comVoz && <Audio src={staticFile("laxanteHud/narracao_v3.mp3")} />}
      <Sequence
        from={FINAL + 2}
        durationInFrames={DURATION_LAXANTE - FINAL - 2}
      >
        <Audio
          src={staticFile(
            "sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav",
          )}
          volume={0.6}
        />
      </Sequence>
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={i} from={x} durationInFrames={75}>
          <Audio
            src={staticFile(
              nome === "KIT_WHOOSH"
                ? "sfxkit/sfx-kit-main/sounds/whooshes/whoosh-medium-soft.wav"
                : `sfx_openverse/${nome}.mp3`,
            )}
            volume={vol}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------------- Capa ----------------
export const CapaLaxanteHud: React.FC = () => (
  <AbsoluteFill style={{ background: BG0 }}>
    <Fundo12 f={40} />
    <div
      style={{
        position: "absolute",
        top: 320,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        lineHeight: 1.02,
        letterSpacing: -4,
      }}
    >
      <div style={{ fontSize: 150, color: BRANCO }}>LAXANTE</div>
      <div
        style={{
          fontSize: 150,
          color: NEON,
          textShadow: `0 0 40px ${rgba(NEON, 0.55)}`,
        }}
      >
        TODO DIA
      </div>
      <div
        style={{
          fontSize: 118,
          color: OURO,
          textShadow: `0 0 34px ${rgba(OURO, 0.45)}`,
          marginTop: 6,
        }}
      >
        FAZ MAL?
      </div>
    </div>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g transform="translate(0 425)">
        <Colon f={62} cor={CIANO} onda={0} escala={0.86} />
        <text
          x={540}
          y={775}
          textAnchor="middle"
          fontFamily={SANS}
          fontWeight={900}
          fontSize={230}
          fill={OURO}
          style={{ filter: `drop-shadow(0 0 26px ${rgba(OURO, 0.6)})` }}
        >
          ?
        </text>
      </g>
    </svg>
    <div
      style={{
        position: "absolute",
        top: 1485,
        width: W,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 60,
        color: BRANCO,
      }}
    >
      o maior risco é <span style={{ color: VERM }}>outro</span>
    </div>
  </AbsoluteFill>
);

export default VideoLaxanteHud;
