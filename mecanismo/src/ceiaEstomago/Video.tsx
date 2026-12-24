import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS } from "../fonts";
import dados from "./dados.json";

// "O estômago pede socorro na noite de Natal": 5 clipes do Seedance 2.5 com a fala do personagem,
// cortes secos nas pausas, legenda palavra por palavra e final com o avatar (mesma tela do mpox).
export const FPS_CEIA = 24;
const MEIO = dados.total;
const ME_SIGA = 84; // 3,5 s
const FINAL = 66; // 2,75 s
export const DURATION_CEIA = MEIO + ME_SIGA + FINAL;

const VERDE = "#3dff8f";
const AMARELO = "#ffd23f";
const CONTORNO = "0 0 14px rgba(0,0,0,0.85), 0 6px 20px rgba(0,0,0,0.6)";
const prende = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Palavra = { w: string; s: number; e: number };

// Blocos de até 3 palavras; pontuação forte, pausa ou troca de clipe fecham o bloco.
const blocos: Palavra[][] = [];
for (const p of dados.palavras as Palavra[]) {
  const b = blocos[blocos.length - 1];
  const ult = b?.[b.length - 1];
  if (!ult || b.length >= 3 || /[.!?,:]$/.test(ult.w) || p.s - ult.e > 0.5) blocos.push([p]);
  else b.push(p);
}

const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const i = blocos.findIndex((b, k) => {
    const fim = Math.min(b[b.length - 1].e + 0.35, blocos[k + 1]?.[0].s ?? Infinity);
    return t >= b[0].s && t < fim;
  });
  if (i < 0) return null;
  const b = blocos[i];
  const s = spring({ frame: f - b[0].s * fps, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1490, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22, transform: `scale(${0.88 + 0.12 * s})` }}>
      {b.map((p, k) => (
        <span
          key={k}
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 84,
            lineHeight: 1.12,
            color: t >= p.s && t < (b[k + 1]?.s ?? Infinity) ? AMARELO : "#fff",
            WebkitTextStroke: "14px #1b0d0d",
            paintOrder: "stroke fill",
            textShadow: CONTORNO,
          }}
        >
          {p.w.replace(/\.+$/, "").replace(/,$/, "")}
        </span>
      ))}
    </div>
  );
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 13, stiffness: 170 } });
  const op = interpolate(f, [66, 74], [1, 0], prende);
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${0.8 + 0.2 * s})` }}>
      <div style={{ background: AMARELO, color: "#2a0f0f", borderRadius: 26, padding: "20px 38px", fontFamily: SANS, fontWeight: 800, fontSize: 66, lineHeight: 1.1, textAlign: "center", boxShadow: "0 14px 36px rgba(0,0,0,0.5)" }}>
        Exagerou na ceia?
      </div>
    </div>
  );
};

const TelaFinal: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fundo = interpolate(f, [0, 7], [0, 1], prende);
  const meSiga = interpolate(f, [5, 12, ME_SIGA - 6, ME_SIGA], [0, 1, 1, 0], prende);
  const consulte = interpolate(f, [ME_SIGA, ME_SIGA + 8], [0, 1], prende);
  const s = spring({ frame: f - 3, fps, config: { damping: 12, stiffness: 140 } });
  const texto: React.CSSProperties = { position: "absolute", width: 900, textAlign: "center", fontFamily: SANS, fontWeight: 800, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.6)" };
  return (
    <AbsoluteFill style={{ opacity: fundo }}>
      <Img src={staticFile("ceia/ultimo.png")} style={{ width: "100%", height: "100%", filter: "blur(18px) brightness(0.45)", transform: "scale(1.08)" }} />
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 560, width: 360, height: 360, borderRadius: "50%", overflow: "hidden", border: `10px solid ${VERDE}`, boxShadow: `0 0 40px ${VERDE}aa, 0 18px 40px rgba(0,0,0,0.55)`, transform: `scale(${s})`, background: "#000" }}>
          <Img src={staticFile("ceia/logo.jpg")} style={{ width: "100%", height: "100%" }} />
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

export const VideoCeiaEstomago: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {dados.segs.map((g, k) => {
      const d = g.ate - g.de;
      return (
        <Sequence key={k} from={g.em} durationInFrames={d}>
          <OffthreadVideo
            src={staticFile(`ceia/clipe${g.clipe}.mp4`)}
            trimBefore={g.de}
            volume={(f) => interpolate(f, [0, 1, d - 2, d - 1], [k === 0 ? 1 : 0.4, 1, 1, 0.2], prende)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      );
    })}
    <Sequence durationInFrames={76}>
      <Gancho />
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
export const CapaCeiaEstomago: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("ceia/capa_a.png")} style={{ position: "absolute", width: 1210, left: -65, top: -210 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(30,5,5,0.75) 78%, rgba(30,5,5,0.9) 100%)" }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 1235, textAlign: "center", fontFamily: SANS, fontWeight: 800 }}>
      <div style={{ fontSize: 128, lineHeight: 1, color: AMARELO, WebkitTextStroke: "18px #1b0d0d", paintOrder: "stroke fill" }}>
        EXAGEROU
        <br />
        NA CEIA?
      </div>
      <div style={{ display: "inline-block", marginTop: 34, background: "#fff", color: "#2a0f0f", borderRadius: 24, padding: "16px 34px", fontSize: 52 }}>
        Seu estômago quer falar
      </div>
    </div>
  </AbsoluteFill>
);
