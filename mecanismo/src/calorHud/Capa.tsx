// Capa vertical: corpo 3D quente do gancho + "7 SINAIS". Tudo entre y 300 e 1620 (corte 3:4).
import React from "react";
import { AbsoluteFill } from "remotion";
import { SANS } from "../fonts";
import { COR12 } from "../modelo12/kit";
import { Tela3D } from "./Video";
export const CapaCalorHud: React.FC = () => (
  <AbsoluteFill style={{ background: COR12.BG0, fontFamily: SANS, textAlign: "center", fontWeight: 900 }}>
    <div style={{ position: "absolute", top: -95, left: 0 }}><Tela3D f={64} /></div>
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,16,21,.8) 0%, transparent 22%, transparent 50%, rgba(3,16,21,.8) 64%, #031015 88%)" }} />
    <div style={{ position: "absolute", top: 1075, left: 40, right: 40, fontSize: 218, letterSpacing: -9, whiteSpace: "nowrap", lineHeight: 1, color: COR12.VERM, textShadow: "0 0 50px rgba(255,82,104,.45), 0 8px 30px rgba(0,0,0,.9)" }}>7 SINAIS</div>
    <div style={{ position: "absolute", top: 1305, left: 40, right: 40, fontSize: 100, letterSpacing: -3.5, whiteSpace: "nowrap", lineHeight: 1, color: COR12.BRANCO, textShadow: "0 6px 30px rgba(0,0,0,.9)" }}>DE GOLPE DE CALOR</div>
    <div style={{ position: "absolute", top: 1450, left: 60, right: 60 }}><span style={{ display: "inline-block", padding: "12px 34px 16px", borderRadius: 18, background: COR12.NEON, color: COR12.BG0, fontSize: 58, letterSpacing: -1 }}>até dentro de casa</span></div>
  </AbsoluteFill>
);
