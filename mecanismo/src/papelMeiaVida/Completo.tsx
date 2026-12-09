import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MAO, SANS } from "../fonts";
import falaJson from "./fala.json";

// Vídeo completo da meia-vida (explicador em papel). Quadros marcados pela fala (fala.json).
export const DURATION_MEIAVIDA_COMPLETO = 2310;

const PAPEL = "#E8F2EE";
const SALVIA = "#9DC7B4";
const SALVIA_ESC = "#5E9C82";
const NUMERO = "#1F6B4F";
const VERDE = "#0A261C";
const TINTA = "#2E2A26";

const sombra =
  "drop-shadow(0 10px 0 rgba(0,0,0,0.18)) drop-shadow(0 18px 22px rgba(0,0,0,0.38))";
const preso = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const rasgado = (seed: string) => {
  const p: string[] = [];
  const n = 22;
  for (let i = 0; i <= n; i++)
    p.push(`${(i / n) * 100}% ${random(`${seed}t${i}`) * 5}px`);
  for (let i = n; i >= 0; i--)
    p.push(`${(i / n) * 100}% calc(100% - ${random(`${seed}b${i}`) * 9}px)`);
  return `polygon(${p.join(",")})`;
};

const useTremido = (seed: string, graus = 0.45) => {
  const f = useCurrentFrame();
  return (random(`${seed}${Math.floor(f / 4)}`) - 0.5) * graus * 2;
};

// entra pulando no quadro "de" e sai no quadro "ate"
const Peca: React.FC<{
  id: string;
  de: number;
  ate?: number;
  giro?: number;
  style: React.CSSProperties;
  children: React.ReactNode;
}> = ({ id, de, ate = 99999, giro = 0, style, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useTremido(id);
  if (f < de || f >= ate) return null;
  const s = spring({
    frame: f - de,
    fps,
    config: { damping: 11, stiffness: 140, mass: 0.7 },
  });
  return (
    <div
      style={{
        position: "absolute",
        filter: sombra,
        transform: `scale(${s}) rotate(${giro + t}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Papel: React.FC<{
  id: string;
  de: number;
  ate?: number;
  cor?: string;
  giro?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  children?: React.ReactNode;
}> = ({ id, de, ate, cor = PAPEL, giro, x, y, w, h, children }) => (
  <Peca
    id={id}
    de={de}
    ate={ate}
    giro={giro}
    style={{ left: x, top: y, width: w, height: h }}
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        background: cor,
        clipPath: rasgado(id),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      {children}
    </div>
  </Peca>
);

const Faixa: React.FC<{
  id: string;
  de: number;
  ate: number;
  children: React.ReactNode;
}> = ({ id, de, ate, children }) => (
  <Papel id={id} de={de} ate={ate} giro={-1.5} x={90} y={320} w={900} h={200}>
    <div
      style={{ color: VERDE, fontWeight: 800, fontSize: 60, lineHeight: 1.14 }}
    >
      {children}
    </div>
  </Papel>
);

export const Mao: React.FC<{
  s?: number;
  cor?: string;
  children: React.ReactNode;
}> = ({ s = 64, cor = TINTA, children }) => (
  <div
    style={{
      fontFamily: MAO,
      fontWeight: 700,
      fontSize: s,
      lineHeight: 1.02,
      color: cor,
    }}
  >
    {children}
  </div>
);

export const Num: React.FC<{ s: number; children: React.ReactNode }> = ({
  s,
  children,
}) => (
  <div
    style={{ fontWeight: 800, fontSize: s, lineHeight: 1.02, color: NUMERO }}
  >
    {children}
  </div>
);

export const Capsula: React.FC<{ w?: number }> = ({ w = 112 }) => (
  <div
    style={{
      width: w,
      height: w * 0.52,
      borderRadius: w,
      overflow: "hidden",
      display: "flex",
      border: `5px solid ${PAPEL}`,
      boxSizing: "border-box",
    }}
  >
    <div style={{ flex: 1, background: SALVIA_ESC }} />
    <div style={{ flex: 1, background: SALVIA }} />
  </div>
);

const Relogio: React.FC<{
  id: string;
  de: number;
  ate: number;
  x: number;
  y: number;
  d: number;
  voltas: number;
}> = ({ id, de, ate, x, y, d, voltas }) => {
  const f = useCurrentFrame();
  const passo = Math.floor(Math.max(0, f - de) / 3) * 3; // ponteiro em stop-motion
  const ang = (passo / 30) * 360 * voltas;
  return (
    <Peca
      id={id}
      de={de}
      ate={ate}
      style={{ left: x, top: y, width: d, height: d }}
    >
      <svg viewBox="0 0 200 200" width={d} height={d}>
        <circle cx="100" cy="100" r="98" fill={PAPEL} />
        <circle
          cx="100"
          cy="100"
          r="86"
          fill="none"
          stroke={SALVIA}
          strokeWidth="6"
        />
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x="97"
            y="20"
            width="6"
            height={i % 3 === 0 ? 18 : 10}
            fill={VERDE}
            transform={`rotate(${i * 30} 100 100)`}
          />
        ))}
        <rect
          x="95"
          y="52"
          width="10"
          height="52"
          rx="5"
          fill={VERDE}
          transform={`rotate(${ang / 12} 100 100)`}
        />
        <rect
          x="97"
          y="30"
          width="6"
          height="74"
          rx="3"
          fill={NUMERO}
          transform={`rotate(${ang} 100 100)`}
        />
        <circle cx="100" cy="100" r="9" fill={VERDE} />
      </svg>
    </Peca>
  );
};

// 16 cápsulas dentro do "vaso" de papel; caem pela metade em cada corte
const ORDEM = [15, 0, 12, 3, 9, 6, 14, 1, 11, 4, 13, 2, 7, 8, 10];
const Vaso: React.FC<{ de: number; ate: number; cortes: number[] }> = ({
  de,
  ate,
  cortes,
}) => {
  const f = useCurrentFrame();
  if (f < de || f >= ate) return null;
  const s = interpolate(f, [de, de + 12], [0, 1], preso);
  return (
    <AbsoluteFill style={{ opacity: s }}>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 660,
          width: 940,
          height: 580,
          borderRadius: 130,
          background: "rgba(157,199,180,0.14)",
          border: `16px solid ${SALVIA_ESC}`,
          boxSizing: "border-box",
          filter: sombra,
        }}
      />
      {Array.from({ length: 16 }, (_, i) => {
        const pos = ORDEM.indexOf(i);
        const onda =
          pos < 0 ? 99 : pos < 8 ? 0 : pos < 12 ? 1 : pos < 14 ? 2 : 3;
        const quando =
          cortes[onda] === undefined ? null : cortes[onda] + Math.floor((pos % 8) / 3) * 7;
        const q =
          quando === null
            ? 0
            : interpolate(f, [quando, quando + 24], [0, 1], {
                ...preso,
                easing: Easing.in(Easing.quad),
              });
        const x = 215 + (i % 4) * 180;
        const y = 740 + Math.floor(i / 4) * 118;
        const balanco = Math.sin((f + i * 11) / 14) * 7;
        return (
          <React.Fragment key={i}>
            {q > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: 112,
                  height: 58,
                  borderRadius: 40,
                  border: `4px dashed ${PAPEL}`,
                  opacity: 0.25,
                }}
              />
            )}
            {q < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: x + balanco,
                  top: y,
                  filter: sombra,
                  opacity: 1 - q,
                  transform: `translate(${q * (random(`dx${i}`) - 0.5) * 50}px, ${q * 300}px) rotate(${-14 + q * (random(`rot${i}`) - 0.5) * 60}deg)`,
                }}
              >
                <Capsula />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// uma dose a cada meia-vida: 100 → 150 → 175 → 188 → 194
const DOSES = [
  { em: 1069, sobra: 0 },
  { em: 1119, sobra: 50 },
  { em: 1199, sobra: 75 },
  { em: 1240, sobra: 87.5 },
  { em: 1285, sobra: 93.75 },
];
const Grafico: React.FC<{ de: number; ate: number }> = ({ de, ate }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < de || f >= ate) return null;
  const BASE = 1250;
  const K = 2.5; // px por unidade
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 110,
          top: BASE,
          width: 860,
          height: 12,
          background: PAPEL,
          filter: sombra,
        }}
      />
      {DOSES.map((d, i) => {
        if (f < d.em) return null;
        const s = spring({ frame: f - d.em, fps, config: { damping: 13 } });
        const x = 135 + i * 170;
        const hSobra = d.sobra * K * Math.min(1, s * 1.4);
        const hNova = 100 * K * s;
        return (
          <div key={i} style={{ filter: sombra }}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: BASE - hSobra,
                width: 130,
                height: hSobra,
                background: SALVIA_ESC,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x,
                top: BASE - hSobra - hNova,
                width: 130,
                height: hNova,
                background: PAPEL,
                borderRadius: "10px 10px 0 0",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x,
                top: BASE + 22,
                width: 130,
                textAlign: "center",
              }}
            >
              <Mao s={46} cor={PAPEL}>
                dose {i + 1}
              </Mao>
            </div>
          </div>
        );
      })}
      {f >= 1262 && (
        <div style={{ position: "absolute", left: 600, top: 684, width: 370, textAlign: "right" }}>
          <Mao s={50} cor={SALVIA}>
            nível estável
          </Mao>
        </div>
      )}
      {f >= 1250 && (
        <div
          style={{
            position: "absolute",
            left: 110,
            top: BASE - 200 * K - 12,
            width: interpolate(f, [1250, 1285], [0, 860], preso),
            borderTop: `8px dashed ${SALVIA}`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  const brilho = ((f % 420) / 420) * 160 - 30;
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(152deg, #020705 0%, #0A261C 22%, #04110C 40%, #12392A 55%, #05150F 70%, #0B281D 84%, #010503 100%)",
      }}
    >
      <svg width="1080" height="1920">
        <filter id="escovado">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.004 0.7"
            numOctaves="3"
            seed="7"
          />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.85  0 0 0 0 0.70  0 0 0 0.22 -0.04" />
        </filter>
        <rect width="1080" height="1920" filter="url(#escovado)" />
      </svg>
      <AbsoluteFill
        style={{
          background: `linear-gradient(118deg, transparent ${brilho - 16}%, rgba(120,220,175,0.13) ${brilho}%, transparent ${brilho + 16}%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 40%, rgba(0,0,0,0.6) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Figado: React.FC = () => (
  <svg viewBox="0 0 300 220" width="100%" height="100%">
    <path
      d="M18 78 C40 20 150 8 232 30 C282 42 292 78 262 100 C226 124 188 122 160 150 C130 188 96 212 62 196 C22 176 4 122 18 78 Z"
      fill={SALVIA}
      stroke={PAPEL}
      strokeWidth="9"
    />
    <path
      d="M168 34 C150 74 150 108 160 146"
      fill="none"
      stroke={SALVIA_ESC}
      strokeWidth="7"
      strokeLinecap="round"
    />
  </svg>
);

const Rim: React.FC<{ espelho?: boolean }> = ({ espelho }) => (
  <svg
    viewBox="0 0 160 220"
    width="100%"
    height="100%"
    style={{ transform: espelho ? "scaleX(-1)" : undefined }}
  >
    <path
      d="M92 10 C148 14 156 90 140 142 C124 196 78 224 42 204 C10 186 14 148 44 132 C66 120 66 100 44 88 C10 70 36 6 92 10 Z"
      fill={SALVIA_ESC}
      stroke={PAPEL}
      strokeWidth="9"
    />
  </svg>
);


// ---- som: voz + efeitos reais (Openverse, CC0) + trilha calma só nos respiros ----
const SFX = (n: string) => staticFile(`papelMeiaVida/sfx/${n}.mp3`);
const EVENTOS: { f: number; a: string; v: number }[] = [
  ...[4, 146, 325, 608, 765, 975, 1050, 1405, 1540, 1790].map((f, i) => ({ f: f + 2, a: i % 2 ? "slide2" : "slide", v: 0.5 })),
  ...[96, 450, 510, 570].map((f) => ({ f: f + 3, a: "pop2", v: 0.45 })),
  ...[1069, 1119, 1199, 1240, 1285].map((f) => ({ f: f + 2, a: "pop", v: 0.4 })),
  { f: 290, a: "flip2", v: 0.5 },
  { f: 688, a: "pop", v: 0.55 },
  { f: 860, a: "flip", v: 0.45 },
  { f: 940, a: "flip", v: 0.45 },
  { f: 1252, a: "flip2", v: 0.45 },
  { f: 1350, a: "flip", v: 0.45 },
  { f: 1480, a: "flip2", v: 0.45 },
  { f: 1583, a: "whoosh", v: 0.35 },
  { f: 1800, a: "slide2", v: 0.5 },
  { f: 2000, a: "flip", v: 0.5 },
  { f: 2062, a: "chime", v: 0.5 },
  { f: 2188, a: "flip2", v: 0.45 },
];
const RELOGIOS = [[156, 325], [830, 975], [1412, 1540], [1630, 1790]];

const falando = (() => {
  const n = DURATION_MEIAVIDA_COMPLETO;
  const a = new Array<boolean>(n).fill(false);
  const w = falaJson as { w: string; f: number }[];
  w.forEach((x, i) => {
    const fim = Math.min(w[i + 1] ? w[i + 1].f : x.f + 14, x.f + 14);
    for (let k = x.f; k < fim && k < n; k++) a[k] = true;
  });
  return a;
})();
const distFala = (f: number) => {
  for (let d = 0; d <= 18; d++) if (falando[f - d] || falando[f + d]) return d;
  return 18;
};

const Som: React.FC = () => (
  <>
    <Audio
      src={staticFile("papelMeiaVida/trilha.mp3")}
      volume={(f) => {
        const base = 0.05 + 0.13 * (distFala(f) / 18); // 0,05 sob a voz, 0,18 nos respiros
        return base * interpolate(f, [0, 20, 2190, 2300], [0, 1, 1, 0], preso);
      }}
    />
    {EVENTOS.map((e, i) => (
      <Sequence key={i} from={e.f} durationInFrames={90}>
        <Audio src={SFX(e.a)} volume={e.v} />
      </Sequence>
    ))}
    {RELOGIOS.map(([de, ate], i) => (
      <Sequence key={`t${i}`} from={de} durationInFrames={ate - de}>
        <Audio src={SFX("tick")} volume={0.14} loop />
      </Sequence>
    ))}
  </>
);

export const VideoMeiaVidaCompleto: React.FC = () => {
  const f = useCurrentFrame();
  const pct = [
    { de: 338, v: "100%", l: "no sangue" },
    { de: 455, v: "50%", l: "1 meia-vida" },
    { de: 515, v: "25%", l: "2 meias-vidas" },
    { de: 575, v: "12,5%", l: "3 meias-vidas" },
  ];
  const atual = [...pct].reverse().find((p) => f >= p.de);
  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: TINTA }}>
      <Fundo />
      <Audio src={staticFile("papelMeiaVida/narracao.mp3")} />
      <Som />
      <AbsoluteFill style={{ transform: "translateY(60px)" }}>

      {/* 1. gancho */}
      <Faixa id="f1" de={0} ate={146}>
        O REMÉDIO NÃO SAI
        <br />
        DE UMA VEZ
      </Faixa>
      <Vaso de={0} ate={146} cortes={[96]} />
      <Papel
        id="aos"
        de={103}
        ate={146}
        cor={SALVIA}
        giro={2}
        x={290}
        y={1330}
        w={500}
        h={130}
      >
        <Mao s={72}>vai aos poucos</Mao>
      </Papel>

      {/* 2. o nome */}
      <Faixa id="f2" de={146} ate={325}>
        QUANTO TEMPO PARA
        <br />
        CAIR PELA METADE?
      </Faixa>
      <Relogio
        id="r2"
        de={156}
        ate={325}
        x={290}
        y={630}
        d={500}
        voltas={0.7}
      />
      <Papel
        id="nome"
        de={290}
        ate={325}
        cor={SALVIA}
        giro={-3}
        x={170}
        y={1230}
        w={740}
        h={220}
      >
        <Mao s={140}>meia-vida</Mao>
      </Papel>

      {/* 3. a queda */}
      <Faixa id="f3" de={325} ate={608}>
        A CADA MEIA-VIDA,
        <br />
        SOBRA A METADE
      </Faixa>
      <Vaso de={325} ate={608} cortes={[450, 510, 570]} />
      {atual && (
        <Papel
          key={atual.v}
          id={`p${atual.v}`}
          de={atual.de}
          ate={608}
          giro={1}
          x={250}
          y={1310}
          w={580}
          h={260}
        >
          <Num s={140}>{atual.v}</Num>
          <Mao s={58}>{atual.l}</Mao>
        </Papel>
      )}

      {/* 4. cinco meias-vidas */}
      <Faixa id="f4" de={608} ate={765}>
        E DEPOIS DE
        <br />5 MEIAS-VIDAS?
      </Faixa>
      {[0, 1, 2, 3, 4].map((i) => (
        <Relogio
          key={i}
          id={`mini${i}`}
          de={632 + i * 8}
          ate={765}
          x={100 + i * 182}
          y={610}
          d={150}
          voltas={1}
        />
      ))}
      <Papel
        id="n97"
        de={688}
        ate={765}
        giro={-1.5}
        x={140}
        y={860}
        w={800}
        h={500}
      >
        <Num s={210}>≈97%</Num>
        <Mao s={84}>já saiu do sangue</Mao>
      </Papel>

      {/* 5. cada remédio */}
      <Faixa id="f5" de={765} ate={975}>
        CADA REMÉDIO
        <br />
        TEM O SEU RELÓGIO
      </Faixa>
      <Relogio
        id="rh"
        de={830}
        ate={975}
        x={110}
        y={690}
        d={390}
        voltas={1.6}
      />
      <Relogio
        id="rd"
        de={915}
        ate={975}
        x={580}
        y={690}
        d={390}
        voltas={0.15}
      />
      <Papel
        id="horas"
        de={860}
        ate={975}
        cor={SALVIA}
        giro={-2}
        x={120}
        y={1150}
        w={370}
        h={200}
      >
        <Mao s={56}>em alguns,</Mao>
        <Num s={86}>HORAS</Num>
      </Papel>
      <Papel
        id="dias"
        de={940}
        ate={975}
        cor={SALVIA}
        giro={2}
        x={590}
        y={1150}
        w={370}
        h={200}
      >
        <Mao s={56}>em outros,</Mao>
        <Num s={86}>DIAS</Num>
      </Papel>

      {/* 6 e 7. toma todo dia */}
      <Faixa id="f6" de={975} ate={1050}>
        E O OUTRO
        <br />
        LADO?
      </Faixa>
      <Peca
        id="giraCaps"
        de={985}
        ate={1050}
        style={{ left: 330, top: 800, width: 420, height: 220 }}
      >
        <Capsula w={420} />
      </Peca>
      <Faixa id="f7" de={1050} ate={1405}>
        QUEM TOMA TODO DIA
        <br />
        VAI SOMANDO
      </Faixa>
      <Grafico de={1055} ate={1405} />
      <Papel id="exemplo" de={1058} ate={1405} cor={SALVIA} giro={-1} x={110} y={560} w={860} h={110}>
        <Mao s={58}>exemplo: 1 dose a cada meia-vida</Mao>
      </Papel>
      <Papel id="legNova" de={1112} ate={1250} x={110} y={1400} w={400} h={120}>
        <Mao s={56}>claro: dose nova</Mao>
      </Papel>
      <Papel
        id="legSobra"
        de={1154}
        ate={1250}
        cor={SALVIA_ESC}
        x={560}
        y={1400}
        w={420}
        h={120}
      >
        <Mao s={56} cor={PAPEL}>
          escuro: o que sobrou
        </Mao>
      </Papel>
      <Papel
        id="empata"
        de={1252}
        ate={1335}
        cor={SALVIA}
        giro={-1.5}
        x={190}
        y={1390}
        w={700}
        h={160}
      >
        <Mao s={70}>o que entra = o que sai</Mao>
      </Papel>
      <Papel
        id="quatro"
        de={1350}
        ate={1405}
        giro={1.5}
        x={190}
        y={1370}
        w={700}
        h={210}
      >
        <Num s={92}>4 a 5</Num>
        <Mao s={60}>meias-vidas para estabilizar</Mao>
      </Papel>
      <Faixa id="f8" de={1405} ate={1540}>
        POR ISSO PODE
        <br />
        DEMORAR
      </Faixa>
      <Relogio
        id="r8"
        de={1412}
        ate={1540}
        x={340}
        y={650}
        d={400}
        voltas={0.9}
      />
      <Papel
        id="completo"
        de={1480}
        ate={1540}
        cor={SALVIA}
        giro={-2}
        x={110}
        y={1130}
        w={860}
        h={250}
      >
        <Mao s={70}>
          para alguns remédios
          <br />
          mostrarem o efeito completo
        </Mao>
      </Papel>

      {/* 8. fígado e rins */}
      <Faixa id="f9" de={1540} ate={1790}>
        FÍGADO E RINS
        <br />
        MAIS DEVAGAR?
      </Faixa>
      <Peca
        id="figado"
        de={1583}
        ate={1790}
        giro={-3}
        style={{ left: 300, top: 580, width: 480, height: 352 }}
      >
        <Figado />
      </Peca>
      <Peca
        id="rimE"
        de={1606}
        ate={1790}
        giro={-5}
        style={{ left: 120, top: 950, width: 220, height: 302 }}
      >
        <Rim espelho />
      </Peca>
      <Peca
        id="rimD"
        de={1612}
        ate={1790}
        giro={5}
        style={{ left: 740, top: 950, width: 220, height: 302 }}
      >
        <Rim />
      </Peca>
      <Relogio
        id="lento"
        de={1630}
        ate={1790}
        x={390}
        y={950}
        d={300}
        voltas={0.12}
      />
      <Papel
        id="idade"
        de={1692}
        ate={1730}
        cor={SALVIA}
        x={290}
        y={1340}
        w={500}
        h={120}
      >
        <Mao s={64}>pode ser da idade</Mao>
      </Papel>
      <Papel
        id="maisTempo"
        de={1730}
        ate={1790}
        giro={-1.5}
        x={140}
        y={1320}
        w={800}
        h={220}
      >
        <Mao s={80}>
          o remédio pode ficar
          <br />
          mais tempo no corpo
        </Mao>
      </Papel>

      {/* 9. receita */}
      <Faixa id="f10" de={1790} ate={2000}>
        NÃO MUDE POR
        <br />
        CONTA PRÓPRIA
      </Faixa>
      <Papel
        id="receita"
        de={1800}
        ate={2000}
        giro={-1.5}
        x={190}
        y={600}
        w={700}
        h={720}
      >
        <Mao s={96} cor={VERDE}>
          Receita
        </Mao>
        <div
          style={{
            width: 520,
            height: 6,
            background: SALVIA,
            margin: "24px 0 40px",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <Capsula w={150} />
          <Mao s={72}>1 dose</Mao>
        </div>
        <div style={{ marginTop: 46, display: "flex", gap: 26 }}>
          {["8 h", "20 h"].map((h) => (
            <div
              key={h}
              style={{
                background: SALVIA,
                padding: "14px 44px",
                borderRadius: 18,
                fontWeight: 800,
                fontSize: 64,
                color: VERDE,
              }}
            >
              {h}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 34 }}>
          <Mao s={50}>(exemplo)</Mao>
        </div>
      </Papel>
      <Papel
        id="intervalo"
        de={1912}
        ate={2000}
        cor={SALVIA}
        giro={2}
        x={140}
        y={1370}
        w={800}
        h={190}
      >
        <Mao s={68}>
          o intervalo leva esse
          <br />
          tempo em conta
        </Mao>
      </Papel>

      {/* 10. salvar */}
      <Papel
        id="salva"
        de={2000}
        ate={2062}
        giro={-2}
        x={170}
        y={700}
        w={740}
        h={480}
      >
        <svg width="150" height="200" viewBox="0 0 60 80">
          <path d="M6 4 H54 V76 L30 56 L6 76 Z" fill={SALVIA_ESC} />
        </svg>
        <div style={{ height: 30 }} />
        <Mao s={96}>salve este vídeo</Mao>
      </Papel>

      {/* 11. me siga */}
      <Peca
        id="logo"
        de={2062}
        ate={2188}
        style={{ left: 330, top: 420, width: 420, height: 420 }}
      >
        <Img
          src={staticFile("papelMeiaVida/logo_farma_exe.jpg")}
          style={{
            width: 420,
            height: 420,
            borderRadius: 210,
            objectFit: "cover",
            border: `14px solid ${PAPEL}`,
            boxSizing: "border-box",
          }}
        />
      </Peca>
      <Papel
        id="siga"
        de={2070}
        ate={2188}
        giro={-1}
        x={110}
        y={930}
        w={860}
        h={500}
      >
        <Num s={110}>Me siga</Num>
        <Mao s={74}>
          para mais dicas de farmacologia
          <br />e curiosidades sobre a área
        </Mao>
      </Papel>

      {/* 12. aviso final */}
      <Papel id="aviso" de={2188} giro={-1} x={110} y={760} w={860} h={420}>
        <div
          style={{
            color: VERDE,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1.25,
          }}
        >
          Consulte um
          <br />
          profissional de saúde
          <br />
          para orientações.
        </div>
      </Papel>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
