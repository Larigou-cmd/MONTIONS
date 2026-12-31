import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS } from "../fonts";
import dados from "./dados.json";

// "Reunião dos seus órgãos no Réveillon": 2 clipes de 30 s do Seedance 2.6 ; as vozes são do ElevenLabs, encaixadas na boca (scripts/orgaos_reveillon_vozes.py).
// Cortes nas pausas, legenda palavra por palavra, nome de cada órgão, aviso do 192 e final com o avatar.
const FPS = 30;
const MEIO = dados.total;
const ME_SIGA = 105; // 3,5 s
const FINAL = 83; // 2,75 s
export const DURATION_ORGAOS = MEIO + ME_SIGA + FINAL;

const VERDE = "#3dff8f";
const AMARELO = "#ffd23f";
const ESCURO = "#1b0d0d";
const CONTORNO = "0 0 14px rgba(0,0,0,0.85), 0 6px 20px rgba(0,0,0,0.6)";
const prende = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Palavra = { w: string; s: number; e: number };
const PALAVRAS = dados.palavras as Palavra[];
const quando = (w: string, n = 0) => Math.round(PALAVRAS.filter((p) => p.w === w)[n].s * FPS);

// Blocos de até 3 palavras; pontuação ou pausa fecham o bloco.
const blocos: Palavra[][] = [];
for (const p of PALAVRAS) {
  const b = blocos[blocos.length - 1];
  const ult = b?.[b.length - 1];
  if (!ult || b.length >= 3 || /[.!?,:]$/.test(ult.w) || p.s - ult.e > 0.5) blocos.push([p]);
  else b.push(p);
}

// A legenda some na troca de cena, para não sobrar em cima do próximo personagem.
const fimDaCena = (s: number) => {
  const g = dados.segs.find((x) => s * FPS < x.em + x.dur);
  return g ? (g.em + g.dur) / FPS : Infinity;
};

const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const i = blocos.findIndex((b, k) => t >= b[0].s && t < Math.min(fimDaCena(b[b.length - 1].s), b[b.length - 1].e + 0.35, blocos[k + 1]?.[0].s ?? Infinity));
  if (i < 0) return null;
  const b = blocos[i];
  const s = spring({ frame: f - b[0].s * fps, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: 1290, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20, transform: `scale(${0.88 + 0.12 * s})` }}>
      {b.map((p, k) => (
        <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 80, lineHeight: 1.12, color: t >= p.s && t < (b[k + 1]?.s ?? Infinity) ? AMARELO : "#fff", WebkitTextStroke: `14px ${ESCURO}`, paintOrder: "stroke fill", textShadow: CONTORNO }}>
          {p.w.replace(/\.+$/, "").replace(/[,:]$/, "")}
        </span>
      ))}
    </div>
  );
};

// Cartão que entra com mola no alto da tela e some no fim.
const Cartao: React.FC<{ dur: number; top: number; fundo?: string; cor?: string; tam?: number; children: React.ReactNode }> = ({ dur, top, fundo = AMARELO, cor = "#2a0f0f", tam = 66, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 13, stiffness: 170 } });
  const op = interpolate(f, [dur - 8, dur - 1], [1, 0], prende);
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${0.8 + 0.2 * s})` }}>
      <div style={{ background: fundo, color: cor, borderRadius: 26, padding: "18px 38px", fontFamily: SANS, fontWeight: 800, fontSize: tam, lineHeight: 1.1, textAlign: "center", boxShadow: "0 14px 36px rgba(0,0,0,0.5)" }}>{children}</div>
    </div>
  );
};

const NOMES: [number, string][] = [
  [dados.segs[4].em, "Estômago"],
  [dados.segs[5].em, "Rim"],
  [dados.segs[6].em, "Coração"],
  [dados.segs[7].em, "Fígado"],
];

const TelaFinal: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fundo = interpolate(f, [0, 8], [0, 1], prende);
  const meSiga = interpolate(f, [6, 15, ME_SIGA - 8, ME_SIGA], [0, 1, 1, 0], prende);
  const consulte = interpolate(f, [ME_SIGA, ME_SIGA + 10], [0, 1], prende);
  const s = spring({ frame: f - 4, fps, config: { damping: 12, stiffness: 140 } });
  const texto: React.CSSProperties = { position: "absolute", width: 900, textAlign: "center", fontFamily: SANS, fontWeight: 800, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.6)" };
  return (
    <AbsoluteFill style={{ opacity: fundo }}>
      <Img src={staticFile("reveillon/ultimo.png")} style={{ width: "100%", height: "100%", filter: "blur(18px) brightness(0.45)", transform: "scale(1.08)" }} />
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 560, width: 360, height: 360, borderRadius: "50%", overflow: "hidden", border: `10px solid ${VERDE}`, boxShadow: `0 0 40px ${VERDE}aa, 0 18px 40px rgba(0,0,0,0.55)`, transform: `scale(${s})`, background: "#000" }}>
          <Img src={staticFile("reveillon/logo.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ ...texto, top: 1000, opacity: meSiga }}>
          <div style={{ fontSize: 96, color: VERDE, letterSpacing: 2, textShadow: `0 0 30px ${VERDE}88` }}>ME SIGA</div>
          <div style={{ fontSize: 54, lineHeight: 1.25, marginTop: 18 }}>para mais dicas de farmacologia e curiosidades sobre a área.</div>
        </div>
        <div style={{ ...texto, top: 1010, fontSize: 62, lineHeight: 1.2, opacity: consulte }}>Consulte um profissional de saúde para orientações.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Aproximação lenta só nos planos abertos, onde os personagens ficam pequenos.
const ZOOM: Record<number, [number, number, string]> = { 0: [1.12, 1.14, "50% 48%"], 1: [1.14, 1.24, "50% 48%"], 10: [1, 1.06, "55% 62%"], 11: [1.08, 1.3, "55% 62%"] };

const Trecho: React.FC<{ k: number }> = ({ k }) => {
  const f = useCurrentFrame();
  const g = dados.segs[k];
  const z = ZOOM[k];
  return (
    <OffthreadVideo
      src={staticFile(`reveillon/clipe${g.clipe}_v2.mp4`)}
      trimBefore={g.de}
      playbackRate={g.v}
      volume={(q) => interpolate(q, [0, 2, g.dur - 3, g.dur - 1], [k === 0 ? 1 : 0.3, 1, 1, 0.2], prende)}
      style={{ width: "100%", height: "100%", objectFit: "cover", ...(z ? { transform: `scale(${interpolate(f, [0, g.dur], [z[0], z[1]], prende)})`, transformOrigin: z[2] } : {}) }}
    />
  );
};

export const VideoOrgaosReveillon: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {dados.segs.map((g, k) => (
      <Sequence key={k} from={g.em} durationInFrames={g.dur}>
        <Trecho k={k} />
      </Sequence>
    ))}
    <Sequence durationInFrames={100}>
      <Cartao dur={100} top={250}>
        Seus órgãos marcaram
        <br />
        uma reunião
      </Cartao>
    </Sequence>
    {NOMES.map(([em, nome]) => (
      <Sequence key={nome} from={em + 3} durationInFrames={58}>
        <Cartao dur={58} top={180} fundo="#fff" tam={58}>
          {nome}
        </Cartao>
      </Sequence>
    ))}
    <Sequence from={quando("Ligue")} durationInFrames={52}>
      <Cartao dur={52} top={235} fundo="#fff" cor="#c01515" tam={84}>
        SAMU 192
      </Cartao>
    </Sequence>
    <Sequence durationInFrames={MEIO}>
      <Legenda />
    </Sequence>
    <Sequence from={MEIO}>
      <TelaFinal />
      <Audio src={staticFile("sfx_openverse/pop.mp3")} volume={0.6} />
    </Sequence>
    <Sequence from={MEIO + ME_SIGA}>
      <Audio src={staticFile("sfx_openverse/sting.mp3")} volume={0.6} />
    </Sequence>
  </AbsoluteFill>
);

// Capa 1080×1920: tudo que importa entre y≈300 e y≈1620 (recorte 3:4).
export const CapaOrgaosReveillon: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("reveillon/capa.png")} style={{ position: "absolute", width: 1240, left: -80, top: -284 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(30,5,5,0.75) 68%, rgba(30,5,5,0.92) 100%)" }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 1130, textAlign: "center", fontFamily: SANS, fontWeight: 800 }}>
      <div style={{ fontSize: 138, lineHeight: 1, color: AMARELO, WebkitTextStroke: `18px ${ESCURO}`, paintOrder: "stroke fill" }}>
        REUNIÃO
        <br />
        URGENTE
      </div>
      <div style={{ display: "inline-block", marginTop: 36, background: "#fff", color: "#2a0f0f", borderRadius: 24, padding: "18px 34px", fontSize: 50, lineHeight: 1.15 }}>
        Seus órgãos têm um recado
        <br />
        antes do Ano-Novo
      </div>
    </div>
  </AbsoluteFill>
);
