// Anestesia geral (vídeo longo horizontal 1920x1080, 29/12/2026): peças de base.
// Tempos em SEGUNDOS da narração; clipes do Kling interpolados para 60 q/s em public/anestesia/v.
import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";

export const LW = 1920, LH = 1080, FPS = 30;
export const N = "#3ee68c"; // verde aceso
export const B = "#f4f7f2"; // branco
export const AM = "#ffc94d"; // atenção
export const VM = "#ff6b5e"; // alerta
export const F0 = "#0b1f24", F1 = "#14393c"; // fundo da tela final aprovada
export { SANS, SERIF };
export const s = (t: number) => Math.round(t * FPS);
const OUT = Easing.out(Easing.cubic);
export const k = (t: number, a: number, b: number, v0 = 0, v1 = 1, e: (x: number) => number = OUT) =>
  interpolate(t, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const lin = (x: number) => x;
export const vai = Easing.inOut(Easing.cubic);
export const mola = Easing.out(Easing.back(1.5));
export const useT = () => useCurrentFrame() / FPS;

// ---------- fundo com poeira verde ----------
export const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: F0 }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 1300px 820px at 50% 44%, ${F1} 0%, ${F0} 78%)` }} />
      <svg width={LW} height={LH} style={{ position: "absolute" }}>
        {Array.from({ length: 60 }, (_, i) => {
          const y = (((random(`y${i}`) * LH - f * (0.15 + random(`v${i}`) * 0.4)) % LH) + LH) % LH;
          return <circle key={i} cx={random(`x${i}`) * LW + Math.sin(f / 50 + i) * 10} cy={y} r={1 + random(`r${i}`) * 2} fill={N} opacity={0.16 + 0.12 * Math.sin(f / 26 + i)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- clipe ----------
export type Clip = {
  n: string; a: number; b: number;
  de?: number; ate?: number; // trecho do clipe usado (s)
  z?: [number, number]; o?: string; // zoom e ponto de origem
  tr?: "dis" | "viagem" | "flash"; dim?: number; blur?: number; foco?: "some" | "volta"; // embaça ao apagar ou desembaça ao acordar
};
const TR = 0.4;
const Dentro: React.FC<Clip> = ({ n, a, b, de = 0, ate = 4.95, z = [1.04, 1.12], o = "50% 50%", tr = "dis", dim = 0, blur = 0, foco }) => {
  const t = useT();
  const dur = b - a + TR;
  const rate = Math.min(1, (ate - de) / dur);
  const via = tr === "viagem";
  const esc = k(t, 0, dur, z[0], z[1], lin) * (via ? k(t, 0, 0.6, 1.35, 1) : 1);
  const fc = foco === "some" ? k(t, Math.max(0, b - a - 3), b - a, 0, 18, vai) : foco === "volta" ? k(t, 0, 3, 20, 0, vai) : 0;
  const bl = blur + fc + (via ? k(t, 0, 0.45, 14, 0) : 0);
  return (
    <AbsoluteFill style={{ opacity: a === 0 ? 1 : k(t, 0, TR), overflow: "hidden", background: "#000" }}>
      <OffthreadVideo
        src={staticFile(`anestesia/v/${n}.mp4`)} muted startFrom={Math.round(de * FPS)} playbackRate={rate}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${esc})`, transformOrigin: o, filter: `${bl > 0.2 ? `blur(${bl}px) ` : ""}contrast(1.05) saturate(1.06)` }}
      />
      {dim > 0 && <AbsoluteFill style={{ background: F0, opacity: dim }} />}
      {tr === "flash" && <AbsoluteFill style={{ background: "#dfffee", opacity: k(t, 0, 0.5, 0.85, 0) }} />}
    </AbsoluteFill>
  );
};
export const Clipe: React.FC<Clip> = (c) => (
  <Sequence from={s(c.a)} durationInFrames={s(c.b - c.a + TR)} premountFor={30}>
    <Dentro {...c} />
  </Sequence>
);

// cena em código: aparece de a até b (tempo absoluto dentro)
export const Cena: React.FC<{ a: number; b: number; fundo?: boolean; children: (t: number) => React.ReactNode }> = ({ a, b, fundo, children }) => {
  const t = useT();
  if (t < a - 0.01 || t > b + 0.35) return null;
  const op = Math.min(k(t, a, a + 0.35), k(t, b, b + 0.35, 1, 0));
  return (
    <AbsoluteFill style={{ opacity: op }}>
      {fundo && <Fundo />}
      {children(t)}
    </AbsoluteFill>
  );
};

// frase forte: palavra por palavra. partes: [texto, cor?]
export const Frase: React.FC<{
  a: number; b: number; partes: [string, string?][]; y?: number; x?: number; lado?: "e" | "c" | "d"; tam?: number; sub?: string; veu?: boolean; larg?: number;
}> = ({ a, b, partes, y = 860, x = 110, lado = "e", tam = 84, sub, veu = true, larg = 1700 }) => {
  const t = useT();
  if (t < a || t > b + 0.3) return null;
  const sai = k(t, b, b + 0.3, 1, 0);
  let i = 0;
  const alin = lado === "e" ? "left" : lado === "d" ? "right" : "center";
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      {veu && <AbsoluteFill style={{ opacity: k(t, a, a + 0.3), background: y > 540 ? "linear-gradient(to top, rgba(4,16,18,.88) 0%, rgba(4,16,18,.55) 22%, transparent 48%)" : "linear-gradient(to bottom, rgba(4,16,18,.85) 0%, rgba(4,16,18,.5) 22%, transparent 46%)" }} />}
      <div style={{ position: "absolute", top: y, ...(lado === "d" ? { right: x } : lado === "c" ? { left: (LW - larg) / 2 } : { left: x }), width: larg, textAlign: alin, fontFamily: SANS, fontWeight: 800, fontSize: tam, lineHeight: 1.12, letterSpacing: "-0.02em", color: B, textShadow: "0 4px 26px rgba(0,0,0,.6)" }}>
        {partes.map(([txt, cor], p) =>
          txt.split(" ").filter(Boolean).map((w, q) => {
            const at = a + 0.08 * i++;
            const e = k(t, at, at + 0.35);
            return (
              <span key={`${p}-${q}`} style={{ display: "inline-block", marginRight: "0.25em", color: cor ?? B, opacity: e, transform: `translateY(${(1 - e) * 34}px)`, filter: e < 0.98 ? `blur(${(1 - e) * 8}px)` : undefined }}>{w}</span>
            );
          }),
        )}
        {sub && <div style={{ fontWeight: 600, fontSize: 38, letterSpacing: 0, marginTop: 12, color: "#cfe6dc", opacity: k(t, a + 0.4, a + 0.8) }}>{sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

// etiqueta com linha apontando para algo
export const Etq: React.FC<{ a: number; b: number; x: number; y: number; px: number; py: number; txt: string; cor?: string; sub?: string }> = ({ a, b, x, y, px, py, txt, cor = N, sub }) => {
  const t = useT();
  if (t < a || t > b + 0.3) return null;
  const e = k(t, a, a + 0.45), sai = k(t, b, b + 0.3, 1, 0);
  const dx = x - px, dy = y - py;
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <svg width={LW} height={LH} style={{ position: "absolute" }}>
        <circle cx={px} cy={py} r={9} fill={cor} />
        <circle cx={px} cy={py} r={10 + ((t * 26) % 26)} fill="none" stroke={cor} strokeWidth={3} opacity={1 - ((t * 26) % 26) / 26} />
        <line x1={px} y1={py} x2={px + dx * e} y2={py + dy * e} stroke={cor} strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${dy < 0 ? "-100%" : "0"}) scale(${k(t, a + 0.25, a + 0.6, 0.7, 1, mola)})`, opacity: k(t, a + 0.25, a + 0.5), background: "rgba(6,24,27,.92)", borderRadius: 16, padding: "14px 28px", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: B, textAlign: "center", whiteSpace: "nowrap", boxShadow: "0 12px 40px rgba(0,0,0,.45)" }}>
        {txt}
        {sub && <div style={{ fontWeight: 600, fontSize: 32, color: cor }}>{sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

export const Txt: React.FC<{ x: number; y: number; w: number; tam: number; cor?: string; peso?: number; al?: "left" | "center" | "right"; op?: number; st?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, tam, cor = B, peso = 800, al = "center", op = 1, st, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: al, fontFamily: SANS, fontWeight: peso, fontSize: tam, lineHeight: 1.15, color: cor, opacity: op, letterSpacing: tam > 70 ? "-0.02em" : 0, fontVariantNumeric: "tabular-nums", ...st }}>{children}</div>
);
