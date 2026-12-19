import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  Easing,
} from "remotion";
import { SANS } from "../fonts";
import falaJson from "./fala.json";

// Short "Como a bomba de gasolina sabe a hora exata de travar" — @historicodebusca.
// Visual de 50 s gerado por ela (Seedance 2.5, pixel) retimado em public/bombaGasolina/clipe.mp4 + narração dela.
const PIX = "VTThreeTwoThree, monospace"; // VT323, carregada em ../fonts

const fala = falaJson as { w: string; f: number }[];
export const DURACAO_BOMBA = 2300;
const LARANJA = "#ff8a1f";
const TINTA = "#120c1f";
const LILAS = "#c89bff";
const VERDE = "#7dff8a";
const VERMELHO = "#ff3b4e";
const AMARELO = "#ffd23f";
const AZUL = "#5fe3ff";
const ROXO = "#9b4dff";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BUSCA = "como a bomba de gasolina sabe a hora exata de travar";

const grupos: { ini: number; fim: number; ws: { w: string; f: number }[] }[] =
  (() => {
    const out: { ini: number; fim: number; ws: { w: string; f: number }[] }[] =
      [];
    let cur: { w: string; f: number }[] = [];
    fala.forEach((w, i) => {
      cur.push(w);
      const prox = fala[i + 1];
      const letras = cur.map((x) => x.w).join(" ").length;
      if (
        letras >= 14 ||
        cur.length >= 3 ||
        /[.,!?:]$/.test(w.w) ||
        !prox ||
        prox.f - w.f > 18
      ) {
        out.push({
          ini: cur[0].f,
          fim: prox ? Math.min(prox.f, w.f + 30) : w.f + 40,
          ws: cur,
        });
        cur = [];
      }
    });
    return out;
  })();

const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 190) return null;
  const g = grupos.find((x) => f >= x.ini && f < x.fim);
  if (!g) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 1380,
        textAlign: "center",
        fontFamily: PIX,
        fontWeight: 400,
        fontSize: 108,
        lineHeight: 1,
        color: "#fff",
        WebkitTextStroke: `16px ${TINTA}`,
        paintOrder: "stroke",
        textTransform: "uppercase",
      }}
    >
      {g.ws.map((w, i) => (
        <span
          key={i}
          style={{
            color:
              f >= w.f && (i === g.ws.length - 1 || f < g.ws[i + 1].f)
                ? AMARELO
                : "#fff",
          }}
        >
          {w.w.replace(/[.,:;]+$/, "")}
          {i < g.ws.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};

// Abertura: "No meu histórico de busca de hoje" + barra de pesquisa digitando o tema
const Busca: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 192) return null;
  const ent = interpolate(f, [0, 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  const sai = interpolate(f, [174, 190], [1, 0], clamp);
  const n = Math.round(interpolate(f, [74, 168], [0, BUSCA.length], clamp));
  const cursor = Math.floor(f / 8) % 2 === 0 || (f > 74 && f < 168);
  return (
    <AbsoluteFill style={{ background: `rgba(8,6,24,${0.5 * sai})` }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 600,
          opacity: sai,
          transform: `scale(${0.8 + 0.2 * ent}) translateY(${(1 - sai) * -40}px)`,
        }}
      >
        <div
          style={{
            fontFamily: PIX,
            fontWeight: 400,
            fontSize: 66,
            color: LARANJA,
            textAlign: "center",
            marginBottom: 22,
            WebkitTextStroke: `10px ${TINTA}`,
            paintOrder: "stroke",
          }}
        >
          MEU HISTÓRICO DE BUSCA DE HOJE
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: "26px 30px",
            display: "flex",
            alignItems: "center",
            gap: 22,
            boxShadow: `10px 10px 0 ${TINTA}`,
            border: `6px solid ${TINTA}`,
          }}
        >
          <svg
            width="56"
            height="56"
            viewBox="0 0 24 24"
            style={{ flexShrink: 0 }}
            shapeRendering="crispEdges"
          >
            <circle
              cx="10"
              cy="10"
              r="6.5"
              fill="none"
              stroke={TINTA}
              strokeWidth="2.8"
            />
            <line
              x1="15"
              y1="15"
              x2="21"
              y2="21"
              stroke={TINTA}
              strokeWidth="3"
            />
          </svg>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 44,
              color: TINTA,
              lineHeight: 1.2,
              flex: 1,
            }}
          >
            {BUSCA.slice(0, n)}
            <span
              style={{
                display: "inline-block",
                width: 5,
                height: 46,
                background: cursor ? LARANJA : "transparent",
                marginLeft: 3,
                verticalAlign: "middle",
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Placa de HUD pixel (sem cantos redondos, sombra dura)
const Placa: React.FC<{
  ini: number;
  fim: number;
  top: number;
  cor: string;
  fundo: string;
  tam: number;
  carimbo?: boolean;
  children: React.ReactNode;
}> = ({ ini, fim, top, cor, fundo, tam, carimbo, children }) => {
  const f = useCurrentFrame();
  if (f < ini || f >= fim) return null;
  const e = carimbo
    ? interpolate(f - ini, [0, 6], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.quad),
      })
    : interpolate(f - ini, [0, 8], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.back(1.8)),
      });
  const sai = interpolate(f, [fim - 6, fim], [1, 0], clamp);
  const esc = carimbo ? 2.2 - 1.2 * e : 0.6 + 0.4 * e;
  const passo = Math.round(esc * 10) / 10; // escala em degraus, jeito de jogo antigo
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${passo}) rotate(${carimbo ? -6 : 0}deg)`,
        opacity: Math.min(e * 1.5, 1) * sai,
      }}
    >
      <div
        style={{
          fontFamily: PIX,
          fontWeight: 400,
          fontSize: Math.round(tam * 1.2),
          lineHeight: 1,
          color: cor,
          background: fundo,
          padding: "16px 26px",
          textAlign: "center",
          border: `6px solid ${TINTA}`,
          boxShadow: `8px 8px 0 ${TINTA}`,
          outline: carimbo ? `4px solid ${cor}` : undefined,
          outlineOffset: carimbo ? -16 : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Tremidinha no clique
export const VideoBombaGasolina: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => {
  const f = useCurrentFrame();
  const t = interpolate(
    f,
    [1656, 1660, 1664, 1668, 1674],
    [0, 1, -0.7, 0.4, 0],
    clamp,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0f14", overflow: "hidden" }}>
      <AbsoluteFill
        style={{ transform: `translate(${t * 14}px, ${t * 20}px)` }}
      >
        <OffthreadVideo
          muted
          src={staticFile("bombaGasolina/clipe.mp4")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            imageRendering: "pixelated",
          }}
        />
      </AbsoluteFill>
      <Busca />
      <Placa ini={480} fim={552} top={330} cor="#fff" fundo={VERMELHO} tam={60}>
        SEM SENSOR ELETRÔNICO
      </Placa>
      <Placa ini={676} fim={762} top={330} cor={TINTA} fundo={AMARELO} tam={60}>
        O FURINHO ESCONDIDO
      </Placa>
      <Placa ini={804} fim={968} top={330} cor={TINTA} fundo={LILAS} tam={56}>
        tubinho que suga ar
      </Placa>
      <Placa ini={1053} fim={1188} top={330} cor={TINTA} fundo={AZUL} tam={60}>
        AR ENTRANDO LIVRE
      </Placa>
      <Placa ini={1271} fim={1366} top={330} cor="#fff" fundo={VERMELHO} tam={64}>
        TAMPOU O FURO!
      </Placa>
      <Placa ini={1446} fim={1650} top={330} cor="#fff" fundo={ROXO} tam={64}>
        VÁCUO
      </Placa>
      <Placa ini={1656} fim={1730} top={330} cor={VERMELHO} fundo="#fff" tam={80} carimbo>
        CLIQUE!
      </Placa>
      <Placa ini={1804} fim={1838} top={330} cor={TINTA} fundo={VERDE} tam={60}>
        sem chip
      </Placa>
      <Placa ini={1838} fim={1874} top={330} cor={TINTA} fundo={VERDE} tam={60}>
        sem bateria
      </Placa>
      <Placa ini={1874} fim={1940} top={330} cor={TINTA} fundo={VERDE} tam={60}>
        sem fio elétrico
      </Placa>
      <Placa ini={1946} fim={2034} top={330} cor={TINTA} fundo={AMARELO} tam={74}>
        PURA FÍSICA
      </Placa>
      <Placa ini={2038} fim={2172} top={330} cor={TINTA} fundo={LARANJA} tam={54}>
        Que objeto você quer ver por dentro?
      </Placa>
      <Placa ini={2177} fim={2300} top={330} cor="#fff" fundo={VERMELHO} tam={74}>
        SE INSCREVE
      </Placa>
      <Legenda />
      {!semAudio && <Audio src={staticFile("bombaGasolina/narracao.mp3")} />}
    </AbsoluteFill>
  );
};

export const CapaBombaGasolina: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: "#0d0f14" }} />
    <AbsoluteFill>
      <Img
        src={staticFile("bombaGasolina/capa_fundo.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover", imageRendering: "pixelated" }}
      />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(transparent 50%, rgba(8,6,24,.85) 75%)" }} />
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 1020,
        textAlign: "center",
        fontFamily: PIX,
        fontWeight: 400,
        color: "#fff",
        lineHeight: 0.95,
      }}
    >
      <div style={{ fontSize: 140, WebkitTextStroke: `20px ${TINTA}`, paintOrder: "stroke" }}>
        COMO A BOMBA
      </div>
      <div style={{ fontSize: 140, WebkitTextStroke: `20px ${TINTA}`, paintOrder: "stroke" }}>
        SABE A HORA DE <span style={{ color: VERMELHO }}>TRAVAR</span>
      </div>
      <div
        style={{
          display: "inline-block",
          fontSize: 70,
          color: TINTA,
          background: AMARELO,
          lineHeight: 1,
          padding: "10px 30px",
          border: `6px solid ${TINTA}`,
          boxShadow: `8px 8px 0 ${TINTA}`,
          marginTop: 24,
        }}
      >
        sem nenhum sensor
      </div>
    </div>
  </AbsoluteFill>
);
