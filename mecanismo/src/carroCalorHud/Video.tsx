// "Deixou o remédio no carro? O calor pode estragar" — Modelo 12 · HUD Neon.
// Alinhado com a narração MP3 (fala.json, 30 fps, ~59,2 s de voz).
// Texto falado: src/carroCalorHud/roteiro.md (igual a roteiros/remedio_no_carro_hud.md).
// Pedido dela: com a área livre dos ícones do TikTok (objetos em x 100..850, legenda com margem direita).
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

// "Me siga" em 54,9 s; a voz termina em ~59,2 s.
const ME_SIGA = 1644;
const FINAL = 1778;
export const DURATION_CARRO_CALOR = 1868;

const FRASES = frasesHud12(FALA as { w: string; f: number }[], ME_SIGA, 3);
const CHAVES = [
  "niño",
  "porta-luvas",
  "quarenta",
  "quinze",
  "trinta",
  "temperatura",
  "ambiente",
  "rápido",
  "oitenta",
  "meia",
  "janela",
  "pior",
  "vinte",
  "dois",
  "sete",
  "insulina",
  "cápsula",
  "amolece",
  "supositório",
  "derrete",
  "normal",
  "bolsa",
  "sol",
  "térmica",
  "gelo",
  "use",
  "farmácia",
  "festas",
];

// Cortes nas viradas da fala (quadros a 30 fps).
const CORTES = [196, 404, 712, 923, 1191, 1567, ME_SIGA];

const OV = "sfx_openverse/";
const SFX: [number, string, number][] = [
  [4, "KIT_WHOOSH", 0.12],
  ...CORTES.slice(0, -1).map(
    (c) => [c, "KIT_WHOOSH", 0.12] as [number, string, number],
  ),
  [ME_SIGA - 2, "KIT_WHOOSH", 0.14],
  [90, "pop", 0.15],
  [160, "grave_curto", 0.17],
  [261, "tique", 0.14],
  [284, "tique", 0.14],
  [350, "ding", 0.15],
  [430, "relogio", 0.1],
  [514, "ding", 0.16],
  [669, "grave_curto", 0.16],
  [785, "pop", 0.14],
  [866, "grave_curto", 0.18],
  [935, "pop", 0.14],
  [1004, "pop", 0.13],
  [1050, "gota", 0.16],
  [1139, "tique", 0.14],
  [1249, "tique", 0.14],
  [1268, "tique", 0.14],
  [1333, "tique", 0.14],
  [1371, "grave_curto", 0.15],
  [1439, "tique", 0.14],
  [1510, "ding", 0.16],
  [1597, "pop", 0.15],
  [1624, "ding", 0.17],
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

const T: React.FC<{
  x: number;
  y: number;
  t: string;
  size: number;
  c: string;
  anchor?: "start" | "middle" | "end";
  peso?: number;
}> = ({ x, y, t, size, c, anchor = "middle", peso = 800 }) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    dominantBaseline="middle"
    fill={c}
    fontFamily={SANS}
    fontWeight={peso}
    fontSize={size}
  >
    {t}
  </text>
);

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

// Carro de lado (frente à direita), em traço HUD. calor 0..1 muda a cor.
const Carro: React.FC<{ f: number; calor: number; caixa?: number }> = ({
  f,
  calor,
  caixa = 1,
}) => {
  const cor = calor > 0.5 ? VERM : CIANO;
  const pis = 0.6 + 0.4 * Math.sin(f / 4);
  return (
    <g>
      <path
        d="M 150 800 L 150 725 Q 158 692 200 686 L 300 680 L 385 590 Q 398 576 422 576 L 638 576 Q 662 576 678 592 L 760 680 L 800 690 Q 830 700 830 732 L 830 800 Z"
        fill={rgba(cor, 0.08 + 0.16 * calor)}
        stroke={cor}
        strokeWidth={4}
        strokeLinejoin="round"
        style={glow(cor, 0.35 + 0.3 * calor, 16)}
      />
      {/* janelas */}
      <path
        d="M 400 668 L 452 602 L 528 602 L 528 668 Z"
        fill={rgba(cor, 0.12)}
        stroke={cor}
        strokeWidth={3}
        strokeOpacity={0.8}
      />
      <path
        d="M 548 602 L 630 602 Q 644 602 654 614 L 702 668 L 548 668 Z"
        fill={rgba(cor, 0.12)}
        stroke={cor}
        strokeWidth={3}
        strokeOpacity={0.8}
      />
      {/* caixinha de remédio no painel / porta-luvas */}
      <g opacity={caixa}>
        <rect
          x={600}
          y={632}
          width={66}
          height={34}
          rx={6}
          fill={rgba(calor > 0.5 ? VERM : NEON, 0.25 + 0.3 * pis * calor)}
          stroke={calor > 0.5 ? VERM : NEON}
          strokeWidth={3}
          style={glow(calor > 0.5 ? VERM : NEON, 0.7, 14)}
        />
        <line
          x1={633}
          y1={638}
          x2={633}
          y2={660}
          stroke={BRANCO}
          strokeWidth={3}
        />
        <line
          x1={622}
          y1={649}
          x2={644}
          y2={649}
          stroke={BRANCO}
          strokeWidth={3}
        />
      </g>
      {/* rodas */}
      {[280, 700].map((x) => (
        <g key={x}>
          <circle
            cx={x}
            cy={800}
            r={56}
            fill={BG0}
            stroke={cor}
            strokeWidth={4}
          />
          <circle
            cx={x}
            cy={800}
            r={22}
            fill={rgba(cor, 0.3)}
            stroke={cor}
            strokeWidth={2.5}
          />
        </g>
      ))}
      {/* ondas de calor saindo do teto */}
      {[460, 540, 620].map((x, i) => {
        const sobe = (f * 2 + i * 25) % 70;
        const pts = Array.from({ length: 9 }, (_, j) => {
          const t = j / 8;
          return `${j ? "L" : "M"} ${x + Math.sin(t * 9 + f / 4 + i) * 10} ${560 - sobe - t * 80}`;
        }).join(" ");
        return (
          <path
            key={i}
            d={pts}
            fill="none"
            stroke={VERM}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={calor * (1 - sobe / 90)}
          />
        );
      })}
    </g>
  );
};

// ---------------- Objetos centrais ----------------

// 0. Carro ao sol esquentando; contador sobe até passar de 40 °C
const CarroSolHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const calor = it(f, 120, 165, 0, 1, OUT);
  const t = Math.round(it(f, 60, 160, 25, 40));
  const passou = f >= 160;
  const c = t >= 31 ? VERM : t >= 28 ? OURO : NEON;
  return (
    <Svg k={k}>
      <Sol f={f} cx={250} cy={455} r={58} />
      <Carro f={f} calor={calor} caixa={it(f, 88, 100, 0, 1, OUT)} />
      <text
        x={490}
        y={950}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={c}
        fontFamily={SANS}
        fontWeight={900}
        fontSize={passou ? 112 : 96}
        style={glow(c, 0.6, 20)}
      >
        {passou ? "+40 °C" : `${t} °C`}
      </text>
    </Svg>
  );
};

// 1. Termômetro com a faixa segura de 15 a 30 °C
const yT = (t: number) => 900 - t * (460 / 60);
const TermometroHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const nivel = it(f, 205, 250, 0, 23, OUT);
  const b15 = it(f, 261, 273, 0, 1, OUT);
  const b30 = it(f, 284, 296, 0, 1, OUT);
  const faixa = Math.min(b15, b30);
  return (
    <Svg k={k}>
      {/* faixa segura */}
      <rect
        x={250}
        y={yT(30)}
        width={560}
        height={yT(15) - yT(30)}
        rx={14}
        fill={rgba(NEON, 0.14 * faixa)}
        stroke={NEON}
        strokeWidth={3}
        strokeOpacity={faixa}
        strokeDasharray="12 10"
        style={faixa > 0.5 ? glow(NEON, 0.4) : undefined}
      />
      {/* tubo */}
      <rect
        x={270}
        y={430}
        width={60}
        height={480}
        rx={30}
        fill={rgba(PAINEL, 0.9)}
        stroke={CIANO}
        strokeWidth={4}
        style={glow(CIANO, 0.35)}
      />
      <rect
        x={284}
        y={yT(nivel)}
        width={32}
        height={920 - yT(nivel)}
        rx={16}
        fill={NEON}
        style={glow(NEON, 0.7)}
      />
      <circle
        cx={300}
        cy={935}
        r={52}
        fill={NEON}
        stroke={CIANO}
        strokeWidth={4}
        style={glow(NEON, 0.6, 18)}
      />
      {/* marcas */}
      {[0, 10, 20, 30, 40, 50, 60].map((t) => (
        <g key={t}>
          <line
            x1={330}
            y1={yT(t)}
            x2={352}
            y2={yT(t)}
            stroke={CIANO}
            strokeWidth={3}
          />
          <T x={200} y={yT(t)} t={`${t}`} size={26} c={rgba(BRANCO, 0.6)} />
        </g>
      ))}
      <g opacity={b30}>
        <T x={560} y={yT(30) - 44} t="30 °C" size={64} c={NEON} peso={900} />
      </g>
      <g opacity={b15}>
        <T x={560} y={yT(15) + 46} t="15 °C" size={64} c={NEON} peso={900} />
      </g>
      <g opacity={faixa}>
        <T
          x={560}
          y={(yT(15) + yT(30)) / 2 + 2}
          t="FAIXA SEGURA"
          size={36}
          c={MINT}
          peso={900}
        />
      </g>
    </Svg>
  );
};

// 2. Gráfico: o carro fechado esquenta rápido; 80% em 30 min; janela quase igual
const GraficoCarroHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const x0 = 200,
    x1 = 800,
    y0 = 880,
    y1 = 520;
  const tau = 18.6;
  const curva = (min: number, fator = 1) =>
    y0 -
    ((y0 - y1) * fator * (1 - Math.exp(-min / tau))) /
      (1 - Math.exp(-60 / tau));
  const xm = (min: number) => x0 + (x1 - x0) * (min / 60);
  const prog = it(f, 425, 505, 0, 60);
  const path = (fator: number, ate: number) =>
    Array.from({ length: 41 }, (_, j) => {
      const m = (ate * j) / 40;
      return `${j ? "L" : "M"} ${xm(m)} ${curva(m, fator)}`;
    }).join(" ");
  const m30 = it(f, 514, 526, 0, 1, OUT);
  const jan = it(f, 635, 670, 0, 60);
  return (
    <Svg k={k}>
      <line
        x1={x0}
        y1={y0}
        x2={x1 + 20}
        y2={y0}
        stroke={CIANO}
        strokeWidth={3}
        strokeOpacity={0.7}
      />
      <line
        x1={x0}
        y1={y0}
        x2={x0}
        y2={y1 - 40}
        stroke={CIANO}
        strokeWidth={3}
        strokeOpacity={0.7}
      />
      <T x={x0 - 40} y={y1 - 50} t="°C" size={28} c={MINT} />
      {[0, 30, 60].map((m) => (
        <T
          key={m}
          x={xm(m)}
          y={y0 + 38}
          t={`${m} MIN`}
          size={26}
          c={rgba(BRANCO, 0.75)}
        />
      ))}
      {/* janela entreaberta: curva quase igual */}
      {jan > 0 && (
        <path
          d={path(0.93, jan)}
          fill="none"
          stroke={CIANO}
          strokeWidth={5}
          strokeDasharray="14 10"
          opacity={0.9}
        />
      )}
      <path
        d={path(1, prog)}
        fill="none"
        stroke={VERM}
        strokeWidth={7}
        strokeLinecap="round"
        style={glow(VERM, 0.6, 16)}
      />
      {/* marca dos 30 min */}
      <g opacity={m30}>
        <line
          x1={xm(30)}
          y1={y0}
          x2={xm(30)}
          y2={curva(30)}
          stroke={OURO}
          strokeWidth={3}
          strokeDasharray="10 8"
        />
        <Mira12 cx={xm(30)} cy={curva(30)} r={34} cor={OURO} f={f} k={m30} />
      </g>
    </Svg>
  );
};

// 3. Dois mostradores: lá fora 22 °C × dentro do carro 47 °C
const Mostrador: React.FC<{
  x: number;
  w: number;
  titulo: string;
  valor: number;
  cor: string;
  k: number;
}> = ({ x, w, titulo, valor, cor, k }) => (
  <g opacity={k}>
    <rect
      x={x}
      y={470}
      width={w}
      height={380}
      rx={26}
      fill={rgba(PAINEL, 0.92)}
      stroke={cor}
      strokeWidth={4}
      style={glow(cor, 0.4, 18)}
    />
    <T x={x + w / 2} y={530} t={titulo} size={32} c={MINT} />
    <text
      x={x + w / 2}
      y={690}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={cor}
      fontFamily={SANS}
      fontWeight={900}
      fontSize={150}
      style={glow(cor, 0.6, 22)}
    >
      {valor}
    </text>
    <T x={x + w / 2} y={800} t="°C" size={44} c={cor} peso={900} />
  </g>
);
const ForaDentroHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const kf = it(f, 778, 790, 0, 1, OUT);
  const kd = it(f, 836, 848, 0, 1, OUT);
  const fora = Math.round(it(f, 778, 800, 15, 22));
  const dentro = Math.round(it(f, 840, 875, 22, 47));
  return (
    <Svg k={k}>
      <Mostrador
        x={130}
        w={330}
        titulo="LÁ FORA"
        valor={fora}
        cor={CIANO}
        k={kf}
      />
      <Mostrador
        x={500}
        w={330}
        titulo="DENTRO"
        valor={dentro}
        cor={dentro >= 31 ? VERM : OURO}
        k={kd}
      />
    </Svg>
  );
};

// 4. O que o calor faz: insulina, cápsula, supositório, comprimido
const Celula: React.FC<{
  cx: number;
  cy: number;
  k: number;
  rotulo: string;
  ruim: boolean;
  children: React.ReactNode;
}> = ({ cx, cy, k, rotulo, ruim, children }) => (
  <g opacity={k}>
    <rect
      x={cx - 165}
      y={cy - 150}
      width={330}
      height={300}
      rx={24}
      fill={rgba(PAINEL, 0.9)}
      stroke={ruim ? VERM : CIANO}
      strokeWidth={3.5}
      style={glow(ruim ? VERM : CIANO, 0.3)}
    />
    {children}
    <T
      x={cx}
      y={cy + 112}
      t={rotulo}
      size={30}
      c={ruim ? VERM : BRANCO}
      peso={900}
    />
  </g>
);
const EstragaHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  // insulina
  const ki = it(f, 932, 944, 0, 1, OUT);
  const forca = it(f, 955, 985, 1, 0.3, OUT);
  // cápsula
  const kc = it(f, 988, 1000, 0, 1, OUT);
  const mole = it(f, 1004, 1030, 0, 1, OUT);
  // supositório
  const ks = it(f, 1031, 1043, 0, 1, OUT);
  const derr = it(f, 1050, 1090, 0, 1, OUT);
  // comprimido
  const kp = it(f, 1084, 1096, 0, 1, OUT);
  const duv = it(f, 1139, 1150, 0, 1, OUT);
  const A = { x: 305, y: 545 },
    B = { x: 655, y: 545 },
    C = { x: 305, y: 875 },
    D = { x: 655, y: 875 };
  return (
    <Svg k={k}>
      <Celula cx={A.x} cy={A.y} k={ki} rotulo="INSULINA" ruim={forca < 0.7}>
        <g transform={`translate(${A.x - 70} ${A.y - 20})`}>
          <rect
            x={-34}
            y={-82}
            width={68}
            height={24}
            rx={6}
            fill={rgba(CIANO, 0.4)}
            stroke={CIANO}
            strokeWidth={3}
          />
          <rect
            x={-44}
            y={-58}
            width={88}
            height={120}
            rx={14}
            fill={rgba(CIANO, 0.12)}
            stroke={CIANO}
            strokeWidth={3.5}
          />
          <rect
            x={-32}
            y={-10}
            width={64}
            height={60}
            rx={8}
            fill={rgba(CIANO, 0.35)}
          />
        </g>
        {/* barra de força */}
        <g transform={`translate(${A.x + 10} ${A.y - 90})`}>
          <T x={60} y={0} t="FORÇA" size={22} c={MINT} />
          <rect
            x={30}
            y={22}
            width={60}
            height={150}
            rx={10}
            fill="none"
            stroke={rgba(BRANCO, 0.5)}
            strokeWidth={3}
          />
          <rect
            x={36}
            y={28 + 138 * (1 - forca)}
            width={48}
            height={138 * forca}
            rx={7}
            fill={forca < 0.7 ? VERM : NEON}
            style={glow(forca < 0.7 ? VERM : NEON, 0.6)}
          />
        </g>
      </Celula>

      <Celula
        cx={B.x}
        cy={B.y}
        k={kc}
        rotulo="CÁPSULA AMOLECE"
        ruim={mole > 0.5}
      >
        <g
          transform={`translate(${B.x} ${B.y - 25 + 25 * mole}) scale(${1 + 0.3 * mole} ${1 - 0.45 * mole})`}
        >
          <path
            d="M 0 -42 L -70 -42 A 42 42 0 0 0 -70 42 L 0 42 Z"
            fill={rgba(mole > 0.5 ? VERM : OURO, 0.35)}
            stroke={mole > 0.5 ? VERM : OURO}
            strokeWidth={4}
          />
          <path
            d="M 0 -42 L 70 -42 A 42 42 0 0 1 70 42 L 0 42 Z"
            fill={rgba(CIANO, 0.25)}
            stroke={CIANO}
            strokeWidth={4}
          />
        </g>
      </Celula>

      <Celula cx={C.x} cy={C.y} k={ks} rotulo="SUPOSITÓRIO" ruim={derr > 0.4}>
        <g transform={`translate(${C.x} ${C.y - 30})`}>
          <path
            d={`M -28 ${50 - 70 * (1 - 0.45 * derr)} Q -28 ${-95 * (1 - 0.45 * derr)} 0 ${-95 * (1 - 0.45 * derr)} Q 28 ${-95 * (1 - 0.45 * derr)} 28 ${50 - 70 * (1 - 0.45 * derr)} L 28 50 L -28 50 Z`}
            fill={rgba(derr > 0.4 ? VERM : BRANCO, 0.25)}
            stroke={derr > 0.4 ? VERM : BRANCO}
            strokeWidth={4}
          />
          {/* poça e gotas */}
          <ellipse
            cx={0}
            cy={58}
            rx={30 + 60 * derr}
            ry={6 + 8 * derr}
            fill={rgba(VERM, 0.4 * derr)}
            stroke={VERM}
            strokeOpacity={derr}
            strokeWidth={3}
          />
          {[-18, 14].map((dx, i) => {
            const y = ((f * 2.4 + i * 20) % 40) + 10;
            return (
              <circle key={i} cx={dx} cy={y} r={6} fill={VERM} opacity={derr} />
            );
          })}
        </g>
      </Celula>

      <Celula cx={D.x} cy={D.y} k={kp} rotulo="PARECE NORMAL" ruim={false}>
        <g transform={`translate(${D.x} ${D.y - 30})`}>
          <circle
            r={62}
            fill={rgba(BRANCO, 0.12)}
            stroke={BRANCO}
            strokeWidth={4}
          />
          <line
            x1={-44}
            y1={0}
            x2={44}
            y2={0}
            stroke={BRANCO}
            strokeWidth={4}
          />
          <g opacity={duv} style={glow(OURO, 0.8, 16)}>
            <circle
              cx={58}
              cy={-52}
              r={34}
              fill={BG0}
              stroke={OURO}
              strokeWidth={4}
            />
            <T x={58} y={-50} t="?" size={48} c={OURO} peso={900} />
          </g>
        </g>
      </Celula>
    </Svg>
  );
};

// 5. Checklist: como levar o remédio
const ChecklistHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const linhas: { t: string; at: number; tipo: "ok" | "nao" | "alerta" }[] = [
    { t: "NA BOLSA, COM VOCÊ", at: 1249, tipo: "ok" },
    { t: "LONGE DO SOL", at: 1268, tipo: "ok" },
    { t: "INSULINA: BOLSA TÉRMICA", at: 1333, tipo: "ok" },
    { t: "ENCOSTAR NO GELO", at: 1371, tipo: "nao" },
    { t: "MUDOU COR/CHEIRO/FORMA?", at: 1439, tipo: "alerta" },
    { t: "NÃO USE → FARMÁCIA", at: 1510, tipo: "ok" },
  ];
  return (
    <div
      style={{
        position: "absolute",
        top: 320,
        left: 110,
        width: 740,
        padding: "24px 36px",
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
        const c = l.tipo === "ok" ? NEON : l.tipo === "nao" ? VERM : OURO;
        const marca = l.tipo === "ok" ? "✓" : l.tipo === "nao" ? "✗" : "!";
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              height: 104,
              opacity: 0.3 + 0.7 * a,
            }}
          >
            <div
              style={{
                width: 66,
                height: 66,
                borderRadius: 16,
                border: `4px solid ${a > 0.5 ? c : rgba(BRANCO, 0.5)}`,
                background: rgba(c, 0.18 * a),
                boxShadow: a > 0.5 ? `0 0 20px ${rgba(c, 0.6)}` : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 44,
                color: c,
                flexShrink: 0,
              }}
            >
              {a > 0.5 ? marca : ""}
            </div>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 36,
                color: a > 0.5 && l.tipo !== "ok" ? c : BRANCO,
                letterSpacing: -0.5,
                whiteSpace: "nowrap",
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

// 6. Ícone de compartilhar com um carrinho na estrada
const CompartilharHud: React.FC<{ f: number; at: number; ate: number }> = ({
  f,
  at,
  ate,
}) => {
  const k = entra(f, at, ate);
  if (k <= 0) return null;
  const nos: [number, number][] = [
    [380, 620],
    [670, 450],
    [670, 790],
  ];
  const p = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <Svg k={k}>
      <line
        x1={380}
        y1={620}
        x2={670}
        y2={450}
        stroke={CIANO}
        strokeWidth={8}
      />
      <line
        x1={380}
        y1={620}
        x2={670}
        y2={790}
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
export const VideoCarroCalorHud: React.FC<{ comVoz?: boolean }> = ({
  comVoz = true,
}) => {
  const f = useCurrentFrame();
  const naNarracao = f < ME_SIGA;

  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />

      {/* Cena 0 — gancho: remédio no porta-luvas, passa dos 40 °C (0–6,5 s) */}
      {f < 196 && (
        <>
          <CabecalhoHud12
            f={f}
            at={2}
            ate={192}
            texto="VERÃO DO EL NIÑO"
            modo="mono"
          />
          <EtiquetaHud12
            f={f}
            at={90}
            ate={192}
            x={540}
            y={340}
            texto="REMÉDIO NO PORTA-LUVAS"
            variante="ciano"
            size={30}
          />
          <CarroSolHud f={f} at={8} ate={192} />
        </>
      )}

      {/* Cena 1 — faixa segura 15 a 30 °C (6,5–13,5 s) */}
      {f >= 196 && f < 404 && (
        <>
          <CabecalhoHud12
            f={f}
            at={198}
            ate={400}
            texto="ONDE O REMÉDIO FICA BEM"
            modo="mono"
          />
          <TermometroHud f={f} at={200} ate={400} />
          <EtiquetaHud12
            f={f}
            at={350}
            ate={400}
            x={475}
            y={1040}
            texto="TEMPERATURA AMBIENTE"
            variante="cheia"
            size={34}
          />
        </>
      )}

      {/* Cena 2 — o carro fechado esquenta rápido (13,5–23,7 s) */}
      {f >= 404 && f < 712 && (
        <>
          <CabecalhoHud12
            f={f}
            at={406}
            ate={708}
            texto="CARRO FECHADO"
            modo="mono"
          />
          <GraficoCarroHud f={f} at={410} ate={708} />
          <EtiquetaHud12
            f={f}
            at={514}
            ate={708}
            x={540}
            y={400}
            texto="80% DO CALOR EM 30 MIN"
            variante="ouro"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={669}
            ate={708}
            x={475}
            y={1040}
            texto="✗ JANELA ABERTA QUASE NÃO AJUDA"
            variante="verm"
            size={28}
          />
        </>
      )}

      {/* Cena 3 — 22 °C lá fora, 47 °C dentro (23,7–30,8 s) */}
      {f >= 712 && f < 923 && (
        <>
          <CabecalhoHud12
            f={f}
            at={714}
            ate={919}
            texto="E ISSO NEM É O"
            destaque="PIOR"
            modo="pergunta"
          />
          <EtiquetaHud12
            f={f}
            at={760}
            ate={919}
            x={540}
            y={380}
            texto="DIA DE SOL · ESTUDO"
            variante="ciano"
            size={28}
          />
          <ForaDentroHud f={f} at={740} ate={919} />
          <EtiquetaHud12
            f={f}
            at={880}
            ate={919}
            x={475}
            y={1000}
            texto="+25 °C DENTRO DO CARRO"
            variante="verm"
            size={32}
          />
        </>
      )}

      {/* Cena 4 — o que estraga (30,8–39,7 s) */}
      {f >= 923 && f < 1191 && (
        <>
          <CabecalhoHud12
            f={f}
            at={925}
            ate={1187}
            texto="O CALOR ESTRAGA"
            modo="mono"
          />
          <EstragaHud f={f} at={928} ate={1187} />
        </>
      )}

      {/* Cena 5 — como levar (39,7–52,2 s) */}
      {f >= 1191 && f < 1567 && (
        <>
          <CabecalhoHud12
            f={f}
            at={1193}
            ate={1563}
            texto="COMO LEVAR NA VIAGEM"
            modo="mono"
          />
          <ChecklistHud f={f} at={1196} ate={1563} />
        </>
      )}

      {/* Cena 6 — manda pra quem vai viajar (52,2–54,8 s) */}
      {f >= 1567 && f < ME_SIGA && (
        <>
          <CabecalhoHud12
            f={f}
            at={1569}
            ate={ME_SIGA - 4}
            texto="COMPARTILHE"
            modo="mono"
          />
          <CompartilharHud f={f} at={1571} ate={ME_SIGA - 4} />
          <EtiquetaHud12
            f={f}
            at={1597}
            ate={ME_SIGA - 4}
            x={475}
            y={960}
            texto="QUEM VAI VIAJAR DE CARRO"
            variante="cheia"
            size={30}
          />
          <EtiquetaHud12
            f={f}
            at={1624}
            ate={ME_SIGA - 4}
            x={475}
            y={1045}
            texto="NAS FESTAS"
            variante="ouro"
            size={30}
          />
        </>
      )}

      <TransicaoScan12 f={f} cortes={CORTES} />

      {naNarracao && (
        <LegendaHud12
          f={f}
          frases={FRASES}
          chaves={CHAVES}
          y={1155}
          margemEsq={100}
          margemDir={230}
        />
      )}

      <FinaisPadrao12
        f={f}
        meSiga={ME_SIGA}
        final={FINAL}
        duracao={DURATION_CARRO_CALOR}
        seguro
      />

      {comVoz && <Audio src={staticFile("carroCalorHud/narracao.mp3")} />}
      <Sequence
        from={FINAL + 2}
        durationInFrames={DURATION_CARRO_CALOR - FINAL - 2}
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
export const CapaCarroCalorHud: React.FC = () => {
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
        <div style={{ fontSize: 96, color: BRANCO }}>DEIXOU REMÉDIO</div>
        <div
          style={{
            fontSize: 112,
            color: NEON,
            textShadow: `0 0 40px ${rgba(NEON, 0.55)}`,
          }}
        >
          NO CARRO?
        </div>
      </div>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <g transform="translate(0 145)">
          <Sol f={f} cx={215} cy={470} r={44} />
          <Carro f={f} calor={1} />
        </g>
        <text
          x={540}
          y={1100}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={VERM}
          fontFamily={SANS}
          fontWeight={900}
          fontSize={110}
          style={glow(VERM, 0.6, 22)}
        >
          47 °C
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 1195,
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
          o calor pode
          <br />
          <span style={{ color: VERM, fontWeight: 900 }}>
            ESTRAGAR O REMÉDIO
          </span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1405,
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
          VERÃO DO EL NIÑO
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1515,
          width: W,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 44,
          color: OURO,
        }}
      >
        como levar na viagem
      </div>
    </AbsoluteFill>
  );
};

export default VideoCarroCalorHud;
