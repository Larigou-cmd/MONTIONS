import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { SANS } from "../fonts";

// Etiquetas de preço (exemplos realistas) por cima do longo "10 truques do supermercado" (16:9).
// Tempos em segundos do vídeo final; mesmo estilo do "Como se defender" (chip amarelo + caixa preta).
export const DURACAO_PRECOS = 5238;
const AMARELO = "#ffd23f";
const VERDE = "#4ee07a";
const VERMELHO = "#ff4d5e";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Linha = { txt: string; preco?: string; cor?: string; riscado?: boolean; ini?: number };
const Card: React.FC<{
  ini: number; fim: number; x: number; y: number; titulo: string; linhas: Linha[]; rot?: number; alinhar?: "left" | "right";
}> = ({ ini, fim, x, y, titulo, linhas, rot = -1.5, alinhar = "left" }) => {
  const f = useCurrentFrame();
  const a = ini * 30, b = fim * 30;
  if (f < a - 1 || f > b + 1) return null;
  const ent = interpolate(f, [a, a + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const sai = interpolate(f, [b - 8, b], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute", ...(alinhar === "left" ? { left: x } : { right: 1920 - x }), top: y, opacity: Math.min(1, ent * 1.4) * sai,
        transform: `rotate(${rot}deg) scale(${0.7 + 0.3 * ent})`, transformOrigin: alinhar === "left" ? "left top" : "right top",
        display: "flex", flexDirection: "column", alignItems: alinhar === "left" ? "flex-start" : "flex-end", gap: 8, fontFamily: SANS,
      }}
    >
      <div style={{ background: AMARELO, color: "#111", fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: "4px 14px", borderRadius: 4 }}>
        {titulo}
      </div>
      {linhas.map((l, i) => {
        const li = (l.ini ?? ini) * 30;
        const e2 = interpolate(f, [li, li + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
        if (f < li) return null;
        return (
          <div key={i} style={{
            background: "rgba(12,12,16,.9)", color: "#fff", borderRadius: 10, padding: "10px 20px",
            display: "flex", alignItems: "baseline", gap: 16, opacity: Math.min(1, e2 * 1.4), transform: `scale(${0.8 + 0.2 * e2})`,
          }}>
            <span style={{ fontWeight: 600, fontSize: 34 }}>{l.txt}</span>
            {l.preco && (
              <span style={{ fontWeight: 800, fontSize: 46, color: l.cor ?? AMARELO, textDecoration: l.riscado ? "line-through" : "none" }}>
                {l.preco}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const PrecosSupermercado: React.FC = () => (
  <AbsoluteFill>
    {/* Truque 6: altura dos olhos x lá embaixo */}
    <Card ini={83.4} fim={95.6} x={60} y={250} titulo="MESMO PRODUTO" linhas={[
      { txt: "na altura dos olhos", preco: "R$ 12,90", cor: VERMELHO },
      { txt: "lá embaixo", preco: "R$ 6,49", cor: VERDE, ini: 91.6 },
    ]} />
    {/* Truque 8: âncora */}
    <Card ini={116.0} fim={119.0} x={1860} y={560} alinhar="right" rot={1.5} titulo="ÂNCORA" linhas={[
      { txt: "o caríssimo do lado", preco: "R$ 89,90", cor: VERMELHO },
      { txt: "parece barato", preco: "R$ 39,90", cor: VERDE },
    ]} />
    {/* Truque 8: leve 3 */}
    <Card ini={119.1} fim={123.6} x={1860} y={130} alinhar="right" rot={1.5} titulo="LEVE 3" linhas={[
      { txt: "3 × R$ 4,99 =", preco: "R$ 14,97" },
      { txt: "desconto:", preco: "R$ 0,00", cor: VERMELHO, ini: 121.6 },
    ]} />
    {/* Truque 9: chocolate na fila */}
    <Card ini={132.1} fim={137.0} x={60} y={330} titulo="NA FILA DO CAIXA" linhas={[
      { txt: "chocolate", preco: "R$ 7,99" },
      { txt: "3 vezes por semana", preco: "R$ 95,88/mês", cor: VERMELHO, ini: 134.5 },
    ]} />
    {/* Como se defender: preço por quilo */}
    <Card ini={159.4} fim={162.4} x={60} y={130} titulo="PREÇO POR QUILO" linhas={[
      { txt: "pacote pequeno", preco: "R$ 24,90/kg", cor: VERMELHO },
      { txt: "pacote grande", preco: "R$ 15,80/kg", cor: VERDE },
    ]} />
  </AbsoluteFill>
);
