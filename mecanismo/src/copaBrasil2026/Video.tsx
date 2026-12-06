import React from "react";
import {
  AbsoluteFill,
  Img,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS, SERIF } from "../fonts";
import {
  PAPEL,
  KRAFT,
  TINTA,
  VERMELHO,
  emDois,
  estalo,
  rasgado,
  Kicker,
  Titulo,
  Legenda,
  Rodape,
  TiraRasgada,
  Carimbo,
  NotaMao,
  Cena,
} from "../voxNvidia/Completo";
import dados from "./dados.json";

// "Final da Copa do Brasil 2026" — @historicodebusca (reaproveita o vídeo do Brasileirão). Colagem de papel (estilo Trabuco/Alckmin).
// Cada time é um cartão com as cores do clube e o escudo (Wikimedia Commons; Bragantino e Mirassol sem escudo livre).
// Tudo vem de dados.json: cenas, tempos (segundos do vídeo) e times, gerado por monta_dados.py.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const VERDE = "#2f9e57";
const AMARELO = "#ffd23f";
const f30 = (t: number) => Math.round(t * 30);

type Time = { nome: string; t: number; nota?: string };
type Fala = { de: number; ate: number; a: string; k: string; b: string };
type CenaDados = {
  tipo: "gancho" | "campeao" | "lista" | "final";
  ini: number;
  fim: number;
  kicker: string;
  antes: string;
  marca: string;
  marcaT: number;
  carimbo?: string;
  carimboT?: number;
  carimboCor?: string;
  numero?: string;
  numeroT?: number;
  numeroSub?: string;
  times: Time[];
  falas: Fala[];
  credito?: string;
};

// cores dos clubes (fundo, texto, faixa)
const CORES: Record<string, [string, string, string]> = {
  Flamengo: ["#c8102e", "#ffffff", "#111111"],
  Palmeiras: ["#006437", "#ffffff", "#ffffff"],
  Cruzeiro: ["#1b3a8c", "#ffffff", "#ffffff"],
  Fluminense: ["#7a0f2e", "#ffffff", "#00613c"],
  "Athletico-PR": ["#c8102e", "#ffffff", "#111111"],
  Bahia: ["#0a3d91", "#ffffff", "#d0021b"],
  Santos: ["#ffffff", "#111111", "#111111"],
  "Atlético-MG": ["#111111", "#ffffff", "#ffffff"],
  "RB Bragantino": ["#ffffff", "#c8102e", "#c8102e"],
  Vasco: ["#111111", "#ffffff", "#c8102e"],
  "São Paulo": ["#ffffff", "#c8102e", "#111111"],
  Coritiba: ["#00613c", "#ffffff", "#ffffff"],
  Vitória: ["#c8102e", "#111111", "#111111"],
  Corinthians: ["#111111", "#ffffff", "#ffffff"],
  Mirassol: ["#f5c400", "#006437", "#006437"],
  Botafogo: ["#111111", "#ffffff", "#ffffff"],
  Internacional: ["#c8102e", "#ffffff", "#ffffff"],
  Grêmio: ["#0a77c4", "#ffffff", "#111111"],
  Remo: ["#0b1f5c", "#ffffff", "#ffffff"],
  Chapecoense: ["#00843d", "#ffffff", "#ffffff"],
  Novorizontino: ["#f5c400", "#111111", "#111111"],
  Juventude: ["#00843d", "#ffffff", "#ffffff"],
  Fortaleza: ["#0a3d91", "#ffffff", "#d0021b"],
  "Vila Nova": ["#c8102e", "#ffffff", "#ffffff"],
};

// escudos baixados do Wikimedia Commons (public/brasileirao2026/escudos, créditos em creditos.txt)
const ESCUDO: Record<string, string> = {
  FLAMENGO: "flamengo",
  PALMEIRAS: "palmeiras",
  CRUZEIRO: "cruzeiro",
  FLUMINENSE: "fluminense",
  "ATHLETICO-PR": "athletico",
  BAHIA: "bahia",
  SANTOS: "santos",
  "ATLÉTICO-MG": "atleticomg",
  VASCO: "vasco",
  "SÃO PAULO": "saopaulo",
  CORITIBA: "coritiba",
  CORINTHIANS: "corinthians",
  BOTAFOGO: "botafogo",
  INTERNACIONAL: "internacional",
  INTER: "internacional",
  GRÊMIO: "gremio",
  REMO: "remo",
  CHAPECOENSE: "chapecoense",
  NOVORIZONTINO: "novorizontino",
  JUVENTUDE: "juventude",
  FORTALEZA: "fortaleza",
  "VILA NOVA": "vilanova",
};
// time simples -> [escudo, null]; placar "A n x n B" -> [escudo A, escudo B]
const escudosDe = (nome: string): [string | null, string | null] => {
  const N = nome.toUpperCase();
  const m = N.match(/^(.+?) \d+ X \d+ (.+)$/);
  if (m) return [ESCUDO[m[1]] ?? null, ESCUDO[m[2]] ?? null];
  if (ESCUDO[N]) return [ESCUDO[N], null];
  // "PALMEIRAS R$ 78 MI", "PALMEIRAS x TOLUCA": escudo do time do começo
  const k = Object.keys(ESCUDO).find((e) => N.startsWith(e + " "));
  return [k ? ESCUDO[k] : null, null];
};
// cores: nome exato ou time do começo (placar "A n x n B" fica no papel)
const coresDe = (nome: string) => {
  if (CORES[nome]) return CORES[nome];
  if (/ \d+ X \d+ /.test(nome.toUpperCase())) return null;
  const k = Object.keys(CORES).find((c) => nome.toUpperCase().startsWith(c.toUpperCase() + " "));
  return k ? CORES[k] : null;
};

const CartaoTime: React.FC<{
  time: Time;
  x: number;
  y: number;
  w: number;
  ini: number;
  rot: number;
  tam?: number;
  carimbo?: string;
  carimboCor?: string;
}> = ({
  time,
  x,
  y,
  w,
  ini,
  rot,
  tam = 54,
  carimbo,
  carimboCor = VERMELHO,
}) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 9);
  if (frame < ini) return null;
  const [fundo, cor, faixa] = coresDe(time.nome) ?? [PAPEL, TINTA, TINTA];
  const nEsc = escudosDe(time.nome).filter(Boolean).length;
  tam = Math.min(tam, (w - 50) / (time.nome.length * 0.66 + nEsc * 1.55));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `rotate(${rot}deg) scale(${v})`,
        transformOrigin: "50% 50%",
      }}
    >
      <div
        style={{
          background: fundo,
          color: cor,
          border: `6px solid ${TINTA}`,
          boxShadow: `8px 8px 0 ${TINTA}`,
          padding: "14px 20px 16px",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: tam,
          letterSpacing: "0.02em",
          textAlign: "center",
          whiteSpace: "nowrap",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 12,
            background: faixa,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: tam * 0.3,
          }}
        >
          {escudosDe(time.nome)[0] ? (
            <Img
              src={staticFile(
                `brasileirao2026/escudos/${escudosDe(time.nome)[0]}.svg`,
              )}
              style={{
                height: tam * 1.25,
                width: tam * 1.25,
                objectFit: "contain",
                filter: "drop-shadow(0 0 3px rgba(255,255,255,0.9))",
              }}
            />
          ) : null}
          <span>{time.nome.toUpperCase()}</span>
          {escudosDe(time.nome)[1] ? (
            <Img
              src={staticFile(
                `brasileirao2026/escudos/${escudosDe(time.nome)[1]}.svg`,
              )}
              style={{
                height: tam * 1.25,
                width: tam * 1.25,
                objectFit: "contain",
                filter: "drop-shadow(0 0 3px rgba(255,255,255,0.9))",
              }}
            />
          ) : null}
        </div>
        {time.nota ? (
          <div
            style={{
              fontSize: tam * 0.42,
              letterSpacing: "0.08em",
              marginTop: 4,
              opacity: 0.9,
            }}
          >
            {time.nota}
          </div>
        ) : null}
      </div>
      {carimbo ? (
        <div
          style={{
            position: "absolute",
            right: -14,
            top: -26,
            transform: `rotate(${-rot + 10}deg) scale(${estalo(frame, ini + 6, 8)})`,
            border: `5px solid ${carimboCor}`,
            color: carimboCor,
            background: "rgba(251,248,241,0.92)",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: tam * 0.42,
            letterSpacing: "0.1em",
            padding: "2px 10px",
          }}
        >
          {carimbo}
        </div>
      ) : null}
    </div>
  );
};

const Numerao: React.FC<{
  texto: string;
  sub?: string;
  x: number;
  y: number;
  ini: number;
  cor?: string;
  tam?: number;
}> = ({ texto, sub, x, y, ini, cor = TINTA, tam = 240 }) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 10);
  if (frame < ini) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${v}) rotate(-4deg)`,
        transformOrigin: "left top",
        fontFamily: SERIF,
        fontWeight: 700,
        color: cor,
        lineHeight: 0.85,
      }}
    >
      <div style={{ fontSize: tam, letterSpacing: "-0.04em" }}>{texto}</div>
      {sub ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: tam * 0.18,
            letterSpacing: "0.1em",
            marginTop: 10,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

// troféu desenhado (sem marca)
const Trofeu: React.FC<{ x: number; y: number; ini: number }> = ({
  x,
  y,
  ini,
}) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 10);
  if (frame < ini) return null;
  const brilho = 0.5 + 0.5 * Math.sin(emDois(frame) / 6);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${v})`,
        transformOrigin: "50% 90%",
      }}
    >
      <svg width={380} height={420} viewBox="0 0 380 420">
        <path
          d="M90 40 L290 40 L270 190 Q190 250 110 190 Z"
          fill={AMARELO}
          stroke={TINTA}
          strokeWidth={8}
        />
        <path
          d="M90 60 Q20 60 40 130 Q55 170 105 175"
          fill="none"
          stroke={TINTA}
          strokeWidth={14}
        />
        <path
          d="M290 60 Q360 60 340 130 Q325 170 275 175"
          fill="none"
          stroke={TINTA}
          strokeWidth={14}
        />
        <rect
          x={170}
          y={230}
          width={40}
          height={80}
          fill={AMARELO}
          stroke={TINTA}
          strokeWidth={8}
        />
        <rect
          x={110}
          y={310}
          width={160}
          height={60}
          fill={KRAFT}
          stroke={TINTA}
          strokeWidth={8}
        />
        <path
          d="M150 70 L165 150"
          stroke="#fff"
          strokeWidth={12}
          strokeLinecap="round"
          opacity={brilho}
        />
      </svg>
    </div>
  );
};

// posições dos cartões numa lista (até 8)
const posicao = (i: number, n: number) => {
  const col = n > 4 ? 2 : 1;
  const linhas = Math.ceil(n / col);
  const c = col === 1 ? 0 : i % 2;
  const l = col === 1 ? i : Math.floor(i / 2);
  const w = col === 1 ? 760 : 440;
  const x = col === 1 ? 160 : 80 + c * 480;
  const passo = Math.min(170, 700 / linhas);
  return {
    x,
    y: 640 + l * passo,
    w,
    rot: (i % 2 ? 2 : -2.5) + (c ? 1 : 0),
    tam: col === 1 ? 64 : 46,
  };
};

const CenaGenerica: React.FC<{ c: CenaDados }> = ({ c }) => {
  const o = (t: number) => f30(t - c.ini);
  return (
    <Cena>
      <Kicker texto={c.kicker} />
      <Titulo
        antes={c.antes}
        marca={c.marca}
        marcaIni={o(c.marcaT)}
        tam={c.antes.length + c.marca.length > 22 ? 76 : 90}
      />
      {c.tipo === "gancho" ? (
        <>
          <Trofeu x={350} y={620} ini={o(c.ini)} />
          <TiraRasgada
            texto="FINAL · 06/12/2026 · BRASÍLIA"
            x={150}
            y={1110}
            ini={o(c.ini + 0.4)}
            rot={-3}
            tam={46}
          />
          <Etiqueta
            texto="PALMEIRAS 2 x 1 GRÊMIO"
            x={190}
            y={1230}
            ini={o(c.ini + 0.8)}
          />
        </>
      ) : null}
      {c.tipo === "campeao" ? (
        <>
          <Trofeu x={560} y={600} ini={o(c.ini)} />
          {c.times.map((t, i) => (
            <CartaoTime
              key={i}
              time={t}
              x={70}
              y={700}
              w={500}
              ini={o(t.t)}
              rot={-3}
              tam={72}
            />
          ))}
          {c.numero ? (
            <Numerao
              texto={c.numero}
              sub={c.numeroSub}
              x={110}
              y={900}
              ini={o(c.numeroT ?? c.ini)}
              cor={VERMELHO}
            />
          ) : null}
          {c.carimbo ? (
            <Carimbo
              texto={c.carimbo}
              x={400}
              y={1250}
              ini={o(c.carimboT ?? c.ini)}
              rot={-8}
              tam={84}
              cor={c.carimboCor ?? VERDE}
            />
          ) : null}
        </>
      ) : null}
      {c.tipo === "lista"
        ? c.times.map((t, i) => {
            const p = posicao(i, c.times.length);
            return (
              <CartaoTime
                key={i}
                time={t}
                x={p.x}
                y={p.y}
                w={p.w}
                ini={o(t.t)}
                rot={p.rot}
                tam={p.tam}
                carimbo={c.carimbo}
                carimboCor={c.carimboCor}
              />
            );
          })
        : null}
      {c.tipo === "final" ? (
        <>
          <NotaMao x={330} y={900} ini={o(c.marcaT + 1.0)} tam={66} rot={-4}>
            comenta aí ↓
          </NotaMao>
          <TiraRasgada
            texto="SIGA @HISTORICODEBUSCA"
            x={90}
            y={1080}
            ini={o(c.fim - 2.4)}
            rot={-3}
            tam={46}
          />
        </>
      ) : null}
      <Legenda
        falas={c.falas.map((f) => ({
          ...f,
          de: o(f.de),
          ate: f.ate >= 999 ? 9999 : o(f.ate),
        }))}
      />
      <Rodape credito={c.credito} />
    </Cena>
  );
};

const Etiqueta: React.FC<{
  texto: string;
  x: number;
  y: number;
  ini: number;
}> = ({ texto, x, y, ini }) => {
  const frame = useCurrentFrame();
  const v = estalo(frame, ini, 8);
  if (frame < ini) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(2deg) scale(${v})`,
        background: AMARELO,
        border: `5px solid ${TINTA}`,
        boxShadow: `7px 7px 0 ${TINTA}`,
        padding: "10px 24px 12px",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 44,
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );
};

const CENAS = (dados as unknown as { cenas: CenaDados[] }).cenas;
export const DURACAO_COPA_BRASIL = f30((dados as { dur: number }).dur);

const TrocaDeFolha: React.FC<{ cortes: number[] }> = ({ cortes }) => {
  const frame = useCurrentFrame();
  const c = cortes.find((t) => Math.abs(frame - t) <= 7);
  if (c === undefined) return null;
  const p = interpolate(emDois(frame - c), [-7, 7], [0, 1], clamp);
  const x = interpolate(p, [0, 1], [1180, -1300]);
  return (
    <div
      style={{
        position: "absolute",
        top: -40,
        left: x,
        width: 1240,
        height: 2000,
        transform: "rotate(-4deg)",
        clipPath: rasgado(5, 30, 1.2),
        background: KRAFT,
        boxShadow: "inset 0 0 120px rgba(90,70,40,0.35)",
      }}
    />
  );
};

export const VideoCopaBrasil: React.FC<{ semAudio?: boolean }> = ({
  semAudio,
}) => (
  <AbsoluteFill style={{ backgroundColor: PAPEL }}>
    {semAudio ? null : (
      <Audio src={staticFile("copaBrasil2026/mix_final.wav")} />
    )}
    {CENAS.map((c, i) => (
      <Sequence
        key={i}
        from={f30(c.ini)}
        durationInFrames={f30(c.fim) - f30(c.ini)}
      >
        <CenaGenerica c={c} />
      </Sequence>
    ))}
    <TrocaDeFolha cortes={CENAS.slice(1).map((c) => f30(c.ini))} />
  </AbsoluteFill>
);

export const CapaCopaBrasil: React.FC = () => {
  const capa = (
    dados as unknown as { capa: { campeao: string; titulo: [string, string] } }
  ).capa;
  return (
    <Cena>
      <Kicker texto="HISTÓRICO DE BUSCA" />
      <Titulo
        antes={capa.titulo[0]}
        marca={capa.titulo[1]}
        ini={-20}
        marcaIni={-20}
        tam={104}
      />
      <Trofeu x={560} y={640} ini={-20} />
      <CartaoTime
        time={{ nome: capa.campeao, t: 0 }}
        x={70}
        y={720}
        w={480}
        ini={-20}
        rot={-3}
        tam={68}
      />
      <TiraRasgada
        texto="2 x 1 NO GRÊMIO · É PENTA"
        x={50}
        y={1180}
        ini={-20}
        rot={-3}
        tam={36}
        fundo={VERMELHO}
      />
      <Rodape />
    </Cena>
  );
};
