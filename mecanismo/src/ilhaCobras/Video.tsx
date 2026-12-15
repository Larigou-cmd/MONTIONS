import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { SANS, DISPLAY } from "../fonts";
import falaJson from "./fala.json";
import cortes from "./cortes.json";

// Short "Ilha das Cobras" — @historicodebusca. Clipes do Wan 3.0 e narração dela.
const fala = falaJson as { w: string; f: number }[];
export const DURACAO_ILHA = 1215;
const LARANJA = "#ff8a1f";
const TINTA = "#14110d";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const grupos: { ini: number; fim: number; ws: { w: string; f: number }[] }[] = (() => {
  const out: { ini: number; fim: number; ws: { w: string; f: number }[] }[] = [];
  let cur: { w: string; f: number }[] = [];
  fala.forEach((w, i) => {
    cur.push(w);
    const prox = fala[i + 1];
    const letras = cur.map((x) => x.w).join(" ").length;
    if (letras >= 14 || cur.length >= 3 || /[.,!?:]$/.test(w.w) || !prox || prox.f - w.f > 18) {
      out.push({ ini: cur[0].f, fim: prox ? Math.min(prox.f, w.f + 30) : w.f + 40, ws: cur });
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
    <div style={{ position: "absolute", left: 60, right: 60, top: 1350, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 80, lineHeight: 1.15, color: "#fff", WebkitTextStroke: `14px ${TINTA}`, paintOrder: "stroke", textTransform: "uppercase" }}>
      {g.ws.map((w, i) => (
        <span key={i} style={{ color: f >= w.f && (i === g.ws.length - 1 || f < g.ws[i + 1].f) ? LARANJA : "#fff" }}>
          {w.w.replace(/[.,:;]$/, "")}{i < g.ws.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};

const Etiqueta: React.FC<{ ini: number; fim: number; top: number; cor: string; fundo: string; tam: number; children: React.ReactNode }> = ({ ini, fim, top, cor, fundo, tam, children }) => {
  const f = useCurrentFrame();
  if (f < ini || f >= fim) return null;
  const e = interpolate(f - ini, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * e}) rotate(-2deg)`, opacity: ini === 0 ? 1 : e }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: tam, color: cor, background: fundo, padding: "10px 32px", borderRadius: 18, textAlign: "center", lineHeight: 1.1 }}>{children}</div>
    </div>
  );
};

export const VideoIlhaCobras: React.FC<{ semAudio?: boolean }> = ({ semAudio }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {(cortes as number[][]).map(([a, b], i) => (
      <Sequence key={i} from={a} durationInFrames={b - a}>
        <OffthreadVideo muted src={staticFile(`ilhaCobras/c${String(i).padStart(2, "0")}.mp4`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
    ))}
    <Etiqueta ini={0} fim={100} top={330} cor="#fff" fundo="#b3121b" tam={84}>PROIBIDO PISAR</Etiqueta>
    <Etiqueta ini={132} fim={260} top={330} cor={TINTA} fundo="#ffd23f" tam={46}>Ilha da Queimada Grande · SP</Etiqueta>
    <Etiqueta ini={449} fim={550} top={330} cor="#fff" fundo={TINTA} tam={70}>2 a 4 mil cobras</Etiqueta>
    <Etiqueta ini={889} fim={955} top={330} cor="#fff" fundo="#b3121b" tam={62}>Ameaçada de extinção</Etiqueta>
    <Etiqueta ini={1086} fim={1140} top={330} cor={TINTA} fundo={LARANJA} tam={84}>Você iria?</Etiqueta>
    <Legenda />
    {!semAudio && <Audio src={staticFile("ilhaCobras/narracao.mp3")} />}
  </AbsoluteFill>
);

export const CapaIlhaCobras: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("ilhaCobras/capa_fundo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 1270, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, color: "#fff", lineHeight: 1.05 }}>
      <div style={{ fontSize: 110, WebkitTextStroke: `16px ${TINTA}`, paintOrder: "stroke" }}>A ILHA</div>
      <div style={{ display: "inline-block", fontSize: 96, background: "#b3121b", padding: "8px 34px", borderRadius: 18, marginTop: 18 }}>PROIBIDA</div>
    </div>
  </AbsoluteFill>
);
