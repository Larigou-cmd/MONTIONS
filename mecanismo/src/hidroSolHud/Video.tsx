// "Toma hidroclorotiazida e vai pegar sol?" — Modelo 12 · HUD Neon.
// Alinhado com a narração MP3 (fala.json, 30 fps, ~58,3 s de voz).
// Texto falado: src/hidroSolHud/roteiro.md (igual a roteiros/hidroclorotiazida_sol_hud.md).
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
  Balanca12,
  CabecalhoHud12,
  COR12,
  EtiquetaHud12,
  FinaisPadrao12,
  frasesHud12,
  Fundo12,
  LegendaHud12,
  TransicaoScan12,
} from "../modelo12/kit";

const { BG0, PAINEL, CIANO, NEON, OURO, VERM, BRANCO, MINT } = COR12;

// "Me siga" em 54,2 s; a voz termina em ~58,3 s.
const ME_SIGA = 1625;
const FINAL = 1756;
export const DURATION_HIDRO_SOL = 1846;

const FRASES = frasesHud12(FALA as { w: string; f: number }[], ME_SIGA, 3);
const CHAVES = [
  "hidroclorotiazida",
  "sensível",
  "sol",
  "losartana",
  "comprimido",
  "luz",
  "ultravioleta",
  "células",
  "câncer",
  "lábio",
  "anvisa",
  "bula",
  "pequeno",
  "coração",
  "protetor",
  "médico",
  "viajar",
];

// Cortes nas viradas da fala (quadros a 30 fps).
const CORTES = [245, 412, 674, 958, 1052, 1230, 1529, ME_SIGA];

const OV = "sfx_openverse/";
const SFX: [number, string, number][] = [
  [4, "KIT_WHOOSH", 0.12],
  ...CORTES.slice(0, -1).map(
    (c) => [c, "KIT_WHOOSH", 0.12] as [number, string, number],
  ),
  [ME_SIGA - 2, "KIT_WHOOSH", 0.14],
  [25, "pop", 0.15],
  [200, "ding", 0.16],
  [262, "pop", 0.14],
  [349, "pop", 0.15],
  [383, "ding", 0.15],
  [451, "tique", 0.14],
  [538, "grave_curto", 0.16],
  [616, "grave_curto", 0.16],
  [785, "pop", 0.14],
  [862, "grave_curto", 0.16],
  [936, "grave_curto", 0.17],
  [1016, "carimbo", 0.2],
  [1078, "pop", 0.14],
  [1114, "ding", 0.16],
  [1174, "grave_curto", 0.17],
  [1238, "tique", 0.14],
  [1273, "tique", 0.14],
  [1334, "grave_curto", 0.15],
  [1435, "tique", 0.14],
  [1474, "tique", 0.14],
  [1553, "pop", 0.15],
  [1598, "ding", 0.17],
];

const entra = (f: number, at: number, ate: number, d = 12) =>
  Math.min(it(f, at, at + d, 0, 1, OUT), 1 - P(f, ate - 8, ate));

const Svg: React.FC<{ k: number; children: React.ReactNode }> = ({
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

const glow = (c: string, a = 0.5, r = 14) => ({
  filter: `drop-shadow(0 0 ${r}px ${rgba(c, a)})`,
});

// Sol com raios girando
const Sol: React.FC<{ f: number; cx: number; cy: number; r: number }> = ({
  f,
  cx,
  cy,
  r,
}) => (
  <g style={glow(OURO, 0.6, 20)}>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 + f * 0.8) * (Math.PI / 180);
      const r1 = r * 1.25,
        r2 = r * (1.6 + 0.08 * Math.sin(f / 5 + i));
      return (
        <line
          key={i}
          x1={cx + Math.cos(a) * r1}
          y1={cy + Math.sin(a) * r1}
          x2={cx + Math.cos(a) * r2}
          y2={cy + Math.sin(a) * r2}
          stroke={OURO}
          strokeWidth={r / 9}
          strokeLinecap="round"
        />
      );
    })}
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={rgba(OURO, 0.22)}
      stroke={OURO}
      strokeWidth={r / 18 + 2}
    />
    <circle cx={cx} cy={cy} r={r * 0.62} fill={rgba(OURO, 0.18)} />
  </g>
);

// ---------------- Objetos centrais ----------------

// 0. Sol sobre a pele: a pele aquece quando a frase chega em "sensível"
const SolPeleHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const calor = it(f, 196, 220, 0, 1, OUT);
  const cor = calor > 0.5 ? VERM : CIANO;
  return (
    <Svg k={k}>
      <Sol f={f} cx={540} cy={560} r={115} />
      {/* raios descendo */}
      {[-1, 0, 1].map((d, i) => {
        const x = 540 + d * 190;
        const off = -((f * 4 + i * 30) % 60);
        return (
          <line
            key={i}
            x1={540 + d * 80}
            y1={700}
            x2={x}
            y2={815}
            stroke={OURO}
            strokeWidth={4}
            strokeDasharray="14 12"
            strokeDashoffset={off}
            opacity={0.8}
          />
        );
      })}
      {/* pele */}
      <rect
        x={150}
        y={830}
        width={700}
        height={70}
        rx={24}
        fill={rgba(cor, 0.12 + 0.25 * calor)}
        stroke={cor}
        strokeWidth={3.5}
        style={glow(cor, 0.25 + 0.4 * calor, 18)}
      />
      <text
        x={190}
        y={876}
        fill={BRANCO}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={28}
      >
        PELE
      </text>
    </Svg>
  );
};

// 1. Comprimido: só hidroclorotiazida → junto com a losartana
const ComprimidoHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const s = it(f, 349, 369, 0, 1, OUT);
  const txt = (x: number, y: number, t: string, size: number, c: string) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={c}
      fontFamily={SANS}
      fontWeight={900}
      fontSize={size}
    >
      {t}
    </text>
  );
  return (
    <Svg k={k}>
      <g transform="rotate(-6 540 650)">
        {/* sozinho */}
        <g opacity={1 - s}>
          <rect
            x={260}
            y={560}
            width={560}
            height={180}
            rx={90}
            fill={rgba(NEON, 0.16)}
            stroke={NEON}
            strokeWidth={4}
            style={glow(NEON)}
          />
          {txt(540, 652, "HIDROCLOROTIAZIDA", 40, BRANCO)}
        </g>
        {/* os dois no mesmo comprimido */}
        <g opacity={s}>
          <path
            d="M 540 560 L 270 560 A 90 90 0 0 0 270 740 L 540 740 Z"
            transform={`translate(${-60 * (1 - s)} 0)`}
            fill={rgba(CIANO, 0.18)}
            stroke={CIANO}
            strokeWidth={4}
            style={glow(CIANO)}
          />
          <path
            d="M 540 560 L 810 560 A 90 90 0 0 1 810 740 L 540 740 Z"
            fill={rgba(NEON, 0.16)}
            stroke={NEON}
            strokeWidth={4}
            style={glow(NEON)}
          />
          <g transform={`translate(${-60 * (1 - s)} 0)`}>
            {txt(400, 652, "LOSARTANA", 34, BRANCO)}
          </g>
          {txt(670, 640, "HIDROCLORO-", 26, BRANCO)}
          {txt(670, 674, "TIAZIDA", 26, BRANCO)}
        </g>
      </g>
    </Svg>
  );
};

// 2. Pele em corte: a molécula absorve a luz, a pele queima, as células sofrem
const PeleUvHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const abs = it(f, 451, 470, 0, 1, OUT);
  const queima = it(f, 538, 560, 0, 1, OUT);
  const dano = it(f, 616, 640, 0, 1, OUT);
  const epi = queima > 0.5 ? VERM : CIANO;
  const mols = [290, 440, 590, 740];
  return (
    <Svg k={k}>
      <Sol f={f} cx={780} cy={455} r={62} />
      {/* raios UV ondulados até a pele */}
      {[0, 1, 2].map((i) => {
        const x0 = 735 - i * 30,
          x1 = mols[3 - i] - 10;
        const pts = Array.from({ length: 13 }, (_, j) => {
          const t = j / 12;
          const x = x0 + (x1 - x0) * t;
          const y = 520 + (650 - 520) * t + Math.sin(t * 14 + f / 3) * 9;
          return `${j ? "L" : "M"} ${x} ${y}`;
        }).join(" ");
        return (
          <path
            key={i}
            d={pts}
            fill="none"
            stroke="#c48bff"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.85}
            style={glow("#c48bff", 0.6)}
          />
        );
      })}
      {/* camadas */}
      <rect
        x={150}
        y={655}
        width={700}
        height={90}
        rx={18}
        fill={rgba(epi, 0.12 + 0.22 * queima)}
        stroke={epi}
        strokeWidth={3.5}
        style={glow(epi, 0.3 + 0.3 * queima, 16)}
      />
      <rect
        x={150}
        y={755}
        width={700}
        height={150}
        rx={18}
        fill={rgba(CIANO, 0.07)}
        stroke={CIANO}
        strokeWidth={2.5}
        strokeOpacity={0.6}
      />
      {/* moléculas (hexágonos) na pele */}
      {mols.map((x, i) => {
        const r = 22 + 4 * abs * Math.sin(f / 4 + i);
        const d = Array.from({ length: 6 }, (_, j) => {
          const a = (Math.PI / 3) * j;
          return `${j ? "L" : "M"} ${x + Math.cos(a) * r} ${700 + Math.sin(a) * r}`;
        }).join(" ");
        return (
          <path
            key={i}
            d={d + " Z"}
            fill={rgba(OURO, 0.15 + 0.45 * abs)}
            stroke={abs > 0.3 ? OURO : BRANCO}
            strokeWidth={3}
            style={abs > 0.3 ? glow(OURO, 0.8, 16) : undefined}
          />
        );
      })}
      {/* células */}
      {Array.from({ length: 7 }, (_, i) => {
        const x = 220 + i * 95;
        const pisca = dano * (0.6 + 0.4 * Math.sin(f / 3 + i));
        const c = dano > 0.3 ? VERM : NEON;
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={830}
              r={34}
              fill={rgba(c, 0.12 + 0.25 * pisca)}
              stroke={c}
              strokeWidth={3}
            />
            <circle cx={x} cy={830} r={11} fill={rgba(c, 0.7)} />
          </g>
        );
      })}
      <text
        x={170}
        y={640}
        fill={MINT}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={24}
      >
        PELE
      </text>
      <text
        x={170}
        y={940}
        fill={MINT}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={24}
      >
        CÉLULAS
      </text>
    </Svg>
  );
};

// 3. Gráfico: risco subindo com os anos de uso
const AnosUsoHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const baseY = 880;
  const barras = [
    { x: 240, h: 70, rot: "1 ANO", cor: CIANO, at: 760 },
    { x: 410, h: 140, rot: "3 ANOS", cor: OURO, at: 790 },
    { x: 580, h: 230, rot: "5 ANOS", cor: OURO, at: 832 },
    { x: 750, h: 330, rot: "10 ANOS", cor: VERM, at: 850 },
  ];
  return (
    <Svg k={k}>
      <text
        x={495}
        y={445}
        textAnchor="middle"
        fill={CIANO}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={30}
        letterSpacing={1}
      >
        RISCO × ANOS DE USO
      </text>
      <line
        x1={150}
        y1={baseY}
        x2={850}
        y2={baseY}
        stroke={CIANO}
        strokeWidth={3}
        strokeOpacity={0.7}
      />
      {barras.map((b, i) => {
        const hk = it(f, b.at, b.at + 18, 0, 1, OUT);
        const h = b.h * hk;
        return (
          <g key={i} opacity={Math.min(1, hk * 2)}>
            <rect
              x={b.x - 60}
              y={baseY - h}
              width={120}
              height={h}
              rx={12}
              fill={rgba(b.cor, 0.28)}
              stroke={b.cor}
              strokeWidth={3.5}
              style={glow(b.cor)}
            />
            <text
              x={b.x}
              y={baseY + 44}
              textAnchor="middle"
              fill={BRANCO}
              fontFamily={SANS}
              fontWeight={800}
              fontSize={26}
            >
              {b.rot}
            </text>
          </g>
        );
      })}
    </Svg>
  );
};

// 4. Bula com o carimbo dourado da Anvisa
const BulaCarimboHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate, 10);
  if (k <= 0) return null;
  const c = it(f, 1014, 1024, 0, 1, OUT);
  const sc = 1.7 - 0.7 * c;
  return (
    <Svg k={k}>
      <rect
        x={300}
        y={360}
        width={480}
        height={600}
        rx={22}
        fill={rgba(PAINEL, 0.92)}
        stroke={CIANO}
        strokeWidth={3}
        style={glow(CIANO, 0.3)}
      />
      <text
        x={350}
        y={430}
        fill={MINT}
        fontFamily={SANS}
        fontWeight={900}
        fontSize={40}
      >
        BULA
      </text>
      {Array.from({ length: 11 }, (_, i) => (
        <rect
          key={i}
          x={350}
          y={470 + i * 42}
          width={i % 3 === 2 ? 240 : 380}
          height={12}
          rx={6}
          fill={rgba(CIANO, 0.35)}
        />
      ))}
      <g
        opacity={c}
        transform={`translate(620 760) scale(${sc}) rotate(-10)`}
        style={glow(OURO, 0.6, 22)}
      >
        <circle r={150} fill={rgba(BG0, 0.88)} stroke={OURO} strokeWidth={7} />
        <circle
          r={128}
          fill="none"
          stroke={OURO}
          strokeWidth={2.5}
          strokeDasharray="8 8"
        />
        <text
          y={-38}
          textAnchor="middle"
          fill={MINT}
          fontFamily={SANS}
          fontWeight={800}
          fontSize={30}
        >
          ANVISA
        </text>
        <text
          y={16}
          textAnchor="middle"
          fill={OURO}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={50}
        >
          ALERTA
        </text>
        <text
          y={66}
          textAnchor="middle"
          fill={OURO}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={38}
        >
          2018
        </text>
      </g>
    </Svg>
  );
};

// 6. Checklist de proteção, cada linha acende quando é falada
const ChecklistHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const linhas: { t: string; at: number; ok: boolean }[] = [
    { t: "PROTETOR SOLAR", at: 1238, ok: true },
    { t: "PROTETOR LABIAL", at: 1273, ok: true },
    { t: "SOL DAS 10h ÀS 16h", at: 1334, ok: false },
    { t: "MANCHA NOVA → MÉDICO", at: 1435, ok: true },
    { t: "FERIDA QUE NÃO CICATRIZA", at: 1474, ok: true },
  ];
  return (
    <div
      style={{
        position: "absolute",
        top: 330,
        left: 110,
        width: 740,
        padding: "30px 40px",
        boxSizing: "border-box",
        borderRadius: 30,
        background: rgba(PAINEL, 0.92),
        border: `3px solid ${CIANO}`,
        boxShadow: `0 0 40px ${rgba(CIANO, 0.25)}`,
        opacity: k,
      }}
    >
      {linhas.map((l, i) => {
        const a = it(f, l.at, l.at + 10, 0, 1, OUT);
        const c = l.ok ? NEON : VERM;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              height: 118,
              opacity: 0.3 + 0.7 * a,
            }}
          >
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: 16,
                border: `4px solid ${a > 0.5 ? c : rgba(BRANCO, 0.5)}`,
                background: rgba(c, 0.18 * a),
                boxShadow: a > 0.5 ? `0 0 20px ${rgba(c, 0.6)}` : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 48,
                color: c,
                flexShrink: 0,
              }}
            >
              {a > 0.5 ? (l.ok ? "✓" : "✗") : ""}
            </div>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 40,
                color: a > 0.5 && !l.ok ? VERM : BRANCO,
                letterSpacing: -0.5,
              }}
            >
              {l.t}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// 7. Ícone de compartilhar
const CompartilharHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const nos: [number, number][] = [
    [400, 640],
    [690, 470],
    [690, 810],
  ];
  const p = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <Svg k={k}>
      <line
        x1={400}
        y1={640}
        x2={690}
        y2={470}
        stroke={CIANO}
        strokeWidth={8}
      />
      <line
        x1={400}
        y1={640}
        x2={690}
        y2={810}
        stroke={CIANO}
        strokeWidth={8}
      />
      {nos.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 0 ? 78 : 66}
          fill={rgba(NEON, 0.2 + 0.15 * p)}
          stroke={NEON}
          strokeWidth={6}
          style={glow(NEON, 0.6, 18)}
        />
      ))}
    </Svg>
  );
};

// ---------------- Vídeo ----------------
export const VideoHidroSolHud: React.FC<{ comVoz?: boolean }> = ({
  comVoz = true,
}) => {
  const f = useCurrentFrame();
  const naNarracao = f < ME_SIGA;

  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />

      {/* Cena 0 — gancho: remédio de pressão + sol (0–8,2 s) */}
      {f < 245 && (
        <>
          <CabecalhoHud12
            f={f}
            at={2}
            ate={241}
            texto="FÉRIAS NO SOL"
            modo="mono"
          />
          <EtiquetaHud12
            f={f}
            at={25}
            ate={241}
            x={540}
            y={330}
            texto="HIDROCLOROTIAZIDA"
            variante="ciano"
            size={32}
          />
          <SolPeleHud f={f} at={10} ate={241} />
          <EtiquetaHud12
            f={f}
            at={200}
            ate={241}
            x={500}
            y={990}
            texto="PELE + SENSÍVEL AO SOL"
            variante="verm"
            size={34}
          />
        </>
      )}

      {/* Cena 1 — diurético, às vezes junto com a losartana (8,2–13,7 s) */}
      {f >= 245 && f < 412 && (
        <>
          <CabecalhoHud12
            f={f}
            at={247}
            ate={408}
            texto="REMÉDIO DE PRESSÃO"
            modo="mono"
          />
          <EtiquetaHud12
            f={f}
            at={262}
            ate={408}
            x={540}
            y={400}
            texto="DIURÉTICO"
            variante="ciano"
            size={32}
          />
          <ComprimidoHud f={f} at={250} ate={408} />
          <EtiquetaHud12
            f={f}
            at={378}
            ate={408}
            x={500}
            y={920}
            texto="NO MESMO COMPRIMIDO"
            variante="cheia"
            size={34}
          />
        </>
      )}

      {/* Cena 2 — absorve a luz, queima, machuca as células (13,7–22,5 s) */}
      {f >= 412 && f < 674 && (
        <>
          <CabecalhoHud12
            f={f}
            at={414}
            ate={670}
            texto="NA SUA PELE"
            modo="mono"
          />
          <PeleUvHud f={f} at={418} ate={670} />
          <EtiquetaHud12
            f={f}
            at={451}
            ate={670}
            x={370}
            y={400}
            texto="ABSORVE A LUZ"
            variante="ouro"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={538}
            ate={670}
            x={500}
            y={990}
            texto="QUEIMA + FÁCIL"
            variante="verm"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={616}
            ate={670}
            x={500}
            y={1065}
            texto="UV MACHUCA AS CÉLULAS"
            variante="verm"
            size={28}
          />
        </>
      )}

      {/* Cena 3 — anos de uso: câncer de pele não melanoma (22,5–31,9 s) */}
      {f >= 674 && f < 958 && (
        <>
          <CabecalhoHud12
            f={f}
            at={676}
            ate={954}
            texto="E ISSO NEM É O"
            destaque="PRINCIPAL"
            modo="pergunta"
          />
          <EtiquetaHud12
            f={f}
            at={785}
            ate={954}
            x={540}
            y={350}
            texto="GRANDES ESTUDOS · EUROPA"
            variante="ciano"
            size={28}
          />
          <AnosUsoHud f={f} at={700} ate={954} />
          <EtiquetaHud12
            f={f}
            at={862}
            ate={954}
            x={500}
            y={990}
            texto="CÂNCER DE PELE NÃO MELANOMA"
            variante="ouro"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={936}
            ate={954}
            x={500}
            y={1065}
            texto="ATÉ NO LÁBIO"
            variante="verm"
            size={28}
          />
        </>
      )}

      {/* Cena 4 — alerta da Anvisa na bula (31,9–35,1 s) */}
      {f >= 958 && f < 1052 && (
        <>
          <CabecalhoHud12
            f={f}
            at={960}
            ate={1048}
            texto="POR ISSO"
            modo="mono"
          />
          <BulaCarimboHud f={f} at={962} ate={1048} />
          <EtiquetaHud12
            f={f}
            at={1022}
            ate={1048}
            x={500}
            y={1030}
            texto="ALERTA NA BULA"
            variante="cheia"
            size={34}
          />
        </>
      )}

      {/* Cena 5 — risco pequeno × coração protegido; não pare (35,1–41 s) */}
      {f >= 1052 && f < 1230 && (
        <>
          <CabecalhoHud12
            f={f}
            at={1054}
            ate={1226}
            texto="PESE OS DOIS LADOS"
            modo="mono"
          />
          <Balanca12 f={f} at={1056} ate={1226} inclinaAt={1103} angulo={-14} />
          <EtiquetaHud12
            f={f}
            at={1078}
            ate={1226}
            x={800}
            y={400}
            texto="RISCO PEQUENO"
            variante="ouro"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={1112}
            ate={1226}
            x={280}
            y={400}
            texto="CORAÇÃO PROTEGIDO"
            variante="neon"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={1174}
            ate={1226}
            x={500}
            y={1030}
            texto="✗ NÃO PARE POR CONTA PRÓPRIA"
            variante="verm"
            size={30}
          />
        </>
      )}

      {/* Cena 6 — como se proteger (41–51 s) */}
      {f >= 1230 && f < 1529 && (
        <>
          <CabecalhoHud12
            f={f}
            at={1232}
            ate={1525}
            texto="PROTEJA A PELE"
            modo="mono"
          />
          <ChecklistHud f={f} at={1234} ate={1525} />
        </>
      )}

      {/* Cena 7 — manda pra quem toma remédio de pressão (51–54,2 s) */}
      {f >= 1529 && f < ME_SIGA && (
        <>
          <CabecalhoHud12
            f={f}
            at={1531}
            ate={ME_SIGA - 4}
            texto="COMPARTILHE"
            modo="mono"
          />
          <CompartilharHud f={f} at={1533} ate={ME_SIGA - 4} />
          <EtiquetaHud12
            f={f}
            at={1553}
            ate={ME_SIGA - 4}
            x={500}
            y={960}
            texto="QUEM TOMA REMÉDIO DE PRESSÃO"
            variante="cheia"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={1598}
            ate={ME_SIGA - 4}
            x={500}
            y={1045}
            texto="E VAI VIAJAR ✈"
            variante="ouro"
            size={30}
          />
        </>
      )}

      <TransicaoScan12 f={f} cortes={CORTES} />

      {naNarracao && (
        <LegendaHud12 f={f} frases={FRASES} chaves={CHAVES} y={1155}
          margemEsq={100}
          margemDir={230}
        />
      )}

      <FinaisPadrao12
        f={f}
        meSiga={ME_SIGA}
        final={FINAL}
        duracao={DURATION_HIDRO_SOL}
        seguro
      />

      {comVoz && <Audio src={staticFile("hidroSolHud/narracao.mp3")} />}
      <Sequence
        from={FINAL + 2}
        durationInFrames={DURATION_HIDRO_SOL - FINAL - 2}
      >
        <Audio
          src={staticFile(
            "sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav",
          )}
          volume={0.68}
        />
      </Sequence>
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={i} from={x} durationInFrames={75}>
          <Audio
            src={staticFile(
              nome === "KIT_WHOOSH"
                ? "sfxkit/sfx-kit-main/sounds/whooshes/whoosh-medium-soft.wav"
                : OV + nome + ".mp3",
            )}
            volume={vol}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------------- Capa ----------------
export const CapaHidroSolHud: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 900,
          lineHeight: 1.0,
          letterSpacing: -3,
        }}
      >
        <div style={{ fontSize: 100, color: BRANCO }}>REMÉDIO DE</div>
        <div style={{ fontSize: 100, color: BRANCO }}>PRESSÃO</div>
        <div
          style={{
            fontSize: 112,
            color: NEON,
            textShadow: `0 0 40px ${rgba(NEON, 0.55)}`,
          }}
        >
          + SOL?
        </div>
      </div>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <Sol f={f} cx={540} cy={910} r={110} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 1120,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "16px 34px",
            borderRadius: 20,
            background: rgba(PAINEL, 0.92),
            border: `3px solid ${VERM}`,
            boxShadow: `0 0 34px ${rgba(VERM, 0.4)}`,
            fontFamily: SANS,
            fontSize: 48,
            letterSpacing: -1,
            lineHeight: 1.15,
            color: BRANCO,
            fontWeight: 800,
          }}
        >
          sua pele pode ficar
          <br />
          <span style={{ color: VERM, fontWeight: 900 }}>MAIS SENSÍVEL</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1335,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "12px 30px",
            borderRadius: 40,
            border: `3px solid ${CIANO}`,
            background: rgba(BG0, 0.85),
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 38,
            color: CIANO,
          }}
        >
          HIDROCLOROTIAZIDA
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1460,
          width: W,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 44,
          color: OURO,
        }}
      >
        o que fazer nas férias
      </div>
    </AbsoluteFill>
  );
};

export default VideoHidroSolHud;
