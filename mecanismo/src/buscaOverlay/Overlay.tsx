import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { SANS } from "../fonts";

// Abertura do @historicodebusca em camada transparente (16:9), para pôr por cima de um vídeo já pronto.
// "MEU HISTÓRICO DE BUSCA DE HOJE" + barra digitando o tema. 150 quadros (5 s a 30 fps).
export const DURACAO_BUSCA_OVERLAY = 150;
const LARANJA = "#ff8a1f";
const TINTA = "#120c1f";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const BuscaOverlay: React.FC<{ texto: string }> = ({ texto }) => {
  const f = useCurrentFrame();
  const ent = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const sai = interpolate(f, [130, 148], [1, 0], clamp);
  const n = Math.round(interpolate(f, [10, 100], [0, texto.length], clamp));
  const cursor = Math.floor(f / 8) % 2 === 0 || (f > 10 && f < 100);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 520,
          right: 660,
          top: 22,
          opacity: sai * Math.min(1, ent * 1.5),
          transform: `scale(${0.85 + 0.15 * ent}) translateY(${(1 - sai) * -30}px)`,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 34,
            letterSpacing: 1,
            color: LARANJA,
            textAlign: "center",
            marginBottom: 10,
            WebkitTextStroke: `7px ${TINTA}`,
            paintOrder: "stroke",
          }}
        >
          MEU HISTÓRICO DE BUSCA DE HOJE
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: 40,
            padding: "12px 26px",
            display: "flex",
            alignItems: "center",
            gap: 16,
            boxShadow: `0 10px 30px rgba(0,0,0,.35), 6px 6px 0 ${TINTA}`,
            border: `4px solid ${TINTA}`,
          }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <circle cx="10" cy="10" r="6.5" fill="none" stroke={TINTA} strokeWidth="2.6" />
            <line x1="15" y1="15" x2="21" y2="21" stroke={TINTA} strokeWidth="2.8" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: TINTA, whiteSpace: "nowrap" }}>
            {texto.slice(0, n)}
            <span style={{ opacity: cursor ? 1 : 0, color: LARANJA }}>|</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
