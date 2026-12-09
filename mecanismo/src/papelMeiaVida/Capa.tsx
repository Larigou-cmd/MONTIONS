import React from "react";
import { AbsoluteFill } from "remotion";
import { SANS } from "../fonts";
import { Capsula, Fundo, Mao, Num, Papel } from "./Completo";

// Capa 1080×1920: tudo entre y≈300 e 1620 (recorte 3:4 do TikTok/Instagram)
export const CapaMeiaVida: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: SANS }}>
    <Fundo />
    <Papel id="cp-tag" de={0} cor="#9DC7B4" giro={-2} x={290} y={360} w={500} h={120}>
      <Mao s={70}>do seu remédio</Mao>
    </Papel>
    <Papel id="cp-titulo" de={0} giro={-1.5} x={70} y={500} w={940} h={450}>
      <Num s={190}>MEIA-VIDA</Num>
    </Papel>
    {Array.from({ length: 8 }, (_, i) => {
      const cheia = i < 4;
      const x = 110 + (i % 4) * 215;
      const y = 1030 + Math.floor(i / 4) * 140;
      return cheia ? (
        <div key={i} style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.18)) drop-shadow(0 18px 22px rgba(0,0,0,0.38))", transform: `rotate(${i % 2 ? 8 : -9}deg)` }}>
          <Capsula w={170} />
        </div>
      ) : (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 170, height: 88, borderRadius: 60, border: "6px dashed #E8F2EE", opacity: 0.3 }} />
      );
    })}
    <Papel id="cp-metade" de={0} giro={2} x={290} y={1370} w={500} h={225}>
      <Num s={130}>50%</Num>
      <Mao s={54}>sai a cada meia-vida</Mao>
    </Papel>
  </AbsoluteFill>
);
