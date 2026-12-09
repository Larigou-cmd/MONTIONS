import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  getInputProps, useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MAO, SANS } from "../fonts";

// Prévia do estilo "Explicador em papel" (tema: meia-vida). Sem áudio.
export const DURATION_PAPEL_MEIAVIDA = 360;

const FUNDO = "#0A261C"; // verde quase preto (letra sobre o creme)
const TINTA = "#2E2A26";
// opções de cor dos papéis (escolha por --props='{"pal":"ouro"}')
const metal = (a: string, b: string, c: string) => `linear-gradient(135deg, ${a} 0%, ${b} 45%, ${c} 70%, ${a} 100%)`;
const PALETAS = {
  atual: { papel: "#F5EFE6", etiqueta: "#EDB43B", capsula: "#E2725B", numero: "#C1553C" },
  ouro: { papel: "#F7F1E1", etiqueta: metal("#B8902F", "#F3DE9A", "#C9A84C"), capsula: metal("#8F6B1E", "#D9B65A", "#A98228"), numero: "#8A6716" },
  cobre: { papel: "#F1E6D6", etiqueta: metal("#A85F2C", "#E8A877", "#B87333"), capsula: metal("#7E3F1C", "#C97B45", "#94512A"), numero: "#94481F" },
  salvia: { papel: "#E8F2EE", etiqueta: "#9DC7B4", capsula: "#5E9C82", numero: "#1F6B4F" },
};
const PAL = PALETAS[((getInputProps() as { pal?: keyof typeof PALETAS }).pal ?? "salvia")];
const CAPSULA2 = PAL.etiqueta;
const CORAL = PAL.capsula;
const VERDE = FUNDO;
const NUMERO = PAL.numero;
const MOSTARDA = CAPSULA2;
const BRANCO = PAL.papel;

// quadros em que cada meia-vida acontece
const CORTES = [100, 150, 200, 250];

const rasgado = (seed: string, forca = 1.4) => {
  const p: string[] = [];
  const n = 22;
  for (let i = 0; i <= n; i++)
    p.push(`${(i / n) * 100}% ${random(`${seed}t${i}`) * forca * 4}%`);
  for (let i = n; i >= 0; i--)
    p.push(`${(i / n) * 100}% ${100 - random(`${seed}b${i}`) * forca * 4}%`);
  return `polygon(${p.join(",")})`;
};

const sombra =
  "drop-shadow(0 10px 0 rgba(0,0,0,0.18)) drop-shadow(0 18px 22px rgba(0,0,0,0.38))";

// tremido de stop-motion: muda a cada 4 quadros
const useTremido = (seed: string, graus = 0.5) => {
  const f = useCurrentFrame();
  return (random(`${seed}${Math.floor(f / 4)}`) - 0.5) * graus * 2;
};

const usePop = (inicio: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: f - inicio,
    fps,
    config: { damping: 11, stiffness: 140, mass: 0.7 },
  });
};

const Papel: React.FC<{
  id: string;
  cor?: string;
  inicio?: number;
  giro?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ id, cor = BRANCO, inicio = 0, giro = 0, style, children }) => {
  const s = usePop(inicio);
  const t = useTremido(id);
  const f = useCurrentFrame();
  if (f < inicio) return null;
  return (
    <div
      style={{
        position: "absolute",
        filter: sombra,
        transform: `scale(${s}) rotate(${giro + t}deg)`,
        ...style,
      }}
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
    </div>
  );
};

// verde metálico quase preto: faixas de reflexo, escovado fino e um brilho que passa devagar
const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  const brilho = interpolate(f, [0, 360], [-30, 90]);
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(152deg, #020705 0%, #0A261C 22%, #04110C 40%, #12392A 55%, #05150F 70%, #0B281D 84%, #010503 100%)",
      }}
    >
      <svg width="1080" height="1920">
        <filter id="escovado">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.7" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.85  0 0 0 0 0.70  0 0 0 0.22 -0.04" />
        </filter>
        <rect width="1080" height="1920" filter="url(#escovado)" />
      </svg>
      <AbsoluteFill
        style={{
          background: `linear-gradient(118deg, transparent ${brilho - 16}%, rgba(120,220,175,0.13) ${brilho}%, transparent ${brilho + 16}%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 40%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

// 16 pedacinhos de remédio: 16 → 8 → 4 → 2 → 1
const ORDEM_SAIDA = [15, 0, 12, 3, 9, 6, 14, 1, 11, 4, 13, 2, 7, 8, 10];
const sai = (i: number) => {
  const pos = ORDEM_SAIDA.indexOf(i);
  if (pos < 0) return null; // o último fica
  const onda = pos < 8 ? 0 : pos < 12 ? 1 : pos < 14 ? 2 : 3;
  return CORTES[onda] + (pos % 8) * 2;
};

const Pedaco: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const entra = usePop(34 + i * 2);
  const t = useTremido(`ped${i}`, 3);
  const saida = sai(i);
  const q =
    saida === null
      ? 0
      : interpolate(f, [saida, saida + 26], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        });
  const x = 245 + (i % 4) * 155;
  const y = 690 + Math.floor(i / 4) * 140;
  const base: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    width: 124,
    height: 64,
    borderRadius: 40,
  };
  return (
    <>
      {/* marca vazia que fica no lugar */}
      {q > 0 && (
        <div
          style={{ ...base, border: `4px dashed ${BRANCO}`, opacity: 0.28 }}
        />
      )}
      {q < 1 && f >= 34 + i * 2 && (
        <div
          style={{
            ...base,
            filter: sombra,
            overflow: "visible",
            opacity: 1 - q,
            transform: `translate(${q * (random(`dx${i}`) - 0.5) * 260}px, ${q * 420}px) rotate(${-14 + t + q * 200}deg) scale(${entra})`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 40,
              overflow: "hidden",
              display: "flex",
              border: `5px solid ${BRANCO}`,
              boxSizing: "border-box",
            }}
          >
            <div style={{ flex: 1, background: CORAL }} />
            <div style={{ flex: 1, background: MOSTARDA }} />
          </div>
        </div>
      )}
    </>
  );
};

const FASES = [
  { de: 0, pct: "100%", legenda: "remédio no sangue" },
  { de: CORTES[0], pct: "50%", legenda: "1 meia-vida" },
  { de: CORTES[1], pct: "25%", legenda: "2 meias-vidas" },
  { de: CORTES[2], pct: "12,5%", legenda: "3 meias-vidas" },
  { de: CORTES[3], pct: "6,25%", legenda: "4 meias-vidas" },
];

export const VideoPapelMeiaVida: React.FC = () => {
  const f = useCurrentFrame();
  const fase =
    [...FASES].reverse().find((x) => x.de === 0 || f >= x.de + 14) ?? FASES[0];
  const final = f >= 300;
  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: TINTA }}>
      <Fundo />

      <Papel
        id="faixa"
        cor={BRANCO}
        inicio={4}
        giro={-1.5}
        style={{ left: 90, top: 320, width: 900, height: 190 }}
      >
        <div
          style={{
            color: VERDE,
            fontWeight: 800,
            fontSize: 62,
            lineHeight: 1.12,
          }}
        >
          O REMÉDIO NÃO SAI
          <br />
          DE UMA VEZ
        </div>
      </Papel>

      <Papel
        id="tag"
        cor={MOSTARDA}
        inicio={18}
        giro={3}
        style={{ left: 320, top: 525, width: 440, height: 96 }}
      >
        <div style={{ fontFamily: MAO, fontWeight: 700, fontSize: 66 }}>
          meia-vida
        </div>
      </Papel>

      {!final && (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <Pedaco key={i} i={i} />
          ))}
          <Papel
            key={fase.pct}
            id={`pct${fase.pct}`}
            inicio={fase.de === 0 ? 62 : fase.de + 14}
            giro={1}
            style={{ left: 250, top: 1300, width: 580, height: 270 }}
          >
            <div
              style={{
                fontWeight: 800,
                fontSize: 140,
                lineHeight: 1,
                color: NUMERO,
              }}
            >
              {fase.pct}
            </div>
            <div style={{ fontFamily: MAO, fontWeight: 700, fontSize: 60 }}>
              {fase.legenda}
            </div>
          </Papel>
        </>
      )}

      {final && (
        <>
          <Papel
            id="cinco"
            inicio={300}
            giro={-2}
            style={{ left: 140, top: 730, width: 800, height: 520 }}
          >
            <div style={{ fontFamily: MAO, fontWeight: 700, fontSize: 76 }}>
              depois de 5 meias-vidas,
            </div>
            <div
              style={{
                fontWeight: 800,
                fontSize: 200,
                lineHeight: 1.05,
                color: VERDE,
              }}
            >
              ≈97%
            </div>
            <div style={{ fontFamily: MAO, fontWeight: 700, fontSize: 76 }}>
              já saiu do sangue
            </div>
          </Papel>
          <Papel
            id="nota"
            cor={MOSTARDA}
            inicio={318}
            giro={2}
            style={{ left: 190, top: 1320, width: 700, height: 150 }}
          >
            <div
              style={{
                fontFamily: MAO,
                fontWeight: 700,
                fontSize: 58,
                lineHeight: 1,
              }}
            >
              cada remédio tem
              <br />o seu próprio tempo
            </div>
          </Papel>
        </>
      )}
    </AbsoluteFill>
  );
};
