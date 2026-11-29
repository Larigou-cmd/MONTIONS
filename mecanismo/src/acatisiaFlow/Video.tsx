// "Acatisia: a agonia depois da metoclopramida na veia" — farmacêutica pixel gerada no Flow (Omni 1.2, 7 clipes) (29/11/2026).
// Roteiro: roteiros/acatisia_flow.md. Narração dela (voz "Larigou", ElevenLabs v4) em public/acatisiaFlow/narracao_limpa.mp3, 52,9 s.
// Estilo copiado do vídeo de referência que ela mandou: personagem à direita, desenhos neon à esquerda, legenda numa caixa verde.
// Ela manteve "Plasil" na fala; na legenda e na tela aparece "metoclopramida". O logo só aparece no Me siga.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS } from "../fonts";
import { MONO } from "../modelo10/kit";
import { MeSiga, TelaFinal } from "../ondansetronaFlow/Video";
import FALA from "./fala.json";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NEON = "#3dff8f";
const LIMAO = "#f2e52e";
const VERM = "#ff5a5a";
const INK = "#f3fbf5";
const FUNDO = "#04120f";

// cada clipe começa na palavra (fala.json, 30 fps)
// Já 0 · Isso 177 · A metoclopramida 348 · Isso ajuda 549 · A ondansetrona 682 · A bula 948 · Os estudos 1319
const INICIOS = [0, 177, 348, 549, 682, 948, 1319];
const CORTE = 1595;
const SIGA = 100;
const FINAL = 90;
export const DURATION_ACATISIA = CORTE + SIGA + FINAL;
const durCena = (i: number) =>
  (i + 1 < INICIOS.length ? INICIOS[i + 1] : CORTE) - INICIOS[i];

const ent = (f: number, a: number, b = a + 10) =>
  interpolate(f, [a, b], [0, 1], clamp);
const sai = (f: number, a: number, b = a + 8) =>
  1 - interpolate(f, [a, b], [0, 1], clamp);

// ---------------- legenda na caixa verde (como na referência) ----------------
type Palavra = { w: string; f: number };
const FRASES: { ini: number; fim: number; texto: string; w: Palavra[] }[] = (() => {
  const ws = (FALA as Palavra[]).map((p, i, arr) => {
    // "o Plasil" / "do Plasil" -> "a metoclopramida" / "da metoclopramida" (sem marca na tela)
    let w = p.w;
    if (/^Plasil/.test(w)) w = w.replace("Plasil", "metoclopramida");
    if (arr[i + 1] && /^Plasil/.test(arr[i + 1].w)) {
      if (w === "o") w = "a";
      if (w === "do") w = "da";
    }
    return { w: w.replace("5-HT3", "5‑HT3"), f: p.f };
  });
  const out: { ini: number; fim: number; texto: string; w: Palavra[] }[] = [];
  let cur: Palavra[] = [];
  ws.forEach((p, i) => {
    cur.push(p);
    const fimFrase =
      /[.?!]$/.test(p.w) || (/[,:;]$/.test(p.w) && cur.length >= 4);
    if (fimFrase || cur.length >= 8 || i === ws.length - 1) {
      out.push({ ini: cur[0].f, fim: 0, texto: cur.map((c) => c.w).join(" "), w: cur });
      cur = [];
    }
  });
  out.forEach((o, i) => (o.fim = out[i + 1]?.ini ?? CORTE - 4));
  return out;
})();

const Legenda: React.FC<{ f: number; palavraAPalavra?: boolean }> = ({ f, palavraAPalavra = false }) => {
  const c = FRASES.find((o) => f >= o.ini && f < o.fim);
  if (!c) return null;
  const k = ent(f, c.ini, c.ini + 5);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1490,
        minHeight: 150,
        padding: "22px 30px",
        boxSizing: "border-box",
        borderRadius: 18,
        border: `3px solid ${NEON}`,
        background: "rgba(4,18,15,0.82)",
        boxShadow: `0 0 26px rgba(61,255,143,0.35)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 50,
        lineHeight: 1.22,
        color: INK,
        opacity: k,
      }}
    >
      {palavraAPalavra ? (
        <span>
          {c.w.map((p, i) => {
            const dita = f >= p.f;
            const chave = CHAVES.has(p.w.toLowerCase().replace(/[.,?!:;]/g, ""));
            return (
              <span
                key={i}
                style={{
                  color: !dita ? "rgba(243,251,245,0.38)" : chave ? NEON : INK,
                  textShadow: dita && chave ? `0 0 16px ${NEON}` : "none",
                  fontWeight: chave ? 800 : 700,
                }}
              >
                {p.w}{" "}
              </span>
            );
          })}
        </span>
      ) : (
        c.texto
      )}
    </div>
  );
};
// palavras que acendem em verde na legenda palavra por palavra
const CHAVES = new Set([
  "agonia", "acatisia", "inquietação", "metoclopramida", "barreira", "hematoencefálica", "d2",
  "dopamina", "enjoo", "motores", "ondansetrona", "5-ht3", "5‑ht3", "mecanismo", "bula", "lenta",
  "devagar", "garante", "conflitantes", "equipe", "saúde",
]);

// ---------------- desenhos neon do lado esquerdo ----------------
const brilho = (cor: string) =>
  `drop-shadow(0 0 10px ${cor}) drop-shadow(0 0 22px ${cor}88)`;
const Rotulo: React.FC<{
  t: string;
  x: number;
  y: number;
  size?: number;
  cor?: string;
  op?: number;
}> = ({ t, x, y, size = 54, cor = INK, op = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontFamily: MONO,
      fontSize: Math.round(size * 1.22),
      color: cor,
      opacity: op,
      letterSpacing: 1,
      textShadow: `0 0 14px ${cor}, 0 2px 0 #000`,
      whiteSpace: "pre",
      lineHeight: 1.05,
    }}
  >
    {t}
  </div>
);

// 1 · boneco inquieto com o soro
const Cena1: React.FC<{ f: number }> = ({ f }) => {
  const k = ent(f, 14, 26);
  const treme = f > 86 ? Math.sin(f * 1.7) * 5 : 0;
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g
          transform={`translate(${190 + treme} 820)`}
          style={{ filter: brilho(VERM) }}
        >
          <circle
            cx={0}
            cy={-170}
            r={52}
            fill="none"
            stroke={VERM}
            strokeWidth={9}
          />
          <path
            d="M-60 -100 L60 -100 L95 80 L60 80 L45 -20 L40 220 L10 220 L0 70 L-10 220 L-40 220 L-45 -20 L-60 80 L-95 80 Z"
            fill="rgba(255,90,90,0.08)"
            stroke={VERM}
            strokeWidth={9}
            strokeLinejoin="round"
          />
        </g>
        {f > 86 &&
          [0, 1, 2, 3].map((i) => {
            const a = -0.9 + i * 0.6 + Math.sin(f / 3 + i) * 0.1;
            const r = 150 + 10 * Math.sin(f / 2 + i);
            return (
              <path
                key={i}
                d={`M${190 + Math.cos(a) * r} ${720 + Math.sin(a) * r} l ${Math.cos(a) * 26} ${Math.sin(a) * 26}`}
                stroke={LIMAO}
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.6 + 0.4 * Math.sin(f / 2 + i)}
              />
            );
          })}
        <g transform="translate(340 520)" style={{ filter: brilho(NEON) }}>
          <rect
            x={-40}
            y={0}
            width={80}
            height={110}
            rx={18}
            fill="rgba(61,255,143,0.18)"
            stroke={NEON}
            strokeWidth={6}
          />
          <rect
            x={-32}
            y={40 + 30 * Math.min(1, f / 170)}
            width={64}
            height={62 - 30 * Math.min(1, f / 170)}
            rx={10}
            fill={NEON}
            opacity={0.6}
          />
          <path
            d="M0 110 L0 150 Q0 240 -90 300"
            fill="none"
            stroke={NEON}
            strokeWidth={5}
          />
        </g>
      </svg>
      <Rotulo
        t={"NA VEIA"}
        x={290}
        y={460}
        size={40}
        cor={NEON}
        op={ent(f, 30, 40)}
      />
    </AbsoluteFill>
  );
};

// 2 · cérebro com ACATISIA
const Cena2: React.FC<{ f: number }> = ({ f }) => {
  const k = ent(f, 4, 16);
  const pulso = 0.6 + 0.4 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{ opacity: k * sai(f, durCena(1) - 8, durCena(1)) }}>
      <Rotulo
        t="ACATISIA"
        x={40}
        y={500}
        size={86}
        cor={INK}
        op={ent(f, 38, 48)}
      />
      <Rotulo
        t={"inquietação\nintensa"}
        x={44}
        y={590}
        size={46}
        cor={LIMAO}
        op={ent(f, 72, 82)}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform="translate(200 870)" style={{ filter: brilho(NEON) }}>
          <path
            d="M-130 20 Q-150 -90 -60 -120 Q0 -160 70 -125 Q150 -95 140 0 Q160 60 100 90 L60 90 L50 140 L-10 140 L-20 95 Q-120 95 -130 20 Z"
            fill="rgba(61,255,143,0.08)"
            stroke={NEON}
            strokeWidth={7}
          />
          <path
            d="M-90 -40 Q-50 -80 -10 -40 T 70 -40 M-80 20 Q-40 -10 0 20 T 90 20"
            fill="none"
            stroke={NEON}
            strokeWidth={5}
            opacity={0.7}
          />
          {[
            [-60, -60],
            [30, -80],
            [80, 10],
            [-30, 40],
            [10, -10],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={14}
              fill={VERM}
              opacity={pulso * ent(f, 60 + i * 6, 70 + i * 6)}
              style={{ filter: brilho(VERM) }}
            />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 3 · metoclopramida passa a barreira e bloqueia o D2
const Cena3: React.FC<{ f: number }> = ({ f }) => {
  const k = ent(f, 4, 16);
  const passa = interpolate(f, [32, 80], [0, 1], clamp); // "atravessa a barreira"
  const bloqueia = ent(f, 109, 121); // "bloqueia"
  const y = 600 + passa * 330;
  return (
    <AbsoluteFill style={{ opacity: k * sai(f, durCena(2) - 8, durCena(2)) }}>
      <Rotulo t="METOCLOPRAMIDA" x={34} y={470} size={52} cor={INK} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line
          x1={40}
          y1={800}
          x2={420}
          y2={800}
          stroke={NEON}
          strokeWidth={6}
          strokeDasharray="22 14"
          opacity={ent(f, 50, 60)}
          style={{ filter: brilho(NEON) }}
        />
        <g transform={`translate(160 ${y})`} style={{ filter: brilho(LIMAO) }}>
          <circle r={30} fill={LIMAO} />
          <circle cx={36} cy={-18} r={16} fill={LIMAO} />
          <circle cx={-34} cy={20} r={14} fill={LIMAO} />
        </g>
        <g transform="translate(200 1080)" opacity={ent(f, 120, 132)}>
          <path
            d="M-90 -60 L-90 40 Q-90 70 -60 70 L60 70 Q90 70 90 40 L90 -60 L45 -60 L45 10 L-45 10 L-45 -60 Z"
            fill="rgba(61,255,143,0.12)"
            stroke={NEON}
            strokeWidth={6}
            style={{ filter: brilho(NEON) }}
          />
          {bloqueia > 0 && (
            <path
              d={`M-70 -80 L${-70 + 140 * bloqueia} ${-80 + 140 * bloqueia} M70 -80 L${70 - 140 * bloqueia} ${-80 + 140 * bloqueia}`}
              stroke={VERM}
              strokeWidth={14}
              strokeLinecap="round"
              style={{ filter: brilho(VERM) }}
            />
          )}
        </g>
      </svg>
      <Rotulo
        t={"barreira\nhematoencefálica"}
        x={40}
        y={820}
        size={34}
        cor={NEON}
        op={ent(f, 60, 72)}
      />
      <Rotulo
        t={"receptor D2\n(dopamina)"}
        x={60}
        y={1170}
        size={40}
        cor={INK}
        op={ent(f, 140, 152)}
      />
    </AbsoluteFill>
  );
};

// 4 · ajuda no enjoo, mas efeitos motores
const Cena4: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill
    style={{ opacity: ent(f, 4, 14) * sai(f, durCena(3) - 8, durCena(3)) }}
  >
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 620,
        display: "flex",
        flexDirection: "column",
        gap: 40,
      }}
    >
      {(
        [
          ["✓ enjoo", NEON, 26],
          ["⚠ efeitos\n  motores", LIMAO, 75],
        ] as [string, string, number][]
      ).map(([t, cor, at]) => {
        const k = ent(f, at, at + 10);
        return (
          <div
            key={t}
            style={{
              opacity: k,
              transform: `translateX(${(1 - k) * -40}px)`,
              padding: "18px 26px",
              border: `4px solid ${cor}`,
              borderRadius: 16,
              background: "rgba(4,18,15,0.75)",
              fontFamily: MONO,
              fontSize: 56,
              color: cor,
              textShadow: `0 0 14px ${cor}`,
              whiteSpace: "pre",
              lineHeight: 1,
            }}
          >
            {t}
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

// 5 · ondansetrona: 5-HT3, outro mecanismo
const Cena5: React.FC<{ f: number }> = ({ f }) => {
  const k = ent(f, 14, 26);
  const encaixa = interpolate(f, [80, 110], [0, 1], clamp); // "receptores 5-HT3"
  const naoD2 = ent(f, 186, 198); // "Não faz o mesmo bloqueio"
  return (
    <AbsoluteFill style={{ opacity: k * sai(f, durCena(4) - 8, durCena(4)) }}>
      <Rotulo t="ONDANSETRONA" x={34} y={470} size={56} cor={INK} />
      <Rotulo
        t="outro mecanismo"
        x={38}
        y={540}
        size={38}
        cor={NEON}
        op={ent(f, 150, 160)}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g
          transform={`translate(200 ${700 + encaixa * 190})`}
          style={{ filter: brilho(NEON) }}
        >
          <rect x={-34} y={-34} width={68} height={68} rx={12} fill={NEON} />
        </g>
        <g transform="translate(200 960)" style={{ filter: brilho(NEON) }}>
          <path
            d="M-90 -20 L-90 60 L90 60 L90 -20 L40 -20 L40 30 L-40 30 L-40 -20 Z"
            fill="rgba(61,255,143,0.12)"
            stroke={NEON}
            strokeWidth={6}
          />
        </g>
      </svg>
      <Rotulo
        t="5-HT3" x={110}
        y={1050}
        size={56}
        cor={NEON}
        op={ent(f, 94, 104)}
      />
      <Rotulo
        t={"✕ não bloqueia\n  dopamina"}
        x={40}
        y={1150}
        size={42}
        cor={LIMAO}
        op={naoD2}
      />
    </AbsoluteFill>
  );
};

// 6 · aplicação lenta (≥ 3 min), mas não é garantia
const Cena6: React.FC<{ f: number }> = ({ f }) => {
  const k = ent(f, 10, 22);
  const empurra = interpolate(f, [80, 250], [0, 1], clamp);
  const relogio = (f / 30) * 0.6;
  const mas = ent(f, 256, 268); // "Mas ir devagar"
  return (
    <AbsoluteFill style={{ opacity: k * sai(f, durCena(5) - 8, durCena(5)) }}>
      <Rotulo t="NA VEIA:" x={40} y={470} size={52} cor={INK} />
      <Rotulo
        t="DEVAGAR"
        x={40}
        y={530}
        size={72}
        cor={NEON}
        op={ent(f, 89, 99)}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform="translate(70 760)" style={{ filter: brilho(NEON) }}>
          <rect
            x={0}
            y={0}
            width={270}
            height={70}
            rx={12}
            fill="rgba(61,255,143,0.12)"
            stroke={NEON}
            strokeWidth={6}
          />
          <rect
            x={10}
            y={10}
            width={250 * (1 - empurra) + 4}
            height={50}
            rx={8}
            fill={NEON}
            opacity={0.55}
          />
          <rect x={-40 + 0} y={20} width={44} height={30} fill={NEON} />
          <line
            x1={270}
            y1={35}
            x2={330}
            y2={35}
            stroke={NEON}
            strokeWidth={6}
          />
          <rect
            x={250 * (1 - empurra) + 4}
            y={-10}
            width={12}
            height={90}
            fill={INK}
          />
        </g>
        <g transform="translate(200 1000)" style={{ filter: brilho(LIMAO) }}>
          <circle
            r={90}
            fill="rgba(242,229,46,0.08)"
            stroke={LIMAO}
            strokeWidth={7}
          />
          <line
            x1={0}
            y1={0}
            x2={Math.sin(relogio) * 70}
            y2={-Math.cos(relogio) * 70}
            stroke={LIMAO}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <circle r={9} fill={LIMAO} />
        </g>
      </svg>
      <Rotulo
        t="≥ 3 min"
        x={110}
        y={1110}
        size={64}
        cor={LIMAO}
        op={ent(f, 89, 99)}
      />
      {mas > 0 && (
        <div
          style={{
            position: "absolute",
            left: 34,
            top: 1210,
            opacity: mas,
            padding: "12px 20px",
            border: `4px solid ${VERM}`,
            borderRadius: 14,
            background: "rgba(4,18,15,0.8)",
            fontFamily: MONO,
            fontSize: 56,
            color: VERM,
            textShadow: `0 0 12px ${VERM}`,
            whiteSpace: "pre",
            lineHeight: 1,
          }}
        >
          {"devagar ≠\ngarantia"}
        </div>
      )}
    </AbsoluteFill>
  );
};

// 7 · estudos conflitantes, avise a equipe, pergunta
const Cena7: React.FC<{ f: number }> = ({ f }) => {
  const k = ent(f, 4, 14);
  const inclina = Math.sin(f / 9) * 10 * sai(f, 80, 90);
  const avise = ent(f, 144, 156); // "avise"
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <AbsoluteFill style={{ opacity: sai(f, 84, 92) }}>
        <Rotulo
          t={"ESTUDOS\nCONFLITANTES"}
          x={34}
          y={500}
          size={54}
          cor={INK}
        />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g
            transform={`translate(200 900) rotate(${inclina})`}
            style={{ filter: brilho(LIMAO) }}
          >
            <line
              x1={-150}
              y1={0}
              x2={150}
              y2={0}
              stroke={LIMAO}
              strokeWidth={7}
            />
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={160}
              stroke={LIMAO}
              strokeWidth={7}
            />
            <path
              d="M-190 0 L-110 0 L-150 -60 Z M110 0 L190 0 L150 -60 Z"
              fill="none"
              stroke={LIMAO}
              strokeWidth={6}
            />
          </g>
        </svg>
      </AbsoluteFill>
      {avise > 0 && (
        <div
          style={{
            position: "absolute",
            left: 34,
            top: 640,
            width: 400,
            opacity: avise * sai(f, 195, 203),
            transform: `scale(${0.9 + 0.1 * avise})`,
            padding: "26px 22px",
            border: `5px solid ${NEON}`,
            borderRadius: 20,
            background: "rgba(4,18,15,0.82)",
            fontFamily: MONO,
            fontSize: 62,
            color: NEON,
            textShadow: `0 0 16px ${NEON}`,
            lineHeight: 1,
          }}
        >
          AVISE A EQUIPE DE SAÚDE
        </div>
      )}
      <Rotulo
        t="?"
        x={150}
        y={620}
        size={260}
        cor={LIMAO}
        op={ent(f, 200, 210)}
      />
    </AbsoluteFill>
  );
};


// cápsula em pixel que cobre a estrelinha do Gemini (marca dos clipes do Vids), pedido dela em 29/11/2026
const CAPSULA_PIXELS = [
  "..XXXXXXXXXXXX..",
  ".XWWWWWWGGGGGGX.",
  "XWHWWWWWGGGGGGGX",
  "XWHWWWWWGGGGGDGX",
  "XWWWWWWWGGGGGDGX",
  "XWWWWWWWGGGGGGGX",
  ".XWWWWWWGGGGGGX.",
  "..XXXXXXXXXXXX..",
];
const CapsulaPixel: React.FC<{ f: number }> = ({ f }) => {
  const B = 10; // tamanho de cada pixel (aumentado a pedido dela)
  const cor: Record<string, string> = { X: "#0b2a1f", W: "#f3fbf5", H: "#ffffff", G: NEON, D: "#1fa860" };
  const y = Math.sin(f / 14) * 3;
  return (
    <svg
      width={16 * B}
      height={8 * B}
      style={{ position: "absolute", left: 896 - 8 * B, top: 1742 - 4 * B + y, transform: "rotate(-12deg)", filter: "drop-shadow(0 0 10px rgba(61,255,143,0.55))" }}
    >
      {CAPSULA_PIXELS.flatMap((linha, r) =>
        [...linha].map((c, k) => (c === "." ? null : <rect key={r + "-" + k} x={k * B} y={r * B} width={B} height={B} fill={cor[c]} />)),
      )}
    </svg>
  );
};


// ---------- gancho escrito + rótulos em pixel sobre os desenhos do Vids (pedido dela em 29/11/2026) ----------
// [entra, sai, texto, x, y, tamanho, cor] em quadros do vídeo inteiro
const ROTULOS_VIDS: [number, number, string, number, number, number, string][] = [
  [219, 344, "ACATISIA", 50, 400, 64, INK],
  [251, 344, "inquietação\nintensa", 50, 1040, 44, LIMAO],
  [352, 545, "METOCLOPRAMIDA", 40, 590, 48, INK],
  [457, 545, "receptor D2", 60, 1380, 44, VERM],
  [587, 678, "✓ enjoo", 300, 690, 44, NEON],
  [636, 678, "⚠ efeitos\n  motores", 270, 1270, 40, LIMAO],
  [699, 944, "ONDANSETRONA", 40, 680, 48, INK],
  [776, 944, "5-HT3", 70, 1340, 56, NEON],
  [1037, 1315, "APLICAÇÃO LENTA", 40, 650, 44, INK],
  [1037, 1315, "≥ 3 min", 190, 1010, 48, LIMAO],
  [1323, 1590, "ESTUDOS\nCONFLITANTES", 40, 640, 46, INK],
];
const SobreVids: React.FC<{ f: number }> = ({ f }) => {
  const g = Math.min(ent(f, 0, 8), sai(f, 160, 172));
  const tremida = f < 14 ? Math.sin(f * 2.4) * 10 * (1 - f / 14) : 0;
  return (
    <AbsoluteFill>
      {g > 0 && (
        <div
          style={{
            position: "absolute",
            top: 250,
            left: 40,
            right: 40,
            textAlign: "center",
            fontFamily: MONO,
            fontSize: 120,
            lineHeight: 0.95,
            color: INK,
            opacity: g,
            transform: `translateX(${tremida}px) scale(${0.9 + 0.1 * g})`,
            textShadow: "0 4px 0 #000, 0 0 22px rgba(0,0,0,0.8)",
          }}
        >
          <span style={{ color: VERM, textShadow: `0 0 20px ${VERM}, 0 4px 0 #000` }}>AGONIA</span> DEPOIS
          <br />
          DO SORO?
        </div>
      )}
      {ROTULOS_VIDS.map(([de, ate, txt, x, y, s, cor], i) => {
        const k = Math.min(ent(f, de, de + 8), sai(f, ate - 8, ate));
        if (k <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
            <div
              style={{
                display: "inline-block",
                padding: "4px 12px",
                background: "rgba(4,18,15,0.78)",
                border: `3px solid ${cor}`,
                borderRadius: 8,
                fontFamily: MONO,
                fontSize: Math.round(s * 1.6),
                lineHeight: 1,
                color: cor,
                whiteSpace: "pre",
                textShadow: `0 0 12px ${cor}`,
              }}
            >
              {txt}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const CENAS = [Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7];

// versao "vids": clipes do Google Vids (visual que ela escolheu), sem o som deles, com a boca do Rhubarb e sem os desenhos em código
export const VideoAcatisia: React.FC<{ versao?: "flow" | "vids" | "eleven" }> = ({ versao = "flow" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      {INICIOS.map((de, i) => {
        const dur = durCena(i);
        const rate = 1; // os clipes boca1..7 já vêm cortados no tempo da fala, com a boca do Rhubarb
        const C = CENAS[i];
        return (
          <Sequence key={i} from={de} durationInFrames={dur}>
            <AbsoluteFill>
              <OffthreadVideo
                src={staticFile(`acatisiaFlow/${versao === "eleven" ? "eboca" : versao === "vids" ? "vboca" : "boca"}${i + 1}.mp4`)}
                muted
                playbackRate={rate}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </AbsoluteFill>
            {versao === "flow" && (<AbsoluteFill
              style={{
                background:
                  "linear-gradient(90deg, rgba(2,10,8,0.55) 0%, rgba(2,10,8,0.25) 38%, rgba(2,10,8,0) 50%)",
              }}
            />)}
            {versao === "flow" && <Cena f={C} />}
          </Sequence>
        );
      })}
      {versao !== "flow" && f < CORTE && <CapsulaPixel f={f} />}
      {versao !== "flow" && f < CORTE && <SobreVids f={f} />}
      {f < CORTE && <Legenda f={f} palavraAPalavra={versao !== "flow"} />}
      <Sequence from={CORTE} durationInFrames={SIGA}>
        <MeSiga />
      </Sequence>
      <Sequence from={CORTE + SIGA} durationInFrames={FINAL}>
        <TelaFinal />
      </Sequence>

      <Audio src={staticFile("acatisiaFlow/narracao_limpa.mp3")} />
      {versao !== "flow" && (
        // fundo tecnológico bem baixo (pedido dela em 29/11/2026): abaixa quando ela fala e some no fim
        <Sequence from={0} durationInFrames={CORTE + SIGA}>
          <Audio
            src={staticFile("sfx_openverse/fundo_arp.mp3")}
            loop
            volume={(fr) =>
              0.14 *
              (1 - 0.55 * (FALANDO[fr] ?? 0)) *
              interpolate(fr, [0, 20, CORTE + SIGA - 30, CORTE + SIGA], [0, 1, 1, 0], clamp)
            }
          />
        </Sequence>
      )}
      {(versao === "flow" ? SFX : SFX_VIDS).map(([x, nome, vol], i) => (
        <Sequence key={"s" + i} from={x} durationInFrames={75}>
          <Audio
            src={staticFile(
              nome.startsWith("kit:") ? K + nome.slice(4) : OV + nome + ".mp3",
            )}
            // abaixa 60% enquanto ela fala e some suave no fim (efeitos sempre de fundo)
            volume={(fr) =>
              vol *
              (versao === "flow" ? 1 : 0.7) * // efeitos 3 dB mais baixos com o fundo (Earshot: batidas demais)
              (1 - 0.6 * (FALANDO[x + fr] ?? 0)) *
              interpolate(fr, [0, 2, 60, 74], [0, 1, 1, 0], clamp)
            }
          />
        </Sequence>
      ))}
      <Sequence from={CORTE + SIGA + 2} durationInFrames={FINAL - 2}>
        <Audio
          src={staticFile(K + "logo-stings/sting-bright-short.wav")}
          volume={0.7}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// a cena recebe o quadro local da Sequence
const Cena: React.FC<{ f: React.FC<{ f: number }> }> = ({ f: C }) => {
  const q = useCurrentFrame();
  return <C f={q} />;
};

const OV = "sfx_openverse/";
const K = "sfxkit/sfx-kit-main/sounds/";
// [quadro, efeito, volume] — baixos sob a voz
const SFX: [number, string, number][] = [
  [86, "grave_curto", 0.18], // agonia
  [177 + 38, "pop", 0.22], // ACATISIA
  [348 + 109, "tique", 0.16], // bloqueia D2
  [549 + 26, "pop", 0.2], // enjoo ✓
  [549 + 75, "tique", 0.16], // efeitos motores
  [682 + 94, "pop", 0.2], // 5-HT3
  [948 + 89, "ding", 0.14], // devagar
  [948 + 256, "grave_curto", 0.18], // não é garantia
  [1319 + 144, "carimbo", 0.22], // avise a equipe
  ...INICIOS.slice(1).map(
    (de) =>
      [de - 4, "kit:whooshes/whoosh-medium-soft.wav", 0.1] as [
        number,
        string,
        number,
      ],
  ),
  [CORTE, "kit:whooshes/whoosh-medium-soft.wav", 0.14],
  [CORTE + 4, "pop", 0.26],
  [CORTE + 22, "ding", 0.12],
];

// 1 enquanto a voz fala (palavra até a próxima, se o intervalo for curto), suavizado
const FALANDO: number[] = (() => {
  const w = FALA as { w: string; f: number }[];
  const a = new Array(DURATION_ACATISIA + 1).fill(0);
  w.forEach((p, i) => {
    const fim = i + 1 < w.length && w[i + 1].f - p.f < 15 ? w[i + 1].f : p.f + 14;
    for (let fr = p.f; fr < fim + 4 && fr < a.length; fr++) a[fr] = 1;
  });
  return a.map((_, i) => {
    let s = 0, n = 0;
    for (let j = i - 8; j <= i + 8; j++) if (a[j] !== undefined) { s += a[j]; n++; }
    return s / n;
  });
})();

// efeitos reais do Openverse (CC0) para o visual do Vids/ElevenLabs: [quadro, efeito, volume]
const SFX_VIDS: [number, string, number][] = [
  [8, "coracao", 0.24], // corpo inquieto: batimento
  [28, "coracao", 0.22],
  [75, "gota", 0.2], // soro pingando
  [114, "coracao", 0.24], // "impossível ficar parada"
  [134, "coracao", 0.22],
  [219, "zap", 0.1], // "acatisia": cérebro agitado
  [380, "kit:whooshes/whoosh-medium-soft.wav", 0.14], // a molécula atravessa a barreira
  [457, "trava", 0.24], // "bloqueia" o receptor
  [587, "ding", 0.14], // ✓ enjoo
  [636, "alerta", 0.14], // ⚠ efeitos motores
  [776, "trava", 0.24], // encaixa no 5-HT3
  [834, "pop", 0.18], // "outro mecanismo"
  [958, "papel", 0.26], // ela pega a bula
  [1037, "relogio", 0.2], // "lenta": relógio
  [1204, "grave_curto", 0.18], // "Mas ir devagar não garante"
  [1463, "carimbo", 0.22], // "avise a equipe de saúde"
  [1557, "ding", 0.12], // pergunta final
  ...INICIOS.slice(1).map(
    (de) => [de - 4, "kit:whooshes/whoosh-medium-soft.wav", 0.1] as [number, string, number],
  ),
  [CORTE, "kit:whooshes/whoosh-medium-soft.wav", 0.14],
  [CORTE + 4, "pop", 0.26],
  [CORTE + 22, "ding", 0.12],
];

export const VideoAcatisiaVids: React.FC = () => <VideoAcatisia versao="vids" />;

// versao "eleven": clipes do Vids com a boca sincronizada pelo ElevenLabs (Veed Lipsync), 29/11/2026
export const VideoAcatisiaEleven: React.FC = () => <VideoAcatisia versao="eleven" />;
