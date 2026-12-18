import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { JORNAL } from "../fonts";
import { cl, ease, P, MAQUINA, VERMELHO } from "../etDossie/Video";

// Amostras de 5 s de três estilos do lemo-opuscar, aplicados ao Grito do Ipiranga.
const Q = staticFile("gritoIpiranga/quadro.jpg");
const AR = 3840 / 2054;
const SANS = '"Helvetica Neue", Arial, sans-serif';

// ================= 1. MESA DE LUZ COM LUPA =================
export const AmostraMesaDeLuz: React.FC = () => {
  const t = useCurrentFrame();
  // quadro sobre a mesa
  const w = 1180;
  const h = w / AR;
  const x0 = 960 - w / 2 + 40;
  const y0 = 540 - h / 2 + 30;
  // câmera: leve aproximação
  const cam = interpolate(t, [0, 150], [1, 1.08], cl);
  // lupa: entra de fora, pousa em D. Pedro, depois vai à guarda
  const alvo = (fx: number, fy: number) => [x0 + fx * w, y0 + fy * h];
  const [ax, ay] = alvo(0.42, 0.36);
  const [bx, by] = alvo(0.66, 0.56);
  const cx = interpolate(t, [0, 30, 85, 110], [1700, ax, ax, bx], { ...cl, easing: ease });
  const cy = interpolate(t, [0, 30, 85, 110], [1000, ay, ay, by], { ...cl, easing: ease });
  const pouso = interpolate(t, [22, 34, 82, 92, 104, 116], [1.35, 1, 1, 1.25, 1.25, 1], cl);
  const R = 175 * pouso;
  const m = 2.6;
  const imgInside = (dx: number) => (
    <Img
      src={Q}
      style={{
        position: "absolute",
        left: R - (cx - x0) * m + dx,
        top: R - (cy - y0) * m,
        width: w * m,
        height: h * m,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ background: "#0e0f10" }}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        {/* mesa de luz */}
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 60,
            right: 90,
            bottom: 60,
            background:
              "radial-gradient(ellipse at 50% 45%, #f6f8fa 0%, #e9edf0 55%, #cfd5da 100%)",
            border: "14px solid #9aa1a8",
            boxShadow: "0 0 0 3px #5d6369, 0 30px 80px rgba(0,0,0,0.7), inset 0 0 60px rgba(255,255,255,0.8)",
          }}
        />
        {/* quadro como transparência retroiluminada */}
        <div
          style={{
            position: "absolute",
            left: x0 - 14,
            top: y0 - 14,
            width: w + 28,
            height: h + 28,
            background: "#fbf7ee",
            boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
            transform: "rotate(-0.6deg)",
          }}
        >
          <Img src={Q} style={{ position: "absolute", left: 14, top: 14, width: w, height: h, opacity: 0.93 }} />
        </div>
        {/* ficha de catálogo */}
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 110,
            fontFamily: SANS,
            color: "#22272b",
            opacity: P(t, 6, 20),
          }}
        >
          <div style={{ fontSize: 22, letterSpacing: 3, color: "#69727a" }}>MUSEU PAULISTA DA USP · ÓLEO SOBRE TELA</div>
          <div style={{ fontSize: 40, fontWeight: 700, marginTop: 6 }}>Independência ou Morte!, 1888</div>
        </div>
        {/* leituras presas ao objeto */}
        <Leitura t={t - 40} x={ax} y={ay - R - 10} texto="CAVALO IMPONENTE?" />
        <Leitura t={t - 118} x={bx} y={by - R - 10} texto="UNIFORMES DE GALA?" />
        {/* lupa */}
        <div
          style={{
            position: "absolute",
            left: cx - R,
            top: cy - R,
            width: R * 2,
            height: R * 2,
            borderRadius: "50%",
            overflow: "hidden",
            boxShadow: `0 ${18 * pouso}px ${40 * pouso}px rgba(0,0,0,0.45)`,
          }}
        >
          <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>{imgInside(-3)}</div>
          <div style={{ position: "absolute", inset: 0 }}>{imgInside(0)}</div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              boxShadow: "inset 0 0 0 12px #121314, inset 0 0 0 15px #5b6066, inset 0 0 40px rgba(0,0,0,0.6)",
              background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 35%)",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Leitura: React.FC<{ t: number; x: number; y: number; texto: string }> = ({ t, x, y, texto }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%,-100%)",
        opacity: P(t, 0, 8),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          background: VERMELHO,
          color: "#fff",
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 2,
          padding: "8px 16px",
        }}
      >
        {texto}
      </div>
      <div style={{ width: 3, height: 26 * P(t, 4, 12), background: VERMELHO }} />
    </div>
  );

// ================= 2. INVESTIGAÇÃO VISUAL =================
export const AmostraInvestigacao: React.FC = () => {
  const t = useCurrentFrame();
  const dias = Math.round(interpolate(t, [70, 125], [0, 85], cl));
  const fontes = [
    { n: "FONTE 1 · PADRE BELCHIOR", l: "“leu as cartas… amassou os papéis”", f: 0 },
    { n: "FONTE 2 · GUARDA DE HONRA", l: "“montado numa besta gateada”", f: 18 },
    { n: "FONTE 3 · DECRETO", l: "uniforme obrigatório em 1º/12/1822", f: 36 },
  ];
  const circ = P(t, 40, 60);
  return (
    <AbsoluteFill style={{ background: "#1c1f22", fontFamily: SANS, color: "#e6e8ea" }}>
      {/* quadro como evidência */}
      <div style={{ position: "absolute", left: 70, top: 130, width: 1080, height: 1080 / AR, overflow: "hidden", opacity: P(t, 0, 10) }}>
        <Img src={Q} style={{ width: "100%", height: "100%", filter: "grayscale(1) contrast(1.22) brightness(0.94)" }} />
        <svg width={1080} height={1080 / AR} style={{ position: "absolute", inset: 0 }}>
          <ellipse
            cx={0.415 * 1080}
            cy={0.36 * (1080 / AR)}
            rx={70}
            ry={110}
            fill="none"
            stroke={VERMELHO}
            strokeWidth={5}
            strokeDasharray={600}
            strokeDashoffset={600 * (1 - circ)}
          />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 70, top: 50, fontSize: 24, letterSpacing: 3, color: "#9aa2a9" }}>
        EVIDÊNCIA A · PINTURA DE 1888
      </div>
      <div style={{ position: "absolute", left: 70, top: 130 + 1080 / AR + 14, fontSize: 22, color: "#9aa2a9", opacity: P(t, 50, 60) }}>
        o que o quadro mostra ≠ o que as testemunhas contam
      </div>
      {/* colunas de fontes */}
      {fontes.map((s, i) => (
        <div
          key={s.n}
          style={{
            position: "absolute",
            left: 1190,
            top: 150 + i * 170,
            width: 660,
            borderLeft: `4px solid ${i === 1 ? VERMELHO : "#5c646b"}`,
            paddingLeft: 22,
            opacity: P(t, 12 + s.f, 24 + s.f),
          }}
        >
          <div style={{ fontSize: 22, letterSpacing: 2, color: "#9aa2a9" }}>{s.n}</div>
          <div style={{ fontSize: 34, marginTop: 8, lineHeight: 1.25 }}>
            <span style={{ background: i === 1 && t > 60 ? "rgba(196,42,31,0.6)" : "transparent" }}>{s.l}</span>
          </div>
        </div>
      ))}
      {/* relógio */}
      <div style={{ position: "absolute", left: 70, bottom: 70, right: 70, height: 2, background: "#4a5258" }} />
      <div style={{ position: "absolute", left: 70, bottom: 90, fontSize: 30, fontWeight: 700 }}>7 SET 1822 · O GRITO</div>
      <div style={{ position: "absolute", right: 70, bottom: 90, fontSize: 30, fontWeight: 700, opacity: P(t, 120, 130) }}>
        1º DEZ 1822 · O DECRETO
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 140,
          textAlign: "center",
          fontFamily: MAQUINA,
          fontSize: 120,
          fontWeight: 700,
          color: VERMELHO,
          opacity: P(t, 66, 74),
        }}
      >
        +{dias} DIAS
      </div>
    </AbsoluteFill>
  );
};

// ================= 3. DOSSIÊ EM PONTILHADO =================
const PONTOS = (cor: string, passo: number, ang: number, r: number) => ({
  backgroundImage: `radial-gradient(circle, ${cor} ${r}px, transparent ${r + 0.6}px)`,
  backgroundSize: `${passo}px ${passo}px`,
  transform: `rotate(${ang}deg) scale(1.6)`,
});
export const AmostraPontilhado: React.FC = () => {
  const t = useCurrentFrame();
  const bate = interpolate(t, [70, 78], [2.2, 1], { ...cl, easing: ease });
  const tremor = t > 78 && t < 86 ? Math.sin(t * 3) * 6 : 0;
  return (
    <AbsoluteFill style={{ background: "#efe3c8", overflow: "hidden", transform: `translate(${tremor}px, ${tremor / 2}px)` }}>
      {/* pontos de borda */}
      <AbsoluteFill
        style={{
          ...PONTOS("rgba(196,42,31,0.55)", 22, 15, 5),
          maskImage: "radial-gradient(ellipse at center, transparent 45%, black 95%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, transparent 45%, black 95%)",
        }}
      />
      {/* ficha do caso */}
      <div style={{ position: "absolute", left: 90, top: 70, fontFamily: MAQUINA, fontWeight: 700, fontSize: 30, color: "#2a2620", letterSpacing: 2 }}>
        CASO Nº 1822 · EXIBIÇÃO 3
      </div>
      {/* manchete com sombra desalinhada */}
      <div style={{ position: "absolute", left: 90, top: 120, fontFamily: JORNAL, fontWeight: 900, fontSize: 104, lineHeight: 0.95, whiteSpace: "nowrap" }}>
        <div style={{ position: "absolute", left: 7, top: 6, color: VERMELHO, opacity: 0.85 }}>O CAVALO<br />DO GRITO</div>
        <div style={{ position: "relative", color: "#1d1a16", clipPath: `inset(0 ${100 - P(t, 0, 20) * 100}% 0 0)` }}>
          O CAVALO
          <br />
          DO GRITO
        </div>
      </div>
      {/* quadro impresso em pontilhado */}
      <div
        style={{
          position: "absolute",
          left: 900,
          top: 110,
          width: 940,
          height: 940 / AR,
          transform: `rotate(2deg) translateY(${(1 - P(t, 8, 26)) * 80}px)`,
          opacity: P(t, 8, 20),
          background: "#efe3c8",
          padding: 14,
          boxShadow: "6px 8px 0 #1d1a16",
          border: "4px solid #1d1a16",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
          <Img
            src={Q}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "42% 30%",
              transform: "scale(1.9)",
              transformOrigin: "42% 32%",
              filter: "grayscale(1) contrast(1.6) sepia(0.4)",
              mixBlendMode: "multiply",
            }}
          />
          <AbsoluteFill style={{ ...PONTOS("rgba(239,227,200,0.9)", 9, 45, 2.2), mixBlendMode: "screen" }} />
          <AbsoluteFill style={{ background: "rgba(196,42,31,0.25)", mixBlendMode: "multiply" }} />
        </div>
      </div>
      {/* legenda tipo telop */}
      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 150,
          fontFamily: MAQUINA,
          fontWeight: 700,
          fontSize: 44,
          color: "#1d1a16",
          background: "#fff6df",
          border: "4px solid #1d1a16",
          padding: "14px 26px",
          opacity: P(t, 30, 40),
        }}
      >
        testemunha: <span style={{ background: "#f2c230", padding: "0 8px" }}>besta gateada</span>
      </div>
      {/* carimbo */}
      {t >= 70 ? (
        <div
          style={{
            position: "absolute",
            left: 1180,
            top: 760,
            transform: `translate(-50%,-50%) rotate(-9deg) scale(${bate})`,
            border: `10px double ${VERMELHO}`,
            borderRadius: 18,
            padding: "12px 40px",
            fontFamily: JORNAL,
            fontWeight: 900,
            fontSize: 110,
            color: VERMELHO,
            opacity: 0.93,
            letterSpacing: 4,
            whiteSpace: "nowrap",
          }}
        >
          ERA UMA MULA
        </div>
      ) : null}
      {/* papel por cima */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(80,50,20,0.35) 100%), linear-gradient(90deg, rgba(0,0,0,0) 49.6%, rgba(80,50,20,0.12) 50%, rgba(0,0,0,0) 50.4%)",
          mixBlendMode: "multiply",
        }}
      />
    </AbsoluteFill>
  );
};

