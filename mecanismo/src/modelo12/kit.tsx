// Modelo 12 · "HUD Neon — 1 objeto por frase" (engenharia reversa de 12/12/2026).
// Peças principais:
//  - Fundo12: azul-petróleo profundo (#031015 -> #082a30), grade técnica sutil, poeira estelar e vinheta
//  - CabecalhoHud12: linha discreta opcional acima do objeto (status mono com ponto pulsando ou pergunta curta)
//  - EtiquetaHud12: pílulas técnicas (cheia verde neon, contorno ciano, alerta ouro, erro vermelho)
//  - Mira12 / Estrela12: colchetes de travamento de alvo [ • ] e explosão radial de linhas finas no pico
//  - Radar12, Alvo12, Funil12, GraficoPico12, Balanca12, CartaoContador12: instrumentos-metáfora vetoriais
//  - TransicaoScan12: riscos horizontais de velocidade + clarão rápido (~10 quadros) entre cenas
//  - LegendaHud12: logo abaixo do objeto (y≈1155), 2 a 3 palavras em CAIXA ALTA pesada, karaokê de 3 cores
//  - FinaisPadrao12: encerramento "ME SIGA" com logo + "Consulte um profissional de saúde para orientações."
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { SANS, SERIF } from "../fonts";
import { H, IN, OUT, P, SNAP, W, it, rgba, tri } from "../lib";

export const COR12 = {
  BG0: "#031015",
  BG1: "#082a30",
  PAINEL: "#061d23",
  CIANO: "#48dce8",
  NEON: "#42ffa1",
  OURO: "#f6c945",
  VERM: "#ff5268",
  BRANCO: "#f4fbf9",
  CINZA: "#5c7378",
  MINT: "#8ec7c2",
};

export const MONO12 = "VTThreeTwoThree, monospace";

// ---------------- 1. Fundo: petróleo escuro, halo ciano-esmeralda, grade fina e estrelas ----------------
export const Fundo12: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: COR12.BG0 }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 920px 980px at 50% 39%, ${COR12.BG1} 0%, ${rgba(COR12.BG0, 0)} 72%)`,
      }}
    />
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.22 }}>
      {Array.from({ length: 13 }, (_, i) => (
        <line
          key={`gx${i}`}
          x1={i * 90}
          y1={0}
          x2={i * 90}
          y2={H}
          stroke={COR12.CIANO}
          strokeOpacity={0.14}
          strokeWidth={1}
        />
      ))}
      {Array.from({ length: 22 }, (_, i) => (
        <line
          key={`gy${i}`}
          x1={0}
          y1={i * 90}
          x2={W}
          y2={i * 90}
          stroke={COR12.CIANO}
          strokeOpacity={0.14}
          strokeWidth={1}
        />
      ))}
    </svg>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: 85 }, (_, i) => {
        const x0 = random(`m12x${i}`) * W;
        const y0 = random(`m12y${i}`) * H;
        const sp = 0.12 + random(`m12s${i}`) * 0.32;
        const y = (((y0 - f * sp) % H) + H) % H;
        const r = 1.1 + random(`m12r${i}`) * 2.3;
        const pisca = 0.18 + 0.22 * Math.sin(f / (14 + (i % 9)) + i);
        return (
          <circle
            key={i}
            cx={x0 + Math.sin(f / 50 + i) * 5}
            cy={y}
            r={r}
            fill={i % 3 === 0 ? COR12.NEON : COR12.CIANO}
            opacity={pisca}
          />
        );
      })}
    </svg>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 900px 1320px at 50% 44%, transparent 56%, ${rgba("#000000", 0.52)} 100%)`,
      }}
    />
  </AbsoluteFill>
);

// ---------------- 2. Cabeçalho discreto acima do objeto (sem título gigante) ----------------
export const CabecalhoHud12: React.FC<{
  f: number;
  at: number;
  ate: number;
  texto: string;
  destaque?: string;
  modo?: "mono" | "pergunta";
  y?: number;
}> = ({ f, at, ate, texto, destaque, modo = "mono", y = 225 }) => {
  const k = Math.min(it(f, at, at + 10, 0, 1, OUT), 1 - P(f, ate - 8, ate));
  if (k <= 0) return null;
  if (modo === "mono") {
    return (
      <div
        style={{
          position: "absolute",
          top: y,
          left: 80,
          right: 80,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 14,
          opacity: k,
          transform: `translateY(${(1 - k) * 14}px)`,
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: COR12.NEON,
            boxShadow: `0 0 16px ${COR12.NEON}`,
            opacity: 0.55 + 0.45 * Math.sin(f / 4),
          }}
        />
        <span
          style={{
            fontFamily: MONO12,
            fontSize: 38,
            letterSpacing: 5,
            color: COR12.CIANO,
            textTransform: "uppercase",
          }}
        >
          {texto}
        </span>
      </div>
    );
  }
  return (
    <div
      style={{
        position: "absolute",
        top: y - 10,
        left: 70,
        right: 70,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 48,
        letterSpacing: -1,
        color: COR12.BRANCO,
        opacity: k,
        transform: `translateY(${(1 - k) * 16}px)`,
      }}
    >
      {texto}{" "}
      {destaque && (
        <span
          style={{
            color: COR12.NEON,
            textShadow: `0 0 24px ${rgba(COR12.NEON, 0.5)}`,
          }}
        >
          {destaque}
        </span>
      )}
    </div>
  );
};

// ---------------- 3. Pílulas / Etiquetas HUD ----------------
export type VarianteHud12 = "cheia" | "ciano" | "neon" | "ouro" | "verm";
export const EtiquetaHud12: React.FC<{
  f: number;
  at: number;
  ate?: number;
  x: number;
  y: number;
  texto: string;
  variante?: VarianteHud12;
  size?: number;
  rot?: number;
  riscado?: number; // 0..1 linha vermelha cortando o texto
}> = ({
  f,
  at,
  ate = Infinity,
  x,
  y,
  texto,
  variante = "ciano",
  size = 34,
  rot = 0,
  riscado = 0,
}) => {
  const out = Number.isFinite(ate) ? 1 - P(f, ate - 7, ate) : 1;
  const k = Math.min(it(f, at, at + 9, 0, 1, OUT), out);
  if (k <= 0) return null;
  const sc = 0.78 + 0.22 * SNAP(k);
  const cfg = {
    cheia: {
      bg: COR12.NEON,
      borda: COR12.NEON,
      cor: COR12.BG0,
      sombra: rgba(COR12.NEON, 0.45),
    },
    ciano: {
      bg: rgba(COR12.PAINEL, 0.9),
      borda: COR12.CIANO,
      cor: COR12.BRANCO,
      sombra: rgba(COR12.CIANO, 0.25),
    },
    neon: {
      bg: rgba(COR12.PAINEL, 0.92),
      borda: COR12.NEON,
      cor: COR12.NEON,
      sombra: rgba(COR12.NEON, 0.28),
    },
    ouro: {
      bg: rgba(COR12.PAINEL, 0.92),
      borda: COR12.OURO,
      cor: COR12.OURO,
      sombra: rgba(COR12.OURO, 0.28),
    },
    verm: {
      bg: rgba(COR12.PAINEL, 0.92),
      borda: COR12.VERM,
      cor: COR12.VERM,
      sombra: rgba(COR12.VERM, 0.35),
    },
  }[variante];

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${sc}) rotate(${rot}deg)`,
        opacity: k,
        padding: "10px 24px",
        borderRadius: 14,
        background: cfg.bg,
        border: `2.5px solid ${cfg.borda}`,
        boxShadow: `0 0 24px ${cfg.sombra}`,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 0.5,
        color: cfg.cor,
        whiteSpace: "nowrap",
      }}
    >
      {texto}
      {riscado > 0 && (
        <div
          style={{
            position: "absolute",
            left: "6%",
            top: "50%",
            width: `${88 * riscado}%`,
            height: 5,
            background: COR12.VERM,
            borderRadius: 4,
            transform: "translateY(-50%) rotate(-6deg)",
            boxShadow: `0 0 14px ${COR12.VERM}`,
          }}
        />
      )}
    </div>
  );
};

// ---------------- 4. Mira de travamento [ • ] e Estrela de pico (*) ----------------
export const Mira12: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  cor?: string;
  f: number;
  k?: number;
}> = ({ cx, cy, r = 56, cor = COR12.NEON, f, k = 1 }) => {
  if (k <= 0) return null;
  const s = r + 4 * Math.sin(f / 5);
  const c = 18;
  return (
    <g opacity={k}>
      <circle cx={cx} cy={cy} r={s * 1.15} fill={rgba(cor, 0.14)} />
      <circle cx={cx} cy={cy} r={s * 0.72} fill={rgba(cor, 0.25)} />
      <circle
        cx={cx}
        cy={cy}
        r={14}
        fill={COR12.BRANCO}
        style={{ filter: `drop-shadow(0 0 16px ${cor})` }}
      />
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([dx, dy], i) => (
        <path
          key={i}
          d={`M ${cx + dx * (s - c)} ${cy + dy * s} L ${cx + dx * s} ${cy + dy * s} L ${cx + dx * s} ${cy + dy * (s - c)}`}
          fill="none"
          stroke={cor}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

export const Estrela12: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  cor?: string;
  k: number;
}> = ({ cx, cy, r = 68, cor = COR12.NEON, k }) => {
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <circle cx={cx} cy={cy} r={r * 0.65 * k} fill={rgba(cor, 0.28)} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r1 = 12;
        const r2 = (i % 2 === 0 ? r : r * 0.62) * k;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * r1}
            y1={cy + Math.sin(a) * r1}
            x2={cx + Math.cos(a) * r2}
            y2={cy + Math.sin(a) * r2}
            stroke={i % 2 === 0 ? COR12.BRANCO : cor}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

// ---------------- 5. Transição com riscos horizontais de velocidade ----------------
export const TransicaoScan12: React.FC<{ f: number; cortes: number[] }> = ({
  f,
  cortes,
}) => {
  const ativo = cortes.find((c) => Math.abs(f - c) <= 6);
  if (ativo === undefined) return null;
  const k = tri(f, ativo, 6);
  const dir = f < ativo ? -1 : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: COR12.CIANO, opacity: 0.12 * k }} />
      <svg width={W} height={H} style={{ position: "absolute", opacity: k }}>
        {Array.from({ length: 20 }, (_, i) => {
          const y = 140 + i * 82 + random(`tsy${ativo}_${i}`) * 26;
          const w = 360 + random(`tsw${ativo}_${i}`) * 680;
          const x =
            (W - w) / 2 + dir * (1 - k) * 260 * (random(`tsd${i}`) - 0.3);
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={i % 4 === 0 ? 5 : 2}
              rx={2}
              fill={i % 3 === 0 ? COR12.NEON : COR12.CIANO}
              opacity={0.35 + 0.55 * random(`tso${i}`)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 6. Legenda Karaokê no meio-baixo (2–3 palavras, CAIXA ALTA, 3 cores) ----------------
export type FraseHud12 = {
  ini: number;
  fim: number;
  w: { t: string; f: number }[];
};

export const frasesHud12 = (
  palavras: { w: string; f: number }[],
  ateQuadro: number,
  maxPalavras = 3,
): FraseHud12[] => {
  const out: FraseHud12[] = [];
  let cur: { t: string; f: number }[] = [];
  const ws = palavras.filter((x) => x.f < ateQuadro);
  ws.forEach((p, i) => {
    cur.push({ t: p.w, f: p.f });
    const pontuacao = /[.,?:;!]$/.test(p.w);
    const curta = p.w.length <= 2 && cur.length < maxPalavras;
    if (
      !curta &&
      (pontuacao || cur.length >= maxPalavras || i === ws.length - 1)
    ) {
      out.push({ ini: cur[0].f, fim: 0, w: cur });
      cur = [];
    } else if (i === ws.length - 1 && cur.length) {
      out.push({ ini: cur[0].f, fim: 0, w: cur });
      cur = [];
    }
  });
  out.forEach((o, i) => {
    const ult = o.w[o.w.length - 1].f;
    o.fim = Math.min(out[i + 1]?.ini ?? ult + 26, ult + 28);
  });
  return out;
};

export const LegendaHud12: React.FC<{
  f: number;
  frases: FraseHud12[];
  chaves?: string[];
  y?: number;
  // margens laterais; à direita, 190 deixa livre a coluna de ícones do TikTok
  margemEsq?: number;
  margemDir?: number;
}> = ({ f, frases, chaves = [], y = 1155, margemEsq = 50, margemDir = 50 }) => {
  const c = frases.find((o) => f >= o.ini - 1 && f < o.fim);
  if (!c) return null;
  const k = Math.min(
    it(f, c.ini - 1, c.ini + 4, 0, 1, OUT),
    1 - it(f, c.fim - 4, c.fim, 0, 1, IN),
  );
  let idxAtiva = 0;
  c.w.forEach((w, i) => {
    if (f >= w.f) idxAtiva = i;
  });

  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: margemEsq,
        right: margemDir,
        display: "flex",
        justifyContent: "center",
        opacity: k,
        transform: `translateY(${(1 - k) * 10}px)`,
      }}
    >
      <div
        style={{
          padding: "12px 30px",
          borderRadius: 20,
          background: "rgba(3, 14, 18, 0.78)",
          boxShadow: "0 12px 40px rgba(0, 0, 0, 0.65)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "4px 16px",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: "72px",
          letterSpacing: -1.5,
          textTransform: "uppercase",
        }}
      >
        {c.w.map((w, i) => {
          const limpa = w.t.toLowerCase().replace(/[.,?!:;]/g, "");
          const ehChave = chaves.includes(limpa);
          const dita = f >= w.f;
          const ativa = i === idxAtiva && dita;
          const acesa = ativa || (ehChave && dita);
          const cor = acesa ? COR12.NEON : dita ? COR12.BRANCO : COR12.CINZA;
          return (
            <span
              key={i}
              style={{
                color: cor,
                textShadow: acesa
                  ? `0 0 26px ${rgba(COR12.NEON, 0.55)}`
                  : "none",
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------- 7. Instrumento: Radar Neon ----------------
export const Radar12: React.FC<{
  f: number;
  at: number;
  ate: number;
  alvoAt: number;
  alvoX?: number;
  alvoY?: number;
  corAlvo?: string;
}> = ({
  f,
  at,
  ate,
  alvoAt,
  alvoX = 655,
  alvoY = 555,
  corAlvo = COR12.NEON,
}) => {
  const k = Math.min(it(f, at, at + 12, 0, 1, OUT), 1 - P(f, ate - 8, ate));
  if (k <= 0) return null;
  const cx = 540;
  const cy = 665;
  const R = 335;
  const ang = ((f - at) * 3.4) % 360;
  const rad = (ang * Math.PI) / 180;
  const rad2 = ((ang - 46) * Math.PI) / 180;
  const x1 = cx + Math.cos(rad) * R;
  const y1 = cy + Math.sin(rad) * R;
  const x2 = cx + Math.cos(rad2) * R;
  const y2 = cy + Math.sin(rad2) * R;

  return (
    <svg
      width={W}
      height={H}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        opacity: k,
        transform: `scale(${0.92 + 0.08 * k})`,
      }}
    >
      <defs>
        <radialGradient id="radar12Fill" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={COR12.NEON} stopOpacity="0.16" />
          <stop offset="1" stopColor={COR12.CIANO} stopOpacity="0.03" />
        </radialGradient>
      </defs>
      <circle
        cx={cx}
        cy={cy}
        r={R}
        fill="url(#radar12Fill)"
        stroke={COR12.CIANO}
        strokeWidth={3.5}
      />
      {[0.25, 0.5, 0.75].map((m) => (
        <circle
          key={m}
          cx={cx}
          cy={cy}
          r={R * m}
          fill="none"
          stroke={COR12.CIANO}
          strokeOpacity={0.25}
          strokeWidth={1.5}
        />
      ))}
      <line
        x1={cx - R}
        y1={cy}
        x2={cx + R}
        y2={cy}
        stroke={COR12.CIANO}
        strokeOpacity={0.22}
        strokeWidth={1.5}
      />
      <line
        x1={cx}
        y1={cy - R}
        x2={cx}
        y2={cy + R}
        stroke={COR12.CIANO}
        strokeOpacity={0.22}
        strokeWidth={1.5}
      />
      {/* Marcas de grau ao redor */}
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        const rOut = R + (i % 4 === 0 ? 18 : 10);
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * (R + 3)}
            y1={cy + Math.sin(a) * (R + 3)}
            x2={cx + Math.cos(a) * rOut}
            y2={cy + Math.sin(a) * rOut}
            stroke={COR12.CIANO}
            strokeOpacity={i % 4 === 0 ? 0.65 : 0.32}
            strokeWidth={i % 4 === 0 ? 2.5 : 1.5}
          />
        );
      })}
      {/* Pontinhos do radar */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = random(`ra${i}`) * Math.PI * 2;
        const rr = (0.18 + 0.74 * random(`rr${i}`)) * R;
        return (
          <circle
            key={i}
            cx={cx + Math.cos(a) * rr}
            cy={cy + Math.sin(a) * rr}
            r={3 + (i % 3) * 1.8}
            fill={COR12.NEON}
            opacity={0.2 + 0.25 * Math.sin(f / 10 + i)}
          />
        );
      })}
      {/* Feixe varrendo */}
      <path
        d={`M ${cx} ${cy} L ${x2} ${y2} A ${R} ${R} 0 0 1 ${x1} ${y1} Z`}
        fill={rgba(COR12.NEON, 0.2)}
      />
      <line
        x1={cx}
        y1={cy}
        x2={x1}
        y2={y1}
        stroke={COR12.BRANCO}
        strokeWidth={3.5}
      />
      {/* Mira travada no alvo */}
      <Mira12
        cx={alvoX}
        cy={alvoY}
        cor={corAlvo}
        f={f}
        k={P(f, alvoAt, alvoAt + 10)}
      />
    </svg>
  );
};

// ---------------- 8. Instrumento: Balança HUD Neon ----------------
export const Balanca12: React.FC<{
  f: number;
  at: number;
  ate: number;
  inclinaAt: number;
  angulo?: number; // negativo = esquerda desce (pesa mais)
}> = ({ f, at, ate, inclinaAt, angulo = -14 }) => {
  const k = Math.min(it(f, at, at + 10, 0, 1, OUT), 1 - P(f, ate - 8, ate));
  if (k <= 0) return null;
  const rot = it(f, inclinaAt, inclinaAt + 22, 0, angulo, OUT);
  const rad = (rot * Math.PI) / 180;
  const cx = 540;
  const pivY = 530;
  const bra = 275;
  const lx = cx - Math.cos(rad) * bra;
  const ly = pivY - Math.sin(rad) * bra;
  const rx = cx + Math.cos(rad) * bra;
  const ry = pivY + Math.sin(rad) * bra;

  const prato = (px: number, py: number, destaque: boolean) => (
    <g>
      <line
        x1={px}
        y1={py}
        x2={px - 72}
        y2={py + 145}
        stroke={COR12.CIANO}
        strokeWidth={2.5}
        strokeOpacity={0.75}
      />
      <line
        x1={px}
        y1={py}
        x2={px + 72}
        y2={py + 145}
        stroke={COR12.CIANO}
        strokeWidth={2.5}
        strokeOpacity={0.75}
      />
      <path
        d={`M ${px - 88} ${py + 145} Q ${px} ${py + 188} ${px + 88} ${py + 145} Z`}
        fill={rgba(destaque ? COR12.NEON : COR12.CIANO, destaque ? 0.25 : 0.12)}
        stroke={destaque ? COR12.NEON : COR12.CIANO}
        strokeWidth={3}
      />
    </g>
  );

  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      {/* Base e coluna */}
      <ellipse
        cx={cx}
        cy={930}
        rx={155}
        ry={24}
        fill={rgba(COR12.CIANO, 0.14)}
        stroke={COR12.CIANO}
        strokeWidth={3}
      />
      <rect
        x={cx - 12}
        y={pivY}
        width={24}
        height={400}
        rx={10}
        fill={rgba(COR12.CIANO, 0.25)}
        stroke={COR12.CIANO}
        strokeWidth={2.5}
      />
      {/* Travessão */}
      <line
        x1={lx}
        y1={ly}
        x2={rx}
        y2={ry}
        stroke={COR12.BRANCO}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <circle
        cx={cx}
        cy={pivY}
        r={15}
        fill={COR12.NEON}
        stroke={COR12.BRANCO}
        strokeWidth={3}
      />
      {prato(lx, ly, rot < -4)}
      {prato(rx, ry, rot > 4)}
    </svg>
  );
};

// ---------------- 9. Instrumento: Gráfico de Barras com Disparo Neon + Estrela ----------------
export const GraficoPico12: React.FC<{
  f: number;
  at: number;
  ate: number;
  disparaAt: number;
  rotuloTopo: string;
  rotuloMedia: string;
  rotuloPico: string;
  corPico?: string;
}> = ({
  f,
  at,
  ate,
  disparaAt,
  rotuloTopo,
  rotuloMedia,
  rotuloPico,
  corPico = COR12.VERM,
}) => {
  const k = Math.min(it(f, at, at + 10, 0, 1, OUT), 1 - P(f, ate - 8, ate));
  if (k <= 0) return null;
  const subiu = it(f, disparaAt, disparaAt + 20, 0.14, 1, OUT);
  const hMax = 330;
  const hPico = hMax * subiu;
  const baseY = 895;
  const picoX = 835;
  const picoTopoY = baseY - hPico;

  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, opacity: k }}
    >
      <rect
        x={95}
        y={490}
        width={890}
        height={450}
        rx={26}
        fill={rgba(COR12.PAINEL, 0.85)}
        stroke={rgba(COR12.CIANO, 0.4)}
        strokeWidth={2.5}
      />
      <circle cx={145} cy={542} r={16} fill={COR12.CIANO} opacity={0.8} />
      <text
        x={178}
        y={551}
        fill={COR12.MINT}
        fontFamily={SANS}
        fontWeight={700}
        fontSize={28}
      >
        {rotuloTopo}
      </text>
      {/* Linha tracejada da média */}
      <line
        x1={135}
        y1={baseY - 62}
        x2={945}
        y2={baseY - 62}
        stroke={COR12.OURO}
        strokeOpacity={0.55}
        strokeWidth={2}
        strokeDasharray="10 8"
      />
      <rect
        x={140}
        y={baseY - 122}
        width={215}
        height={44}
        rx={12}
        fill={rgba(COR12.PAINEL, 0.95)}
        stroke={COR12.OURO}
        strokeWidth={2}
      />
      <text
        x={247}
        y={baseY - 92}
        textAnchor="middle"
        fill={COR12.OURO}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={24}
      >
        {rotuloMedia}
      </text>
      {/* Barras baixas normais */}
      {[56, 62, 54, 60, 58, 52, 57].map((bh, i) => {
        const bx = 150 + i * 92;
        const bk = it(f, at + 4 + i * 2, at + 14 + i * 2, 0, 1, OUT);
        return (
          <rect
            key={i}
            x={bx}
            y={baseY - bh * bk}
            width={58}
            height={bh * bk}
            rx={10}
            fill={rgba(COR12.CIANO, 0.55)}
            stroke={COR12.CIANO}
            strokeWidth={2}
          />
        );
      })}
      {/* Barra que dispara */}
      <rect
        x={picoX - 32}
        y={picoTopoY}
        width={64}
        height={hPico}
        rx={14}
        fill={corPico}
        style={{ filter: `drop-shadow(0 0 28px ${rgba(corPico, 0.7)})` }}
      />
      {subiu > 0.45 && (
        <text
          x={picoX - 55}
          y={picoTopoY + 46}
          textAnchor="end"
          fill={corPico}
          fontFamily={SANS}
          fontWeight={800}
          fontSize={64}
          style={{ filter: `drop-shadow(0 0 20px ${rgba(corPico, 0.6)})` }}
        >
          {rotuloPico}
        </text>
      )}
      <Estrela12
        cx={picoX}
        cy={picoTopoY}
        cor={corPico}
        k={P(f, disparaAt + 14, disparaAt + 22)}
      />
    </svg>
  );
};

// ---------------- 10. Telas finais padrão do canal (Me siga + Consulte) ----------------
export const FinaisPadrao12: React.FC<{
  f: number;
  meSiga: number;
  final: number;
  duracao: number;
  // seguro: tudo dentro de x 100..850, longe da coluna de ícones e do corte lateral do TikTok
  seguro?: boolean;
  // centroLivre: no meio da tela, com letras menores (x 210..870) para não entrar nos ícones do TikTok
  centroLivre?: boolean;
}> = ({
  f,
  meSiga,
  final,
  duracao,
  seguro = false,
  centroLivre = false,
}) => {
  const L = seguro ? 100 : 0;
  const LW = seguro ? 750 : W;
  return (
    <>
      {f >= meSiga - 4 && f < final && (
        <AbsoluteFill
          style={{
            opacity: Math.min(
              P(f, meSiga - 4, meSiga + 8),
              1 - P(f, final - 6, final),
            ),
          }}
        >
          <Img
            src={staticFile("anlodipinoNovo/logo.jpg")}
            style={{
              position: "absolute",
              left: L + LW / 2 - 190,
              top: 470,
              width: 380,
              height: 380,
              borderRadius: "50%",
              border: `6px solid ${COR12.NEON}`,
              boxSizing: "border-box",
              boxShadow: `0 0 60px ${rgba(COR12.NEON, 0.45)}`,
              transform: `scale(${it(f, meSiga, meSiga + 14, 0.8, 1, OUT)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 900,
              left: L,
              width: LW,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 116,
              color: COR12.BRANCO,
            }}
          >
            ME SIGA
          </div>
          <div
            style={{
              position: "absolute",
              top: 1060,
              left: centroLivre ? 210 : seguro ? L : 110,
              width: centroLivre ? 660 : seguro ? LW : 860,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: centroLivre ? 40 : 44,
              lineHeight: 1.3,
              color: COR12.BRANCO,
            }}
          >
            para mais dicas de farmacologia e curiosidades sobre a área
          </div>
        </AbsoluteFill>
      )}
      {f >= final &&
        ["Consulte um", "profissional de saúde", "para orientações."].map(
          (l, i) => {
            const at = final + 4 + i * 8;
            const k = it(f, at, at + 14, 0, 1, OUT);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 760 + i * 112,
                  left: L,
                  width: LW,
                  textAlign: "center",
                  fontFamily: SERIF,
                  fontWeight: i === 1 ? 600 : 400,
                  fontSize: centroLivre
                    ? i === 1
                      ? 60
                      : 56
                    : seguro
                      ? i === 1
                        ? 72
                        : 66
                      : i === 1
                        ? 86
                        : 76,
                  color: i === 1 ? COR12.NEON : COR12.BRANCO,
                  opacity: k * (1 - it(f, duracao - 8, duracao, 0, 1, IN)),
                  transform: `translateY(${(1 - k) * 36}px)`,
                }}
              >
                {l}
              </div>
            );
          },
        )}
    </>
  );
};
