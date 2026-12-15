import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { SANS, DISPLAY } from "../fonts";
import falaJson from "./fala.json";
import cortes from "./cortes.json";

// "10 truques do supermercado" — @historicodebusca. Clipes do Wan 3.0 e narração dela.
const fala = falaJson as { w: string; f: number }[];
const T = cortes as number[];
export const DURACAO_SUPER = T[T.length - 1];
const LARANJA = "#ff8a1f";
const TINTA = "#14110d";
const VERDE = "#2fbf71";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NOMES = ["Sem relógio, sem janela", "Frutas na entrada", "Carrinho gigante", "Piso que freia", "O básico no fundo", "Altura dos olhos", "Cheiro de pão", "O truque do preço", "Doce na fila", "Clube do CPF"];
const seg = (s: number) => Math.round(s * 30);

const entra = (f: number, ini: number) => interpolate(f - ini, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });

const CartaoTruque: React.FC<{ n: number; ini: number }> = ({ n, ini }) => {
  const f = useCurrentFrame() - ini;
  if (f < 0 || f > 110) return null;
  const e = entra(f + ini, ini);
  const sai = interpolate(f, [92, 110], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 70, top: 110, display: "flex", alignItems: "center", gap: 24, opacity: sai, transform: `translateX(${(1 - e) * -90}px)` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, lineHeight: 1, color: LARANJA, WebkitTextStroke: `7px ${TINTA}`, paintOrder: "stroke" }}>{n}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#fff", WebkitTextStroke: `6px ${TINTA}`, paintOrder: "stroke" }}>TRUQUE</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: TINTA, background: "#fff", padding: "6px 20px", borderRadius: 10 }}>{NOMES[n - 1]}</div>
      </div>
    </div>
  );
};

// contador 1..10 no topo
const Contador: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T[1] || f >= T[11]) return null;
  const atual = T.slice(1, 11).filter((x) => f >= x).length;
  const op = interpolate(f, [T[1], T[1] + 15, T[11] - 15, T[11]], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 26, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 8, opacity: op }}>
      {NOMES.map((_, i) => (
        <div key={i} style={{ width: 46, height: 46, borderRadius: 23, border: "3px solid rgba(255,255,255,0.9)", background: i + 1 === atual ? LARANJA : i + 1 < atual ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.45)", color: i + 1 <= atual ? TINTA : "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ ini: number; fim: number; cor?: string; fundo?: string; tam?: number; children: React.ReactNode }> = ({ ini, fim, cor = "#fff", fundo = TINTA, tam = 64, children }) => {
  const f = useCurrentFrame();
  if (f < ini || f >= fim) return null;
  const e = entra(f, ini);
  const sai = interpolate(f, [fim - 10, fim], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", right: 80, top: 130, opacity: e * sai, transform: `scale(${0.6 + 0.4 * e}) rotate(2deg)`, transformOrigin: "right top" }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: tam, color: cor, background: fundo, padding: "10px 28px", borderRadius: 14, lineHeight: 1.1, textAlign: "right" }}>{children}</div>
    </div>
  );
};

const Defesa: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T[11] || f >= T[12]) return null;
  const itens: [string, number][] = [["Não vá com fome", 152.0], ["Lista fechada", 154.4], ["Cestinha, não carrinho", 156.0], ["Olhe a prateleira de baixo", 158.2]];
  return (
    <div style={{ position: "absolute", right: 80, top: 110, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: TINTA, background: "#ffd23f", padding: "6px 18px", borderRadius: 8, opacity: entra(f, T[11]) }}>COMO SE DEFENDER</div>
      {itens.map(([t, s]) => {
        const e = entra(f, seg(s));
        return f < seg(s) ? null : (
          <div key={t} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, color: "#fff", background: "rgba(20,17,13,0.88)", padding: "6px 22px", borderRadius: 12, transform: `translateX(${(1 - e) * 120}px)`, display: "flex", gap: 16, alignItems: "center" }}>
            <span style={{ color: VERDE }}>✓</span>{t}
          </div>
        );
      })}
    </div>
  );
};

const grupos = (() => {
  const out: { ini: number; fim: number; ws: { w: string; f: number }[] }[] = [];
  let cur: { w: string; f: number }[] = [];
  fala.forEach((w, i) => {
    cur.push(w);
    const prox = fala[i + 1];
    if (cur.length >= 5 || /[.,!?:]$/.test(w.w) || !prox || prox.f - w.f > 18) {
      out.push({ ini: cur[0].f, fim: prox ? Math.min(prox.f, w.f + 40) : w.f + 45, ws: cur });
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
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", background: "rgba(10,8,6,0.62)", padding: "10px 28px", borderRadius: 14, maxWidth: 1500, textAlign: "center", lineHeight: 1.25 }}>
        {g.ws.map((w, i) => (
          <span key={i} style={{ color: f >= w.f && (i === g.ws.length - 1 || f < g.ws[i + 1].f) ? LARANJA : "#fff" }}>
            {w.w.replace(/[.,:;—]$/, "")}{i < g.ws.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const VideoSupermercado: React.FC<{ semAudio?: boolean }> = ({ semAudio }) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [DURACAO_SUPER - 25, DURACAO_SUPER], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: fade }}>
        {T.slice(0, -1).map((a, i) => (
          <Sequence key={i} from={a} durationInFrames={T[i + 1] - a}>
            <OffthreadVideo muted src={staticFile(`supermercado/c${String(i).padStart(2, "0")}.mp4`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Contador />
      {NOMES.map((_, i) => <CartaoTruque key={i} n={i + 1} ini={T[i + 1]} />)}
      <Chip ini={seg(1.2)} fim={seg(5.5)} fundo="#b3121b">Sem relógio?</Chip>
      <Chip ini={seg(8.4)} fim={seg(13.2)} cor={TINTA} fundo="#ffd23f">R$ 180</Chip>
      <Chip ini={seg(18.0)} fim={seg(26.5)} tam={52}>+ tempo = + gasto</Chip>
      <Chip ini={seg(48.0)} fim={seg(54.0)} tam={52}>quase 2× maior</Chip>
      <Chip ini={seg(60.5)} fim={seg(67.5)} cor={TINTA} fundo="#ffd23f" tam={70}>tuc-tuc-tuc</Chip>
      <Chip ini={seg(85.0)} fim={seg(94.5)} tam={52}>olhos = espaço mais caro</Chip>
      <Chip ini={seg(110.5)} fim={seg(116.0)} cor={TINTA} fundo="#ffd23f">R$ 19,99 → 19</Chip>
      <Chip ini={seg(128.5)} fim={seg(136.0)} fundo="#b3121b" tam={52}>cansaço de decidir</Chip>
      <Chip ini={seg(141.0)} fim={seg(148.8)} tam={52}>seu CPF = seus hábitos</Chip>
      <Defesa />
      <Chip ini={seg(161.3)} fim={seg(167.5)} cor={TINTA} fundo={LARANJA} tam={60}>Qual te pega?</Chip>
      <Legenda />
      {!semAudio && <Audio src={staticFile("supermercado/narracao.mp3")} />}
    </AbsoluteFill>
  );
};

export const CapaSupermercado: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("supermercado/capa_fundo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.55) 38%, rgba(0,0,0,0) 62%)" }} />
    <div style={{ position: "absolute", left: 56, top: 70, width: 680, fontFamily: DISPLAY, fontWeight: 800, color: "#fff", lineHeight: 1.04 }}>
      <div style={{ fontSize: 66, WebkitTextStroke: `10px ${TINTA}`, paintOrder: "stroke" }}>O MERCADO</div>
      <div style={{ fontSize: 66, WebkitTextStroke: `10px ${TINTA}`, paintOrder: "stroke" }}>TE ENGANA</div>
      <div style={{ display: "inline-block", fontSize: 112, background: "#b3121b", padding: "0 26px", borderRadius: 12, marginTop: 20, transform: "rotate(-2deg)" }}>10 TRUQUES</div>
    </div>
    <div style={{ position: "absolute", left: 60, bottom: 52, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: TINTA, background: "#ffd23f", padding: "8px 20px", borderRadius: 8 }}>CADÊ O RELÓGIO?</div>
  </AbsoluteFill>
);
