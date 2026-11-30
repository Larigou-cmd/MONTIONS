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

// "O micro-ondas nasceu de um chocolate derretido no bolso" — @historicodebusca.
// Fundo renderizado no Blender (microondas.blend), por cima legenda palavra por palavra e títulos.
// Narração Nassif (75,9 s), áudio com 0,3 s de atraso.

export const tf = (t: number) => Math.round((t + 0.3) * 30);
export const DURACAO_MICROONDAS = tf(75.92) + 30;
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
    /\d|chocolate|derretido|bolso|percy|spencer|radar|tubo|papa|magnetron|ondas|wi-fi|fortes|paredes|metal|presas|caixa|comida|água|molécula|bilhões|calor|dentro|fora|centímetros|meio|devagar|borda|lasanha|ferve|gelado|prato|gira|quentes|frios|todos|metros|quilos|mexe/i.test(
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
  const antigo = t < 14.28 || (t >= 63.56 && t < 69.96);
  return (
    <AbsoluteFill
      style={{
        filter: antigo ? "sepia(0.8) contrast(1.12) brightness(0.95)" : undefined,
      }}
    >
      <OffthreadVideo src={staticFile("microondas/blender.mp4")} muted />
    </AbsoluteFill>
  );
};

const CORTES = [
  3.98, 11.92, 14.28, 16.22, 19.06, 25.5, 28.9, 32.38, 40.6, 43.4, 52.9,
  56.26, 63.56, 69.96,
];

export const VideoMicroondas: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => {
  const f = useCurrentFrame();
  const flash = CORTES.some((c) => f >= tf(c) && f < tf(c) + 3);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {semAudio ? null : <Audio src={staticFile("microondas/mix_final.wav")} />}
      <Fundo />
      {flash ? (
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.5 }} />
      ) : null}

      <Titulo linhas={["NASCEU DE UM", "CHOCOLATE DERRETIDO"]} ini={tf(0)} fim={tf(3.9)} tam={80} />
      <Chip texto="1945" ini={tf(3.98)} fim={tf(5.8)} y={380} fundo="#fff" tam={96} />
      <Titulo linhas={["PERCY", "SPENCER"]} ini={tf(6.92)} fim={tf(9.75)} tam={96} />
      <Chip texto="ENGENHEIRO DE RADAR" ini={tf(7.86)} fim={tf(9.75)} y={560} fundo="#ffcc22" tam={46} rot={2} />
      <Chip texto="TUBO LIGADO ⚡" ini={tf(10.7)} fim={tf(11.88)} y={380} fundo="#ffcc22" tam={56} />
      <Chip texto="VIROU PAPA!" ini={tf(12.62)} fim={tf(14.25)} y={400} fundo="#ff3b30" cor="#fff" tam={66} />

      <Titulo linhas={["MAGNETRON"]} ini={tf(15.22)} fim={tf(16.2)} tam={104} />
      <Chip texto="AQUI ATRÁS ↓" ini={tf(16.68)} fim={tf(19.0)} y={380} fundo="#ffcc22" tam={58} />
      <Chip texto="ONDAS INVISÍVEIS" ini={tf(19.66)} fim={tf(21.0)} y={380} fundo="#35d0ff" tam={56} />
      <Chip texto="MESMA FAIXA DO WI-FI" ini={tf(21.06)} fim={tf(22.75)} y={380} fundo="#fff" tam={52} />
      <Chip texto="2,45 GHz" ini={tf(21.44)} fim={tf(22.75)} y={500} fundo="#35d0ff" tam={44} rot={2} />
      <Chip texto="MILHARES DE VEZES MAIS FORTE" ini={tf(22.8)} fim={tf(25.45)} y={380} fundo="#ff3b30" cor="#fff" tam={42} />
      <Chip texto="BATEM NO METAL" ini={tf(25.82)} fim={tf(27.58)} y={380} fundo="#fff" tam={56} />
      <Chip texto="FICAM PRESAS NA CAIXA" ini={tf(27.62)} fim={tf(28.85)} y={380} fundo="#ffcc22" tam={48} />
      <Chip texto="E NA COMIDA?" ini={tf(29.74)} fim={tf(32.3)} y={380} fundo="#fff" tam={58} />

      <Titulo linhas={["CHACOALHA", "A ÁGUA"]} ini={tf(32.38)} fim={tf(33.9)} tam={96} />
      <Chip texto="MOLÉCULA DE ÁGUA" ini={tf(33.94)} fim={tf(34.75)} y={380} fundo="#fff" tam={54} />
      <Chip texto="PRA LÁ E PRA CÁ ↺" ini={tf(34.78)} fim={tf(36.0)} y={380} fundo="#35d0ff" tam={54} />
      <Chip texto="BILHÕES DE VEZES POR SEGUNDO" ini={tf(36.02)} fim={tf(38.25)} y={380} fundo="#ffcc22" tam={40} />
      <Chip texto="= CALOR 🔥" ini={tf(39.24)} fim={tf(40.55)} y={380} fundo="#ff3b30" cor="#fff" tam={64} />

      <Chip texto="O QUE QUASE NINGUÉM SABE…" ini={tf(40.62)} fim={tf(43.35)} y={380} fundo="#fff" tam={46} />
      <Titulo linhas={["NÃO ESQUENTA DE", "DENTRO PRA FORA ✗"]} ini={tf(43.4)} fim={tf(46.0)} tam={76} />
      <Chip texto="AZUL = FRIO · VERMELHO = QUENTE" ini={tf(46.06)} fim={tf(52.85)} y={560} fundo="#111" cor="#fff" tam={34} rot={0} />
      <Chip texto="AS ONDAS SÓ ENTRAM ~2 CM" ini={tf(46.06)} fim={tf(48.65)} y={380} fundo="#ffcc22" tam={44} />
      <Chip texto="O MEIO ESQUENTA DEVAGAR" ini={tf(48.7)} fim={tf(51.55)} y={380} fundo="#35d0ff" tam={46} />
      <Chip texto="O CALOR VEM DA BORDA" ini={tf(51.58)} fim={tf(52.85)} y={380} fundo="#ff8a1f" tam={48} />
      <Chip texto="BORDA FERVE 🔥" ini={tf(53.46)} fim={tf(55.2)} y={380} fundo="#ff3b30" cor="#fff" tam={58} />
      <Chip texto="MEIO GELADO ❄" ini={tf(55.26)} fim={tf(56.22)} y={380} fundo="#2f6fff" cor="#fff" tam={58} />

      <Titulo linhas={["POR QUE O", "PRATO GIRA?"]} ini={tf(56.26)} fim={tf(58.45)} tam={88} />
      <Chip texto="PONTOS QUENTES" ini={tf(58.5)} fim={tf(59.65)} y={380} fundo="#ff3b30" cor="#fff" tam={56} />
      <Chip texto="PONTOS FRIOS" ini={tf(59.7)} fim={tf(60.8)} y={380} fundo="#2f6fff" cor="#fff" tam={56} />
      <Chip texto="GIRANDO, PASSA POR TODOS ✓" ini={tf(60.84)} fim={tf(63.5)} y={380} fundo="#2bd47a" tam={44} />

      <Titulo linhas={["O PRIMEIRO", "MICRO-ONDAS"]} ini={tf(63.56)} fim={tf(65.5)} tam={88} />
      <Chip texto="QUASE 2 METROS ↕" ini={tf(65.56)} fim={tf(67.6)} y={380} fundo="#ffcc22" tam={56} />
      <Chip texto="340 KG" ini={tf(67.64)} fim={tf(69.9)} y={380} fundo="#ff3b30" cor="#fff" tam={90} />

      <Titulo
        linhas={["E VOCÊ?", "MEXE A COMIDA NO MEIO?"]}
        ini={tf(69.96)}
        fim={DURACAO_MICROONDAS}
        tam={68}
      />
      <Chip texto="COMENTA AÍ ↓" ini={tf(72.56)} y={600} tam={56} fundo="#ffcc22" />
      <Chip texto="SIGA @HISTORICODEBUSCA" ini={tf(73.56)} y={720} tam={46} fundo="#111" cor="#fff" />

      <LegendaPalavra />
    </AbsoluteFill>
  );
};

export const CapaMicroondas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#111" }}>
    <Img
      src={staticFile("microondas/capa_fundo.jpg")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <Titulo linhas={["NASCEU DE UM", "CHOCOLATE?"]} ini={-99} fim={1e9} y={330} tam={104} />
    <Chip texto="POR DENTRO DO MICRO-ONDAS" ini={-99} y={1350} fundo="#ffcc22" tam={52} />
  </AbsoluteFill>
);
