import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SANS } from "../fonts";

// Vídeo da mpox (estilo Palito pintado 3D, feito no painel Edição com IA):
// acrescenta o avatar do Farma.exe no "Me siga" e o cartão final "Consulte um profissional".
const FPS = 30;
const VIDEO_QUADROS = 2025; // 67,5 s de imagem no arquivo original
const ME_SIGA = Math.round(63.6 * FPS); // "Me siga" começa em 63,6 s
const FINAL = 75; // 2,5 s de cartão final
export const DURATION_MPOX = VIDEO_QUADROS + FINAL;

const VERDE = "#3dff8f";
const AMARELO = "#f2c41a";

const Avatar: React.FC<{ size: number; inicio: number }> = ({
  size,
  inicio,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: f - inicio,
    fps,
    config: { damping: 12, stiffness: 140 },
  });
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        border: `10px solid ${VERDE}`,
        boxShadow: `0 0 40px ${VERDE}aa, 0 18px 40px rgba(0,0,0,0.55)`,
        transform: `scale(${s})`,
        background: "#000",
      }}
    >
      <Img
        src={staticFile("mpox/logo.jpg")}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
};

// Tela do fim, no mesmo estilo da tela "Consulte": fundo desfocado, avatar no centro e texto embaixo.
// Começa no "Me siga" (63,6 s) e troca só o texto quando entra o cartão final.
const TelaFinal: React.FC = () => {
  const f = useCurrentFrame();
  const fundo = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const trocaEm = VIDEO_QUADROS - ME_SIGA;
  const meSiga = interpolate(f, [6, 14, trocaEm - 6, trocaEm], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const consulte = interpolate(f, [trocaEm, trocaEm + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const texto: React.CSSProperties = {
    position: "absolute",
    width: 900,
    textAlign: "center",
    fontFamily: SANS,
    fontWeight: 800,
    color: "#fff",
    textShadow: "0 4px 18px rgba(0,0,0,0.6)",
  };
  return (
    <AbsoluteFill style={{ opacity: fundo }}>
      <Img
        src={staticFile("mpox/ultimo.png")}
        style={{ width: "100%", height: "100%", filter: "blur(18px) brightness(0.45)", transform: "scale(1.08)" }}
      />
      <AbsoluteFill style={{ background: "rgba(4,18,15,0.35)" }} />
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 560 }}>
          <Avatar size={360} inicio={4} />
        </div>
        <div style={{ ...texto, top: 1000, opacity: meSiga }}>
          <div style={{ fontSize: 96, color: VERDE, letterSpacing: 2, textShadow: `0 0 30px ${VERDE}88` }}>ME SIGA</div>
          <div style={{ fontSize: 54, lineHeight: 1.25, marginTop: 18 }}>
            para mais dicas de farmacologia e curiosidades sobre a área.
          </div>
        </div>
        <div style={{ ...texto, top: 1010, fontSize: 62, lineHeight: 1.2, opacity: consulte }}>
          Consulte um profissional de saúde para orientações.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const VideoMpoxFinal: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={VIDEO_QUADROS}>
      <OffthreadVideo src={staticFile("mpox/mpox.mp4")} />
    </Sequence>
    <Sequence from={ME_SIGA}>
      <TelaFinal />
      <Audio src={staticFile("sfx_openverse/pop.mp3")} volume={0.5} />
    </Sequence>
    <Sequence from={VIDEO_QUADROS} durationInFrames={FINAL}>
      <Audio src={staticFile("sfx_openverse/sting.mp3")} volume={0.55} />
    </Sequence>
  </AbsoluteFill>
);

// Capa vertical 1080×1920: tudo que importa entre y≈300 e y≈1620 (recorte 3:4 do TikTok e do Instagram).
export const CapaMpox: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img
      src={staticFile("mpox/capa_fundo.png")}
      style={{ width: "100%", height: "100%" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.75) 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1130,
        padding: "34px 40px 40px",
        borderRadius: 36,
        background: "rgba(10,22,18,0.92)",
        border: `8px solid ${AMARELO}`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
        textAlign: "center",
        fontFamily: SANS,
      }}
    >
      <div
        style={{
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: 4,
          color: "#cfe9dd",
        }}
      >
        ANTES: VARÍOLA DOS MACACOS
      </div>
      <div
        style={{
          fontWeight: 800,
          fontSize: 190,
          lineHeight: 1,
          color: AMARELO,
          margin: "8px 0 10px",
        }}
      >
        MPOX
      </div>
      <div
        style={{
          fontWeight: 800,
          fontSize: 70,
          lineHeight: 1.1,
          color: "#fff",
        }}
      >
        como reconhecer
        <br />
        <span style={{ color: VERDE }}>os sinais</span>
      </div>
    </div>
  </AbsoluteFill>
);
