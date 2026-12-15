import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { SANS, DISPLAY } from "../fonts";
import falaJson from "./fala.json";

// Short "Cada nível do sono" — @historicodebusca. Clipe único do Kling 4.5 (retimado) + narração dela.
const fala = falaJson as { w: string; f: number }[];
export const DURACAO_SONO = 1365;
const LARANJA = "#ff8a1f";
const TINTA = "#14110d";
const AZUL = "#8fd3ff";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BUSCA = "o que acontece em cada nível do sono";
const NIVEIS = [
  { ini: 160, n: 1, nome: "Cochilo" },
  { ini: 344, n: 2, nome: "Sono leve" },
  { ini: 550, n: 3, nome: "Sono profundo" },
  { ini: 802, n: 4, nome: "Sonho (REM)" },
];
const FIM_NIVEIS = 1050;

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
  if (f < 150) return null;
  const g = grupos.find((x) => f >= x.ini && f < x.fim);
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1380, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 78, lineHeight: 1.15, color: "#fff", WebkitTextStroke: `14px ${TINTA}`, paintOrder: "stroke", textTransform: "uppercase" }}>
      {g.ws.map((w, i) => (
        <span key={i} style={{ color: f >= w.f && (i === g.ws.length - 1 || f < g.ws[i + 1].f) ? LARANJA : "#fff" }}>
          {w.w.replace(/[.,:;]$/, "")}{i < g.ws.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};

// Abertura: "No meu histórico de busca de hoje" + barra de pesquisa digitando o tema
const Busca: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 168) return null;
  const ent = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const sai = interpolate(f, [150, 166], [1, 0], clamp);
  const n = Math.round(interpolate(f, [42, 128], [0, BUSCA.length], clamp));
  const cursor = Math.floor(f / 8) % 2 === 0 || (f > 42 && f < 128);
  return (
    <AbsoluteFill style={{ background: `rgba(5,8,20,${0.55 * sai})` }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 640, opacity: sai, transform: `scale(${0.8 + 0.2 * ent}) translateY(${(1 - sai) * -40}px)` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: LARANJA, textAlign: "center", marginBottom: 22, WebkitTextStroke: `8px ${TINTA}`, paintOrder: "stroke" }}>MEU HISTÓRICO DE BUSCA DE HOJE</div>
        <div style={{ background: "#fff", borderRadius: 60, padding: "26px 34px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 14px 40px rgba(0,0,0,.45)", border: `5px solid ${TINTA}` }}>
          <svg width="56" height="56" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <circle cx="10" cy="10" r="6.5" fill="none" stroke={TINTA} strokeWidth="2.6" />
            <line x1="15" y1="15" x2="21" y2="21" stroke={TINTA} strokeWidth="2.8" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: TINTA, lineHeight: 1.2, flex: 1 }}>
            {BUSCA.slice(0, n)}
            <span style={{ display: "inline-block", width: 4, height: 46, background: cursor ? LARANJA : "transparent", marginLeft: 3, verticalAlign: "middle" }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Placa do nível + régua de profundidade
const Nivel: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 160 || f >= FIM_NIVEIS + 12) return null;
  const idx = NIVEIS.filter((x) => f >= x.ini).length - 1;
  const cur = NIVEIS[idx];
  const e = interpolate(f - cur.ini, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const sai = interpolate(f, [FIM_NIVEIS, FIM_NIVEIS + 12], [1, 0], clamp);
  const prof = interpolate(f, NIVEIS.map((x) => x.ini).concat(FIM_NIVEIS), [0, 1, 2, 3, 3], clamp);
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * e})` }}>
        <div style={{ textAlign: "center", background: "rgba(10,14,30,.82)", border: `4px solid ${AZUL}`, borderRadius: 26, padding: "14px 44px 18px" }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1 }}>NÍVEL <span style={{ color: LARANJA }}>{cur.n}</span></div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: AZUL, marginTop: 6 }}>{cur.nome}</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 46, top: 600, width: 18, height: 560, borderRadius: 9, background: "rgba(255,255,255,.18)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${(prof / 3) * 100}%`, borderRadius: 9, background: `linear-gradient(${AZUL}, #3b5bdb)` }} />
        {NIVEIS.map((x, i) => (
          <div key={i} style={{ position: "absolute", left: -14, top: (i / 3) * 560 - 23, width: 46, height: 46, borderRadius: 23, background: i <= idx ? LARANJA : "rgba(20,24,40,.9)", border: "4px solid #fff", fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{x.n}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Etiqueta: React.FC<{ ini: number; fim: number; top: number; cor: string; fundo: string; tam: number; children: React.ReactNode }> = ({ ini, fim, top, cor, fundo, tam, children }) => {
  const f = useCurrentFrame();
  if (f < ini || f >= fim) return null;
  const e = interpolate(f - ini, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * e}) rotate(-2deg)`, opacity: e }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: tam, color: cor, background: fundo, padding: "10px 32px", borderRadius: 18, textAlign: "center", lineHeight: 1.1 }}>{children}</div>
    </div>
  );
};

export const VideoNiveisSono: React.FC<{ semAudio?: boolean }> = ({ semAudio }) => {
  const f = useCurrentFrame();
  // tremor no "susto de estar caindo"
  const t = interpolate(f, [312, 316, 320, 324, 330], [0, 1, -0.7, 0.4, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${t * 14}px, ${t * 22}px) scale(1.03)` }}>
        <OffthreadVideo muted src={staticFile("niveisSono/clipe.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <Busca />
      <Nivel />
      <Etiqueta ini={310} fim={344} top={560} cor="#fff" fundo="#d7263d" tam={76}>SUSTO!</Etiqueta>
      <Etiqueta ini={493} fim={550} top={560} cor={TINTA} fundo={AZUL} tam={58}>≈ metade da noite</Etiqueta>
      <Etiqueta ini={750} fim={802} top={560} cor={TINTA} fundo="#ffd23f" tam={58}>o corpo se recupera</Etiqueta>
      <Etiqueta ini={945} fim={1050} top={560} cor="#fff" fundo="#d7263d" tam={62}>corpo paralisado</Etiqueta>
      <Etiqueta ini={1052} fim={1146} top={420} cor={TINTA} fundo={AZUL} tam={66}>4 a 5 ciclos por noite</Etiqueta>
      <Etiqueta ini={1148} fim={1228} top={420} cor={TINTA} fundo={LARANJA} tam={64}>Em qual você acordou?</Etiqueta>
      <Etiqueta ini={1240} fim={1365} top={420} cor="#fff" fundo="#d7263d" tam={70}>SE INSCREVE</Etiqueta>
      <Legenda />
      {!semAudio && <Audio src={staticFile("niveisSono/narracao.mp3")} />}
    </AbsoluteFill>
  );
};

export const CapaNiveisSono: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("niveisSono/capa_fundo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(transparent 55%, rgba(5,8,20,.75))" }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 1180, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, color: "#fff", lineHeight: 1.05 }}>
      <div style={{ fontSize: 104, WebkitTextStroke: `16px ${TINTA}`, paintOrder: "stroke" }}>CADA NÍVEL</div>
      <div style={{ fontSize: 104, WebkitTextStroke: `16px ${TINTA}`, paintOrder: "stroke" }}>DO SONO</div>
      <div style={{ display: "inline-block", fontSize: 62, background: "#d7263d", padding: "8px 30px", borderRadius: 18, marginTop: 20 }}>o 4º te paralisa</div>
    </div>
  </AbsoluteFill>
);
