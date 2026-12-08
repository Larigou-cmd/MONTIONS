import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS, JORNAL } from "../fonts";

// Capa horizontal do YouTube (1280×720): foto real da Frances Kelsey e carimbo.
const NEON = "#3dff8f";
const CREME = "#f7f3df";

export const CapaTalidomida: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(circle at 30% 40%, #17603f 0%, #0d3b2a 65%, #0a2e21 100%)",
    }}
  >
    <div
      style={{
        position: "absolute",
        right: 50,
        top: 40,
        width: 500,
        height: 640,
        border: `8px solid ${NEON}`,
        overflow: "hidden",
        boxShadow: "0 24px 60px rgba(0,0,0,.55)",
      }}
    >
      <Img
        src={staticFile("talidomida/fotos/kelsey_1960s.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "30% 0%",
          transform: "scale(1.45)",
          transformOrigin: "28% 6%",
        }}
      />
    </div>
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 64,
        font: `800 30px ${SANS}`,
        letterSpacing: 5,
        color: NEON,
      }}
    >
      TALIDOMIDA · 1960
    </div>
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 124,
        width: 640,
        font: `900 92px/1.08 ${JORNAL}`,
        color: CREME,
        textShadow: "0 6px 20px rgba(0,0,0,.5)",
      }}
    >
      Ela se recusou a <span style={{ color: NEON }}>carimbar</span>
    </div>
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 500,
        transform: "rotate(-6deg)",
        background: "#f1ebd9",
        padding: 10,
        borderRadius: 16,
      }}
    >
      <div
        style={{
          border: "9px solid #d63a34",
          borderRadius: 10,
          padding: "12px 36px",
          font: `800 66px ${SANS}`,
          letterSpacing: 3,
          color: "#d63a34",
          whiteSpace: "nowrap",
        }}
      >
        DEVOLVIDO 6×
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        right: 62,
        bottom: 12,
        font: `500 16px ${SANS}`,
        color: CREME,
        opacity: 0.8,
      }}
    >
      Foto: U.S. FDA
    </div>
  </AbsoluteFill>
);
