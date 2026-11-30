// "O xarope que mudou as leis dos remédios" (Elixir Sulfanilamida, 1937) no Modelo 10 · Corpo aceso (30/11/2026).
// Mesmo roteiro e mesma narração do vídeo em B3 (stickman/elixir_b3): roteiros/elixir_sulfanilamida.md, gancho 1, voz Larigou.
// Tempos: fala.json (quadro de cada palavra a 30 fps, gerado por fazer_fala.py). Sem trilha: só voz e efeitos baixos.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS, SERIF } from "../fonts";
import { IN, OUT, P, W, it, mix, rgba, tri } from "../lib";
import {
  Camera,
  COR10,
  Corpo,
  Etiqueta10,
  Frase10,
  Fundo10,
  Legenda10,
  MONO,
  Numero10,
  Titulo10,
} from "../modelo10/kit";
import FALA from "./fala.json";

const { NEON, LIMAO, VERM, INK, BG0, MINT } = COR10;
const ROSA = "#ff6fa8";
const AMBAR = "#c9772b";
const ME_SIGA = 1974;
const FINAL = 2112;
export const DURATION_ELIXIR_CORPO = 2192;

// ---------- legenda ----------
const FRASES: Frase10[] = (() => {
  const out: Frase10[] = [];
  let cur: { t: string; f: number }[] = [];
  const ws = (FALA as { w: string; f: number }[]).filter((x) => x.f < ME_SIGA);
  ws.forEach((p, i) => {
    cur.push({ t: p.w, f: p.f });
    if (/[.,?:;!]"?,?$/.test(p.w) || cur.length >= 5 || i === ws.length - 1) {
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
  "xarope",
  "matava",
  "1937",
  "sulfanilamida",
  "solvente",
  "framboesa",
  "dietilenoglicol",
  "anticongelante",
  "veneno",
  "quinze",
  "crianças",
  "garganta",
  "fiscais",
  "lei",
  "segurança",
  '"elixir"',
  "elixir",
  "álcool",
  "1938",
  "seguro",
  "pronto",
];

// efeitos: [quadro, nome, volume] — baixos sob a voz
// efeitos reais: [quadro, nome, volume] — baixos sob a voz.
// "e:" = gravações do Wikimedia Commons (sfx_openverse/elixir, créditos em creditos.txt), "k:" = SFX Kit CC0,
// sem prefixo = Openverse já baixado (sfx_openverse/*.mp3), "W" = whoosh suave do kit
const SFX: [number, string, number][] = [
  // cada quadro = momento do gesto no desenho menos o ataque do som (tempos tirados de stickman/elixir_b3/project.json)
  [4, "W", 0.12],
  [10, "vidro_tilintar", 0.14],
  [46, "k:writing-and-drawing/writing-pencil-tick", 0.3],
  [76, "k:writing-and-drawing/writing-pencil-tick", 0.3],
  [101, "k:writing-and-drawing/writing-pencil-tick", 0.3],
  [175, "grave_curto", 0.22],
  [209, "e:caminhao", 0.22], // caminhão anda 209–257
  [350, "e:comprimidos", 0.24], // comprimidos surgem 351
  [410, "pop", 0.14], // micróbios encolhem
  [460, "e:despejar", 0.2], // frasco enche 466
  [535, "k:foley/foley-paper-slide", 0.28], // copo vira e o pó cai 537
  [539, "e:despejar", 0.18], // solvente no balão 545
  [609, "gota", 0.2], // gotas tocam o líquido 610, 618, 625
  [617, "gota", 0.2],
  [624, "gota", 0.2],
  [646, "W", 0.1],
  [656, "e:bolhas", 0.16],
  [733, "pop", 0.16],
  [851, "grave_curto", 0.24],
  [919, "W", 0.1],
  [943, "vidro_tilintar", 0.18], // frascos se espalham 940–980
  [998, "W", 0.1],
  [1072, "e:tosse", 0.3], // anel na garganta 1057–1075
  [1100, "coracao", 0.3],
  [1169, "e:passo", 0.24], // fiscal anda 1169–1198
  [1176, "e:passo", 0.24],
  [1183, "e:passo", 0.24],
  [1190, "e:passo", 0.24],
  [1243, "e:toque", 0.34], // punho na porta 1244
  [1255, "e:toque", 0.34], // punho na porta 1256
  [1285, "vidro_tilintar", 0.16], // frasco entra na caixa 1289
  [1318, "papel", 0.2], // folha da lei 1322
  [1438, "carimbo", 0.26], // NÃO EXIGIA assenta 1441
  [1463, "W", 0.1],
  [1491, "carimbo", 0.26], // MULTA assenta 1494
  [1507, "e:moedas", 0.26], // moeda toca o chão 1518
  [1587, "pop", 0.16], // cartão da regra 1589
  [1547, "pop", 0.16], // cartão do nome 1549
  [1617, "grave_curto", 0.2], // 0% álcool 1618
  [1648, "W", 0.1],
  [1668, "e:martelo", 0.4], // martelo bate 1670
  [1780, "tique", 0.18],
  [1811, "tique", 0.18],
  [1871, "ding", 0.18],
  [1899, "W", 0.12],
  [ME_SIGA, "W", 0.12],
];
const sfxSrc = (nome: string) =>
  nome === "W"
    ? "sfxkit/sfx-kit-main/sounds/whooshes/whoosh-medium-soft.wav"
    : nome.startsWith("e:")
      ? "sfx_openverse/elixir/c_" + nome.slice(2) + ".wav"
      : nome.startsWith("k:")
        ? "sfxkit/sfx-kit-main/sounds/" + nome.slice(2) + ".wav"
        : "sfx_openverse/" + nome + ".mp3";

// ---------- peças ----------
const Svg: React.FC<{ op?: number; children: React.ReactNode }> = ({
  op = 1,
  children,
}) => (
  <svg
    width={W}
    height={1920}
    style={{ position: "absolute", left: 0, top: 0, opacity: op }}
  >
    {children}
  </svg>
);

// frasco âmbar com rótulo
const Frasco: React.FC<{
  x: number;
  y: number;
  s?: number;
  liq?: string;
  nivel?: number;
  rotulo?: string;
  borda?: string;
  brilho?: number;
  op?: number;
}> = ({
  x,
  y,
  s = 1,
  liq = ROSA,
  nivel = 0.75,
  rotulo,
  borda = NEON,
  brilho = 0,
  op = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {brilho > 0 && (
      <ellipse
        cx={0}
        cy={0}
        rx={150}
        ry={170}
        fill={borda}
        opacity={0.18 * brilho}
      />
    )}
    <rect x={-24} y={-152} width={48} height={24} rx={5} fill="#c89a6a" />
    <rect
      x={-30}
      y={-130}
      width={60}
      height={42}
      rx={6}
      fill={rgba(AMBAR, 0.45)}
      stroke={borda}
      strokeWidth={4}
    />
    <rect
      x={-78}
      y={-92}
      width={156}
      height={190}
      rx={28}
      fill={rgba(AMBAR, 0.35)}
    />
    {nivel > 0 && (
      <rect
        x={-74}
        y={94 - 182 * nivel}
        width={148}
        height={182 * nivel}
        rx={24}
        fill={liq}
        opacity={0.85}
      />
    )}
    <rect
      x={-78}
      y={-92}
      width={156}
      height={190}
      rx={28}
      fill="none"
      stroke={borda}
      strokeWidth={4}
    />
    {rotulo !== undefined && (
      <>
        <rect x={-60} y={-38} width={120} height={64} rx={6} fill={INK} />
        <text
          x={0}
          y={6}
          textAnchor="middle"
          fontFamily={SERIF}
          fontWeight={700}
          fontSize={rotulo.length > 6 ? 22 : 28}
          fill={BG0}
        >
          {rotulo}
        </text>
      </>
    )}
  </g>
);

// micróbio com espinhos
const Microbio: React.FC<{
  x: number;
  y: number;
  r: number;
  cor: string;
  f: number;
  op: number;
}> = ({ x, y, r, cor, f, op }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 2})`} opacity={op}>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <line
          key={i}
          x1={Math.cos(a) * r}
          y1={Math.sin(a) * r}
          x2={Math.cos(a) * r * 1.45}
          y2={Math.sin(a) * r * 1.45}
          stroke={cor}
          strokeWidth={4}
          strokeLinecap="round"
        />
      );
    })}
    <circle r={r} fill={rgba(cor, 0.25)} stroke={cor} strokeWidth={4} />
  </g>
);

// 1 · gancho: o frasco e a lista de testes
const Gancho: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 2, 14), 1 - P(f, 196, 208));
  if (op <= 0) return null;
  const mata = P(f, 172, 184);
  const itens: [string, number, boolean][] = [
    ["SABOR", 46, true],
    ["COR", 76, true],
    ["CHEIRO", 101, true],
    ["SEGURANÇA", 140, false],
  ];
  return (
    <>
      <Svg op={op}>
        <Frasco
          x={540}
          y={860 + Math.sin(f / 18) * 6}
          s={1.55}
          borda={mix(NEON, VERM, mata)}
          brilho={0.6 + 0.4 * Math.sin(f / 8)}
          rotulo=""
        />
      </Svg>
      {itens.map(([t, at, ok], i) => {
        const k = it(f, at, at + 10, 0, 1, OUT);
        const cor = ok ? NEON : VERM;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: i % 2 ? 560 : 110,
              width: 410,
              top: 1140 + Math.floor(i / 2) * 120,
              height: 92,
              boxSizing: "border-box",
              border: `3px solid ${cor}`,
              borderRadius: 10,
              background: rgba(BG0, 0.85),
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 22px",
              fontFamily: MONO,
              fontSize: 46,
              color: cor,
              opacity: op * k,
              transform: `translateY(${(1 - k) * 24}px) scale(${!ok ? 1 + 0.05 * mata * Math.sin(f / 3) : 1})`,
              boxShadow: !ok ? `0 0 ${30 * mata}px ${rgba(VERM, 0.7)}` : "none",
            }}
          >
            <span>{t}</span>
            <span>{ok ? "✓" : f % 16 < 8 ? "?" : " "}</span>
          </div>
        );
      })}
    </>
  );
};

// 3 · o remédio contra infecções, depois em versão líquida
const Sulfa: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 312, 324), 1 - P(f, 488, 500));
  if (op <= 0) return null;
  const empurra = it(f, 368, 400, 0, 1, OUT);
  const vaiProFrasco = it(f, 452, 474, 0, 1);
  const px = 540,
    py = 860 + vaiProFrasco * 170;
  return (
    <Svg op={op}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + f / 60;
        const r = 220 + empurra * 340;
        return (
          <Microbio
            key={i}
            x={540 + Math.cos(a) * r}
            y={880 + Math.sin(a) * r * 0.9}
            r={22 + random(`m${i}`) * 10}
            cor={i % 2 ? LIMAO : VERM}
            f={f + i * 20}
            op={(1 - empurra) * P(f, 316 + i * 3, 330 + i * 3)}
          />
        );
      })}
      {empurra > 0 && empurra < 1 && (
        <circle
          cx={540}
          cy={880}
          r={120 + 300 * empurra}
          fill="none"
          stroke={NEON}
          strokeWidth={6}
          opacity={1 - empurra}
        />
      )}
      <g
        transform={`translate(${px} ${py}) rotate(${-30 + 30 * vaiProFrasco}) scale(${1 - 0.75 * vaiProFrasco})`}
        opacity={1 - P(f, 468, 476)}
      >
        <rect
          x={-130}
          y={-50}
          width={260}
          height={100}
          rx={50}
          fill={INK}
          stroke={NEON}
          strokeWidth={5}
        />
        <path d="M0 -50 L0 50" stroke={NEON} strokeWidth={4} />
        <rect
          x={-130}
          y={-50}
          width={130}
          height={100}
          rx={50}
          fill={rgba(NEON, 0.35)}
        />
      </g>
      <Frasco
        x={540}
        y={1080}
        s={1.3}
        nivel={0.8 * it(f, 462, 490, 0, 1, OUT)}
        op={P(f, 446, 458)}
      />
    </Svg>
  );
};

// 4 e 5 · o balão: pó + solvente doce + framboesa -> o solvente era veneno
const Balao: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 646, 658), 1 - P(f, 906, 918));
  if (op <= 0) return null;
  const x = 540 - 200 * it(f, 650, 690, 0, 1);
  const y = 990;
  const nivel = 0.62;
  const rosa = 1;
  const veneno = P(f, 851, 866);
  const pulso = veneno * (0.5 + 0.5 * Math.sin(f / 4));
  const corLiq =
    veneno > 0 ? mix(ROSA, VERM, veneno) : mix("#cfe9de", ROSA, rosa);
  const topo = y + 150 - 300 * nivel;
  return (
    <Svg op={op}>
      <defs>
        <clipPath id="elxBalao">
          <circle cx={x} cy={y} r={146} />
        </clipPath>
      </defs>
      {veneno > 0 && (
        <circle
          cx={x}
          cy={y}
          r={240}
          fill={VERM}
          opacity={0.12 + 0.12 * pulso}
        />
      )}
      <circle cx={x} cy={y} r={150} fill={rgba(NEON, 0.06)} />
      <rect
        x={x - 150}
        y={topo + Math.sin(f / 9) * 4}
        width={300}
        height={320}
        fill={corLiq}
        opacity={0.82}
        clipPath="url(#elxBalao)"
      />
      {/* pó assentado no fundo antes do solvente */}
      {false &&
        Array.from({ length: 22 }, (_, i) => {
          const at = 513 + i * 1.2;
          const t = it(f, at, at + 18, 0, 1);
          const dissolve = 1 - P(f, 548, 575);
          return (
            <circle
              key={i}
              cx={x - 20 + (random(`pp${i}`) - 0.5) * 60 * t + Math.sin(i) * 10}
              cy={700 + t * (y + 115 - 700) - random(`ph${i}`) * 18 * t}
              r={6}
              fill={INK}
              opacity={(t > 0 ? 1 : 0) * dissolve}
            />
          );
        })}
      {/* gotas de framboesa */}
      {[599, 606, 613].map((at, i) => {
        const t = it(f, at, at + 12, 0, 1, IN);
        return t > 0 && t < 1 ? (
          <ellipse
            key={i}
            cx={x + 10}
            cy={720 + t * (topo - 720)}
            rx={10}
            ry={14}
            fill={ROSA}
          />
        ) : null;
      })}
      <rect x={x - 38} y={720} width={76} height={150} fill={rgba(BG0, 0.6)} />
      <path
        d={`M${x - 38} 720 L${x - 38} 862 A150 150 0 1 0 ${x + 38} 862 L${x + 38} 720`}
        fill="none"
        stroke={veneno > 0 ? mix(NEON, VERM, veneno) : NEON}
        strokeWidth={6}
        strokeLinejoin="round"
        style={{
          filter: `drop-shadow(0 0 12px ${rgba(veneno > 0.5 ? VERM : NEON, 0.6)})`,
        }}
      />
      <rect
        x={x - 48}
        y={708}
        width={96}
        height={16}
        rx={6}
        fill={veneno > 0 ? VERM : NEON}
      />
      {/* bolhas */}
      {Array.from({ length: 6 }, (_, i) => {
        const t = (f / 50 + random(`b${i}`)) % 1;
        return f > 560 ? (
          <circle
            key={i}
            cx={x - 80 + random(`bx${i}`) * 160}
            cy={y + 130 - t * 260 * nivel}
            r={5}
            fill={INK}
            opacity={0.3 * tri(t, 0.5, 0.5)}
          />
        ) : null;
      })}
    </Svg>
  );
};

// molécula do dietilenoglicol: HO–C–C–O–C–C–OH, em zigue-zague
const Molecula: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 728, 740), 1 - P(f, 906, 918));
  if (op <= 0) return null;
  const veneno = P(f, 851, 866);
  const at: ["O" | "C", number][] = [
    ["O", 0],
    ["C", 1],
    ["C", 2],
    ["O", 3],
    ["C", 4],
    ["C", 5],
    ["O", 6],
  ];
  const pos = (i: number): [number, number] => [
    i % 2 ? 840 : 740,
    650 + i * 82,
  ];
  const gelo = it(f, 818, 834, 0, 1, OUT);
  return (
    <Svg op={op}>
      {at.slice(1).map((_, i) => {
        const [x1, y1] = pos(i),
          [x2, y2] = pos(i + 1);
        const k = P(f, 733 + i * 6, 742 + i * 6);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x1 + (x2 - x1) * k}
            y2={y1 + (y2 - y1) * k}
            stroke={INK}
            strokeOpacity={0.7}
            strokeWidth={8}
            strokeLinecap="round"
          />
        );
      })}
      {at.map(([el], i) => {
        const [x, y] = pos(i);
        const k = it(f, 730 + i * 6, 742 + i * 6, 0, 1, OUT);
        const base = el === "O" ? LIMAO : NEON;
        const cor = veneno > 0 ? mix(base, VERM, veneno) : base;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            <circle
              r={el === "O" ? 30 : 26}
              fill={cor}
              style={{ filter: `drop-shadow(0 0 14px ${cor})` }}
            />
            <text
              y={12}
              textAnchor="middle"
              fontFamily={SANS}
              fontWeight={900}
              fontSize={30}
              fill={BG0}
            >
              {el}
            </text>
          </g>
        );
      })}
      {/* floco de gelo: anticongelante */}
      {gelo > 0 && (
        <g
          transform={`translate(960 760) scale(${gelo}) rotate(${f})`}
          opacity={1 - veneno}
        >
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line
                x1={-46}
                y1={0}
                x2={46}
                y2={0}
                stroke="#9fe8ff"
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d="M30 0 L42 -12 M30 0 L42 12 M-30 0 L-42 -12 M-30 0 L-42 12"
                stroke="#9fe8ff"
                strokeWidth={5}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      )}
    </Svg>
  );
};

// 6 · quinze estados: 15 frascos saindo
const QuinzeFrascos: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 940, 952), 1 - P(f, 984, 996));
  if (op <= 0) return null;
  return (
    <Svg op={op}>
      {Array.from({ length: 15 }, (_, i) => {
        const c = i % 5,
          r = Math.floor(i / 5);
        const k = it(f, 950 + i * 2, 962 + i * 2, 0, 1, OUT);
        const x = 540 + (220 + c * 160 - 540) * k,
          y = 1180 + (1130 + r * 120 - 1180) * k;
        return <Frasco key={i} x={x} y={y} s={0.42 * k} nivel={0.7} />;
      })}
    </Svg>
  );
};

// 7 e 8 · no corpo: garganta, o xarope descendo, os rins (o dietilenoglicol ataca os rins)
const CAM: [number, number, number, number][] = [
  [1090, 0.74, 545, 1000],
  [1170, 0.8, 545, 980],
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
const DESCE = "M540 610 L540 700 C 542 790, 552 860, 580 920";
const RIM_E = "M590 1050 C 560 1070, 520 1080, 470 1080";
const RIM_D = "M610 1050 C 640 1062, 660 1072, 690 1080";
const CamadaVeneno: React.FC<{ f: number }> = ({ f }) => {
  const garganta = 0;
  const desce = it(f, 1098, 1122, 0, 1);
  const rins = it(f, 1122, 1148, 0, 1);
  const pulso = 0.6 + 0.4 * Math.sin(f / 5);
  return (
    <svg width={W} height={1920} style={{ position: "absolute" }}>
      <defs>
        <filter id="elxBrilho" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* rins, atrás do estômago */}
      {[470, 690].map((x, i) => (
        <path
          key={i}
          d={
            i
              ? `M${x} 1040 C ${x + 50} 1040, ${x + 50} 1130, ${x} 1130 C ${x - 18} 1130, ${x - 8} 1095, ${x - 20} 1085 C ${x - 8} 1075, ${x - 18} 1040, ${x} 1040 Z`
              : `M${x} 1040 C ${x - 50} 1040, ${x - 50} 1130, ${x} 1130 C ${x + 18} 1130, ${x + 8} 1095, ${x + 20} 1085 C ${x + 8} 1075, ${x + 18} 1040, ${x} 1040 Z`
          }
          fill={rins > 0 ? mix("#2c7a62", VERM, rins) : "#2c7a62"}
          stroke={rins > 0.3 ? VERM : rgba(NEON, 0.45)}
          strokeWidth={3 + 3 * rins}
          filter={rins > 0 ? "url(#elxBrilho)" : undefined}
          opacity={0.92}
        />
      ))}
      {/* garganta inflamada */}
      {garganta > 0 && (
        <>
          <circle
            cx={540}
            cy={690}
            r={46 + 6 * Math.sin(f / 4)}
            fill={rgba(LIMAO, 0.2)}
            stroke={LIMAO}
            strokeWidth={5}
            opacity={garganta}
            filter="url(#elxBrilho)"
          />
        </>
      )}
      {/* o xarope descendo, rosa */}
      <path
        d={DESCE}
        fill="none"
        stroke={rgba(ROSA, 0.15)}
        strokeWidth={10}
        strokeLinecap="round"
      />
      {desce > 0 && (
        <path
          d={DESCE}
          fill="none"
          stroke={rins > 0 ? mix(ROSA, VERM, rins) : ROSA}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={340}
          strokeDashoffset={340 * (1 - desce)}
          filter="url(#elxBrilho)"
        />
      )}
      {rins > 0 &&
        [RIM_E, RIM_D].map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={VERM}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={160}
            strokeDashoffset={160 * (1 - rins)}
            filter="url(#elxBrilho)"
            opacity={pulso}
          />
        ))}
      {desce >= 1 &&
        [0, 1].map((i) => {
          const t = (f / 30 + i / 2) % 1;
          return (
            <path
              key={i}
              d={DESCE}
              fill="none"
              stroke="#ffe3ee"
              strokeWidth={14}
              strokeLinecap="round"
              strokeDasharray="16 400"
              strokeDashoffset={-t * 340}
              filter="url(#elxBrilho)"
              opacity={tri(t, 0.5, 0.5)}
            />
          );
        })}
    </svg>
  );
};

// 9 · de porta em porta
const Portas: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 1172, 1184), 1 - P(f, 1308, 1320));
  if (op <= 0) return null;
  const xs = [190, 420, 660, 890];
  const lx = it(f, 1190, 1300, 90, 990);
  const crate = 1270;
  return (
    <Svg op={op}>
      {/* rua */}
      <line
        x1={60}
        y1={1080}
        x2={1020}
        y2={1080}
        stroke={rgba(NEON, 0.35)}
        strokeWidth={4}
      />
      {xs.map((x, i) => {
        const at = 1200 + i * 30;
        const aceso = P(f, at, at + 8);
        const voa = it(f, at + 6, at + 26, 0, 1);
        return (
          <g key={i}>
            <path
              d={`M${x - 85} 1080 L${x - 85} 930 L${x} 860 L${x + 85} 930 L${x + 85} 1080 Z`}
              fill={rgba(BG0, 0.9)}
              stroke={aceso ? NEON : rgba(NEON, 0.4)}
              strokeWidth={4}
              strokeLinejoin="round"
              style={{
                filter: aceso
                  ? `drop-shadow(0 0 12px ${rgba(NEON, 0.6)})`
                  : "none",
              }}
            />
            <rect
              x={x - 26}
              y={1000}
              width={52}
              height={80}
              fill={aceso ? rgba(LIMAO, 0.5 * aceso) : rgba(NEON, 0.08)}
              stroke={rgba(NEON, 0.6)}
              strokeWidth={3}
            />
            <rect
              x={x - 60}
              y={950}
              width={30}
              height={30}
              fill={rgba(NEON, 0.12)}
              stroke={rgba(NEON, 0.5)}
              strokeWidth={2}
            />
            <rect
              x={x + 30}
              y={950}
              width={30}
              height={30}
              fill={rgba(NEON, 0.12)}
              stroke={rgba(NEON, 0.5)}
              strokeWidth={2}
            />
            {voa > 0 && voa < 1 && (
              <Frasco
                x={x + (540 - x) * voa}
                y={
                  1040 +
                  (crate - 40 - 1040) * voa -
                  Math.sin(voa * Math.PI) * 120
                }
                s={0.3}
              />
            )}
            {voa >= 1 && <Frasco x={470 + i * 46} y={crate - 30} s={0.28} />}
          </g>
        );
      })}
      {/* facho da lanterna do fiscal */}
      <path
        d={`M${lx} 1180 L${lx - 70} 1000 L${lx + 70} 1000 Z`}
        fill={LIMAO}
        opacity={0.18}
      />
      <circle
        cx={lx}
        cy={1180}
        r={14}
        fill={LIMAO}
        style={{ filter: `drop-shadow(0 0 16px ${LIMAO})` }}
      />
      {/* caixa dos frascos recolhidos */}
      <rect
        x={420}
        y={crate - 20}
        width={240}
        height={90}
        rx={8}
        fill={rgba(BG0, 0.95)}
        stroke={NEON}
        strokeWidth={4}
      />
      <text
        x={540}
        y={crate + 40}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize={34}
        fill={NEON}
      >
        RECOLHIDOS
      </text>
    </Svg>
  );
};

// 10 · nenhuma lei exigia teste de segurança
const Documento: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 1324, 1336), 1 - P(f, 1450, 1462));
  if (op <= 0) return null;
  const k = it(f, 1324, 1340, 0, 1, OUT);
  const carimbo = it(f, 1433, 1441, 0, 1, OUT);
  return (
    <div
      style={{
        position: "absolute",
        left: 170,
        top: 640,
        width: 740,
        height: 620,
        opacity: op,
        transform: `translateY(${(1 - k) * 40}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 16,
          border: `4px solid ${NEON}`,
          background: rgba(BG0, 0.92),
          boxShadow: `0 0 40px ${rgba(NEON, 0.25)}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 40,
          width: "100%",
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 48,
          color: NEON,
        }}
      >
        LEI DA ÉPOCA · EUA
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 60,
            top: 140 + i * 50,
            width: 620 - i * 90,
            height: 14,
            borderRadius: 7,
            background: rgba(MINT, 0.3),
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 330,
          display: "flex",
          alignItems: "center",
          gap: 26,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 50,
          color: INK,
          opacity: P(f, 1410, 1420),
        }}
      >
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: 8,
            border: `5px solid ${f >= 1433 ? VERM : INK}`,
            opacity: f % 20 < 12 || f >= 1433 ? 1 : 0.3,
          }}
        />
        teste de segurança
      </div>
      {carimbo > 0 && (
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 440,
            padding: "10px 30px",
            border: `7px solid ${VERM}`,
            borderRadius: 10,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 70,
            color: VERM,
            transform: `rotate(-8deg) scale(${2 - carimbo})`,
            opacity: carimbo,
            textShadow: `0 0 20px ${rgba(VERM, 0.5)}`,
          }}
        >
          NÃO EXIGIA
        </div>
      )}
    </div>
  );
};

// 12 · a lei de 1938: o caminho aceso remédio novo -> prova -> venda
const CaminhoLei: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 1740, 1752), 1 - P(f, 1888, 1900));
  if (op <= 0) return null;
  const nos: [string, number, number, string][] = [
    ["REMÉDIO NOVO", 1780, 700, INK],
    ["PROVA QUE É SEGURO", 1811, 950, NEON],
    ["SÓ ENTÃO, A VENDA", 1866, 1200, LIMAO],
  ];
  const l1 = it(f, 1795, 1815, 0, 1),
    l2 = it(f, 1840, 1870, 0, 1);
  const cheio = f > 1872;
  return (
    <>
      <Svg op={op}>
        {[
          [770, 880, l1],
          [1020, 1130, l2],
        ].map(([a, b, k], i) => (
          <g key={i}>
            <line
              x1={540}
              y1={a}
              x2={540}
              y2={b}
              stroke={rgba(NEON, 0.15)}
              strokeWidth={10}
              strokeLinecap="round"
            />
            {k > 0 && (
              <line
                x1={540}
                y1={a}
                x2={540}
                y2={a + (b - a) * k}
                stroke={NEON}
                strokeWidth={10}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 12px ${NEON})` }}
              />
            )}
            {cheio &&
              [0, 1].map((j) => {
                const t = (f / 24 + j / 2) % 1;
                return (
                  <circle
                    key={j}
                    cx={540}
                    cy={a + (b - a) * t}
                    r={9}
                    fill="#eafff3"
                    opacity={tri(t, 0.5, 0.5)}
                  />
                );
              })}
          </g>
        ))}
      </Svg>
      {nos.map(([t, at, y, cor]) => {
        const k = it(f, at - 4, at + 8, 0, 1, OUT);
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              top: y - 60,
              left: 120,
              width: 840,
              height: 120,
              boxSizing: "border-box",
              border: `4px solid ${cor}`,
              borderRadius: 999,
              background: rgba(BG0, 0.92),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 52,
              color: cor,
              opacity: op * k,
              transform: `scale(${0.85 + 0.15 * k})`,
              boxShadow: `0 0 30px ${rgba(cor, 0.3)}`,
            }}
          >
            {t}
          </div>
        );
      })}
    </>
  );
};

// cenas do boneco de palito (o filme B3 renderizado sem legenda e sem acabamento de TV),
// fundidas no fundo do Modelo 10: o cinza-escuro some (contraste + screen) e o traço ganha brilho neon
const TRECHOS_BONECO: [number, number][] = [
  [209, 646],
  [998, 1095],
  [1169, 1321],
];
const Boneco: React.FC<{ f: number }> = ({ f }) => (
  <>
    {TRECHOS_BONECO.map(([a, b]) => (
      <Sequence key={a} from={a} durationInFrames={b - a} layout="none">
        <AbsoluteFill style={{ opacity: Math.min(P(f, a, a + 8), 1 - P(f, b - 8, b)), mixBlendMode: "screen" }}>
          <OffthreadVideo
            src={staticFile("elixirCorpo/boneco.mp4")}
            trimBefore={a}
            muted
            style={{
              position: "absolute",
              left: 146,
              top: 400,
              width: 788,
              height: 1401,
              filter: "contrast(1.17)",
            }}
          />
        </AbsoluteFill>
      </Sequence>
    ))}
  </>
);

// 12 · 1938: o martelo bate e o ano acende
const Martelo: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 1650, 1662), 1 - P(f, 1730, 1742));
  if (op <= 0) return null;
  const bate = it(f, 1660, 1670, 0, 1, IN);
  const volta = it(f, 1672, 1690, 0, 1, OUT);
  const ang = 22 - 62 * bate + 12 * volta * (1 - P(f, 1690, 1702));
  const imp = P(f, 1670, 1700);
  const ano = it(f, 1670, 1682, 0, 1, OUT);
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 600,
          width: W,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 240,
          lineHeight: 1,
          color: LIMAO,
          opacity: op * ano,
          transform: `scale(${0.7 + 0.3 * ano})`,
          textShadow: `0 0 60px ${rgba(LIMAO, 0.45)}`,
        }}
      >
        1938
      </div>
      <Svg op={op}>
        {imp > 0 && imp < 1 &&
          [0, 1].map((i) => (
            <ellipse key={i} cx={540} cy={1235} rx={90 + 260 * imp + i * 50} ry={22 + 60 * imp + i * 12} fill="none" stroke={NEON} strokeWidth={5} opacity={(1 - imp) * (1 - 0.4 * i)} />
          ))}
        <rect x={400} y={1235} width={280} height={60} rx={10} fill={rgba(BG0, 0.9)} stroke={NEON} strokeWidth={5} />
        <g transform={`translate(760 1000) rotate(${ang})`}>
          <rect x={-260} y={-14} width={250} height={28} rx={12} fill={INK} />
          <rect x={-330} y={-60} width={110} height={120} rx={14} fill={INK} stroke={NEON} strokeWidth={5} style={{ filter: `drop-shadow(0 0 14px ${rgba(NEON, 0.6)})` }} />
        </g>
      </Svg>
    </>
  );
};

// 11 · punida só pelo nome: o carimbo de multa, o nome no rótulo, a regra do elixir e o 0% de álcool
const ElixirNome: React.FC<{ f: number }> = ({ f }) => {
  const op = Math.min(P(f, 1466, 1478), 1 - P(f, 1638, 1650));
  if (op <= 0) return null;
  const carimbo = it(f, 1486, 1494, 0, 1, IN);
  const moeda = it(f, 1505, 1518, 0, 1, IN);
  const pulo = f > 1518 ? Math.abs(Math.sin((f - 1518) / 4)) * 18 * Math.max(0, 1 - (f - 1518) / 16) : 0;
  const nome = P(f, 1549, 1561);
  const errado = P(f, 1618, 1628);
  const card = (at: number, cor: string, top: number, children: React.ReactNode) => {
    const k = it(f, at, at + 10, 0, 1, OUT);
    return (
      <div
        style={{
          position: "absolute",
          left: 540,
          width: 470,
          top,
          boxSizing: "border-box",
          padding: "18px 24px",
          borderRadius: 18,
          border: `3px solid ${cor}`,
          background: rgba(BG0, 0.92),
          boxShadow: `0 0 30px ${rgba(cor, 0.25)}`,
          opacity: op * k,
          transform: `translateX(${(1 - k) * 40}px)`,
        }}
      >
        {children}
      </div>
    );
  };
  const rot: React.CSSProperties = { fontFamily: MONO, fontSize: 30, color: MINT, letterSpacing: 1 };
  const big: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, fontSize: 52, lineHeight: 1.1, color: INK };
  return (
    <>
      <Svg op={op}>
        <Frasco x={290} y={990} s={1.75} rotulo="ELIXIR" brilho={nome} borda={errado > 0 ? mix(NEON, VERM, errado) : NEON} />
        {moeda > 0 && (
          <g transform={`translate(${430} ${760 + 470 * moeda - pulo})`}>
            <circle r={34} fill={LIMAO} stroke="#b9a414" strokeWidth={5} />
            <text y={13} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={38} fill={BG0}>$</text>
          </g>
        )}
      </Svg>
      {carimbo > 0 && (
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 1060,
            padding: "6px 22px",
            border: `6px solid ${VERM}`,
            borderRadius: 10,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 62,
            color: VERM,
            background: rgba(BG0, 0.6),
            opacity: op * Math.min(1, carimbo * 2),
            transform: `rotate(-10deg) scale(${2.2 - 1.2 * carimbo})`,
            textShadow: `0 0 18px ${rgba(VERM, 0.5)}`,
          }}
        >
          MULTA
        </div>
      )}
      {card(1549, NEON, 700, (
        <>
          <div style={rot}>NOME NO RÓTULO</div>
          <div style={{ ...big, fontFamily: SERIF, color: NEON }}>“ELIXIR”</div>
        </>
      ))}
      {card(1589, LIMAO, 880, (
        <>
          <div style={rot}>A REGRA DA ÉPOCA</div>
          <div style={big}>
            elixir tem que ter <span style={{ color: LIMAO }}>álcool</span>
          </div>
        </>
      ))}
      {card(1618, VERM, 1110, (
        <>
          <div style={rot}>NESSE XAROPE</div>
          <div style={{ ...big, color: VERM }}>0% álcool ✗</div>
        </>
      ))}
    </>
  );
};

// 13 · cartão "Manda" com altura que cabe o texto
const Manda: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.min(it(f, 1899, 1911, 0, 1, OUT), 1 - P(f, ME_SIGA - 8, ME_SIGA));
  if (k <= 0 || f < 1899) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        width: 880,
        top: 800,
        boxSizing: "border-box",
        padding: "36px 44px",
        display: "flex",
        alignItems: "center",
        gap: 34,
        borderRadius: 26,
        border: `3px solid ${NEON}`,
        background: rgba(BG0, 0.9),
        boxShadow: `0 0 40px ${rgba(NEON, 0.25)}`,
        opacity: k,
        transform: `translateY(${(1 - k) * 30}px)`,
      }}
    >
      <svg width={90} height={90} viewBox="0 0 24 24" style={{ flexShrink: 0, transform: `translate(${4 * Math.sin(f / 8)}px, ${-4 * Math.sin(f / 8)}px)` }}>
        <path d="M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 Z" fill="none" stroke={NEON} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, lineHeight: 1.15, color: INK }}>
        Manda <span style={{ color: NEON }}>pra quem acha que remédio nasce pronto</span>
      </div>
    </div>
  );
};

export const VideoElixirCorpo: React.FC = () => {
  const f = useCurrentFrame();
  const corpoOp = Math.min(P(f, 1092, 1104), 1 - P(f, 1158, 1170));
  const [rx, ry] = naTela(f, [690, 1085]);
  const [ex, ey] = [540 - 200 * it(f, 650, 690, 0, 1), 990];
  const naNarracao = f < ME_SIGA;
  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo10 f={f} grade={naNarracao ? 1 - 0.6 * corpoOp : 0.4} />

      {/* 1 · gancho (0–208) */}
      <Titulo10
        f={f}
        at={2}
        ate={126}
        partes={[["XAROPE "], ["TESTADO", NEON]]}
        sub="no sabor, na cor e no cheiro"
      />
      <Titulo10
        f={f}
        at={128}
        ate={206}
        partes={[["SÓ FALTOU "], ["UM TESTE", VERM]]}
      />
      <Gancho f={f} />

      {/* 2 a 4 · cenas do boneco: EUA 1937, o remédio, a receita */}
      <Boneco f={f} />
      <Titulo10
        f={f}
        at={312}
        ate={314}
        partes={[["UMA "], ["EMPRESA", NEON], [" QUERIA VENDER"]]}
        size={68}
      />

      {/* 3 · sulfanilamida (312–500) */}
      <Titulo10
        f={f}
        at={312}
        ate={410}
        partes={[["UM REMÉDIO "], ["CONTRA INFECÇÕES", NEON]]}
      />
      <Titulo10
        f={f}
        at={412}
        ate={498}
        partes={[["SULFANILAMIDA", NEON]]}
        sub="em versão líquida"
      />

      {/* 4 · a receita (500–645) */}
      <Titulo10
        f={f}
        at={502}
        ate={644}
        partes={[["A "], ["RECEITA", NEON]]}
        sub="pó + solvente doce + framboesa"
      />
      <Balao f={f} />

      {/* 5 · o solvente era veneno (646–918) */}
      <Titulo10
        f={f}
        at={646}
        ate={724}
        partes={[["O PROBLEMA: O "], ["SOLVENTE", LIMAO]]}
      />
      <Titulo10
        f={f}
        at={726}
        ate={848}
        partes={[["DIETILENOGLICOL", LIMAO]]}
        size={70}
        sub="usado como anticongelante"
      />
      <Titulo10
        f={f}
        at={851}
        ate={916}
        partes={[["É UM "], ["VENENO", VERM]]}
      />
      <Etiqueta10
        f={f}
        at={691}
        ate={724}
        texto="solvente"
        px={ex + 40}
        py={ey + 60}
        lx={ex + 160}
        ly={ey + 250}
        cor={LIMAO}
      />
      <Molecula f={f} />
      <Etiqueta10
        f={f}
        at={820}
        ate={848}
        texto="anticongelante"
        px={930}
        py={790}
        lx={900}
        ly={1250}
        cor="#9fe8ff"
      />

      {/* 6 · quinze estados (919–996) */}
      <Numero10 f={f} at={920} ate={996} numero="15" texto="estados" y={560} />
      <QuinzeFrascos f={f} />

      {/* 7 e 8 · no corpo (998–1168) */}
      {corpoOp > 0 && (
        <Camera f={f} chaves={CAM}>
          <Corpo f={f} opacity={corpoOp} caminho={0} />
          <AbsoluteFill style={{ opacity: corpoOp }}>
            <CamadaVeneno f={f} />
          </AbsoluteFill>
        </Camera>
      )}
      <Titulo10
        f={f}
        at={1000}
        ate={1094}
        partes={[["MUITOS ERAM "], ["CRIANÇAS", LIMAO]]}
        sub="com dor de garganta"
      />
      <Titulo10
        f={f}
        at={1096}
        ate={1166}
        partes={[["MAIS DE "], ["100 MORTES", VERM]]}
      />
      <Etiqueta10
        f={f}
        at={1130}
        ate={1164}
        texto="rins"
        px={rx}
        py={ry}
        lx={rx + 60}
        ly={ry + 200}
        cor={VERM}
      />

      {/* 9 · de porta em porta (1169–1320) */}
      <Titulo10
        f={f}
        at={1170}
        ate={1318}
        partes={[["DE "], ["PORTA EM PORTA", NEON]]}
        sub="quase todos os fiscais do governo"
      />

      {/* 10 · nenhuma lei (1321–1462) */}
      <Titulo10
        f={f}
        at={1322}
        ate={1460}
        partes={[["O "], ["ABSURDO", LIMAO]]}
      />
      <Documento f={f} />

      {/* 11 · punida só pelo nome (1463–1632) */}
      <Titulo10
        f={f}
        at={1464}
        ate={1648}
        partes={[["PUNIDA SÓ "], ["PELO NOME", LIMAO]]}
      />

      {/* 12 · a lei de 1938 (1634–1898) */}
      <Titulo10
        f={f}
        at={1650}
        ate={1896}
        partes={[["A LEI "], ["NOVA", NEON]]}
        sub="a regra até hoje"
      />
      <ElixirNome f={f} />
      <Martelo f={f} />
      <CaminhoLei f={f} />

      {/* 13 · manda (1899–1972) */}
      <Manda f={f} />

      {naNarracao && f < 1899 && <Legenda10 f={f} frases={FRASES} chaves={CHAVES} />}

      {/* 14 · me siga com o logo */}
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

      {/* 15 · tela final */}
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
                        DURATION_ELIXIR_CORPO - 8,
                        DURATION_ELIXIR_CORPO,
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

      <Audio src={staticFile("elixirCorpo/narracao_limpa.mp3")} />
      <Sequence
        from={FINAL + 2}
        durationInFrames={DURATION_ELIXIR_CORPO - FINAL - 2}
      >
        <Audio
          src={staticFile(
            "sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav",
          )}
          volume={0.7}
        />
      </Sequence>
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={i} from={x} durationInFrames={120}>
          <Audio
            src={staticFile(sfxSrc(nome))}
            volume={nome === "tique" ? vol * 0.7 : vol}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// capa 1080×1920 — tudo importante entre y≈300 e y≈1620 (recorte 3:4 do TikTok/Instagram)
export const CapaElixirCorpo: React.FC = () => (
  <AbsoluteFill style={{ background: BG0 }}>
    <Fundo10 f={40} grade={0.6} />
    <svg width={W} height={1920} style={{ position: "absolute" }}>
      <circle cx={540} cy={1080} r={330} fill={VERM} opacity={0.1} />
      <Frasco x={540} y={1090} s={2.3} rotulo="ELIXIR" borda={VERM} brilho={1} />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 150,
        top: 1200,
        padding: "8px 28px",
        border: `7px solid ${VERM}`,
        borderRadius: 12,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 72,
        color: VERM,
        background: rgba(BG0, 0.7),
        transform: "rotate(-9deg)",
        textShadow: `0 0 20px ${rgba(VERM, 0.5)}`,
      }}
    >
      VENENO
    </div>
    <div
      style={{
        position: "absolute",
        top: 320,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        color: INK,
        lineHeight: 1.02,
        letterSpacing: -2,
      }}
    >
      <div style={{ fontSize: 96 }}>O XAROPE QUE</div>
      <div style={{ fontSize: 118, color: VERM, textShadow: `0 0 30px ${rgba(VERM, 0.5)}` }}>MATOU +100</div>
      <div style={{ fontSize: 96 }}>
        E MUDOU A <span style={{ color: NEON, textShadow: `0 0 30px ${rgba(NEON, 0.5)}` }}>LEI</span>
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        top: 1500,
        width: W,
        textAlign: "center",
        fontFamily: MONO,
        fontSize: 54,
        color: LIMAO,
        letterSpacing: 2,
      }}
    >
      EUA · 1937
    </div>
  </AbsoluteFill>
);
