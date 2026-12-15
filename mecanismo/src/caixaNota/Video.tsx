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

// Short "Como o caixa eletrônico sabe que a nota é falsa" — @historicodebusca.
// 5 clipes do Kling 4.5 Preview em pixel art (retimados em public/caixaNota/clipe.mp4) + narração dela (Felipe).
const PIX = "VTThreeTwoThree, monospace"; // VT323, carregada em ../fonts

const fala = falaJson as { w: string; f: number }[];
export const DURACAO_CAIXA = 1545;
const LARANJA = "#ff8a1f";
const TINTA = "#120c1f";
const LILAS = "#c89bff";
const VERDE = "#7dff8a";
const VERMELHO = "#ff3b4e";
const AMARELO = "#ffd23f";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BUSCA = "como o caixa eletrônico sabe que a nota é falsa";
const ZOOM_INI = 1107; // cena 5: aproxima no personagem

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
  if (f < 165) return null;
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
  if (f >= 178) return null;
  const ent = interpolate(f, [0, 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  const sai = interpolate(f, [160, 176], [1, 0], clamp);
  const n = Math.round(interpolate(f, [66, 150], [0, BUSCA.length], clamp));
  const cursor = Math.floor(f / 8) % 2 === 0 || (f > 66 && f < 150);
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

// Contador de sensores (1 a 4) no topo
const SENSORES = [
  { ini: 344, nome: "CÂMERA", cor: "#ffffff" },
  { ini: 535, nome: "LUZ UV", cor: LILAS },
  { ini: 826, nome: "INFRAVERMELHO", cor: VERMELHO },
  { ini: 914, nome: "ESPESSURA", cor: AMARELO },
];
const FIM_SENS = 1006;
const Sensores: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 344 || f >= FIM_SENS + 8) return null;
  const idx = SENSORES.filter((x) => f >= x.ini).length - 1;
  const cur = SENSORES[idx];
  const e = interpolate(f - cur.ini, [0, 8], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });
  const sai = interpolate(f, [FIM_SENS, FIM_SENS + 8], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 300,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: sai,
      }}
    >
      <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
        {SENSORES.map((x, i) => (
          <div
            key={i}
            style={{
              width: 40,
              height: 40,
              background: i <= idx ? x.cor : "rgba(18,12,31,.7)",
              border: `5px solid ${TINTA}`,
            }}
          />
        ))}
      </div>
      <div
        style={{
          transform: `scale(${Math.round((0.6 + 0.4 * e) * 10) / 10})`,
          fontFamily: PIX,
          fontWeight: 400,
          fontSize: 86,
          color: cur.cor,
          background: "rgba(18,12,31,.88)",
          padding: "10px 30px",
          border: `6px solid ${cur.cor}`,
          boxShadow: `8px 8px 0 ${TINTA}`,
        }}
      >
        SENSOR {idx + 1}: {cur.nome}
      </div>
    </div>
  );
};

export const VideoCaixaNota: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => {
  const f = useCurrentFrame();
  // cena 5: aproxima no personagem e no cofre (que ficam no rodapé do clipe)
  const z = interpolate(f, [ZOOM_INI, ZOOM_INI + 24], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  // tremor no alarme
  const t = interpolate(
    f,
    [1060, 1064, 1068, 1072, 1078],
    [0, 1, -0.7, 0.4, 0],
    clamp,
  );
  return (
    <AbsoluteFill
      style={{ backgroundColor: "rgb(53,38,80)", overflow: "hidden" }}
    >
      <AbsoluteFill
        style={{
          transformOrigin: "40% 100%",
          transform: `translate(${t * 14}px, ${t * 20}px) scale(${1 + 0.5 * z})`,
        }}
      >
        <OffthreadVideo
          muted
          src={staticFile("caixaNota/clipe.mp4")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            imageRendering: "pixelated",
          }}
        />
      </AbsoluteFill>
      <Busca />
      <Placa ini={201} fim={300} top={360} cor={TINTA} fundo={VERDE} tam={64}>
        SEM ENVELOPE
      </Placa>
      <Sensores />
      <Placa ini={607} fim={728} top={560} cor={TINTA} fundo={LILAS} tam={56}>
        nota verdadeira: NÃO brilha
      </Placa>
      <Placa ini={731} fim={806} top={560} cor="#fff" fundo={VERMELHO} tam={56}>
        papel comum: BRILHA
      </Placa>
      <Placa ini={967} fim={1006} top={560} cor={TINTA} fundo="#fff" tam={56}>
        papel de algodão
      </Placa>
      <Placa
        ini={1060}
        fim={1110}
        top={330}
        cor="#fff"
        fundo={VERMELHO}
        tam={74}
      >
        NOTA RETIDA
      </Placa>
      <Placa
        ini={1118}
        fim={1200}
        top={330}
        cor={VERMELHO}
        fundo="#fff"
        tam={56}
        carimbo
      >
        SUSPEITA DE FALSIFICAÇÃO
      </Placa>
      <Placa
        ini={1173}
        fim={1236}
        top={500}
        cor={TINTA}
        fundo={AMARELO}
        tam={58}
      >
        → BANCO CENTRAL
      </Placa>
      <Placa ini={1205} fim={1266} top={330} cor={TINTA} fundo={VERDE} tam={58}>
        verdadeira: dinheiro volta
      </Placa>
      <Placa
        ini={1269}
        fim={1319}
        top={330}
        cor="#fff"
        fundo={VERMELHO}
        tam={58}
      >
        falsa: PERDEU
      </Placa>
      <Placa
        ini={1325}
        fim={1400}
        top={330}
        cor={TINTA}
        fundo={LARANJA}
        tam={58}
      >
        Já recebeu nota falsa?
      </Placa>
      <Placa
        ini={1406}
        fim={1545}
        top={330}
        cor="#fff"
        fundo={VERMELHO}
        tam={74}
      >
        SE INSCREVE
      </Placa>
      <Legenda />
      {!semAudio && <Audio src={staticFile("caixaNota/narracao.mp3")} />}
    </AbsoluteFill>
  );
};

export const CapaCaixaNota: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: "rgb(53,38,80)" }} />
    <AbsoluteFill style={{ transformOrigin: "40% 100%", transform: "scale(1.5)" }}>
      <Img
        src={staticFile("caixaNota/capa_fundo.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover", imageRendering: "pixelated" }}
      />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(rgba(8,6,24,.75), transparent 40%)" }} />
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 320,
        textAlign: "center",
        fontFamily: PIX,
        fontWeight: 400,
        color: "#fff",
        lineHeight: 0.95,
      }}
    >
      <div
        style={{
          fontSize: 150,
          WebkitTextStroke: `20px ${TINTA}`,
          paintOrder: "stroke",
        }}
      >
        COMO O CAIXA
      </div>
      <div
        style={{
          fontSize: 150,
          WebkitTextStroke: `20px ${TINTA}`,
          paintOrder: "stroke",
        }}
      >
        PEGA NOTA <span style={{ color: VERMELHO }}>FALSA</span>
      </div>
      <div
        style={{
          display: "inline-block",
          fontSize: 70,
          color: TINTA,
          background: LILAS,
          lineHeight: 1,
          padding: "10px 30px",
          border: `6px solid ${TINTA}`,
          boxShadow: `8px 8px 0 ${TINTA}`,
          marginTop: 24,
        }}
      >
        4 sensores contra a falsa
      </div>
    </div>
  </AbsoluteFill>
);
