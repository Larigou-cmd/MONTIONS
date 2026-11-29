import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../fonts";
import { MONO } from "../modelo10/kit";

const NEON = "#3dff8f";
const VERM = "#ff5a5a";

// Capa 1080x1920: quadro da farmacêutica pixel; texto entre y≈300 e 1620 (recorte 3:4)
export const CapaAcatisia: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#04120f" }}>
    <Img
      src={staticFile("acatisiaFlow/capa_fundo.png")}
      style={{ position: "absolute", width: 1080 * 1.16, height: 1920 * 1.16, left: -1080 * 0.08, top: 0 }}
    />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,18,15,.92) 0%, rgba(4,18,15,.75) 26%, rgba(4,18,15,0) 40%, rgba(4,18,15,0) 66%, rgba(4,18,15,.9) 82%)" }} />
    <div style={{ position: "absolute", top: 320, width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 132, lineHeight: 1.08, color: "#fff", textShadow: "0 0 24px rgba(0,0,0,.8)" }}>
      <span style={{ color: VERM, textShadow: `0 0 30px ${VERM}` }}>AGONIA</span> DEPOIS
      <br />DO SORO?
    </div>
    <div style={{ position: "absolute", top: 1390, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, color: "#fff" }}>
      Isso tem nome:
    </div>
    <div style={{ position: "absolute", top: 1470, width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 104, color: NEON, textShadow: `0 0 28px ${NEON}` }}>
      ACATISIA
    </div>
  </AbsoluteFill>
);
