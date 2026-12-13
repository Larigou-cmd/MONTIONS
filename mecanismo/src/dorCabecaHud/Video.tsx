// "Dor de cabeça: dipirona, paracetamol ou ibuprofeno?" — Modelo 12 · HUD Neon (13/12/2026).
// Narração: Juliana (ElevenLabs v4, com entonação), 78,7 s. Tempos de cada palavra em fala.json (30 fps).
// As cenas são marcadas pelas próprias palavras da fala (função T), então acompanham a narração.
// Peças novas, mais interativas: tanque da dose do paracetamol, células de defesa sumindo,
// chama apagando e estômago trincando, painel "pense no seu corpo", alerta de dengue e resumo final.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS } from "../fonts";
import { H, IN, OUT, P, SNAP, W, it, rgba } from "../lib";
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
  Radar12,
  TransicaoScan12,
} from "../modelo12/kit";

const { BG0, PAINEL, CIANO, NEON, OURO, VERM, BRANCO, MINT, CINZA } = COR12;

// ---------------- Tempos tirados das palavras da narração ----------------
const PAL = FALA as { w: string; f: number }[];
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

const T = (alvo: string | string[], depois = 0, n = 1): number => {
  const lista = (Array.isArray(alvo) ? alvo : [alvo]).map(norm);
  let c = 0;
  for (const p of PAL) {
    if (p.f < depois) continue;
    if (lista.includes(norm(p.w))) {
      c++;
      if (c === n) return p.f;
    }
  }
  throw new Error(
    `Palavra não encontrada na fala: ${lista.join("/")} depois do quadro ${depois}`,
  );
};

// Cortes de cena (alguns quadros antes da primeira palavra de cada bloco)
const S2 = T("para") - 4; // "Para dor de cabeça comum e febre..."
const S3 = T("so", S2) - 4; // "Só que cada um tem um cuidado diferente."
const S4 = T("paracetamol", S3 + 10) - 10; // "O paracetamol pede atenção à dose."
const S5 = T("dipirona", S4 + 10) - 8; // "A dipirona pode causar..."
const S6 = T("ibuprofeno", S5 + 10) - 12; // "E o ibuprofeno?"
const S7 = T("entao", S6) - 4; // "Então, na dúvida..."
const S8 = T("atencao", S7) - 4; // "Atenção: se houver suspeita de dengue..."
const S9 = T("salva", S8) - 4; // "Salva para quando a dor chegar."
const ME_SIGA = T("siga", S9) - 8;
const FINAL = T("consulte", ME_SIGA) - 4;
const FIM_AUDIO = Math.ceil(78.72 * 30);
export const DURATION_DOR_CABECA_HUD = Math.max(FIM_AUDIO + 45, FINAL + 110);

// Palavras-chave de cada cena
const t = {
  comprimido: T("comprimido"),
  dip1: T("dipirona"),
  par1: T("paracetamol"),
  ibu1: T("ibuprofeno"),
  iguais: T("iguais"),
  dor2: T("dor", S2),
  febre2: T("febre", S2),
  dip2: T("dipirona", S2),
  par2: T("paracetamol", S2),
  estomago2: T("estomago", S2),
  cuidado3: T("cuidado", S3),
  dose: T("dose", S4),
  adultos: T("adultos", S4),
  quatro: T(["4", "quatro"], S4),
  lesar: T("lesar", S4),
  figado4: T("figado", S4),
  gripe: T("gripe", S4),
  soma: T("soma", S4),
  limite: T("limite", S4),
  perceber: T("perceber", S4),
  queda: T("queda", S5),
  defesa: T("defesa", S5),
  agranulo: T("agranulocitose", S5),
  febre5: T("febre", S5),
  garganta: T("garganta", S5),
  roxas: T("roxas", S5),
  procure5: T("procure", S5),
  combate: T("combate", S6),
  ajuda: T("ajuda", S6),
  agride: T("agride", S6),
  estomago7: T("estomago", S7),
  evite: T("evite", S7),
  figado7: T("figado", S7),
  cuidado7: T("cuidado", S7),
  semana: T("semana", S7),
  medico: T("medico", S7),
  dengue: T("dengue", S8),
  use: T("use", S8),
  ibu8: T("ibuprofeno", S8),
  aas: T(["aas", "as", "aa", "aaes"], S8),
  salva: T("salva", S8),
  manda: T("manda", S8),
};

const FRASES = frasesHud12(PAL, ME_SIGA, 3);
const CHAVES = [
  "dipirona",
  "paracetamol",
  "ibuprofeno",
  "iguais",
  "estômago",
  "cuidado",
  "dose",
  "fígado",
  "gripe",
  "soma",
  "limite",
  "defesa",
  "agranulocitose",
  "febre",
  "garganta",
  "roxas",
  "atendimento",
  "inflamação",
  "agride",
  "médico",
  "dengue",
  "aas",
  "salva",
  "manda",
];

const OV = 8; // cenas se cruzam na troca (sem tela vazia)
const CORTES = [S2, S4, S5, S6, S7, S8, S9, ME_SIGA];

// Entrada e saída de cada peça
const K = (f: number, at: number, ate: number) =>
  Math.min(it(f, at, at + 10, 0, 1, OUT), 1 - P(f, ate - 8, ate));

// ---------------- Ícones vetoriais ----------------
const Capsula: React.FC<{
  cx: number;
  cy: number;
  cor: string;
  comp?: number;
  rot?: number;
  op?: number;
}> = ({ cx, cy, cor, comp = 110, rot = -28, op = 1 }) => {
  const a = comp * 0.36;
  return (
    <g
      transform={`translate(${cx} ${cy}) rotate(${rot})`}
      opacity={op}
      style={{ filter: `drop-shadow(0 0 14px ${rgba(cor, 0.55)})` }}
    >
      <rect
        x={-comp / 2}
        y={-a / 2}
        width={comp}
        height={a}
        rx={a / 2}
        fill={rgba(PAINEL, 0.9)}
        stroke={cor}
        strokeWidth={3.5}
      />
      <path
        d={`M 0 ${-a / 2} L ${-comp / 2 + a / 2} ${-a / 2} A ${a / 2} ${a / 2} 0 0 0 ${-comp / 2 + a / 2} ${a / 2} L 0 ${a / 2} Z`}
        fill={cor}
      />
      <rect
        x={-comp / 2 + a * 0.45}
        y={-a / 2 + 5}
        width={comp * 0.32}
        height={4}
        rx={2}
        fill={BRANCO}
        opacity={0.6}
      />
    </g>
  );
};

const FIGADO =
  "M -120 -18 C -112 -78 30 -92 118 -60 C 140 -50 136 -18 104 -4 C 54 18 -10 66 -70 56 C -116 48 -128 16 -120 -18 Z";
const ESTOMAGO =
  "M -34 -128 L 8 -128 L 8 -78 C 44 -60 118 -48 118 18 C 118 92 44 130 -20 120 C -84 110 -118 62 -108 10 C -100 -32 -44 -44 -34 -86 Z";
const CHAMA =
  "M 0 -118 C 34 -64 84 -42 74 22 C 66 80 26 106 0 106 C -26 106 -66 80 -74 22 C -80 -32 -32 -54 0 -118 Z";

const Figado: React.FC<{
  cx: number;
  cy: number;
  esc?: number;
  alerta: number;
  f: number;
}> = ({ cx, cy, esc = 1, alerta, f }) => {
  const pulso = alerta > 0 ? 1 + 0.04 * Math.sin(f / 3) * alerta : 1;
  const cor = alerta > 0.5 ? VERM : CIANO;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${esc * pulso})`}>
      <path
        d={FIGADO}
        fill={rgba(alerta > 0.5 ? VERM : CIANO, 0.12 + 0.18 * alerta)}
        stroke={cor}
        strokeWidth={4}
        style={{
          filter:
            alerta > 0.5 ? `drop-shadow(0 0 22px ${rgba(VERM, 0.6)})` : "none",
        }}
      />
      <path
        d="M -60 0 C -20 -20 30 -30 80 -40"
        fill="none"
        stroke={cor}
        strokeOpacity={0.5}
        strokeWidth={2.5}
        strokeDasharray="8 7"
      />
    </g>
  );
};

const Estomago: React.FC<{
  cx: number;
  cy: number;
  esc?: number;
  trinca: number; // 0..1
  ativo: number; // 0..1 (acende)
}> = ({ cx, cy, esc = 1, trinca, ativo }) => {
  const cor = trinca > 0.4 ? VERM : ativo > 0.5 ? CIANO : CINZA;
  const rachas = [
    "M -60 -10 L -36 6 L -48 26 L -22 44",
    "M 30 -30 L 50 -6 L 34 14 L 60 34",
    "M -10 60 L 8 80 L -6 98",
  ];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${esc})`}>
      <path
        d={ESTOMAGO}
        fill={rgba(
          trinca > 0.4 ? VERM : CIANO,
          0.08 + 0.12 * Math.max(trinca, ativo),
        )}
        stroke={cor}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* parede de proteção */}
      <path
        d={ESTOMAGO}
        transform="scale(0.8) translate(-2 8)"
        fill="none"
        stroke={trinca > 0.4 ? VERM : NEON}
        strokeOpacity={0.55 * Math.max(ativo, 0.3)}
        strokeWidth={3}
        strokeDasharray="10 8"
      />
      {rachas.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={VERM}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={
            1 - Math.max(0, Math.min(1, trinca * 1.4 - i * 0.2))
          }
          style={{ filter: `drop-shadow(0 0 10px ${rgba(VERM, 0.7)})` }}
        />
      ))}
    </g>
  );
};

// ---------------- Cena 1: scanner com os três remédios ----------------
const Cena1Scanner: React.FC<{ f: number }> = ({ f }) => (
  <>
    <CabecalhoHud12
      f={f}
      at={2}
      ate={S2 + OV}
      texto="ANALGÉSICOS · ESCANEANDO"
      modo="mono"
    />
    <Radar12
      f={f}
      at={2}
      ate={S2 + OV}
      alvoAt={t.iguais}
      alvoX={540}
      alvoY={665}
      corAlvo={NEON}
    />
    <EtiquetaHud12
      f={f}
      at={t.comprimido - 4}
      ate={S2 + OV}
      x={540}
      y={345}
      texto="PEGA O PRIMEIRO QUE VÊ?"
      variante="ouro"
      size={30}
    />
    <EtiquetaHud12
      f={f}
      at={t.dip1}
      ate={S2 + OV}
      x={345}
      y={520}
      texto="DIPIRONA"
      variante="ciano"
      size={36}
    />
    <EtiquetaHud12
      f={f}
      at={t.par1}
      ate={S2 + OV}
      x={745}
      y={615}
      texto="PARACETAMOL"
      variante="neon"
      size={36}
    />
    <EtiquetaHud12
      f={f}
      at={t.ibu1}
      ate={S2 + OV}
      x={420}
      y={830}
      texto="IBUPROFENO"
      variante="ouro"
      size={36}
    />
    <EtiquetaHud12
      f={f}
      at={t.iguais}
      ate={S2 + OV}
      x={540}
      y={1045}
      texto="≠ NÃO SÃO IGUAIS"
      variante="cheia"
      size={40}
    />
  </>
);

// ---------------- Cena 2 e 3: painel com os três cartões ----------------
type Cartao = {
  nome: string;
  cor: string;
  x: number;
  acende: number;
  linhas: boolean; // dipirona e paracetamol ganham os ✓
};

const Cena2Painel: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S2 - 3, S4 + OV);
  if (k <= 0) return null;
  const cartoes: Cartao[] = [
    { nome: "DIPIRONA", cor: CIANO, x: 80, acende: t.dip2, linhas: true },
    { nome: "PARACETAMOL", cor: NEON, x: 395, acende: t.par2, linhas: true },
    {
      nome: "IBUPROFENO",
      cor: OURO,
      x: 710,
      acende: t.cuidado3,
      linhas: false,
    },
  ];
  const linhas: [string, number][] = [
    ["DOR DE CABEÇA", t.dor2],
    ["FEBRE", t.febre2],
    ["ESTÔMAGO", t.estomago2],
  ];
  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S2}
        ate={S3 + 6}
        texto="DOR DE CABEÇA COMUM E"
        destaque="FEBRE"
        modo="pergunta"
      />
      <CabecalhoHud12
        f={f}
        at={S3 + 6}
        ate={S4 + OV}
        texto="CADA UM, UM"
        destaque="CUIDADO"
        modo="pergunta"
      />
      {cartoes.map((c, ci) => {
        const ck = it(f, S2 + ci * 4, S2 + ci * 4 + 12, 0, 1, OUT);
        const aceso = P(f, c.acende, c.acende + 10);
        const borda = aceso > 0.5 ? c.cor : rgba(CINZA, 0.8);
        const selo = it(
          f,
          t.cuidado3 + ci * 4,
          t.cuidado3 + ci * 4 + 10,
          0,
          1,
          OUT,
        );
        return (
          <div
            key={c.nome}
            style={{
              position: "absolute",
              left: c.x,
              top: 380,
              width: 290,
              height: 560,
              borderRadius: 26,
              background: rgba(PAINEL, 0.9),
              border: `3px solid ${borda}`,
              boxShadow:
                aceso > 0.5
                  ? `0 0 34px ${rgba(c.cor, 0.35)}`
                  : "0 14px 40px rgba(0,0,0,0.5)",
              opacity:
                k * ck * (0.5 + 0.5 * Math.max(aceso, c.linhas ? 0 : 0.2)),
              transform: `translateY(${(1 - ck) * 30}px) scale(${1 + 0.03 * aceso})`,
              boxSizing: "border-box",
              padding: "18px 16px",
              textAlign: "center",
            }}
          >
            <svg
              width={250}
              height={110}
              style={{ display: "block", margin: "0 auto" }}
            >
              <Capsula
                cx={125}
                cy={56}
                cor={c.cor}
                comp={150}
                op={0.4 + 0.6 * aceso}
              />
            </svg>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 30,
                letterSpacing: 0.5,
                color: aceso > 0.5 ? c.cor : MINT,
                marginTop: 6,
              }}
            >
              {c.nome}
            </div>
            {linhas.map(([rot, at], li) => {
              const lk = c.linhas ? P(f, at, at + 8) : 0;
              const ehEst = li === 2;
              return (
                <div
                  key={rot}
                  style={{
                    marginTop: 22,
                    padding: "10px 8px",
                    borderRadius: 14,
                    background: rgba(
                      lk > 0.5 ? NEON : CIANO,
                      lk > 0.5 ? 0.12 : 0.05,
                    ),
                    border: `2px solid ${lk > 0.5 ? rgba(NEON, 0.8) : rgba(CIANO, 0.25)}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: SANS,
                      fontWeight: 700,
                      fontSize: 20,
                      color: MINT,
                    }}
                  >
                    {rot}
                  </div>
                  <div
                    style={{
                      fontFamily: SANS,
                      fontWeight: 800,
                      fontSize: ehEst ? 24 : 34,
                      lineHeight: "40px",
                      color: lk > 0.5 ? NEON : CINZA,
                      transform: `scale(${0.8 + 0.2 * SNAP(lk)})`,
                    }}
                  >
                    {lk > 0.5 ? (ehEst ? "IRRITA POUCO" : "✓") : "· · ·"}
                  </div>
                </div>
              );
            })}
            {selo > 0 && (
              <div
                style={{
                  position: "absolute",
                  right: -14,
                  top: -22,
                  padding: "6px 14px",
                  borderRadius: 12,
                  background: OURO,
                  color: BG0,
                  fontFamily: SANS,
                  fontWeight: 800,
                  fontSize: 22,
                  transform: `scale(${0.6 + 0.4 * SNAP(selo)}) rotate(6deg)`,
                  opacity: selo,
                  boxShadow: `0 0 20px ${rgba(OURO, 0.5)}`,
                }}
              >
                ▲ CUIDADO
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------------- Cena 4: paracetamol, tanque da dose do dia ----------------
const Cena4Paracetamol: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S4 - 3, S5 + OV);
  if (k <= 0) return null;
  const x0 = 200;
  const larg = 330;
  const fundo = 960;
  const topo = 400;
  const LIM = 400; // altura até a linha dos 4 g
  const linhaY = fundo - LIM;

  // Fase A: enche até o limite e passa (fígado)
  const encheA =
    it(f, t.dose, t.quatro + 8, 0, LIM, OUT) +
    it(f, t.lesar, t.lesar + 16, 0, 80, OUT);
  // Fase B: comprimidos + antigripal somando
  const faseB = f >= t.gripe;
  const base = faseB
    ? it(f, t.gripe, t.gripe + 14, LIM + 80, LIM * 0.64, OUT)
    : encheA;
  const extra = faseB
    ? it(f, t.soma, t.limite + 10, 0, LIM * 0.36 + 70, OUT)
    : 0;
  const total = base + extra;
  const passou = total > LIM + 4;
  const alertaFig =
    P(f, t.figado4, t.figado4 + 10) *
    (faseB ? 1 - P(f, t.gripe, t.gripe + 10) : 1);
  const alertaFig2 = faseB ? P(f, t.limite, t.limite + 10) : 0;
  const onda = Math.sin(f / 6) * 5;

  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S4}
        ate={S5 + OV}
        texto="PARACETAMOL · DOSE DO DIA"
        modo="mono"
      />
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0, opacity: k }}
      >
        {/* tanque */}
        <rect
          x={x0}
          y={topo}
          width={larg}
          height={fundo - topo}
          rx={30}
          fill={rgba(PAINEL, 0.85)}
          stroke={CIANO}
          strokeWidth={3.5}
        />
        {/* marcas da régua */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = fundo - (i * LIM) / 8;
          return (
            <line
              key={i}
              x1={x0 + larg - (i % 2 === 0 ? 38 : 22)}
              y1={y}
              x2={x0 + larg - 6}
              y2={y}
              stroke={CIANO}
              strokeOpacity={0.5}
              strokeWidth={2}
            />
          );
        })}
        <clipPath id="tanqueDor">
          <rect
            x={x0 + 6}
            y={topo + 6}
            width={larg - 12}
            height={fundo - topo - 12}
            rx={24}
          />
        </clipPath>
        <g clipPath="url(#tanqueDor)">
          {/* comprimidos */}
          <rect
            x={x0}
            y={fundo - base}
            width={larg}
            height={base}
            fill={rgba(NEON, 0.38)}
          />
          <path
            d={`M ${x0} ${fundo - base} Q ${x0 + larg / 4} ${fundo - base - onda} ${x0 + larg / 2} ${fundo - base} T ${x0 + larg} ${fundo - base}`}
            fill="none"
            stroke={NEON}
            strokeWidth={4}
          />
          {/* antigripal por cima */}
          {extra > 0 && (
            <rect
              x={x0}
              y={fundo - total}
              width={larg}
              height={extra}
              fill={rgba(OURO, 0.45)}
            />
          )}
          {/* parte acima do limite em vermelho */}
          {passou && (
            <rect
              x={x0}
              y={fundo - total}
              width={larg}
              height={total - LIM}
              fill={rgba(VERM, 0.55)}
              style={{ filter: `drop-shadow(0 0 18px ${rgba(VERM, 0.7)})` }}
            />
          )}
        </g>
        {/* rótulos dentro do tanque */}
        {base > 70 && (
          <text
            x={x0 + larg / 2}
            y={fundo - Math.min(base, LIM) / 2 + 10}
            textAnchor="middle"
            fill={BRANCO}
            fontFamily={SANS}
            fontWeight={800}
            fontSize={30}
          >
            COMPRIMIDOS
          </text>
        )}
        {extra > 60 && (
          <text
            x={x0 + larg / 2}
            y={fundo - base - extra / 2 + 10}
            textAnchor="middle"
            fill={BRANCO}
            fontFamily={SANS}
            fontWeight={800}
            fontSize={28}
          >
            REMÉDIO DE GRIPE
          </text>
        )}
        {/* linha do limite */}
        <line
          x1={x0 - 30}
          y1={linhaY}
          x2={x0 + larg + 40}
          y2={linhaY}
          stroke={OURO}
          strokeWidth={4}
          strokeDasharray="14 9"
          opacity={P(f, t.adultos, t.adultos + 8)}
        />
        <Figado
          cx={790}
          cy={800}
          esc={1.05}
          alerta={Math.max(alertaFig, alertaFig2)}
          f={f}
        />
        <text
          x={790}
          y={905}
          textAnchor="middle"
          fill={Math.max(alertaFig, alertaFig2) > 0.5 ? VERM : MINT}
          fontFamily={SANS}
          fontWeight={800}
          fontSize={28}
        >
          FÍGADO
        </text>
      </svg>
      <EtiquetaHud12
        f={f}
        at={t.quatro}
        ate={S5 + OV}
        x={790}
        y={linhaY}
        texto="LIMITE · 4 g/DIA"
        variante="ouro"
        size={34}
      />
      <EtiquetaHud12
        f={f}
        at={t.adultos}
        ate={S5 + OV}
        x={790}
        y={linhaY + 75}
        texto="ADULTOS SAUDÁVEIS"
        variante="ciano"
        size={24}
      />
      <EtiquetaHud12
        f={f}
        at={t.figado4}
        ate={t.gripe}
        x={540}
        y={1045}
        texto="▲ PASSOU DO LIMITE: RISCO NO FÍGADO"
        variante="verm"
        size={30}
      />
      <EtiquetaHud12
        f={f}
        at={t.gripe}
        ate={S5 + OV}
        x={790}
        y={445}
        texto="+ REMÉDIO DE GRIPE"
        variante="ouro"
        size={28}
      />
      <EtiquetaHud12
        f={f}
        at={t.perceber - 6}
        ate={S5 + OV}
        x={540}
        y={1045}
        texto="A SOMA PASSA SEM VOCÊ PERCEBER"
        variante="cheia"
        size={32}
      />
    </>
  );
};

// ---------------- Cena 5: dipirona, células de defesa e sinais de alerta ----------------
const CELULAS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.3;
  const r = i % 3 === 0 ? 70 : i % 3 === 1 ? 150 : 205;
  return {
    x: 540 + Math.cos(a) * r,
    y: 600 + Math.sin(a) * r * 0.92,
    ordem: (i * 7) % 16,
  };
});

const Cena5Dipirona: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S5 - 3, S6 + OV);
  if (k <= 0) return null;
  const kA = K(f, S5, t.febre5 + 4);
  const kB = it(f, t.febre5 - 2, t.febre5 + 10, 0, 1, OUT);
  const somem = (i: number) => {
    const ini = t.queda + ((t.agranulo - t.queda) * i) / 16;
    return 1 - P(f, ini, ini + 8);
  };
  const vivas =
    CELULAS.filter((c) => c.ordem < 13).reduce(
      (s, c) => s + somem(c.ordem),
      0,
    ) + 3;
  const barra = vivas / 16;
  const sinais: [string, number, number][] = [
    ["FEBRE QUE NÃO PASSA", t.febre5, 470],
    ["DOR DE GARGANTA", t.garganta, 590],
    ["MANCHAS ROXAS", t.roxas, 710],
  ];
  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S5}
        ate={t.febre5}
        texto="DIPIRONA · CÉLULAS DE DEFESA"
        modo="mono"
      />
      <CabecalhoHud12
        f={f}
        at={t.febre5}
        ate={S6 + OV}
        texto="SINAIS DE"
        destaque="ALERTA"
        modo="pergunta"
      />
      {kA > 0 && (
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0, opacity: kA }}
        >
          <circle
            cx={540}
            cy={600}
            r={260}
            fill={rgba(PAINEL, 0.85)}
            stroke={CIANO}
            strokeWidth={4}
          />
          <circle
            cx={540}
            cy={600}
            r={240}
            fill="none"
            stroke={CIANO}
            strokeOpacity={0.3}
            strokeWidth={2}
            strokeDasharray="6 10"
          />
          {CELULAS.map((c, i) => {
            const v = c.ordem < 13 ? somem(c.ordem) : 1;
            if (v <= 0) return null;
            const bob = Math.sin(f / 14 + i) * 4;
            return (
              <g
                key={i}
                transform={`translate(${c.x} ${c.y + bob}) scale(${0.6 + 0.4 * v})`}
                opacity={v}
              >
                <circle
                  r={30}
                  fill={rgba(BRANCO, 0.12)}
                  stroke={BRANCO}
                  strokeWidth={3}
                />
                <circle cx={-9} cy={-5} r={8} fill={rgba(CIANO, 0.75)} />
                <circle cx={8} cy={-8} r={7} fill={rgba(CIANO, 0.75)} />
                <circle cx={2} cy={9} r={8} fill={rgba(CIANO, 0.75)} />
              </g>
            );
          })}
          {/* barra de quantidade */}
          <text
            x={180}
            y={918}
            fill={MINT}
            fontFamily={SANS}
            fontWeight={800}
            fontSize={26}
          >
            CÉLULAS DE DEFESA
          </text>
          <rect
            x={180}
            y={935}
            width={720}
            height={26}
            rx={13}
            fill={rgba(CIANO, 0.12)}
            stroke={rgba(CIANO, 0.5)}
            strokeWidth={2}
          />
          <rect
            x={180}
            y={935}
            width={720 * barra}
            height={26}
            rx={13}
            fill={barra < 0.4 ? VERM : NEON}
            style={{
              filter: `drop-shadow(0 0 12px ${rgba(barra < 0.4 ? VERM : NEON, 0.6)})`,
            }}
          />
        </svg>
      )}
      <EtiquetaHud12
        f={f}
        at={t.queda}
        ate={t.febre5 + 4}
        x={540}
        y={365}
        texto="▼ QUEDA GRAVE"
        variante="verm"
        size={32}
      />
      <EtiquetaHud12
        f={f}
        at={t.agranulo}
        ate={t.febre5 + 4}
        x={540}
        y={1040}
        texto="AGRANULOCITOSE"
        variante="cheia"
        size={40}
      />
      {kB > 0 &&
        sinais.map(([txt, at, y]) => (
          <EtiquetaHud12
            key={txt}
            f={f}
            at={at}
            ate={S6 + OV}
            x={540}
            y={y}
            texto={`▲ ${txt}`}
            variante="verm"
            size={42}
          />
        ))}
      <EtiquetaHud12
        f={f}
        at={t.procure5}
        ate={S6 + OV}
        x={540}
        y={880}
        texto="➤ PROCURE ATENDIMENTO LOGO"
        variante="cheia"
        size={42}
      />
    </>
  );
};

// ---------------- Cena 6: ibuprofeno, apaga a inflamação mas agride o estômago ----------------
const Cena6Ibuprofeno: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S6 - 3, S7 + OV);
  if (k <= 0) return null;
  const voo = it(f, t.combate - 6, t.combate + 12, 0, 1, OUT);
  const apaga = it(f, t.combate + 8, t.ajuda + 6, 0, 1, OUT);
  const tremor = Math.sin(f / 2.2) * 6 * (1 - apaga);
  const escChama = 1 - 0.7 * apaga;
  const est = P(f, t.agride - 10, t.agride);
  const trinca = it(f, t.agride, t.agride + 18, 0, 1, OUT);
  const capX = 540 + (300 - 540) * voo;
  const capY = 380 + (560 - 380) * voo;
  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S6}
        ate={S7 + OV}
        texto="IBUPROFENO · ANTI-INFLAMATÓRIO"
        modo="mono"
      />
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0, opacity: k }}
      >
        {/* painel da inflamação */}
        <rect
          x={90}
          y={420}
          width={420}
          height={430}
          rx={28}
          fill={rgba(PAINEL, 0.82)}
          stroke={rgba(CIANO, 0.4)}
          strokeWidth={2.5}
        />
        <text
          x={300}
          y={470}
          textAnchor="middle"
          fill={MINT}
          fontFamily={SANS}
          fontWeight={800}
          fontSize={26}
        >
          INFLAMAÇÃO
        </text>
        <g
          transform={`translate(${300 + tremor * 0.3} 660) scale(${escChama} ${escChama * (1 + 0.07 * Math.sin(f / 2.6) * (1 - apaga))})`}
        >
          <path
            d={CHAMA}
            fill={rgba(apaga > 0.6 ? CINZA : VERM, 0.35)}
            stroke={apaga > 0.6 ? CINZA : OURO}
            strokeWidth={4}
          />
          <path
            d={CHAMA}
            transform="scale(0.55) translate(0 40)"
            fill={rgba(apaga > 0.6 ? CINZA : OURO, 0.55)}
            style={{
              filter:
                apaga > 0.6
                  ? "none"
                  : `drop-shadow(0 0 20px ${rgba(OURO, 0.7)})`,
            }}
          />
        </g>
        {/* painel do estômago */}
        <rect
          x={570}
          y={420}
          width={420}
          height={430}
          rx={28}
          fill={rgba(PAINEL, 0.82)}
          stroke={rgba(trinca > 0.4 ? VERM : CIANO, 0.4 + 0.4 * est)}
          strokeWidth={2.5}
        />
        <text
          x={780}
          y={470}
          textAnchor="middle"
          fill={trinca > 0.4 ? VERM : MINT}
          fontFamily={SANS}
          fontWeight={800}
          fontSize={26}
        >
          ESTÔMAGO
        </text>
        <Estomago cx={780} cy={660} esc={1.05} trinca={trinca} ativo={est} />
        {/* cápsula voando até a chama */}
        {voo < 0.98 && (
          <Capsula
            cx={capX}
            cy={capY}
            cor={OURO}
            comp={130}
            rot={-28 + voo * 60}
          />
        )}
        {voo >= 0.98 && apaga < 0.95 && (
          <circle
            cx={300}
            cy={600}
            r={40 + 120 * apaga}
            fill="none"
            stroke={OURO}
            strokeWidth={4}
            opacity={1 - apaga}
          />
        )}
        {apaga > 0.5 && (
          <Mira12
            cx={300}
            cy={660}
            r={70}
            cor={NEON}
            f={f}
            k={P(f, t.ajuda, t.ajuda + 10)}
          />
        )}
      </svg>
      <EtiquetaHud12
        f={f}
        at={t.ajuda}
        ate={S7 + OV}
        x={300}
        y={905}
        texto="✓ DOR COM INFLAMAÇÃO"
        variante="neon"
        size={28}
      />
      <EtiquetaHud12
        f={f}
        at={t.agride}
        ate={S7 + OV}
        x={780}
        y={905}
        texto="✕ AGRIDE O ESTÔMAGO"
        variante="verm"
        size={28}
      />
    </>
  );
};

// ---------------- Cena 7: pense no seu corpo ----------------
const IconeCalendario: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <rect
      x={-48}
      y={-42}
      width={96}
      height={88}
      rx={12}
      fill={rgba(NEON, 0.1)}
      stroke={NEON}
      strokeWidth={3.5}
    />
    <line x1={-48} y1={-16} x2={48} y2={-16} stroke={NEON} strokeWidth={3} />
    <line
      x1={-24}
      y1={-54}
      x2={-24}
      y2={-32}
      stroke={NEON}
      strokeWidth={4}
      strokeLinecap="round"
    />
    <line
      x1={24}
      y1={-54}
      x2={24}
      y2={-32}
      stroke={NEON}
      strokeWidth={4}
      strokeLinecap="round"
    />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle
        key={i}
        cx={-28 + (i % 3) * 28}
        cy={6 + Math.floor(i / 3) * 22}
        r={6}
        fill={i === 4 ? VERM : rgba(NEON, 0.6)}
      />
    ))}
  </g>
);

const Cena7Corpo: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S7 - 3, S8 + OV);
  if (k <= 0) return null;
  const linhas: {
    ini: number;
    pilAt: number;
    titulo: string;
    pilula: string;
    cor: string;
    icone: React.ReactNode;
  }[] = [
    {
      ini: t.estomago7,
      pilAt: t.evite,
      titulo: "ESTÔMAGO SENSÍVEL",
      pilula: "✕ EVITE O IBUPROFENO",
      cor: VERM,
      icone: <Estomago cx={80} cy={84} esc={0.5} trinca={0} ativo={1} />,
    },
    {
      ini: t.figado7,
      pilAt: t.cuidado7,
      titulo: "FÍGADO COM PROBLEMA",
      pilula: "▲ CUIDADO COM O PARACETAMOL",
      cor: OURO,
      icone: <Figado cx={80} cy={88} esc={0.48} alerta={0} f={f} />,
    },
    {
      ini: t.semana - 8,
      pilAt: t.medico,
      titulo: "DOR TODA SEMANA",
      pilula: "✓ PROCURE UM MÉDICO",
      cor: NEON,
      icone: <IconeCalendario cx={80} cy={90} />,
    },
  ];
  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S7}
        ate={S8 + OV}
        texto="NA DÚVIDA, PENSE NO SEU"
        destaque="CORPO"
        modo="pergunta"
      />
      {linhas.map((l, i) => {
        // cartões entram logo no início da cena (apagados) e acendem quando a palavra é dita
        const entra = it(f, S7 + i * 6, S7 + i * 6 + 12, 0, 1, OUT);
        const acende = it(f, l.ini - 4, l.ini + 8, 0, 1, OUT);
        const lk = entra * (0.4 + 0.6 * acende);
        const pk = it(f, l.pilAt, l.pilAt + 9, 0, 1, OUT);
        return (
          <div
            key={l.titulo}
            style={{
              position: "absolute",
              left: 90,
              top: 370 + i * 215,
              width: 900,
              height: 180,
              borderRadius: 26,
              background: rgba(PAINEL, 0.9),
              border: `3px solid ${pk > 0.5 ? l.cor : rgba(CIANO, 0.35)}`,
              boxShadow:
                pk > 0.5
                  ? `0 0 30px ${rgba(l.cor, 0.3)}`
                  : "0 14px 40px rgba(0,0,0,0.5)",
              opacity: k * lk,
              transform: `translateX(${(1 - entra) * -60}px)`,
            }}
          >
            <svg
              width={170}
              height={180}
              style={{ position: "absolute", left: 10, top: 0 }}
            >
              {l.icone}
            </svg>
            <div
              style={{
                position: "absolute",
                left: 185,
                top: 30,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 40,
                color: BRANCO,
              }}
            >
              {l.titulo}
            </div>
            <div
              style={{
                position: "absolute",
                left: 185,
                top: 96,
                padding: "8px 20px",
                borderRadius: 14,
                background: l.cor === NEON ? NEON : rgba(PAINEL, 0.95),
                border: `2.5px solid ${l.cor}`,
                color: l.cor === NEON ? BG0 : l.cor,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 30,
                opacity: pk,
                transform: `scale(${0.8 + 0.2 * SNAP(pk)})`,
                transformOrigin: "left center",
                whiteSpace: "nowrap",
              }}
            >
              {l.pilula}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------- Cena 8: alerta de dengue ----------------
const Cena8Dengue: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S8 - 3, S9 + OV);
  if (k <= 0) return null;
  const pulso = 1 + 0.05 * Math.sin(f / 4);
  const tk = it(f, S8, S8 + 14, 0, 1, OUT);
  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S8}
        ate={S9 + OV}
        texto="ATENÇÃO · SUSPEITA DE DENGUE"
        modo="mono"
      />
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0, opacity: k }}
      >
        <g
          transform={`translate(540 560) scale(${(0.7 + 0.3 * SNAP(tk)) * pulso})`}
        >
          <path
            d="M 0 -190 L 200 150 L -200 150 Z"
            fill={rgba(VERM, 0.14)}
            stroke={VERM}
            strokeWidth={8}
            strokeLinejoin="round"
            style={{ filter: `drop-shadow(0 0 30px ${rgba(VERM, 0.55)})` }}
          />
          <rect x={-14} y={-90} width={28} height={150} rx={14} fill={VERM} />
          <circle cx={0} cy={104} r={17} fill={VERM} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 755,
          width: W,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 58,
          color: BRANCO,
          opacity: k * P(f, t.dengue - 4, t.dengue + 6),
        }}
      >
        SUSPEITA DE <span style={{ color: VERM }}>DENGUE</span>
      </div>
      <EtiquetaHud12
        f={f}
        at={t.ibu8 - 4}
        ate={S9 + OV}
        x={360}
        y={905}
        texto="IBUPROFENO"
        variante="verm"
        size={40}
        riscado={P(f, t.ibu8 + 6, t.ibu8 + 16)}
      />
      <EtiquetaHud12
        f={f}
        at={t.aas - 4}
        ate={S9 + OV}
        x={760}
        y={905}
        texto="AAS"
        variante="verm"
        size={40}
        riscado={P(f, t.aas + 4, t.aas + 14)}
      />
      <EtiquetaHud12
        f={f}
        at={t.use - 2}
        ate={S9 + OV}
        x={540}
        y={1030}
        texto="✕ NÃO USE"
        variante="cheia"
        size={40}
      />
    </>
  );
};

// ---------------- Cena 9: resumo para salvar ----------------
const Cena9Resumo: React.FC<{ f: number }> = ({ f }) => {
  const k = K(f, S9 - 3, ME_SIGA);
  if (k <= 0) return null;
  const linhas: [string, string, string][] = [
    ["DIPIRONA", "febre, garganta, manchas: atendimento", CIANO],
    ["PARACETAMOL", "até 4 g/dia, somando tudo", NEON],
    ["IBUPROFENO", "estômago e dengue: cuidado", OURO],
  ];
  const salvo = it(f, t.salva, t.salva + 12, 0, 1, OUT);
  return (
    <>
      <CabecalhoHud12
        f={f}
        at={S9}
        ate={ME_SIGA}
        texto="RESUMO PARA"
        destaque="SALVAR"
        modo="pergunta"
      />
      {linhas.map(([nome, sub, cor], i) => {
        const lk = it(f, S9 + 4 + i * 6, S9 + 16 + i * 6, 0, 1, OUT);
        return (
          <div
            key={nome}
            style={{
              position: "absolute",
              left: 90,
              top: 380 + i * 175,
              width: 900,
              height: 150,
              borderRadius: 24,
              background: rgba(PAINEL, 0.9),
              border: `3px solid ${rgba(cor, 0.75)}`,
              opacity: k * lk,
              transform: `translateY(${(1 - lk) * 24}px)`,
            }}
          >
            <svg
              width={170}
              height={150}
              style={{ position: "absolute", left: 6, top: 0 }}
            >
              <Capsula cx={85} cy={75} cor={cor} comp={120} />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 180,
                top: 22,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 40,
                color: cor,
              }}
            >
              {nome}
            </div>
            <div
              style={{
                position: "absolute",
                left: 180,
                top: 82,
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 32,
                color: BRANCO,
              }}
            >
              {sub}
            </div>
          </div>
        );
      })}
      {salvo > 0 && (
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0, opacity: k * salvo }}
        >
          <g transform={`translate(930 360) scale(${0.6 + 0.4 * SNAP(salvo)})`}>
            <path
              d="M -34 -46 L 34 -46 L 34 50 L 0 26 L -34 50 Z"
              fill={NEON}
              stroke={BRANCO}
              strokeWidth={3}
              style={{ filter: `drop-shadow(0 0 18px ${rgba(NEON, 0.7)})` }}
            />
          </g>
        </svg>
      )}
      <EtiquetaHud12
        f={f}
        at={t.manda}
        ate={ME_SIGA}
        x={540}
        y={1000}
        texto="➤ MANDA PARA QUEM TOMA REMÉDIO SEM PENSAR"
        variante="neon"
        size={27}
      />
    </>
  );
};

// ---------------- Som: só voz e efeitos reais (sem trilha) ----------------
const PASTA_SFX = "sfx_openverse/";
const SFX: [number, string, number][] = [
  [2, "KIT_WHOOSH", 0.13],
  [t.dip1, "pop", 0.15],
  [t.par1, "pop", 0.15],
  [t.ibu1, "pop", 0.15],
  [t.iguais, "tique", 0.16],
  [S2, "KIT_WHOOSH", 0.12],
  [t.dor2, "tique", 0.13],
  [t.febre2, "tique", 0.13],
  [t.estomago2, "ding", 0.14],
  [t.cuidado3, "pop", 0.16],
  [S4, "KIT_WHOOSH", 0.12],
  [t.dose, "gota", 0.16],
  [t.quatro, "tique", 0.16],
  [t.figado4, "grave_curto", 0.19],
  [t.gripe, "pop", 0.15],
  [t.limite, "grave_curto", 0.18],
  [S5, "KIT_WHOOSH", 0.12],
  [t.queda, "grave_curto", 0.17],
  [t.agranulo, "alerta", 0.12],
  [t.febre5, "pop", 0.15],
  [t.garganta, "pop", 0.15],
  [t.roxas, "pop", 0.15],
  [t.procure5, "ding", 0.15],
  [S6, "KIT_WHOOSH", 0.12],
  [t.combate, "pop", 0.15],
  [t.ajuda, "ding", 0.14],
  [t.agride, "grave_curto", 0.19],
  [S7, "KIT_WHOOSH", 0.12],
  [t.evite, "tique", 0.14],
  [t.cuidado7, "tique", 0.14],
  [t.medico, "ding", 0.15],
  [S8, "KIT_WHOOSH", 0.12],
  [t.ibu8 + 6, "carimbo", 0.2],
  [t.aas + 4, "carimbo", 0.2],
  [S9, "KIT_WHOOSH", 0.12],
  [t.salva, "pop", 0.17],
  [t.manda, "tique", 0.15],
  [ME_SIGA, "KIT_WHOOSH", 0.14],
];

export const VideoDorCabecaHud: React.FC<{ comVoz?: boolean }> = ({
  comVoz = true,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG0 }}>
      <Fundo12 f={f} />
      {/* cenas um pouco maiores e mais baixas, para não sobrar espaço vazio embaixo da legenda */}
      <AbsoluteFill
        style={{
          transform: "translateY(110px) scale(1.08)",
          transformOrigin: "540px 0px",
        }}
      >
        {f < S2 + OV + 2 && <Cena1Scanner f={f} />}
        <Cena2Painel f={f} />
        <Cena4Paracetamol f={f} />
        <Cena5Dipirona f={f} />
        <Cena6Ibuprofeno f={f} />
        <Cena7Corpo f={f} />
        <Cena8Dengue f={f} />
        <Cena9Resumo f={f} />
      </AbsoluteFill>
      <TransicaoScan12 f={f} cortes={CORTES} />
      {f < ME_SIGA && (
        <LegendaHud12 f={f} frases={FRASES} chaves={CHAVES} y={1325} />
      )}
      <FinaisPadrao12
        f={f}
        meSiga={ME_SIGA}
        final={FINAL}
        duracao={DURATION_DOR_CABECA_HUD}
      />

      {comVoz && <Audio src={staticFile("dorCabecaHud/narracao.mp3")} />}
      <Sequence
        from={FINAL + 30}
        durationInFrames={DURATION_DOR_CABECA_HUD - FINAL - 30}
      >
        <Audio
          src={staticFile(
            "sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav",
          )}
          volume={0.6}
        />
      </Sequence>
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={i} from={Math.max(0, x)} durationInFrames={75}>
          <Audio
            src={staticFile(
              nome === "KIT_WHOOSH"
                ? "sfxkit/sfx-kit-main/sounds/whooshes/whoosh-medium-soft.wav"
                : PASTA_SFX + nome + ".mp3",
            )}
            volume={vol}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------------- Capa (tudo entre y≈300 e y≈1620) ----------------
export const CapaDorCabecaHud: React.FC = () => (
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
        fontWeight: 800,
        lineHeight: 1.02,
      }}
    >
      <div style={{ fontSize: 112, letterSpacing: -3, color: BRANCO }}>
        DOR DE CABEÇA?
      </div>
      <div
        style={{
          marginTop: 26,
          display: "inline-block",
          padding: "12px 34px",
          borderRadius: 18,
          background: NEON,
          color: BG0,
          fontSize: 58,
          boxShadow: `0 0 34px ${rgba(NEON, 0.5)}`,
        }}
      >
        QUAL TOMAR?
      </div>
    </div>
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      {[
        ["DIPIRONA", CIANO, 230, 880, -24],
        ["PARACETAMOL", NEON, 540, 960, 18],
        ["IBUPROFENO", OURO, 850, 880, -12],
      ].map(([nome, cor, x, y, r]) => (
        <g key={String(nome)}>
          <circle
            cx={Number(x)}
            cy={Number(y)}
            r={128}
            fill={rgba(PAINEL, 0.9)}
            stroke={String(cor)}
            strokeWidth={4}
          />
          <Capsula
            cx={Number(x)}
            cy={Number(y)}
            cor={String(cor)}
            comp={170}
            rot={Number(r)}
          />
          <text
            x={Number(x)}
            y={Number(y) + 190}
            textAnchor="middle"
            fill={String(cor)}
            fontFamily={SANS}
            fontWeight={800}
            fontSize={38}
          >
            {String(nome)}
          </text>
        </g>
      ))}
    </svg>
    <div
      style={{
        position: "absolute",
        top: 1380,
        width: W,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 50,
        color: OURO,
        textShadow: `0 0 24px ${rgba(OURO, 0.45)}`,
      }}
    >
      cada um tem um cuidado
    </div>
  </AbsoluteFill>
);
