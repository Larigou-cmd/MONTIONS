import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../fonts";
import { MONO } from "../modelo10/kit";

const NEON = "#3dff8f";
const VERM = "#ff5a5a";

// Capa 1080x1920: Farma pixel com o vidro de remédio e o drink; texto entre y≈300 e 1620 (recorte 3:4)
export const CapaDissulfiramPixel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#04120f" }}>
    <Img src={staticFile("dissulfiramPixel/capa_fundo.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(4,18,15,.94) 0%, rgba(4,18,15,.8) 24%, rgba(4,18,15,0) 36%, rgba(4,18,15,0) 64%, rgba(4,18,15,.92) 78%)",
      }}
    />
    <div style={{ position: "absolute", top: 320, width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 112, lineHeight: 1.1, color: "#fff", textShadow: "0 0 24px rgba(0,0,0,.8)" }}>
      REMÉDIO DE VERME
      <br />
      <span style={{ color: VERM, textShadow: `0 0 30px ${VERM}` }}>+ BEBIDA</span>
    </div>
    <div style={{ position: "absolute", top: 1360, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 62, color: "#fff" }}>
      Assim nasceu o remédio
    </div>
    <div style={{ position: "absolute", top: 1450, width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 92, color: NEON, textShadow: `0 0 28px ${NEON}` }}>
      CONTRA O ÁLCOOL
    </div>
  </AbsoluteFill>
);
