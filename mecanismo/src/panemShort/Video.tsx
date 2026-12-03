import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  interpolate,
} from "remotion";
import { SANS } from "../fonts";
import fala from "../panemShort_fala.json";

// Short de divulgação do vídeo longo "Se Panem fosse o Brasil" (@historicodebusca):
// gancho do sorteio (0–12,2 s do longo) + Distrito 12 inteiro (43,95–92,3 s), em vertical,
// vídeo 16:9 no meio com fundo desfocado, título em cima e legenda palavra por palavra embaixo.

const tf = (t: number) => Math.round(t * 30);
const DUR_CORTE = 60.55;
export const DURACAO_PANEM_SHORT = tf(DUR_CORTE + 2.6);
const PALAVRAS = fala as [string, number, number][];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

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
  const t = f / 30;
  let i = -1;
  for (let k = 0; k < PALAVRAS.length; k++) if (PALAVRAS[k][1] <= t) i = k;
  if (i < 0) return null;
  const [w, ini, fim] = PALAVRAS[i];
  if (t > fim + 0.35) return null;
  const limpa = w.replace(/[.,!?…:]+$/g, "");
  const destaque =
    /doze|sorteio|urna|distrito|carvão|mina|sirene|téssera|fome|quarenta|criciúma|catarina|capital|morte|sete|cerâmica/i.test(
      limpa,
    );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1330,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 104,
        color: destaque ? "#ffd21f" : "#fff",
        textShadow: contorno(5),
        transform: `scale(${pop(f, tf(ini), 4)})`,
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
  y?: number;
  tam?: number;
  fundo?: string;
  cor?: string;
  rot?: number;
}> = ({
  texto,
  ini,
  fim = 1e9,
  y = 420,
  tam = 50,
  fundo = "#fff",
  cor = "#111",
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
}> = ({ linhas, ini, fim, y = 300, tam = 84 }) => {
  const f = useCurrentFrame();
  if (f < ini || f > fim) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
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

const CORTE = 12.2; // passagem do gancho para o Distrito 12
const CRICIUMA = 80.9 - 43.95 + CORTE;

export const VideoPanemShort: React.FC = () => {
  const f = useCurrentFrame();
  const fimVideo = tf(DUR_CORTE);
  const flash =
    (f >= tf(CORTE) && f < tf(CORTE) + 3) ||
    (f >= tf(CRICIUMA) && f < tf(CRICIUMA) + 3);
  const cartaz = interpolate(f, [fimVideo - 6, fimVideo + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <AbsoluteFill
        style={{
          filter: "blur(38px) brightness(0.45) saturate(1.2)",
          transform: "scale(1.25)",
        }}
      >
        <OffthreadVideo
          src={staticFile("panemShort/corte.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 620,
          width: 1080,
          height: 530,
          border: "0 solid #111",
          boxShadow: "0 18px 50px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}
      >
        <OffthreadVideo
          src={staticFile("panemShort/corte.mp4")}
          style={{ width: "100%", height: 608, objectFit: "cover" }}
        />
      </div>
      {flash ? (
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.45 }} />
      ) : null}

      <Titulo
        linhas={["SE PANEM FOSSE O BRASIL…", "ONDE VOCÊ NASCERIA?"]}
        ini={0}
        fim={tf(CORTE) - 1}
        tam={62}
      />
      <Titulo
        linhas={["DISTRITO 12", "O MAIS POBRE"]}
        ini={tf(CORTE)}
        fim={tf(CRICIUMA) - 1}
        tam={88}
      />
      <Chip
        texto="TÉSSERA = COMIDA EM TROCA DO SEU NOME"
        ini={tf(59.7 - 43.95 + CORTE)}
        fim={tf(69.0 - 43.95 + CORTE)}
        y={500}
        tam={36}
        fundo="#ffd21f"
      />
      <Chip
        texto="ATÉ 40 VEZES NO SORTEIO"
        ini={tf(76.3 - 43.95 + CORTE)}
        fim={tf(79.0 - 43.95 + CORTE)}
        y={500}
        tam={44}
        fundo="#ff3b30"
        cor="#fff"
      />
      <Titulo
        linhas={["NO BRASIL SERIA…", "CRICIÚMA (SC)"]}
        ini={tf(CRICIUMA)}
        fim={fimVideo}
        tam={88}
      />

      <LegendaPalavra />

      {f >= fimVideo - 6 ? (
        <AbsoluteFill
          style={{ backgroundColor: `rgba(17,17,17,${0.92 * cartaz})` }}
        >
          <Titulo
            linhas={["E OS OUTROS 11 DISTRITOS?", "VÍDEO COMPLETO NO CANAL"]}
            ini={fimVideo}
            fim={1e9}
            y={700}
            tam={58}
          />
          <Chip
            texto="@HISTORICODEBUSCA"
            ini={fimVideo + 10}
            y={1000}
            tam={56}
            fundo="#ffd21f"
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- capa do short ----------
const Painel: React.FC<{ src: string; y: number; h: number; pos: string; rot: number }> = ({ src, y, h, pos, rot }) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      top: y,
      width: 1000,
      height: h,
      transform: `rotate(${rot}deg)`,
      border: "10px solid #111",
      borderRadius: 26,
      overflow: "hidden",
      boxShadow: "14px 14px 0 #111",
    }}
  >
    <img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  </div>
);

export const CapaPanemShort: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1a1410" }}>
    <AbsoluteFill style={{ filter: "blur(40px) brightness(0.35)", transform: "scale(1.2)" }}>
      <img src={staticFile("panemShort/d12_panem.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 62, color: "#fff", textShadow: contorno(5), letterSpacing: "0.02em" }}>
      SE PANEM FOSSE O BRASIL…
    </div>
    <Painel src="panemShort/d12_panem.jpg" y={410} h={560} pos="50% 35%" rot={-1.5} />
    <Painel src="panemShort/d12_brasil.jpg" y={1060} h={540} pos="78% 55%" rot={1.5} />
    <div style={{ position: "absolute", left: 70, top: 440, transform: "rotate(-4deg)", background: "#ff3b30", color: "#fff", border: "6px solid #111", boxShadow: "8px 8px 0 #111", borderRadius: 14, fontFamily: SANS, fontWeight: 900, fontSize: 58, padding: "8px 26px" }}>
      DISTRITO 12
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: "rotate(-2deg)", background: "#fff", color: "#111", border: "7px solid #111", boxShadow: "10px 10px 0 #111", borderRadius: 18, fontFamily: SANS, fontWeight: 900, fontSize: 56, padding: "12px 34px" }}>
        ↓ NO BRASIL SERIA… ↓
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1480, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: "rotate(-3deg)", background: "#ffd21f", color: "#111", border: "7px solid #111", boxShadow: "10px 10px 0 #111", borderRadius: 18, fontFamily: SANS, fontWeight: 900, fontSize: 84, padding: "8px 34px" }}>
        CRICIÚMA?
      </div>
    </div>
  </AbsoluteFill>
);
