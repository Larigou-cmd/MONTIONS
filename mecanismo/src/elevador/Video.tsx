import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS } from "../fonts";
import fala from "./fala.json";

// "E se o cabo do elevador arrebentar?" — @historicodebusca.
// Fundo renderizado no Blender (elevador.blend), por cima legenda palavra por palavra e títulos.
// Narração Nassif (69,2 s), áudio com 0,3 s de atraso.

export const tf = (t: number) => Math.round((t + 0.3) * 30);
export const DURACAO_ELEVADOR = tf(69.2) + 30;
const PALAVRAS = fala as [string, number, number][];

const pop = (f: number, ini: number, dur = 7) => {
  if (f < ini) return 0;
  const k = (f - ini) / dur;
  if (k >= 1) return 1;
  return 0.55 + 0.45 * k + 0.22 * Math.sin(k * Math.PI);
};
const contorno = (px: number) =>
  `${px}px ${px}px 0 #111, -${px}px ${px}px 0 #111, ${px}px -${px}px 0 #111, -${px}px -${px}px 0 #111, 0 ${px}px 0 #111, 0 -${px}px 0 #111, ${px}px 0 0 #111, -${px}px 0 0 #111, 0 ${px * 2}px 0 #111`;

const LegendaPalavra: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30 - 0.3;
  let i = -1;
  for (let k = 0; k < PALAVRAS.length; k++) if (PALAVRAS[k][1] <= t) i = k;
  if (i < 0) return null;
  const [w, ini, fim] = PALAVRAS[i];
  const prox = PALAVRAS[i + 1]?.[1] ?? fim + 0.6;
  if (t > Math.min(prox, fim + 0.5)) return null;
  const s = pop(f, tf(ini), 4);
  const limpa = w.replace(/[.,!?…]+$/g, "");
  const destaque =
    /\d|cabo|elevador|arrebent|poço|aço|roda|motor|contrapeso|gangorra|sobe|desce|força|vários|sozinho|inteiro|vigia|velocidade|rápido|freio|cunhas|trilhos|para\.|otis|corda|centímetros|parou|medo/i.test(
      limpa,
    );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1320,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 104,
        color: destaque ? "#ffd21f" : "#fff",
        textShadow: contorno(5),
        transform: `scale(${s})`,
        letterSpacing: "-0.01em",
      }}
    >
      {limpa.charAt(0).toUpperCase() + limpa.slice(1)}
    </div>
  );
};

const Chip: React.FC<{
  texto: string;
  ini: number;
  fim?: number;
  cor?: string;
  y?: number;
  tam?: number;
  fundo?: string;
  rot?: number;
}> = ({
  texto,
  ini,
  fim = 1e9,
  cor = "#111",
  y = 420,
  tam = 50,
  fundo = "#fff",
  rot = -2,
}) => {
  const f = useCurrentFrame();
  if (f < ini || f > fim) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          transform: `scale(${pop(f, ini)}) rotate(${rot}deg)`,
          background: fundo,
          color: cor,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: tam,
          padding: "14px 30px",
          borderRadius: 18,
          border: "6px solid #111",
          boxShadow: "8px 8px 0 #111",
          whiteSpace: "nowrap",
        }}
      >
        {texto}
      </div>
    </div>
  );
};

const Titulo: React.FC<{
  linhas: string[];
  ini: number;
  fim: number;
  y?: number;
  tam?: number;
}> = ({ linhas, ini, fim, y = 330, tam = 92 }) => {
  const f = useCurrentFrame();
  if (f < ini || f > fim) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: tam,
        lineHeight: 1.05,
        color: "#fff",
        textShadow: contorno(5),
        transform: `scale(${pop(f, ini, 8)})`,
      }}
    >
      {linhas.map((l, i) => (
        <div
          key={i}
          style={{ color: i === linhas.length - 1 ? "#ffd21f" : "#fff" }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30 - 0.3;
  const otis = t >= 49.65 && t < 63.4;
  return (
    <AbsoluteFill
      style={{
        filter: otis ? "sepia(0.8) contrast(1.12) brightness(0.95)" : undefined,
      }}
    >
      <OffthreadVideo src={staticFile("elevador/blender.mp4")} muted />
    </AbsoluteFill>
  );
};

const CORTES = [
  1.2, 4.4, 7.4, 9.5, 13.1, 17.1, 23.0, 28.7, 35.8, 37.3, 38.4, 42.6, 45.3,
  48.2, 49.65, 58.3, 59.3, 60.1, 63.4,
];

export const VideoElevador: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => {
  const f = useCurrentFrame();
  const flash = CORTES.some((c) => f >= tf(c) && f < tf(c) + 3);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {semAudio ? null : <Audio src={staticFile("elevador/mix_final.wav")} />}
      <Fundo />
      {flash ? (
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.5 }} />
      ) : null}

      <Titulo
        linhas={["E SE O CABO", "ARREBENTAR?"]}
        ini={tf(0)}
        fim={tf(2.3)}
        tam={92}
      />
      <Chip texto="QUASE NUNCA CAI ✓" ini={tf(2.22)} fim={tf(4.35)} y={400} fundo="#2bd47a" tam={62} />

      <Titulo linhas={["VAMOS TIRAR", "AS PAREDES"]} ini={tf(7.4)} fim={tf(9.45)} />
      <Chip texto="CABOS DE AÇO" ini={tf(11.74)} fim={tf(13.05)} y={380} fundo="#ffcc22" tam={56} />
      <Chip texto="RODA + MOTOR" ini={tf(14.04)} fim={tf(17.05)} y={380} fundo="#ffcc22" tam={56} />
      <Chip texto="O SEGREDO…" ini={tf(18.92)} fim={tf(21.6)} y={380} fundo="#fff" tam={56} />
      <Chip texto="CONTRAPESO" ini={tf(21.68)} fim={tf(22.95)} y={380} fundo="#2f6fff" cor="#fff" tam={64} />

      <Titulo linhas={["É UMA", "GANGORRA"]} ini={tf(23.0)} fim={tf(24.15)} />
      <Chip texto="CABINE SOBE ↑" ini={tf(24.28)} fim={tf(26.7)} y={380} fundo="#2bd47a" tam={54} />
      <Chip texto="CONTRAPESO DESCE ↓" ini={tf(25.38)} fim={tf(26.7)} y={500} fundo="#2f6fff" cor="#fff" tam={50} />
      <Chip texto="MOTOR QUASE SEM FORÇA" ini={tf(26.74)} fim={tf(28.65)} y={380} fundo="#fff" tam={48} />

      <Titulo linhas={["NÃO É", "UM CABO SÓ"]} ini={tf(29.48)} fim={tf(30.8)} />
      <Chip texto="VÁRIOS CABOS" ini={tf(30.82)} fim={tf(32.05)} y={380} fundo="#ffcc22" tam={56} />
      <Chip texto="1 SÓ JÁ AGUENTA TUDO" ini={tf(32.14)} fim={tf(35.75)} y={380} fundo="#ffcc22" tam={50} />

      <Titulo linhas={["E SE TODOS", "ARREBENTAREM?"]} ini={tf(35.9)} fim={tf(38.4)} tam={84} />
      <Chip texto="VIGIA DE VELOCIDADE" ini={tf(39.6)} fim={tf(41.15)} y={380} fundo="#ff3b30" cor="#fff" tam={50} />
      <Chip texto="(O LIMITADOR)" ini={tf(39.9)} fim={tf(41.15)} y={500} fundo="#fff" tam={40} rot={2} />
      <Chip texto="RÁPIDO DEMAIS!" ini={tf(42.08)} fim={tf(43.3)} y={380} fundo="#ff3b30" cor="#fff" tam={56} />
      <Chip texto="PUXA O FREIO" ini={tf(43.36)} fim={tf(45.3)} y={380} fundo="#ffcc22" tam={56} />
      <Chip texto="CUNHAS DE AÇO" ini={tf(45.84)} fim={tf(48.15)} y={380} fundo="#ff8a1f" tam={56} />
      <Chip texto="AGARRAM O TRILHO" ini={tf(46.68)} fim={tf(48.15)} y={500} fundo="#fff" tam={46} rot={2} />
      <Chip texto="PAROU ✓" ini={tf(48.76)} fim={tf(49.6)} y={400} fundo="#2bd47a" tam={66} />

      <Titulo linhas={["ELISHA", "OTIS"]} ini={tf(49.96)} fim={tf(52.9)} tam={96} />
      <Chip texto="NOVA YORK · 1854" ini={tf(52.98)} fim={tf(58.2)} y={380} fundo="#fff" tam={54} />
      <Chip texto="CORTA A CORDA!" ini={tf(58.24)} fim={tf(60.15)} y={380} fundo="#ff3b30" cor="#fff" tam={56} />
      <Chip texto="CAIU UNS CENTÍMETROS…" ini={tf(60.86)} fim={tf(62.4)} y={380} fundo="#fff" tam={48} />
      <Chip texto="E PAROU ✓" ini={tf(62.46)} fim={tf(63.4)} y={380} fundo="#2bd47a" tam={62} />

      <Titulo
        linhas={["E VOCÊ?", "TEM MEDO DE ELEVADOR?"]}
        ini={tf(63.46)}
        fim={DURACAO_ELEVADOR}
        tam={72}
      />
      <Chip texto="COMENTA AÍ ↓" ini={tf(65.72)} y={600} tam={56} fundo="#ffcc22" />
      <Chip texto="SIGA @HISTORICODEBUSCA" ini={tf(66.88)} y={720} tam={46} fundo="#111" cor="#fff" />

      <LegendaPalavra />
    </AbsoluteFill>
  );
};

export const CapaElevador: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#111" }}>
    <Img
      src={staticFile("elevador/capa_fundo.jpg")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <Titulo linhas={["E SE O CABO", "ARREBENTAR?"]} ini={-99} fim={1e9} y={330} tam={104} />
    <Chip texto="POR DENTRO DO ELEVADOR" ini={-99} y={1350} fundo="#ffcc22" tam={56} />
  </AbsoluteFill>
);
