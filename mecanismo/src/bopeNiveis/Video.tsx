import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { SANS, DISPLAY } from "../fonts";
import falaJson from "./fala.json";

// "Sua vida em cada nível do BOPE" — Buscas Aleatórias. Imagens e narração feitas por ela.
const fala = falaJson as { w: string; f: number }[];
export const DURACAO_BOPE = fala[fala.length - 1].f + 90;

const LARANJA = "#ff8a1f";
const TINTA = "#14110d";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FADE = 14;
const TREMIDAS = [208, 252, 3188, 3247];

type Bloco = { img: string; ini: number; de: number[]; ate: number[] };
const B: Bloco[] = [
  { img: "cena_01", ini: 0, de: [1.0, 50, 50], ate: [1.22, 40, 35] },
  { img: "cena_02", ini: 297, de: [1.2, 70, 40], ate: [1.0, 50, 50] },
  { img: "cena_04", ini: 458, de: [1.0, 50, 60], ate: [1.18, 50, 40] },
  { img: "cena_03", ini: 623, de: [1.15, 50, 50], ate: [1.0, 50, 50] },
  { img: "cena_05", ini: 934, de: [1.0, 55, 45], ate: [1.25, 55, 45] },
  { img: "cena_06", ini: 1184, de: [1.2, 30, 80], ate: [1.0, 50, 50] },
  { img: "cena_07", ini: 1337, de: [1.0, 50, 50], ate: [1.2, 50, 40] },
  { img: "cena_08", ini: 1588, de: [1.18, 35, 50], ate: [1.0, 55, 50] },
  { img: "cena_09", ini: 1739, de: [1.0, 40, 50], ate: [1.2, 65, 50] },
  { img: "cena_10", ini: 2012, de: [1.2, 20, 40], ate: [1.0, 50, 50] },
  { img: "cena_11", ini: 2189, de: [1.0, 40, 50], ate: [1.2, 65, 35] },
  { img: "cena_12", ini: 2679, de: [1.0, 50, 50], ate: [1.15, 50, 35] },
  { img: "cena_13", ini: 2775, de: [1.18, 50, 60], ate: [1.0, 50, 50] },
  { img: "cena_14", ini: 2911, de: [1.0, 50, 50], ate: [1.2, 50, 45] },
  { img: "cena_15", ini: 3094, de: [1.2, 45, 45], ate: [1.0, 60, 50] },
  { img: "cena_16", ini: 3233, de: [1.0, 40, 50], ate: [1.18, 70, 45] },
  { img: "cena_17", ini: 3433, de: [1.15, 50, 45], ate: [1.0, 50, 55] },
  { img: "cena_18", ini: 3542, de: [1.0, 50, 50], ate: [1.2, 40, 35] },
  { img: "cena_19", ini: 3800, de: [1.18, 60, 45], ate: [1.0, 50, 50] },
  { img: "cena_20", ini: 4045, de: [1.0, 40, 50], ate: [1.22, 65, 50] },
  { img: "cena_21", ini: 4195, de: [1.2, 45, 30], ate: [1.0, 50, 50] },
  { img: "cena_22", ini: 4438, de: [1.0, 35, 60], ate: [1.2, 55, 55] },
  { img: "cena_23", ini: 4850, de: [1.0, 50, 45], ate: [1.25, 50, 40] },
  { img: "cena_24", ini: 5233, de: [1.0, 50, 50], ate: [1.18, 45, 35] },
  { img: "cena_25", ini: 5744, de: [1.2, 35, 40], ate: [1.0, 50, 50] },
  { img: "cena_26", ini: 6028, de: [1.0, 50, 50], ate: [1.2, 55, 30] },
  { img: "cena_27", ini: 6713, de: [1.0, 30, 50], ate: [1.18, 70, 45] },
  { img: "cena_28", ini: 6958, de: [1.0, 50, 50], ate: [1.2, 50, 45] },
  { img: "cena_29", ini: 7383, de: [1.18, 70, 45], ate: [1.0, 50, 50] },
  { img: "cena_30", ini: 7472, de: [1.0, 45, 50], ate: [1.18, 35, 40] }
];

const NIVEIS = [
  { n: 1, ini: 1337, nome: "Soldado da PM" },
  { n: 2, ini: 2189, nome: "Aluno do curso" },
  { n: 3, ini: 3542, nome: "Caveira" },
  { n: 4, ini: 4438, nome: "Atirador de precisão" },
  { n: 5, ini: 5233, nome: "Negociador" },
  { n: 6, ini: 6028, nome: "Comandante" },
];
const FIM_NIVEIS = 6958;

const tremida = (f: number) => {
  let x = 0,
    y = 0;
  for (const t of TREMIDAS) {
    const d = f - t;
    if (d >= 0 && d < 12) {
      const a = (1 - d / 12) * 9;
      x += Math.sin(d * 2.7) * a;
      y += Math.cos(d * 3.3) * a * 0.6;
    }
  }
  return { x, y };
};

const Imagem: React.FC<{ b: Bloco; fimB: number }> = ({ b, fimB }) => {
  const f = useCurrentFrame();
  if (f < b.ini - FADE || f > fimB + FADE) return null;
  const t = interpolate(f, [b.ini, fimB], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const s = b.de[0] + (b.ate[0] - b.de[0]) * t;
  const ox = b.de[1] + (b.ate[1] - b.de[1]) * t;
  const oy = b.de[2] + (b.ate[2] - b.de[2]) * t;
  const op =
    b.ini === 0 ? 1 : interpolate(f, [b.ini - FADE, b.ini], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <Img
        src={staticFile(`bopeNiveis/${b.img}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${s})`,
          transformOrigin: `${ox}% ${oy}%`,
        }}
      />
    </AbsoluteFill>
  );
};


const CartaoNivel: React.FC<{ n: number; ini: number; nome: string }> = ({ n, ini, nome }) => {
  const f = useCurrentFrame() - ini;
  if (f < 0 || f > 120) return null;
  const ent = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const sai = interpolate(f, [100, 120], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 70, top: 100, display: "flex", alignItems: "center", gap: 26, opacity: sai, transform: `translateX(${(1 - ent) * -80}px)` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, lineHeight: 1, color: LARANJA, WebkitTextStroke: `6px ${TINTA}`, paintOrder: "stroke" }}>{n}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#fff", WebkitTextStroke: `6px ${TINTA}`, paintOrder: "stroke" }}>NÍVEL</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: TINTA, background: "#fff", padding: "6px 18px", borderRadius: 10 }}>{nome}</div>
      </div>
    </div>
  );
};

// escada de 6 níveis no topo: acende o atual
const Trilha: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1337 || f > FIM_NIVEIS) return null;
  const atual = NIVEIS.filter((x) => f >= x.ini).length;
  const op = interpolate(f, [1337, 1355, FIM_NIVEIS - 20, FIM_NIVEIS], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 24, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 8, opacity: op }}>
      {NIVEIS.map((x) => (
        <div key={x.n} style={{ width: 54, height: 18 + x.n * 6, borderRadius: 6, border: "2px solid rgba(255,255,255,0.85)", background: x.n === atual ? LARANJA : x.n < atual ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.45)", color: x.n <= atual ? TINTA : "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center" }}>{x.n}</div>
      ))}
    </div>
  );
};

const Grito: React.FC<{ ini: number; fim: number }> = ({ ini, fim }) => {
  const f = useCurrentFrame();
  if (f < ini || f > fim) return null;
  const s = interpolate(f - ini, [0, 8], [1.7, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  return (
    <div style={{ position: "absolute", top: 90, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 130, color: "#fff", WebkitTextStroke: `14px ${TINTA}`, paintOrder: "stroke", transform: `scale(${s}) rotate(-3deg)` }}>
      PEDE PRA <span style={{ color: LARANJA }}>SAIR!</span>
    </div>
  );
};

const Selo: React.FC<{ ini: number; fim: number; cima: string; texto: string }> = ({ ini, fim, cima, texto }) => {
  const f = useCurrentFrame();
  if (f < ini || f > fim) return null;
  const ent = interpolate(f - ini, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <div style={{ position: "absolute", right: 70, top: 90, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, transform: `scale(${0.6 + ent * 0.4}) rotate(2deg)`, transformOrigin: "right top", opacity: ent }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: TINTA, background: "#ffd23f", padding: "6px 16px", borderRadius: 8 }}>{cima}</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 66, color: "#fff", background: TINTA, padding: "6px 22px", borderRadius: 10 }}>{texto}</div>
    </div>
  );
};

// legenda palavra a palavra (grupos curtos)
const grupos: { ini: number; fim: number; ws: { w: string; f: number }[] }[] =
  (() => {
    const out: { ini: number; fim: number; ws: { w: string; f: number }[] }[] =
      [];
    let cur: { w: string; f: number }[] = [];
    fala.forEach((w, i) => {
      cur.push(w);
      const prox = fala[i + 1];
      const pontua = /[.,!?:…]$/.test(w.w);
      const pausa = prox ? prox.f - w.f > 18 : true;
      if (cur.length >= 5 || pontua || pausa || !prox) {
        out.push({ ini: cur[0].f, fim: prox ? prox.f : w.f + 45, ws: cur });
        cur = [];
      }
    });
    return out;
  })();

const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const g = grupos.find((x) => f >= x.ini && f < x.fim);
  if (!g) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 70,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 54,
          color: "#fff",
          background: "rgba(10,8,6,0.62)",
          padding: "10px 26px",
          borderRadius: 14,
          maxWidth: 1500,
          textAlign: "center",
          lineHeight: 1.25,
        }}
      >
        {g.ws.map((w, i) => {
          const ativa =
            f >= w.f && (i === g.ws.length - 1 || f < g.ws[i + 1].f);
          return (
            <span key={i} style={{ color: ativa ? LARANJA : "#fff" }}>
              {w.w.replace(/[.,:;]$/, "")}
              {i < g.ws.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const VideoBope: React.FC<{ semAudio?: boolean }> = ({ semAudio }) => {
  const f = useCurrentFrame();
  const tr = tremida(f);
  const fimDe = (i: number) => (i + 1 < B.length ? B[i + 1].ini : DURACAO_BOPE);
  const fadeFinal = interpolate(f, [DURACAO_BOPE - 30, DURACAO_BOPE], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tr.x}px, ${tr.y}px) scale(1.02)`, opacity: fadeFinal }}>
        {B.map((b, i) => (<Imagem key={b.img} b={b} fimB={fimDe(i)} />))}
      </AbsoluteFill>
      {NIVEIS.map((x) => (<CartaoNivel key={x.n} {...x} />))}
      <Trilha />
      <Grito ini={252} fim={294} />
      <Grito ini={3247} fim={3332} />
      <Selo ini={643} fim={783} cima="NASCEU EM" texto="1978" />
      <Selo ini={796} fim={924} cima="VIROU BOPE EM" texto="1991" />
      <Legenda />
      {!semAudio && <Audio src={staticFile("bopeNiveis/narracao_v2.mp3")} />}
    </AbsoluteFill>
  );
};

export const CapaBope: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("bopeNiveis/cena_31.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 42%, rgba(0,0,0,0.78) 80%)" }} />
    <div style={{ position: "absolute", right: 44, top: 70, width: 700, textAlign: "right", fontFamily: DISPLAY, fontWeight: 800, color: "#fff", lineHeight: 1.04 }}>
      <div style={{ display: "inline-block", fontSize: 150, background: "#b3121b", padding: "0 28px", borderRadius: 12, transform: "rotate(-2deg)" }}>BOPE</div>
      <div style={{ fontSize: 76, marginTop: 34, WebkitTextStroke: `10px ${TINTA}`, paintOrder: "stroke" }}>VOCÊ</div>
      <div style={{ fontSize: 76, color: "#ffd23f", WebkitTextStroke: `10px ${TINTA}`, paintOrder: "stroke" }}>AGUENTARIA?</div>
    </div>
    <div style={{ position: "absolute", right: 48, bottom: 52, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: TINTA, background: "#ff8a1f", padding: "8px 20px", borderRadius: 8 }}>CADA NÍVEL, DE 1 A 6</div>
  </AbsoluteFill>
);
