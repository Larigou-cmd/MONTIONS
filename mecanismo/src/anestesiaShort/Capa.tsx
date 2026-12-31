// Capa vertical do Short da anestesia: cérebro 3D do vídeo + "NÃO É SONO". Tudo entre y 300 e 1620 (corte 3:4).
import React from "react";
import { AbsoluteFill } from "remotion";
import { SANS } from "../fonts";
import { COR12 } from "../modelo12/kit";
import { Tela3D } from "./Video";

export const CapaAnestesiaShort: React.FC = () => (
  <AbsoluteFill style={{ background: COR12.BG0, fontFamily: SANS, textAlign: "center", fontWeight: 900 }}>
    <div style={{ position: "absolute", top: 95, left: 0 }}><Tela3D f={535} /></div>
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,16,21,.9) 0%, rgba(3,16,21,.25) 28%, transparent 40%, transparent 55%, rgba(3,16,21,.85) 68%, #031015 100%)" }} />
    <div style={{ position: "absolute", top: 325, left: 60, right: 60, fontSize: 104, letterSpacing: -3, lineHeight: 1, color: COR12.BRANCO, textShadow: "0 6px 30px rgba(0,0,0,.8)" }}>ANESTESIA GERAL</div>
    <div style={{ position: "absolute", top: 1215, left: 60, right: 60, fontSize: 154, letterSpacing: -6, whiteSpace: "nowrap", lineHeight: 1, color: COR12.NEON, textShadow: "0 0 50px rgba(66,255,161,.45), 0 8px 30px rgba(0,0,0,.9)" }}>NÃO É SONO</div>
    <div style={{ position: "absolute", top: 1412, left: 60, right: 60, fontSize: 62, fontWeight: 800, letterSpacing: -1, lineHeight: 1.2, color: COR12.BRANCO }}>o que ela faz no seu cérebro</div>
  </AbsoluteFill>
);
