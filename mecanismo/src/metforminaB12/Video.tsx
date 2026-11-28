// "Esse remédio do diabetes pode estar baixando uma vitamina" — metformina e B12, no Modelo 10 · Corpo aceso (28/11/2026).
// Roteiro: roteiros/metformina_b12.md (gancho 2). Narração dela (ElevenLabs, voz "Laris") em public/metforminaB12/narracao.mp3, 73,2 s.
// Tempos: fala.json (quadro de cada palavra, 30 fps). Sem música de fundo: só voz e efeitos baixos do Openverse.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CartoesFinais } from "../estiloEtiquetas/kit";
import { SANS, SERIF } from "../fonts";
import { IN, OUT, P, W, it, rgba, tri } from "../lib";
import {
  Camera,
  COR10,
  Corpo,
  Etiqueta10,
  Frase10,
  Fundo10,
  Legenda10,
  Titulo10,
} from "../modelo10/kit";
import FALA from "./fala.json";

const { NEON, LIMAO, VERM, INK, BG0, MINT } = COR10;
const ME_SIGA = 2062;
const FINAL = 2200;
export const DURATION_METFORMINA_B12 = 2280;

// legenda: frases de até 5 palavras; "B doze" aparece como "B12"
const FRASES: Frase10[] = (() => {
  const out: Frase10[] = [];
  let cur: { t: string; f: number }[] = [];
  const ws = (FALA as { w: string; f: number }[]).filter((x) => x.f < ME_SIGA);
  ws.forEach((p, i) => {
    const ant = ws[i - 1]?.w;
    if (ant === "B" && /^doze/.test(p.w)) {
      const alvo = cur.length
        ? cur[cur.length - 1]
        : out[out.length - 1].w[out[out.length - 1].w.length - 1];
      alvo.t = "B12" + p.w.replace(/^doze/, "");
    } else cur.push({ t: p.w, f: p.f });
    if (cur.length && (/[.,?:;!]$/.test(p.w) || cur.length >= 5 || i === ws.length - 1)) {
      out.push({ ini: cur[0].f, fim: 0, w: cur });
      cur = [];
    }
  });
  out.forEach((o, i) => {
    const ult = o.w[o.w.length - 1].f;
    o.fim = Math.min(out[i + 1]?.ini ?? ult + 30, ult + 30);
  });
  return out;
})();
const CHAVES = [
  "diabetes",
  "vitamina",
  "metformina",
  "intestino",
  "b12",
  "nervos",
  "sangue",
  "silenciosa",
  "formigamento",
  "dormência",
  "cansaço",
  "anemia",
  "esquecimento",
  "desânimo",
  "pegadinha",
  "neuropatia",
  "omeprazol",
  "exame",
  "reposição",
  "médico",
  "própria",
];

// câmera do corpo: [quadro, zoom, centroX, centroY]
const CAM: [number, number, number, number][] = [
  [290, 0.62, 540, 1080],
  [340, 0.62, 540, 1080],
  [372, 1.45, 545, 1170],
  [462, 1.45, 545, 1170],
  [492, 0.62, 540, 1080],
  [1000, 0.62, 540, 1080],
];
const naTela = (f: number, [x, y]: [number, number]): [number, number] => {
  let a = CAM[0],
    b = CAM[0];
  for (let i = 0; i < CAM.length; i++)
    if (f >= CAM[i][0]) {
      a = CAM[i];
      b = CAM[i + 1] ?? CAM[i];
    }
  const t =
    b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
  const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const z = a[1] + (b[1] - a[1]) * e,
    cx = a[2] + (b[2] - a[2]) * e,
    cy = a[3] + (b[3] - a[3]) * e;
  return [W / 2 + (x - cx) * z, 960 + (y - cy) * z];
};

// efeitos (Openverse, CC0): [quadro, nome, volume] — baixos sob a voz
const OV = "sfx_openverse/";
const SFX: [number, string, number][] = [
  [4, "KIT_WHOOSH", 0.12],
  [61, "grave_curto", 0.2],
  [205, "pop", 0.22],
  [238, "ding", 0.18],
  [290, "KIT_WHOOSH", 0.12],
  [395, "tique", 0.2],
  [552, "pop", 0.2],
  [584, "pop", 0.2],
  [610, "KIT_WHOOSH", 0.12],
  [811, "tique", 0.18],
  [841, "tique", 0.18],
  [906, "pop", 0.18],
  [938, "pop", 0.18],
  [966, "pop", 0.18],
  [999, "pop", 0.18],
  [1059, "grave_curto", 0.22],
  [1338, "tique", 0.18],
  [1374, "tique", 0.18],
  [1436, "tique", 0.18],
  [1490, "tique", 0.18],
  [1561, "ding", 0.2],
  [1598, "pop", 0.2],
  [1730, "carimbo", 0.26],
  [1846, "KIT_WHOOSH", 0.12],
  [1937, "grave_curto", 0.22],
  [ME_SIGA, "KIT_WHOOSH", 0.12],

];

// ---------- peças próprias deste vídeo ----------

// medidor de vitamina descendo (gancho)
const Medidor: React.FC<{ f: number; ate: number }> = ({ f, ate }) => {
  const k = Math.min(it(f, 4, 18, 0, 1, OUT), 1 - P(f, ate - 10, ate));
  if (k <= 0) return null;
  const nivel = it(f, 61, 165, 1, 0.28);
  const cor = nivel > 0.6 ? NEON : LIMAO;
  const h = 560;
  return (
    <svg
      width={W}
      height={760}
      style={{ position: "absolute", top: 640, left: 0, opacity: k }}
    >
      <rect
        x={420}
        y={60}
        width={240}
        height={h}
        rx={46}
        fill={rgba(BG0, 0.8)}
        stroke={rgba(INK, 0.35)}
        strokeWidth={4}
      />
      <rect
        x={500}
        y={30}
        width={80}
        height={34}
        rx={10}
        fill={rgba(INK, 0.35)}
      />
      <rect
        x={436}
        y={76 + (h - 32) * (1 - nivel)}
        width={208}
        height={(h - 32) * nivel}
        rx={34}
        fill={cor}
        opacity={0.85}
        style={{ filter: `drop-shadow(0 0 24px ${rgba(cor, 0.7)})` }}
      />
      {[0.25, 0.5, 0.75].map((m) => (
        <line
          key={m}
          x1={660}
          x2={690}
          y1={76 + (h - 32) * m}
          y2={76 + (h - 32) * m}
          stroke={rgba(INK, 0.4)}
          strokeWidth={3}
        />
      ))}
      <text
        x={540}
        y={h + 120}
        textAnchor="middle"
        fill={INK}
        fontFamily={SANS}
        fontWeight={900}
        fontSize={54}
        letterSpacing={4}
      >
        VITAMINA
      </text>
      {f > 61 && (
        <text
          x={720}
          y={76 + (h - 32) * (1 - nivel) + 20}
          fill={cor}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={60}
        >
          ▼
        </text>
      )}
    </svg>
  );
};

// comprimido de metformina com o ✓ de "ótimo remédio"
const Comprimido: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = Math.min(it(f, at, at + 12, 0, 1, OUT), 1 - P(f, ate - 8, ate));
  if (k <= 0) return null;
  const s = it(f, at, at + 10, 0.4, 1, OUT) + 0.06 * tri(f, 240, 8);
  return (
    <svg
      width={W}
      height={600}
      style={{ position: "absolute", top: 640, left: 0, opacity: k }}
    >
      <g
        transform={`translate(540 250) scale(${s}) rotate(${-14 + Math.sin(f / 20) * 4})`}
      >
        <ellipse
          cx={0}
          cy={0}
          rx={250}
          ry={120}
          fill={rgba("#e9f3ee", 0.95)}
          stroke={NEON}
          strokeWidth={6}
          style={{ filter: `drop-shadow(0 0 30px ${rgba(NEON, 0.45)})` }}
        />
        <line
          x1={-200}
          y1={0}
          x2={200}
          y2={0}
          stroke={rgba(BG0, 0.25)}
          strokeWidth={6}
        />
        <ellipse cx={-110} cy={-60} rx={80} ry={16} fill="#fff" opacity={0.7} />
      </g>
      {f >= 238 && (
        <g
          transform={`translate(800 120) scale(${it(f, 238, 248, 0, 1, OUT)})`}
        >
          <circle r={62} fill={NEON} />
          <path
            d="M-28 2 L-8 24 L30 -22"
            fill="none"
            stroke={BG0}
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};

// por cima do corpo (dentro da câmera): B12 saindo do intestino, nervos acesos e faíscas de formigamento
const NERVOS =
  "M540 700 L540 1300 M525 1310 Q480 1500 457 1680 M555 1310 Q600 1500 650 1680 M520 740 Q400 760 362 900 Q322 1100 292 1280 M560 740 Q680 760 720 900 Q760 1100 790 1280";
const PONTAS: [number, number][] = [
  [457, 1688],
  [650, 1688],
  [292, 1285],
  [790, 1285],
];
const CamadaB12: React.FC<{
  f: number;
  b12: number; // 0..1 quantas bolinhas de B12 passam
  b12Op: number;
  nervos: number;
  sangue: number;
  faisca: number;
}> = ({ f, b12, b12Op, nervos, sangue, faisca }) => (
  <svg
    width={W}
    height={1920}
    style={{ position: "absolute", left: 0, top: 0 }}
  >
    {/* nervos */}
    <path
      d={NERVOS}
      fill="none"
      stroke={rgba(NEON, 0.1)}
      strokeWidth={8}
      strokeLinecap="round"
    />
    {nervos > 0 && (
      <path
        d={NERVOS}
        fill="none"
        stroke={NEON}
        strokeWidth={7}
        strokeLinecap="round"
        opacity={nervos}
        style={{ filter: `drop-shadow(0 0 12px ${rgba(NEON, 0.9)})` }}
      />
    )}
    {/* sangue: glóbulos passando no tronco */}
    {sangue > 0 &&
      Array.from({ length: 16 }, (_, i) => {
        const t = (f / 70 + random(`s${i}`)) % 1;
        const x = 420 + random(`sx${i}`) * 240;
        const y = 1250 - t * 520;
        return (
          <ellipse
            key={i}
            cx={x + Math.sin(f / 15 + i) * 12}
            cy={y}
            rx={14}
            ry={10}
            fill={LIMAO}
            opacity={sangue * tri(t, 0.5, 0.5) * 0.9}
          />
        );
      })}
    {/* B12 saindo do intestino para o corpo */}
    {b12Op > 0 &&
      Array.from({ length: 18 }, (_, i) => {
        if (i >= Math.round(18 * b12)) return null;
        const t = (f / 50 + random(`b${i}`)) % 1;
        const x = 470 + random(`bx${i}`) * 150 + Math.sin(f / 10 + i) * 6;
        const y = 1190 - t * 200;
        return (
          <g key={i} opacity={b12Op * tri(t, 0.5, 0.5)}>
            <circle
              cx={x}
              cy={y}
              r={14}
              fill={NEON}
              style={{ filter: `drop-shadow(0 0 8px ${NEON})` }}
            />
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fill={BG0}
              fontFamily={SANS}
              fontWeight={900}
              fontSize={13}
            >
              B12
            </text>
          </g>
        );
      })}
    {/* faíscas de formigamento nas mãos e nos pés */}
    {faisca > 0 &&
      PONTAS.map(([x, y], j) =>
        Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 + random(`fa${j}${i}`) + f / 9;
          const r1 = 26 + 10 * Math.sin(f / 3 + i);
          const r2 = r1 + 24 + 14 * random(`fr${j}${i}${Math.floor(f / 4)}`);
          return (
            <line
              key={`${j}-${i}`}
              x1={x + Math.cos(a) * r1}
              y1={y + Math.sin(a) * r1}
              x2={x + Math.cos(a) * r2}
              y2={y + Math.sin(a) * r2}
              stroke={LIMAO}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={faisca * (0.5 + 0.5 * Math.sin(f / 2 + i * 1.7))}
            />
          );
        }),
      )}
  </svg>
);

// a B12 caindo devagar ao longo dos anos
const GraficoAnos: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = Math.min(P(f, at, at + 10), 1 - P(f, ate - 8, ate));
  if (k <= 0) return null;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const v = 0.9 - 0.62 * t ** 1.4 + 0.02 * Math.sin(i * 1.3);
    return [130 + t * 820, 440 - v * 380] as [number, number];
  });
  const n = Math.max(2, Math.round(it(f, at + 6, at + 110, 0, 1) * pts.length));
  const d = pts
    .slice(0, n)
    .map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`)
    .join(" ");
  const fim = pts[n - 1];
  const baixo = 440 - 0.42 * 380;
  return (
    <svg
      width={W}
      height={560}
      style={{ position: "absolute", top: 650, left: 0, opacity: k }}
    >
      <line
        x1={130}
        y1={440}
        x2={950}
        y2={440}
        stroke={rgba(INK, 0.25)}
        strokeWidth={2}
      />
      <line
        x1={130}
        y1={baixo}
        x2={950}
        y2={baixo}
        stroke={rgba(LIMAO, 0.6)}
        strokeWidth={3}
        strokeDasharray="10 10"
      />
      <text
        x={950}
        y={baixo - 14}
        textAnchor="end"
        fill={LIMAO}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={30}
        letterSpacing={2}
      >
        B12 BAIXA
      </text>
      {Array.from({ length: 10 }, (_, i) => (
        <text
          key={i}
          x={130 + (i + 0.5) * 82}
          y={490}
          textAnchor="middle"
          fill={MINT}
          fontFamily={SANS}
          fontWeight={700}
          fontSize={26}
        >
          {i + 1}
        </text>
      ))}
      <text
        x={540}
        y={540}
        textAnchor="middle"
        fill={MINT}
        fontFamily={SANS}
        fontWeight={700}
        fontSize={28}
        letterSpacing={4}
      >
        ANOS DE METFORMINA
      </text>
      <path
        d={d}
        fill="none"
        stroke={fim[1] > baixo ? LIMAO : NEON}
        strokeWidth={10}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 14px ${rgba(NEON, 0.6)})` }}
      />
      <circle
        cx={fim[0]}
        cy={fim[1]}
        r={16}
        fill={fim[1] > baixo ? LIMAO : NEON}
      />
    </svg>
  );
};

const Pilulas: React.FC<{
  f: number;
  itens: [string, number][];
  ate: number;
  cor: string;
  simbolo: string;
  y: number;
}> = ({ f, itens, ate, cor, simbolo, y }) => {
  const out = 1 - P(f, ate - 8, ate);
  if (out <= 0 || f < itens[0][1] - 4) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 20,
        opacity: out,
      }}
    >
      {itens.map(([t, at]) => {
        const k = it(f, at - 4, at + 8, 0, 1, OUT);
        return (
          <div
            key={t}
            style={{
              opacity: k,
              transform: `translateY(${(1 - k) * 30}px) scale(${1 + 0.08 * tri(f, at + 4, 6)})`,
              padding: "18px 32px",
              borderRadius: 999,
              border: `2.5px solid ${cor}`,
              background: rgba(cor, 0.12),
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 46,
              color: INK,
              boxShadow: `0 0 24px ${rgba(cor, 0.25)}`,
            }}
          >
            <span style={{ color: cor }}>{simbolo} </span>
            {t}
          </div>
        );
      })}
    </div>
  );
};

// a pegadinha: dois pés iguais com o mesmo formigamento
const DoisPes: React.FC<{ f: number }> = ({ f }) => {
  const out = 1 - P(f, 1292, 1302);
  if (out <= 0 || f < 1062) return null;
  const pe = (cx: number, rot: number, label: string, at: number) => {
    const k = it(f, at, at + 12, 0, 1, OUT);
    return (
      <g>
        <g transform={`translate(${cx} 300) rotate(${rot})`}>
          <path
            d="M-60 -150 Q-70 -40 -78 40 Q-88 120 -40 150 Q20 170 70 140 Q100 110 90 60 Q60 20 40 -40 Q30 -110 20 -150 Z"
            fill={rgba("#14493b", 0.95)}
            stroke={rgba(NEON, 0.5)}
            strokeWidth={4}
          />
          {[-50, -20, 10, 38, 62].map((x, i) => (
            <ellipse
              key={i}
              cx={x}
              cy={160 - Math.abs(i - 1) * 6}
              rx={14}
              ry={18}
              fill={rgba("#14493b", 0.95)}
              stroke={rgba(NEON, 0.5)}
              strokeWidth={3}
            />
          ))}
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + f / 9;
            const r1 = 120 + 8 * Math.sin(f / 3 + i);
            return (
              <line
                key={i}
                x1={Math.cos(a) * r1 * 0.7}
                y1={60 + Math.sin(a) * r1}
                x2={Math.cos(a) * (r1 + 30) * 0.7}
                y2={60 + Math.sin(a) * (r1 + 30)}
                stroke={LIMAO}
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 2 + i))}
              />
            );
          })}
        </g>
        <text
          x={cx}
          y={590}
          textAnchor="middle"
          fill={INK}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={52}
          opacity={k}
        >
          {label}
        </text>
      </g>
    );
  };
  return (
    <svg
      width={W}
      height={700}
      style={{ position: "absolute", top: 600, left: 0, opacity: out }}
    >
      {pe(300, -6, "DIABETES?", 1129)}
      {pe(780, 6, "FALTA DE B12?", 1215)}
      {f >= 1150 && (
        <text
          x={540}
          y={330}
          textAnchor="middle"
          fill={LIMAO}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={130}
          opacity={it(f, 1150, 1162, 0, 1, OUT)}
        >
          =
        </text>
      )}
    </svg>
  );
};

// exame de sangue e reposição
const Exame: React.FC<{ f: number }> = ({ f }) => {
  const out = 1 - P(f, 1752, 1762);
  if (out <= 0 || f < 1590) return null;
  const k = it(f, 1596, 1610, 0, 1, OUT);
  const enche = it(f, 1612, 1665, 0, 1);
  const seta = it(f, 1700, 1720, 0, 1, OUT);
  return (
    <svg
      width={W}
      height={640}
      style={{ position: "absolute", top: 640, left: 0, opacity: out }}
    >
      <g transform={`translate(250 40) scale(${0.7 + 0.3 * k})`} opacity={k}>
        <rect
          x={-70}
          y={0}
          width={140}
          height={60}
          rx={14}
          fill={VERM}
          opacity={0.85}
        />
        <rect
          x={-58}
          y={56}
          width={116}
          height={430}
          rx={58}
          fill={rgba(BG0, 0.8)}
          stroke={rgba(INK, 0.6)}
          strokeWidth={5}
        />
        <rect
          x={-46}
          y={56 + 418 * (1 - enche)}
          width={92}
          height={418 * enche}
          rx={46}
          fill={"#b3263c"}
          opacity={0.9}
        />
        <rect x={-70} y={220} width={140} height={90} rx={10} fill={INK} />
        <text
          x={0}
          y={280}
          textAnchor="middle"
          fill={BG0}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={48}
        >
          B12
        </text>
      </g>
      {seta > 0 && (
        <g opacity={seta}>
          <path
            d={`M370 305 L${370 + 150 * seta} 305`}
            stroke={NEON}
            strokeWidth={12}
            strokeLinecap="round"
          />
          <path
            d={`M${495 + 25 * seta} 275 L${520 + 25 * seta} 305 L${495 + 25 * seta} 335`}
            fill="none"
            stroke={NEON}
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      {f >= 1722 && (
        <g
          opacity={it(f, 1722, 1734, 0, 1, OUT)}
          transform={`translate(${780 - 30 * (1 - it(f, 1722, 1734, 0, 1, OUT))} 305) scale(${1 + 0.08 * tri(f, 1730, 6)})`}
        >
          <rect x={-200} y={-55} width={400} height={110} rx={55} fill={rgba(NEON, 0.14)} stroke={NEON} strokeWidth={3} style={{ filter: `drop-shadow(0 0 18px ${rgba(NEON, 0.35)})` }} />
          <text x={0} y={17} textAnchor="middle" fill={INK} fontFamily={SANS} fontWeight={800} fontSize={50}>
            <tspan fill={NEON}>✓ </tspan>reposição
          </text>
        </g>
      )}
    </svg>
  );
};

export const VideoMetforminaB12: React.FC = () => {
  const f = useCurrentFrame();
  const corpo1 = Math.min(P(f, 288, 312), 1 - P(f, 598, 612));
  const corpo2 = Math.min(P(f, 755, 775), 1 - P(f, 896, 910));
  const corpoOp = Math.max(corpo1, corpo2);
  const [ix, iy] = naTela(f, [545, 1195]);
  const [pex, pey] = naTela(f, PONTAS[1]);
  const [mex, mey] = naTela(f, PONTAS[2]);
  const naNarracao = f < ME_SIGA;
  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo10 f={f} grade={naNarracao ? 1 - 0.6 * corpoOp : 0.4} />

      {/* 1 · gancho (0–175): uma vitamina baixando */}
      <Titulo10
        f={f}
        at={2}
        ate={175}
        partes={[["ESSE REMÉDIO DO "], ["DIABETES", NEON]]}
        sub="pode estar baixando uma vitamina"
      />
      <Medidor f={f} ate={178} />

      {/* 2 · é a metformina (178–278) */}
      <Titulo10
        f={f}
        at={180}
        ate={280}
        partes={[["É A "], ["METFORMINA", NEON]]}
        sub="um ótimo remédio"
      />
      <Comprimido f={f} at={184} ate={282} />

      {/* 3 · o corpo: intestino e B12 (288–610) */}
      {corpoOp > 0 && (
        <Camera f={f} chaves={CAM}>
          <Corpo f={f} opacity={corpoOp} caminho={0} />
          <AbsoluteFill style={{ opacity: corpoOp }}>
            <CamadaB12
              f={f}
              b12={f < 470 ? it(f, 395, 460, 1, 0.3) : 0.3}
              b12Op={P(f, 330, 350) * (1 - P(f, 470, 490))}
              nervos={f < 700 ? P(f, 546, 566) : P(f, 811, 830) * 0.5}
              sangue={f < 700 ? P(f, 581, 595) : 0}
              faisca={f > 700 ? P(f, 811, 826) : 0}
            />
          </AbsoluteFill>
        </Camera>
      )}
      <Titulo10
        f={f}
        at={290}
        ate={470}
        partes={[["ATRAPALHA A "], ["ABSORÇÃO", LIMAO]]}
        sub="da vitamina B12 · no intestino"
      />
      <Etiqueta10
        f={f}
        at={362}
        ate={466}
        texto="intestino"
        px={ix}
        py={iy}
        lx={ix + 160}
        ly={iy + 230}
      />
      <Etiqueta10
        f={f}
        at={440}
        ate={466}
        texto="menos B12"
        px={ix - 30}
        py={iy - 120}
        lx={ix - 170}
        ly={iy - 300}
        cor={LIMAO}
      />
      <Titulo10
        f={f}
        at={474}
        ate={608}
        partes={[["A B12 CUIDA "], ["DE DUAS COISAS", NEON]]}
      />
      <Etiqueta10
        f={f}
        at={552}
        ate={606}
        texto="nervos"
        px={naTela(f, [362, 900])[0]}
        py={naTela(f, [362, 900])[1]}
        lx={naTela(f, [362, 900])[0] - 40}
        ly={naTela(f, [362, 900])[1] - 160}
      />
      <Etiqueta10
        f={f}
        at={584}
        ate={606}
        texto="sangue"
        px={naTela(f, [560, 960])[0]}
        py={naTela(f, [560, 960])[1]}
        lx={naTela(f, [560, 960])[0] + 200}
        ly={naTela(f, [560, 960])[1] - 60}
        cor={LIMAO}
      />

      {/* 4 · lenta e silenciosa (610–750) */}
      <Titulo10
        f={f}
        at={612}
        ate={750}
        partes={[["LENTA E "], ["SILENCIOSA", LIMAO]]}
        sub="pode levar anos"
      />
      <GraficoAnos f={f} at={616} ate={752} />

      {/* 5 · os sintomas (753–1030) */}
      <Titulo10
        f={f}
        at={755}
        ate={1030}
        partes={[["QUANDO FALTA "], ["B12", LIMAO]]}
      />
      <Etiqueta10
        f={f}
        at={811}
        ate={900}
        texto="formigamento"
        px={pex}
        py={pey}
        lx={pex + 40}
        ly={pey - 200}
        cor={LIMAO}
      />
      <Etiqueta10
        f={f}
        at={841}
        ate={900}
        texto="dormência"
        px={mex}
        py={mey}
        lx={mex - 20}
        ly={mey - 220}
        cor={LIMAO}
      />
      <Pilulas
        f={f}
        itens={[
          ["cansaço", 906],
          ["anemia", 938],
          ["esquecimento", 966],
          ["desânimo", 999],
        ]}
        ate={1030}
        cor={LIMAO}
        simbolo="•"
        y={760}
      />

      {/* 6 · a pegadinha (1032–1300) */}
      <Titulo10
        f={f}
        at={1034}
        ate={1300}
        partes={[["A "], ["PEGADINHA", LIMAO]]}
        sub="parece a neuropatia do diabetes"
      />
      <DoisPes f={f} />

      {/* 7 · quem tem mais risco (1304–1553) */}
      <Titulo10
        f={f}
        at={1306}
        ate={1553}
        partes={[["RISCO "], ["MAIOR", LIMAO]]}
      />
      <Pilulas
        f={f}
        itens={[
          ["dose alta", 1338],
          ["muitos anos de uso", 1374],
          ["pessoas mais velhas", 1436],
          ["omeprazol todo dia", 1490],
        ]}
        ate={1553}
        cor={LIMAO}
        simbolo="▲"
        y={700}
      />

      {/* 8 · a boa notícia (1555–1760) */}
      <Titulo10
        f={f}
        at={1557}
        ate={1760}
        partes={[["A BOA "], ["NOTÍCIA", NEON]]}
        sub="um exame de sangue simples"
      />
      <Exame f={f} />

      {/* 9 · chamada (1761–2060) */}
      <Titulo10
        f={f}
        at={1763}
        ate={2008}
        partes={[["PERGUNTE AO "], ["MÉDICO", NEON]]}
        sub="sobre dosar a B12"
      />
      {f >= 1930 && f < 2008 && (
        <div
          style={{
            position: "absolute",
            top: 760,
            left: 80,
            right: 80,
            padding: "40px 30px",
            borderRadius: 28,
            border: `4px solid ${VERM}`,
            background: rgba(VERM, 0.12),
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 72,
            lineHeight: 1.1,
            color: INK,
            opacity: Math.min(
              it(f, 1932, 1944, 0, 1, OUT),
              1 - P(f, 2000, 2008),
            ),
            transform: `scale(${it(f, 1932, 1944, 0.85, 1, OUT)})`,
          }}
        >
          <span style={{ color: VERM }}>NÃO PARE</span> A METFORMINA
          <div
            style={{
              marginTop: 14,
              fontSize: 44,
              fontWeight: 700,
              color: MINT,
            }}
          >
            por conta própria
          </div>
        </div>
      )}
      {f >= 2006 && f < ME_SIGA && (
        <CartoesFinais
          f={f}
          at={2008}
          itens={[["enviar", "Manda ", "pra quem toma metformina"]]}
          y={880}
        />
      )}

      {naNarracao && <Legenda10 f={f} frases={FRASES} chaves={CHAVES} />}

      {/* 10 · me siga com o logo */}
      {f >= ME_SIGA - 4 && f < FINAL && (
        <AbsoluteFill
          style={{
            opacity: Math.min(
              P(f, ME_SIGA - 4, ME_SIGA + 8),
              1 - P(f, FINAL - 6, FINAL),
            ),
          }}
        >
          <Img
            src={staticFile("anlodipinoNovo/logo.jpg")}
            style={{
              position: "absolute",
              left: 350,
              top: 470,
              width: 380,
              height: 380,
              borderRadius: "50%",
              border: `6px solid ${NEON}`,
              boxSizing: "border-box",
              boxShadow: `0 0 60px ${rgba(NEON, 0.45)}`,
              transform: `scale(${it(f, ME_SIGA, ME_SIGA + 14, 0.8, 1, OUT)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 900,
              width: W,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 120,
              color: INK,
            }}
          >
            ME SIGA
          </div>
          <div
            style={{
              position: "absolute",
              top: 1060,
              left: 110,
              width: 860,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 44,
              lineHeight: 1.3,
              color: INK,
            }}
          >
            para mais dicas de farmacologia e curiosidades sobre a área
          </div>
        </AbsoluteFill>
      )}

      {/* 11 · tela final */}
      {f >= FINAL &&
        ["Consulte um", "profissional de saúde", "para orientações."].map(
          (l, i) => {
            const at = FINAL + 4 + i * 8;
            const k = it(f, at, at + 14, 0, 1, OUT);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 760 + i * 110,
                  width: W,
                  textAlign: "center",
                  fontFamily: SERIF,
                  fontWeight: i === 1 ? 600 : 400,
                  fontSize: i === 1 ? 92 : 80,
                  color: i === 1 ? NEON : INK,
                  opacity:
                    k *
                    (1 -
                      it(
                        f,
                        DURATION_METFORMINA_B12 - 8,
                        DURATION_METFORMINA_B12,
                        0,
                        1,
                        IN,
                      )),
                  transform: `translateY(${(1 - k) * 40}px)`,
                }}
              >
                {l}
              </div>
            );
          },
        )}

      <Audio src={staticFile("metforminaB12/narracao_limpa.mp3")} />
      <Sequence from={FINAL + 2} durationInFrames={DURATION_METFORMINA_B12 - FINAL - 2}>
        <Audio src={staticFile("sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav")} volume={0.7} />
      </Sequence>
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={i} from={x} durationInFrames={90}>
          <Audio src={staticFile(nome === "KIT_WHOOSH" ? "sfxkit/sfx-kit-main/sounds/whooshes/whoosh-medium-soft.wav" : OV + nome + ".mp3")} volume={nome === "tique" ? vol * 0.7 : vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// capa 1080×1920 — tudo importante entre y≈300 e y≈1620 (recorte 3:4 do TikTok/Instagram)
export const CapaMetforminaB12: React.FC = () => (
  <AbsoluteFill style={{ background: BG0 }}>
    <Fundo10 f={40} grade={0.5} />
    <Camera f={0} chaves={[[0, 0.66, 540, 1000]]}>
      <Corpo f={30} caminho={0} />
      <CamadaB12 f={30} b12={0} b12Op={0} nervos={0.6} sangue={0} faisca={1} />
    </Camera>
    <AbsoluteFill
      style={{
        background: `linear-gradient(${rgba(BG0, 0.95)} 0%, ${rgba(BG0, 0.8)} 30%, ${rgba(BG0, 0)} 46%)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 330,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        color: INK,
        lineHeight: 1.02,
      }}
    >
      <div style={{ fontSize: 100, letterSpacing: -2 }}>TOMA</div>
      <div style={{ fontSize: 100, letterSpacing: -2, color: NEON, textShadow: `0 0 30px ${rgba(NEON, 0.5)}` }}>METFORMINA?</div>
      <div
        style={{
          marginTop: 22,
          display: "inline-block",
          padding: "10px 30px",
          borderRadius: 18,
          background: LIMAO,
          color: BG0,
          fontSize: 64,
        }}
      >
        OLHO NA B12
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        top: 1520,
        left: 0,
        width: W,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 52,
        color: LIMAO,
        textShadow: `0 0 24px ${rgba(LIMAO, 0.5)}`,
      }}
    >
      formigamento nos pés?
    </div>
  </AbsoluteFill>
);
