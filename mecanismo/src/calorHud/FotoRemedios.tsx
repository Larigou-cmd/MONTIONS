// Post de foto única (1080x1350): remédios que pedem cuidado no calor. Fonte: cartilha Calor Extremo, MS (dez/2026).
import React from "react";
import { AbsoluteFill } from "remotion";
import { SANS } from "../fonts";
import { COR12 } from "../modelo12/kit";
import { Tela3D } from "./Video";
const Cartao: React.FC<{ topo: number; cor: string; nome: string; texto: React.ReactNode }> = ({ topo, cor, nome, texto }) => (
  <div style={{ position: "absolute", top: topo, left: 80, right: 80, padding: "20px 32px 24px", borderRadius: 26, border: `3px solid ${cor}`, background: "rgba(3,14,18,.86)" }}>
    <div style={{ color: cor, fontSize: 43, fontWeight: 900, letterSpacing: -1, lineHeight: 1.15 }}>{nome}</div>
    <div style={{ color: COR12.BRANCO, fontSize: 38, fontWeight: 600, lineHeight: 1.25, marginTop: 6 }}>{texto}</div>
  </div>
);
export const FotoRemedios: React.FC = () => (
  <AbsoluteFill style={{ background: COR12.BG0, fontFamily: SANS, overflow: "hidden" }}>
    <div style={{ position: "absolute", top: -440, left: 0 }}><Tela3D f={945} /></div>
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, transparent 20%, rgba(3,16,21,.94) 36%, #031015 50%)" }} />
    <div style={{ position: "absolute", top: 368, left: 60, right: 60, textAlign: "center", fontWeight: 900, whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,.95)" }}>
      <div style={{ fontSize: 80, letterSpacing: -3, lineHeight: 1.05, color: COR12.BRANCO }}>REMÉDIOS QUE PEDEM</div>
      <div style={{ fontSize: 99, letterSpacing: -4, lineHeight: 1.05, color: COR12.OURO }}>CUIDADO NO CALOR</div>
    </div>
    <Cartao topo={592} cor={COR12.OURO} nome="Lítio" texto="Se desidratar, sobe o risco de intoxicação." />
    <Cartao topo={758} cor={COR12.CIANO} nome="Alguns antipsicóticos, ansiolíticos e estimulantes para TDAH" texto="Podem interferir na temperatura do corpo, no suor ou no estado de alerta." />
    <div style={{ position: "absolute", top: 1030, left: 80, right: 80, padding: "16px 20px 20px", borderRadius: 26, background: COR12.NEON, color: COR12.BG0, textAlign: "center" }}>
      <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: -1.5 }}>NÃO PARE POR CONTA PRÓPRIA</div>
      <div style={{ fontSize: 34, fontWeight: 700 }}>Converse com quem acompanha o seu tratamento.</div>
    </div>
    <div style={{ position: "absolute", top: 1192, left: 60, right: 60, textAlign: "center", color: COR12.BRANCO, fontSize: 35, fontWeight: 700 }}>Confusão, desmaio ou convulsão: <span style={{ color: COR12.VERM, fontWeight: 900 }}>SAMU 192</span></div>
    <div style={{ position: "absolute", top: 1278, left: 80, right: 80, display: "flex", justifyContent: "space-between", fontSize: 25, fontWeight: 600, color: "#a9c4c6" }}><b style={{ color: COR12.NEON }}>Farma.exe</b><span>Fonte: Ministério da Saúde, Calor Extremo (2026)</span></div>
  </AbsoluteFill>
);
