import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  Easing,
} from "remotion";
import { SANS, DISPLAY } from "../fonts";
import falaJson from "./fala.json";

// "Sua vida em cada distrito de Jogos Vorazes (versão Brasil)" — @historicodebusca (Buscas Aleatórias)
// Vídeo longo 16:9. Imagens feitas por ela (personagem de moletom laranja), narração dela (OpenArt).
// Tempos em quadros (30 fps) vindos da transcrição alinhada (fala.json).

const fala = falaJson as { w: string; f: number }[];
export const DURACAO_DISTRITOS = fala[fala.length - 1].f + 90;

const LARANJA = "#ff8a1f";
const TINTA = "#14110d";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Bloco = {
  img: string;
  ini: number;
  tipo: "intro" | "panem" | "brasil" | "fim";
  num?: string;
  nome?: string;
  lugar?: string;
  // movimento: escala inicial/final e ponto de foco (%)
  de: [number, number, number];
  ate: [number, number, number];
};

const B: Bloco[] = [
  {
    img: "01_abertura",
    ini: 0,
    tipo: "intro",
    de: [1.22, 30, 40],
    ate: [1.0, 50, 50],
  },
  {
    img: "02_panem_capital",
    ini: 377,
    tipo: "intro",
    de: [1.0, 35, 50],
    ate: [1.25, 62, 45],
  },
  {
    img: "03_distrito12_panem",
    ini: 1322,
    tipo: "panem",
    num: "12",
    nome: "Carvão",
    de: [1.0, 50, 50],
    ate: [1.3, 50, 35],
  },
  {
    img: "04_distrito12_brasil",
    ini: 2371,
    tipo: "brasil",
    lugar: "Criciúma (SC)",
    de: [1.15, 70, 50],
    ate: [1.0, 50, 50],
  },
  {
    img: "05_distrito11_panem",
    ini: 2780,
    tipo: "panem",
    num: "11",
    nome: "Agricultura",
    de: [1.0, 50, 60],
    ate: [1.22, 70, 25],
  },
  {
    img: "06_distrito11_brasil",
    ini: 3200,
    tipo: "brasil",
    lugar: "Petrolina e Juazeiro",
    de: [1.2, 45, 50],
    ate: [1.0, 50, 50],
  },
  {
    img: "07_distrito10_panem",
    ini: 3429,
    tipo: "panem",
    num: "10",
    nome: "Pecuária",
    de: [1.0, 40, 50],
    ate: [1.2, 70, 45],
  },
  {
    img: "08_distrito10_brasil",
    ini: 3696,
    tipo: "brasil",
    lugar: "Centro-Oeste",
    de: [1.18, 40, 45],
    ate: [1.0, 50, 50],
  },
  {
    img: "09_distrito9_panem",
    ini: 3840,
    tipo: "panem",
    num: "9",
    nome: "Grãos",
    de: [1.0, 50, 50],
    ate: [1.25, 47, 40],
  },
  {
    img: "10_distrito9_brasil",
    ini: 4217,
    tipo: "brasil",
    lugar: "Mato Grosso",
    de: [1.0, 30, 55],
    ate: [1.18, 70, 45],
  },
  {
    img: "11_distrito8_panem",
    ini: 4342,
    tipo: "panem",
    num: "8",
    nome: "Tecidos",
    de: [1.2, 55, 45],
    ate: [1.0, 50, 50],
  },
  {
    img: "12_distrito8_brasil",
    ini: 4619,
    tipo: "brasil",
    lugar: "Blumenau (SC)",
    de: [1.0, 30, 50],
    ate: [1.18, 65, 50],
  },
  {
    img: "13_distrito7_panem",
    ini: 4805,
    tipo: "panem",
    num: "7",
    nome: "Madeira",
    de: [1.0, 50, 50],
    ate: [1.25, 50, 40],
  },
  {
    img: "14_distrito7_brasil",
    ini: 5072,
    tipo: "brasil",
    lugar: "Pará",
    de: [1.18, 40, 55],
    ate: [1.0, 55, 50],
  },
  {
    img: "15_distrito6_panem",
    ini: 5213,
    tipo: "panem",
    num: "6",
    nome: "Transporte",
    de: [1.0, 35, 50],
    ate: [1.2, 65, 55],
  },
  {
    img: "16_distrito6_brasil",
    ini: 5642,
    tipo: "brasil",
    lugar: "ABC paulista",
    de: [1.0, 30, 50],
    ate: [1.18, 65, 55],
  },
  {
    img: "17_distrito5_panem",
    ini: 5789,
    tipo: "panem",
    num: "5",
    nome: "Energia",
    de: [1.0, 40, 50],
    ate: [1.2, 65, 40],
  },
  {
    img: "18_distrito5_brasil",
    ini: 6020,
    tipo: "brasil",
    lugar: "Itaipu (PR)",
    de: [1.2, 30, 45],
    ate: [1.0, 50, 50],
  },
  {
    img: "19_distrito4_panem",
    ini: 6199,
    tipo: "panem",
    num: "4",
    nome: "Pesca",
    de: [1.0, 50, 50],
    ate: [1.22, 45, 40],
  },
  {
    img: "20_distrito4_brasil",
    ini: 6702,
    tipo: "brasil",
    lugar: "Itajaí (SC)",
    de: [1.0, 30, 45],
    ate: [1.18, 70, 50],
  },
  {
    img: "21_distrito3_panem",
    ini: 6866,
    tipo: "panem",
    num: "3",
    nome: "Tecnologia",
    de: [1.0, 50, 50],
    ate: [1.3, 62, 50],
  },
  {
    img: "22_distrito3_brasil",
    ini: 7193,
    tipo: "brasil",
    lugar: "Manaus (AM)",
    de: [1.18, 30, 45],
    ate: [1.0, 50, 50],
  },
  {
    img: "23_distrito2_panem",
    ini: 7336,
    tipo: "panem",
    num: "2",
    nome: "Pedra e pacificadores",
    de: [1.25, 50, 80],
    ate: [1.0, 50, 50],
  },
  {
    img: "24_distrito2_brasil",
    ini: 7768,
    tipo: "brasil",
    lugar: "Cachoeiro de Itapemirim (ES)",
    de: [1.0, 35, 50],
    ate: [1.18, 65, 55],
  },
  {
    img: "25_distrito1_panem",
    ini: 7953,
    tipo: "panem",
    num: "1",
    nome: "Luxo",
    de: [1.0, 50, 50],
    ate: [1.25, 35, 45],
  },
  {
    img: "26_distrito1_brasil",
    ini: 8299,
    tipo: "brasil",
    lugar: "Minas Gerais",
    de: [1.0, 50, 50],
    ate: [1.25, 40, 45],
  },
  {
    img: "27_distrito13_panem",
    ini: 8425,
    tipo: "panem",
    num: "13",
    nome: "O distrito que não existe",
    de: [1.0, 50, 55],
    ate: [1.3, 50, 45],
  },
  {
    img: "28_distrito13_brasil",
    ini: 8780,
    tipo: "brasil",
    lugar: "Angra dos Reis (RJ)",
    de: [1.0, 30, 50],
    ate: [1.18, 70, 50],
  },
  {
    img: "29_fechamento",
    ini: 9043,
    tipo: "fim",
    de: [1.0, 50, 50],
    ate: [1.22, 68, 40],
  },
];

const ORDEM = [
  "12",
  "11",
  "10",
  "9",
  "8",
  "7",
  "6",
  "5",
  "4",
  "3",
  "2",
  "1",
  "13",
];
const FADE = 14;

// tremidas curtas nos sustos (quadro de início)
const TREMIDAS = [958, 1622, 2352, 7729, 9016];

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
        src={staticFile(`distritosJV/${b.img}.jpg`)}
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

const CartaoDistrito: React.FC<{ b: Bloco }> = ({ b }) => {
  const f = useCurrentFrame() - b.ini;
  if (f < 0 || f > 120) return null;
  const ent = interpolate(f, [0, 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  const sai = interpolate(f, [100, 120], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 70,
        display: "flex",
        alignItems: "center",
        gap: 26,
        opacity: sai,
        transform: `translateX(${(1 - ent) * -80}px)`,
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 150,
          lineHeight: 1,
          color: LARANJA,
          WebkitTextStroke: `6px ${TINTA}`,
          paintOrder: "stroke",
          textShadow: "0 10px 0 rgba(0,0,0,0.35)",
        }}
      >
        {b.num}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 34,
            letterSpacing: 6,
            color: "#fff",
            textShadow: "0 3px 8px rgba(0,0,0,0.8)",
          }}
        >
          DISTRITO
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 46,
            color: TINTA,
            background: "#fff",
            padding: "6px 18px",
            borderRadius: 10,
          }}
        >
          {b.nome}
        </div>
      </div>
    </div>
  );
};

const SeloBrasil: React.FC<{ b: Bloco; fimB: number }> = ({ b, fimB }) => {
  const f = useCurrentFrame() - b.ini;
  if (f < 0 || f > fimB - b.ini) return null;
  const ent = interpolate(f, [0, 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.8)),
  });
  const sai = interpolate(f, [fimB - b.ini - 12, fimB - b.ini], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        right: 70,
        top: 70,
        opacity: sai,
        transform: `scale(${0.6 + ent * 0.4}) rotate(${(1 - ent) * -6 + 2}deg)`,
        transformOrigin: "right top",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 8,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 4,
          color: TINTA,
          background: "#ffd23f",
          padding: "6px 16px",
          borderRadius: 8,
        }}
      >
        NO BRASIL
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 48,
          color: "#fff",
          background: "#1f9d55",
          padding: "8px 20px",
          borderRadius: 10,
          boxShadow: "0 8px 0 rgba(0,0,0,0.3)",
        }}
      >
        {b.lugar}
      </div>
    </div>
  );
};

// trilha de 13 distritos no rodapé: acende o atual
const Trilha: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1322 || f > 9043) return null;
  let atual = "";
  for (const b of B) if (b.num && f >= b.ini) atual = b.num;
  const op = interpolate(f, [1322, 1340, 9020, 9043], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 34,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        gap: 10,
        opacity: op * 0.95,
      }}
    >
      {ORDEM.map((n) => {
        const ativo = n === atual;
        const passou = ORDEM.indexOf(n) < ORDEM.indexOf(atual);
        return (
          <div
            key={n}
            style={{
              width: ativo ? 46 : 30,
              height: 30,
              borderRadius: 15,
              background: ativo
                ? LARANJA
                : passou
                  ? "rgba(255,255,255,0.75)"
                  : "rgba(0,0,0,0.45)",
              border: "2px solid rgba(255,255,255,0.8)",
              color: ativo ? TINTA : passou ? TINTA : "#fff",
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 15,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {n}
          </div>
        );
      })}
    </div>
  );
};

// contador "seu nome na urna": 1 → 7 → 40+
const Contador: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 2150 || f > 2400) return null;
  const v = f < 2234 ? "1" : f < 2290 ? "7" : "40+";
  const marca = f < 2234 ? 2150 : f < 2290 ? 2234 : 2290;
  const pop = interpolate(f - marca, [0, 8], [1.35, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });
  const op = interpolate(f, [2150, 2160, 2385, 2400], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        right: 90,
        top: 200,
        opacity: op,
        background: "rgba(20,17,13,0.85)",
        borderRadius: 24,
        padding: "22px 36px",
        textAlign: "center",
        border: `4px solid ${LARANJA}`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 28,
          letterSpacing: 3,
          color: "#fff",
        }}
      >
        SEU NOME NA URNA
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 130,
          color: LARANJA,
          transform: `scale(${pop})`,
          lineHeight: 1.1,
        }}
      >
        {v}
        <span style={{ fontSize: 44, color: "#fff" }}>
          {" "}
          {v === "1" ? "vez" : "vezes"}
        </span>
      </div>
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

export const VideoDistritosJV: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => {
  const f = useCurrentFrame();
  const tr = tremida(f);
  const fimDe = (i: number) =>
    i + 1 < B.length ? B[i + 1].ini : DURACAO_DISTRITOS;
  const fadeFinal = interpolate(
    f,
    [DURACAO_DISTRITOS - 30, DURACAO_DISTRITOS],
    [1, 0],
    clamp,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${tr.x}px, ${tr.y}px) scale(1.02)`,
          opacity: fadeFinal,
        }}
      >
        {B.map((b, i) => (
          <Imagem key={b.img} b={b} fimB={fimDe(i)} />
        ))}
      </AbsoluteFill>
      {B.filter((b) => b.tipo === "panem").map((b) => (
        <CartaoDistrito key={"c" + b.img} b={b} />
      ))}
      {B.map((b, i) =>
        b.tipo === "brasil" ? (
          <SeloBrasil key={"s" + b.img} b={b} fimB={fimDe(i)} />
        ) : null,
      )}
      <Trilha />
      <Contador />
      <Legenda />
      {!semAudio && <Audio src={staticFile("distritosJV/narracao.mp3")} />}
    </AbsoluteFill>
  );
};

// capa YouTube 1280x720 (imagem 30 + texto)
export const CapaDistritosJV: React.FC = () => (
  <AbsoluteFill>
    <Img
      src={staticFile("distritosJV/30_thumbnail.jpg")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    {/* faixa do tema (texto simples, sem logo nem fonte dos filmes) */}
    <div
      style={{
        position: "absolute",
        top: 26,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 50,
          letterSpacing: 4,
          color: "#fff",
          background: "#b3121b",
          padding: "8px 30px",
          borderRadius: 8,
          transform: "rotate(-2deg)",
          boxShadow: "0 8px 0 rgba(0,0,0,0.45)",
        }}
      >
        JOGOS VORAZES
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 26,
          letterSpacing: 6,
          color: TINTA,
          background: "#ffd23f",
          padding: "4px 16px",
          borderRadius: 6,
          transform: "rotate(-2deg)",
        }}
      >
        VERSÃO BRASIL
      </div>
    </div>
    {/* os dois extremos: o distrito mais pobre e o mais rico */}
    {[
      {
        lado: "left" as const,
        n: "12",
        nome: "CARVÃO",
        bg: "rgba(20,17,13,0.85)",
        cor: "#ff8a1f",
        rot: -6,
      },
      {
        lado: "right" as const,
        n: "1",
        nome: "LUXO",
        bg: "rgba(255,210,63,0.95)",
        cor: TINTA,
        rot: 6,
      },
    ].map((d) => (
      <div
        key={d.n}
        style={{
          position: "absolute",
          top: 200,
          [d.lado]: 40,
          background: d.bg,
          border: "4px solid #fff",
          borderRadius: 18,
          padding: "8px 22px 12px",
          textAlign: "center",
          transform: `rotate(${d.rot}deg)`,
          boxShadow: "0 10px 0 rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 4,
            color: d.cor,
          }}
        >
          DISTRITO
        </div>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: 96,
            lineHeight: 1,
            color: d.cor,
          }}
        >
          {d.n}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3,
            color: d.cor,
          }}
        >
          {d.nome}
        </div>
      </div>
    ))}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 46,
        textAlign: "center",
        fontFamily: DISPLAY,
        fontWeight: 800,
        fontSize: 92,
        lineHeight: 1.02,
        color: "#fff",
        WebkitTextStroke: `10px ${TINTA}`,
        paintOrder: "stroke",
        textShadow: "0 10px 0 rgba(0,0,0,0.45)",
      }}
    >
      ONDE VOCÊ <span style={{ color: "#ffd23f" }}>NASCERIA?</span>
    </div>
  </AbsoluteFill>
);
