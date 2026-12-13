// "Laxante todo dia: seu cólon pode estar desistindo" — Modelo 12 · HUD Neon.
// Alinhado com a narração MP3 (fala.json, 30 fps, ~104,7 s de voz).
// Texto falado: src/laxanteHud/roteiro.md (igual a roteiros/laxante_colon.md).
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
import FALA_V1 from "./fala_v1.json";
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

// Narração regravada (13/12, 20h26): "Me siga" em 100,1 s; a voz termina em 104,3 s.
const ME_SIGA = 3000;
const FINAL = 3135;
export const DURATION_LAXANTE = 3225;

// As cenas abaixo foram marcadas nos tempos da 1ª gravação (fala_v1.json).
// Para não remarcar tudo, o quadro atual é convertido para o tempo da 1ª
// gravação, palavra por palavra (mesmo texto nas duas gravações).
const PARES = (FALA as { f: number }[])
  .map((p, i) => [p.f, (FALA_V1 as { f: number }[])[i].f] as [number, number])
  .filter((p, i, a) => i === 0 || (p[0] > a[i - 1][0] && p[1] > a[i - 1][1]));
const mapa = (x: number, de: 0 | 1, para: 0 | 1) => {
  if (x <= PARES[0][de]) return x - PARES[0][de] + PARES[0][para];
  for (let i = 1; i < PARES.length; i++) {
    const a = PARES[i - 1], b = PARES[i];
    if (x <= b[de])
      return a[para] + ((x - a[de]) * (b[para] - a[para])) / (b[de] - a[de]);
  }
  const u = PARES[PARES.length - 1];
  return x - u[de] + u[para];
};
const paraV1 = (fNovo: number) => mapa(fNovo, 0, 1);
const paraNovo = (fV1: number) => Math.round(mapa(fV1, 1, 0));
// "Me siga" na 1ª gravação (as cenas usam esse tempo)
const ME_SIGA_V1 = 3010;

const FRASES = frasesHud12(FALA as { w: string; f: number }[], ME_SIGA, 3);
const CHAVES = [
  "cólon",
  "desistindo",
  "preguiçoso",
  "catártico",
  "dependente",
  "ciclo",
  "desidratação",
  "arritmia",
  "fibras",
  "água",
  "movimento",
  "treinado",
  "músculo",
];

// Cortes nas viradas da fala (quadros a 30 fps).
const CORTES = [228, 690, 955, 1438, 2000, 2386, 2758, ME_SIGA_V1];

const OV = "sfx_openverse/";
const SFX: [number, string, number][] = [
  [4, "KIT_WHOOSH", 0.12],
  ...CORTES.slice(0, -1).map(
    (c) => [c, "KIT_WHOOSH", 0.12] as [number, string, number],
  ),
  [ME_SIGA_V1 - 2, "KIT_WHOOSH", 0.14],
  [63, "pop", 0.15],
  [152, "tique", 0.14],
  [408, "ding", 0.16],
  [536, "grave_curto", 0.16],
  [802, "tique", 0.14],
  [1252, "grave_curto", 0.17],
  [1353, "pop", 0.14],
  [1648, "pop", 0.15],
  [1797, "tique", 0.14],
  [2087, "pop", 0.15],
  [2269, "grave_curto", 0.16],
  [2350, "grave_curto", 0.17],
  [2466, "tique", 0.14],
  [2544, "pop", 0.15],
  [2587, "ding", 0.16],
  [2766, "pop", 0.14],
  [2797, "pop", 0.14],
  [2825, "pop", 0.14],
  [2918, "ding", 0.17],
];

const entra = (f: number, at: number, ate: number, d = 12) =>
  Math.min(it(f, at, at + d, 0, 1, OUT), 1 - P(f, ate - 8, ate));

// ---------------- Objetos centrais ----------------

// 0. Painel "uso de laxante" com contador de dias girando + selo dourado
const ContadorDiasHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const dia = Math.round(it(f, 150, 212, 1, 30, OUT));
  const todoDia = f >= 194;
  return (
    <div
      style={{
        position: "absolute",
        top: 420,
        left: 140,
        width: 800,
        height: 440,
        borderRadius: 32,
        background: rgba(PAINEL, 0.92),
        border: `3px solid ${todoDia ? OURO : CIANO}`,
        boxShadow: `0 0 50px ${rgba(todoDia ? OURO : CIANO, 0.28)}`,
        opacity: k,
        padding: "40px 46px",
        boxSizing: "border-box",
        transform: `scale(${0.92 + 0.08 * k})`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 30,
          color: MINT,
          letterSpacing: 1,
        }}
      >
        USO DE LAXANTE
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 18,
          marginTop: 18,
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 64,
            color: BRANCO,
          }}
        >
          DIA
        </span>
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 190,
            lineHeight: 1,
            letterSpacing: -6,
            color: todoDia ? OURO : NEON,
            textShadow: `0 0 34px ${rgba(todoDia ? OURO : NEON, 0.5)}`,
          }}
        >
          {dia}
        </span>
      </div>
      {/* Cápsula */}
      <div
        style={{
          position: "absolute",
          left: 50,
          bottom: 46,
          width: 210,
          height: 64,
          borderRadius: 32,
          overflow: "hidden",
          display: "flex",
          border: `3px solid ${BRANCO}`,
          transform: "rotate(-8deg)",
        }}
      >
        <div style={{ flex: 1, background: rgba(CIANO, 0.55) }} />
        <div style={{ flex: 1, background: rgba(OURO, 0.55) }} />
      </div>
      {/* Selo circular */}
      <div
        style={{
          position: "absolute",
          right: 46,
          top: 110,
          width: 210,
          height: 210,
          borderRadius: "50%",
          background: rgba(BG0, 0.9),
          border: `5px solid ${OURO}`,
          boxShadow: `0 0 34px ${rgba(OURO, 0.45)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: it(f, 190, 202, 0.25, 1, OUT),
          transform: `scale(${it(f, 190, 204, 0.85, 1, OUT)})`,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 48,
            color: OURO,
            lineHeight: 1,
          }}
        >
          TODO
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 48,
            color: OURO,
            lineHeight: 1.1,
          }}
        >
          DIA
        </div>
      </div>
    </div>
  );
};

// 1. Gráfico de barras: função natural do intestino caindo com as semanas
const FuncaoCaindoHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const baseY = 900;
  const barras = [
    { x: 270, h: 330, rot: "DIA 1", cor: NEON, at: 368 },
    { x: 450, h: 230, rot: "SEM 2", cor: OURO, at: 450 },
    { x: 630, h: 130, rot: "SEM 4", cor: OURO, at: 470 },
    { x: 810, h: 46, rot: "SEM 8", cor: VERM, at: 500 },
  ];
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      <text
        x={540}
        y={425}
        textAnchor="middle"
        fill={CIANO}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={30}
        letterSpacing={1}
      >
        FUNÇÃO NATURAL DO INTESTINO
      </text>
      <line
        x1={170}
        y1={baseY}
        x2={910}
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
              style={{ filter: `drop-shadow(0 0 14px ${rgba(b.cor, 0.5)})` }}
            />
            <text
              x={b.x}
              y={baseY + 46}
              textAnchor="middle"
              fill={BRANCO}
              fontFamily={SANS}
              fontWeight={800}
              fontSize={28}
            >
              {b.rot}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// 2a / 5b. Tubo do intestino com ondas de contração (forçadas ou naturais)
const IntestinoHud: React.FC<{
  f: number;
  at: number;
  ate: number;
  modo: "forcado" | "natural";
  rotulo: string;
}> = ({ f, at, ate, modo, rotulo }) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const cx = 540,
    cy = 700;
  const forcado = modo === "forcado";
  const vel = forcado ? 3.2 : 7;
  const amp = forcado ? 30 : 16;
  const corA = forcado ? VERM : NEON;
  const corB = forcado ? OURO : CIANO;
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      <rect
        x={cx - 360}
        y={cy - 80}
        width={720}
        height={160}
        rx={40}
        fill={rgba(PAINEL, 0.8)}
        stroke={corA}
        strokeWidth={3}
        strokeOpacity={0.45}
      />
      {Array.from({ length: 8 }, (_, i) => {
        const sx = cx - 320 + i * 90;
        const wave = Math.sin(f / vel + i * 0.9) * amp;
        const cor = i % 2 === 0 ? corA : corB;
        return (
          <rect
            key={i}
            x={sx}
            y={cy - 55 + wave}
            width={72}
            height={110}
            rx={20}
            fill={rgba(cor, 0.2 + 0.12 * Math.sin(f / 6 + i))}
            stroke={cor}
            strokeWidth={2.5}
          />
        );
      })}
      {/* Setas do conteúdo sendo empurrado */}
      {forcado &&
        [0, 1, 2].map((i) => {
          const x = cx - 300 + (((f - at) * 9 + i * 240) % 720);
          return (
            <path
              key={i}
              d={`M ${x} ${cy - 18} L ${x + 30} ${cy} L ${x} ${cy + 18}`}
              fill="none"
              stroke={BRANCO}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.75}
            />
          );
        })}
      <text
        x={cx}
        y={cy + 135}
        textAnchor="middle"
        fill={corA}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={30}
      >
        {rotulo}
      </text>
    </svg>
  );
};

// 2b. Painel monitor: força própria do cólon caindo (memória muscular → preguiçoso)
const ForcaColonHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate, 10);
  if (k <= 0) return null;
  const pct = Math.round(it(f, 1145, 1268, 100, 20, OUT));
  const cor = pct > 60 ? NEON : pct > 35 ? OURO : VERM;
  return (
    <div
      style={{
        position: "absolute",
        top: 380,
        left: 90,
        width: 900,
        height: 500,
        borderRadius: 32,
        background: rgba(PAINEL, 0.92),
        border: `3px solid ${cor}`,
        boxShadow: `0 0 50px ${rgba(cor, 0.3)}`,
        opacity: k,
        padding: "36px 40px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: MINT }}
      >
        FORÇA PRÓPRIA DO CÓLON
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 150,
          lineHeight: 1.05,
          letterSpacing: -5,
          color: cor,
          textShadow: `0 0 34px ${rgba(cor, 0.5)}`,
        }}
      >
        {pct}%
      </div>
      <div
        style={{
          marginTop: 16,
          width: 560,
          height: 40,
          borderRadius: 20,
          border: `3px solid ${rgba(BRANCO, 0.6)}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: cor,
            boxShadow: `0 0 20px ${cor}`,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 38,
          color: BRANCO,
        }}
      >
        {pct > 60 ? "memória muscular" : "contração natural fraca"}
      </div>
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 40,
          width: 170,
          height: 170,
          borderRadius: "50%",
          background: rgba(BG0, 0.9),
          border: `4px solid ${OURO}`,
          boxShadow: `0 0 28px ${rgba(OURO, 0.4)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 24,
            color: MINT,
          }}
        >
          LAXANTE
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 34,
            color: OURO,
            lineHeight: 1.1,
          }}
        >
          TODO
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 34,
            color: OURO,
            lineHeight: 1,
          }}
        >
          DIA
        </div>
      </div>
    </div>
  );
};

// 3. Ciclo da dependência (cólon catártico)
const CicloHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const cx = 540,
    cy = 660,
    r = 210;
  const gira =
    f < 1797 ? 0 : 0.9 * (f - 1797) + (f > 1862 ? 0.012 * (f - 1862) ** 2 : 0);
  const anelK = it(f, 1797, 1812, 0.35, 1, OUT);
  const centro = f < 1797 ? "NÃO CONTRAI|SOZINHO" : "CICLO";
  const centroK =
    f < 1797 ? it(f, 1585, 1598, 0, 1, OUT) : it(f, 1800, 1812, 0, 1, OUT);
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={rgba(PAINEL, 0.55)}
        stroke={CIANO}
        strokeWidth={3.5}
        strokeDasharray="22 14"
        strokeOpacity={anelK}
        style={{ filter: `drop-shadow(0 0 12px ${rgba(CIANO, 0.4)})` }}
      />
      {f >= 1797 &&
        [0, 120, 240].map((a0, i) => {
          const a = ((a0 + gira) * Math.PI) / 180;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          const ang = a0 + gira + 90;
          return (
            <path
              key={i}
              d="M -16 -20 L 14 0 L -16 20"
              transform={`translate(${x} ${y}) rotate(${ang})`}
              fill="none"
              stroke={VERM}
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={anelK}
              style={{ filter: `drop-shadow(0 0 10px ${VERM})` }}
            />
          );
        })}
      <Mira12
        cx={cx}
        cy={cy}
        r={70}
        cor={f < 1797 ? CIANO : VERM}
        f={f}
        k={0.5 * k}
      />
      {centro.split("|").map((l, i, arr) => (
        <text
          key={l}
          x={cx}
          y={cy + 14 + (i - (arr.length - 1) / 2) * 52}
          textAnchor="middle"
          fill={f < 1797 ? BRANCO : VERM}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={f < 1797 ? 44 : 64}
          opacity={centroK}
          style={{ filter: "drop-shadow(0 2px 8px #000)" }}
        >
          {l}
        </text>
      ))}
    </svg>
  );
};

// 4. Gota d'água perdendo água e eletrólitos
const GotaDrenandoHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const cx = 540,
    cy = 560;
  const nivel = it(f, 2074, 2260, 1, 0.35, OUT);
  const topo = cy - 150,
    fundo = cy + 110;
  const nivelY = fundo - (fundo - topo) * nivel;
  const gota = `M ${cx} ${topo} Q ${cx + 115} ${cy - 10} ${cx + 100} ${cy + 40} Q ${cx + 80} ${fundo} ${cx} ${fundo} Q ${cx - 80} ${fundo} ${cx - 100} ${cy + 40} Q ${cx - 115} ${cy - 10} ${cx} ${topo} Z`;
  const ions = ["Na⁺", "K⁺", "H₂O", "K⁺", "Na⁺", "H₂O"];
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      <defs>
        <clipPath id="gotaClip">
          <path d={gota} />
        </clipPath>
      </defs>
      <path d={gota} fill={rgba(PAINEL, 0.7)} />
      <rect
        x={cx - 130}
        y={nivelY + Math.sin(f / 6) * 4}
        width={260}
        height={fundo - nivelY + 20}
        fill={rgba(CIANO, 0.45)}
        clipPath="url(#gotaClip)"
      />
      <path
        d={gota}
        fill="none"
        stroke={CIANO}
        strokeWidth={4}
        style={{ filter: `drop-shadow(0 0 14px ${rgba(CIANO, 0.5)})` }}
      />
      {f >= 2074 &&
        ions.map((t, i) => {
          const p = ((f - 2074 + i * 22) % 130) / 130;
          const lado = i % 2 === 0 ? -1 : 1;
          const x = cx + lado * (90 + p * 300);
          const y = cy + 40 - i * 18 + p * 60;
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              fill={i % 3 === 2 ? CIANO : OURO}
              fontFamily={SANS}
              fontWeight={800}
              fontSize={32}
              opacity={(1 - p) * 0.95}
            >
              {t}
            </text>
          );
        })}
    </svg>
  );
};

// 5a. Degraus descendo: reduzir aos poucos
const DegrausHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const baseY = 900;
  const alturas = [300, 240, 180, 120, 60];
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      <line
        x1={170}
        y1={baseY}
        x2={910}
        y2={baseY}
        stroke={CIANO}
        strokeWidth={3}
        strokeOpacity={0.7}
      />
      {alturas.map((h0, i) => {
        const hk = it(f, 2544 + i * 8, 2544 + i * 8 + 16, 0, 1, OUT);
        const h = h0 * hk;
        const x = 230 + i * 130;
        const cor = i < 2 ? OURO : NEON;
        return (
          <rect
            key={i}
            x={x}
            y={baseY - h}
            width={100}
            height={h}
            rx={10}
            fill={rgba(cor, 0.25)}
            stroke={cor}
            strokeWidth={3}
            opacity={Math.min(1, hk * 2)}
            style={{ filter: `drop-shadow(0 0 12px ${rgba(cor, 0.45)})` }}
          />
        );
      })}
    </svg>
  );
};

// ---------------- Vídeo ----------------
export const VideoLaxanteHud: React.FC<{ comVoz?: boolean }> = ({
  comVoz = true,
}) => {
  const fr = useCurrentFrame();
  // f = tempo na 1ª gravação (cenas); fr = quadro real (voz, legenda, finais)
  const f = Math.min(paraV1(fr), ME_SIGA_V1 + (fr - ME_SIGA));
  const naNarracao = fr < ME_SIGA;

  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />

      {/* Cena 0 — gancho: laxante todo dia (0–7,6 s) */}
      {f < 228 && (
        <>
          <CabecalhoHud12 f={f} at={2} ate={224} texto="LAXANTE" modo="mono" />
          <EtiquetaHud12
            f={f}
            at={63}
            ate={224}
            x={540}
            y={350}
            texto="PRISÃO DE VENTRE"
            variante="ciano"
            size={32}
          />
          <ContadorDiasHud f={f} at={14} ate={224} />
          <EtiquetaHud12
            f={f}
            at={152}
            ate={224}
            x={540}
            y={960}
            texto="O QUE ACONTECE?"
            variante="ouro"
            size={34}
          />
        </>
      )}

      {/* Cena 1 — começa assim: funciona, depois não (7,6–23 s) */}
      {f >= 228 && f < 690 && (
        <>
          <CabecalhoHud12
            f={f}
            at={230}
            ate={686}
            texto="COMEÇA ASSIM"
            modo="mono"
          />
          <FuncaoCaindoHud f={f} at={236} ate={686} />
          <EtiquetaHud12
            f={f}
            at={408}
            ate={686}
            x={300}
            y={520}
            texto="✓ FUNCIONA"
            variante="neon"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={536}
            ate={686}
            x={690}
            y={600}
            texto="✗ SEM ELE, NÃO VAI"
            variante="verm"
            size={26}
          />
          <EtiquetaHud12
            f={f}
            at={643}
            ate={686}
            x={540}
            y={1015}
            texto="O CÓLON DESISTINDO"
            variante="verm"
            size={34}
          />
        </>
      )}

      {/* Cena 2a — o laxante força a contração (23–31,8 s) */}
      {f >= 690 && f < 955 && (
        <>
          <CabecalhoHud12
            f={f}
            at={692}
            ate={951}
            texto="LAXANTE ESTIMULANTE"
            modo="mono"
          />
          <IntestinoHud
            f={f}
            at={700}
            ate={951}
            modo="forcado"
            rotulo="CONTRAÇÃO FORÇADA"
          />
          <EtiquetaHud12
            f={f}
            at={802}
            ate={951}
            x={540}
            y={500}
            texto="CONTRAI MAIS QUE O NORMAL"
            variante="ouro"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={892}
            ate={951}
            x={540}
            y={960}
            texto="EMPURRA PARA FORA"
            variante="ciano"
            size={28}
          />
        </>
      )}

      {/* Cena 2b — memória muscular → cólon preguiçoso (31,8–48 s) */}
      {f >= 955 && f < 1438 && (
        <>
          <CabecalhoHud12
            f={f}
            at={957}
            ate={1434}
            texto="O CÓLON"
            destaque="APRENDE"
            modo="pergunta"
          />
          <ForcaColonHud f={f} at={962} ate={1434} />
          <EtiquetaHud12
            f={f}
            at={1252}
            ate={1434}
            x={540}
            y={930}
            texto="CÓLON PREGUIÇOSO"
            variante="verm"
            size={34}
          />
          <EtiquetaHud12
            f={f}
            at={1353}
            ate={1434}
            x={540}
            y={1015}
            texto="“PRA QUE EU TRABALHO?”"
            variante="ouro"
            size={28}
          />
        </>
      )}

      {/* Cena 3 — cólon catártico: o ciclo da dependência (48–66,7 s) */}
      {f >= 1438 && f < 2000 && (
        <>
          <CabecalhoHud12
            f={f}
            at={1440}
            ate={1996}
            texto="CÓLON"
            destaque="CATÁRTICO"
            modo="pergunta"
          />
          <CicloHud f={f} at={1450} ate={1996} />
          <EtiquetaHud12
            f={f}
            at={1648}
            ate={1996}
            x={330}
            y={900}
            texto="DEPENDÊNCIA"
            variante="verm"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={1704}
            ate={1794}
            x={540}
            y={400}
            texto="SEM LAXANTE → NÃO SE MOVE"
            variante="verm"
            size={28}
          />
          <EtiquetaHud12
            f={f}
            at={1877}
            ate={1996}
            x={540}
            y={400}
            texto="MAIS LAXANTE"
            variante="ouro"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={1947}
            ate={1996}
            x={750}
            y={900}
            texto="MAIS PREGUIÇOSO"
            variante="verm"
            size={28}
          />
        </>
      )}

      {/* Cena 4 — água e eletrólitos (66,7–79,5 s) */}
      {f >= 2000 && f < 2386 && (
        <>
          <CabecalhoHud12
            f={f}
            at={2002}
            ate={2382}
            texto="OUTRO PROBLEMA"
            modo="mono"
          />
          <EtiquetaHud12
            f={f}
            at={2087}
            ate={2382}
            x={540}
            y={350}
            texto="ROUBA ÁGUA E ELETRÓLITOS"
            variante="ciano"
            size={28}
          />
          <GotaDrenandoHud f={f} at={2010} ate={2382} />
          <EtiquetaHud12
            f={f}
            at={2269}
            ate={2382}
            x={540}
            y={830}
            texto="DESIDRATAÇÃO"
            variante="verm"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={2305}
            ate={2382}
            x={540}
            y={905}
            texto="FRAQUEZA MUSCULAR"
            variante="verm"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={2350}
            ate={2382}
            x={540}
            y={980}
            texto="⚠ ARRITMIA"
            variante="verm"
            size={34}
          />
        </>
      )}

      {/* Cena 5a — a solução: reduzir aos poucos (79,5–91,9 s) */}
      {f >= 2386 && f < 2758 && (
        <>
          <CabecalhoHud12
            f={f}
            at={2388}
            ate={2754}
            texto="A SOLUÇÃO"
            modo="mono"
          />
          <EtiquetaHud12
            f={f}
            at={2425}
            ate={2754}
            x={540}
            y={380}
            texto="PARAR DE UMA VEZ"
            variante="verm"
            size={32}
            riscado={it(f, 2466, 2490, 0, 1, OUT)}
          />
          <EtiquetaHud12
            f={f}
            at={2544}
            ate={2754}
            x={540}
            y={470}
            texto="REDUZIR AOS POUCOS"
            variante="cheia"
            size={32}
          />
          <DegrausHud f={f} at={2530} ate={2754} />
          <EtiquetaHud12
            f={f}
            at={2587}
            ate={2754}
            x={540}
            y={985}
            texto="COM MÉDICO OU FARMACÊUTICO"
            variante="ciano"
            size={30}
          />
        </>
      )}

      {/* Cena 5b — treinar o cólon (91,9–100,3 s) */}
      {f >= 2758 && f < ME_SIGA_V1 && (
        <>
          <CabecalhoHud12
            f={f}
            at={2760}
            ate={ME_SIGA_V1 - 4}
            texto="TREINE O CÓLON"
            modo="mono"
          />
          <IntestinoHud
            f={f}
            at={2762}
            ate={ME_SIGA_V1 - 4}
            modo="natural"
            rotulo="CONTRAÇÃO NATURAL"
          />
          <EtiquetaHud12
            f={f}
            at={2766}
            ate={ME_SIGA_V1 - 4}
            x={280}
            y={470}
            texto="+ FIBRAS"
            variante="neon"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={2797}
            ate={ME_SIGA_V1 - 4}
            x={540}
            y={470}
            texto="+ ÁGUA"
            variante="neon"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={2825}
            ate={ME_SIGA_V1 - 4}
            x={800}
            y={470}
            texto="+ MOVIMENTO"
            variante="neon"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={2918}
            ate={ME_SIGA_V1 - 4}
            x={540}
            y={990}
            texto="TREINADO, NÃO SUBSTITUÍDO"
            variante="cheia"
            size={32}
          />
        </>
      )}

      <TransicaoScan12 f={f} cortes={CORTES} />

      {naNarracao && (
        <LegendaHud12 f={fr} frases={FRASES} chaves={CHAVES} y={1155} />
      )}

      <FinaisPadrao12
        f={fr}
        meSiga={ME_SIGA}
        final={FINAL}
        duracao={DURATION_LAXANTE}
      />

      {comVoz && <Audio src={staticFile("laxanteHud/narracao.mp3")} />}
      <Sequence
        from={FINAL + 2}
        durationInFrames={DURATION_LAXANTE - FINAL - 2}
      >
        <Audio
          src={staticFile(
            "sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav",
          )}
          volume={0.68}
        />
      </Sequence>
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={i} from={paraNovo(x)} durationInFrames={75}>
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
export const CapaLaxanteHud: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 70,
          right: 70,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 900,
          lineHeight: 1.0,
          letterSpacing: -3,
        }}
      >
        <div style={{ fontSize: 118, color: BRANCO }}>LAXANTE</div>
        <div
          style={{
            fontSize: 118,
            color: NEON,
            textShadow: `0 0 40px ${rgba(NEON, 0.55)}`,
          }}
        >
          TODO DIA?
        </div>
        <div
          style={{
            marginTop: 34,
            display: "inline-block",
            padding: "14px 34px",
            borderRadius: 20,
            background: rgba(PAINEL, 0.92),
            border: `3px solid ${VERM}`,
            boxShadow: `0 0 34px ${rgba(VERM, 0.4)}`,
            fontSize: 50,
            letterSpacing: -1,
            lineHeight: 1.15,
            color: BRANCO,
            fontWeight: 800,
          }}
        >
          seu cólon pode estar
          <br />
          <span style={{ color: VERM, fontWeight: 900 }}>DESISTINDO</span>
        </div>
      </div>
      {/* Painel: força do cólon baixa */}
      <div
        style={{
          position: "absolute",
          top: 1010,
          left: 140,
          width: 800,
          height: 330,
          borderRadius: 30,
          background: rgba(PAINEL, 0.92),
          border: `3px solid ${VERM}`,
          boxShadow: `0 0 50px ${rgba(VERM, 0.3)}`,
          padding: "30px 40px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 30,
            color: MINT,
          }}
        >
          FORÇA PRÓPRIA DO CÓLON
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 130,
            lineHeight: 1.05,
            letterSpacing: -4,
            color: VERM,
            textShadow: `0 0 30px ${rgba(VERM, 0.5)}`,
          }}
        >
          20%
        </div>
        <div
          style={{
            marginTop: 10,
            width: 520,
            height: 36,
            borderRadius: 18,
            border: `3px solid ${rgba(BRANCO, 0.6)}`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "20%",
              height: "100%",
              background: VERM,
              boxShadow: `0 0 18px ${VERM}`,
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 70,
            width: 170,
            height: 170,
            borderRadius: "50%",
            background: rgba(BG0, 0.9),
            border: `4px solid ${OURO}`,
            boxShadow: `0 0 28px ${rgba(OURO, 0.4)}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 24,
              color: MINT,
            }}
          >
            LAXANTE
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 34,
              color: OURO,
              lineHeight: 1.1,
            }}
          >
            TODO
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 34,
              color: OURO,
              lineHeight: 1,
            }}
          >
            DIA
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1420,
          width: W,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 46,
          color: MINT,
          padding: "0 80px",
          boxSizing: "border-box",
          lineHeight: 1.25,
        }}
      >
        e como sair desse ciclo
      </div>
    </AbsoluteFill>
  );
};

export default VideoLaxanteHud;
