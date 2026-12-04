// "A criança achou o frasco" — 1º vídeo no estilo B4 · Suspense de sobrevivência (03/12/2026).
// Roteiro: roteiros/crianca_achou_remedio_b4.md (gancho 1). Narração: voz Larigou (ElevenLabs v4), 53,9 s.
// Ilustrações: GPT Image 2.5 Flare (OpenArt) com as referências travadas do B4 da skill Stickman Video Director.
// Tempos: fala.json (quadro de cada palavra, vindo do ElevenLabs). Trilha baixa entra na masterização (mixar_trilha.sh).
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS, SERIF } from "../fonts";
import { IN, OUT, P, W, it, rgba } from "../lib";
import FALA from "./fala.json";

const AMARELO = "#ffd23f";
const VERMELHO = "#ff4d4d";
const BRANCO = "#ffffff";
const ESCURO = "#0b1426";
const ME_SIGA = 1497;
const FINAL = 1640;
export const DURATION_CRIANCA_B4 = 1720;

// cenas: [início, imagem, fim, zoom inicial, zoom final, deslocamento x, deslocamento y]
const CENAS: [number, string, number, number, number, number, number][] = [
  [0, "c1", 176, 1.0, 1.14, 40, 60],
  [173, "c2", 465, 1.12, 1.0, 0, -40],
  [462, "c3", 621, 1.0, 1.1, 0, 30],
  [618, "c4", 780, 1.04, 1.16, 0, -60],
  [777, "c5", 1074, 1.0, 1.12, -30, 80],
  [1071, "c6", 1248, 1.08, 1.0, 40, 0],
  [1245, "c7", 1383, 1.0, 1.1, 0, -80],
  [1380, "c8", 1467, 1.06, 1.0, 0, 20],
  [1464, "c5", ME_SIGA + 6, 1.12, 1.18, -30, 80],
];

const Cena: React.FC<{ f: number }> = ({ f }) => (
  <>
    {CENAS.map(([a, img, b, z0, z1, dx, dy], i) => {
      if (f < a - 1 || f > b) return null;
      const t = (f - a) / (b - a);
      const z = z0 + (z1 - z0) * t;
      const op = Math.min(
        P(f, a, a + 8),
        i === CENAS.length - 1 ? 1 : 1 - P(f, b - 2, b),
      );
      return (
        <AbsoluteFill
          key={i}
          style={{ opacity: i === 0 ? 1 : op, overflow: "hidden" }}
        >
          <Img
            src={staticFile(`criancaB4/${img}.png`)}
            style={{
              width: W,
              height: 1920,
              objectFit: "cover",
              transform: `translate(${dx * t}px, ${dy * t}px) scale(${z})`,
            }}
          />
        </AbsoluteFill>
      );
    })}
    {/* escurece o alto e o pé para o texto ler bem */}
    <AbsoluteFill
      style={{
        background: `linear-gradient(${rgba(ESCURO, 0.75)} 0%, ${rgba(ESCURO, 0)} 30%, ${rgba(ESCURO, 0)} 66%, ${rgba(ESCURO, 0.8)} 100%)`,
      }}
    />
  </>
);

const contorno = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px #000`,
  paintOrder: "stroke fill",
  textShadow: `0 6px 18px ${rgba("#000000", 0.6)}`,
});

// título B4: maiúsculas grossas com contorno, palavra-chave colorida
const Titulo: React.FC<{
  f: number;
  at: number;
  ate: number;
  partes: [string, string?][];
  y?: number;
  size?: number;
  sub?: string;
}> = ({ f, at, ate, partes, y = 330, size = 92, sub }) => {
  const k = Math.min(it(f, at, at + 8, 0, 1, OUT), 1 - P(f, ate - 6, ate));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 50,
        right: 50,
        textAlign: "center",
        opacity: k,
        transform: `scale(${0.85 + 0.15 * k})`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: -1,
          color: BRANCO,
          ...contorno(10),
        }}
      >
        {partes.map(([t, c], i) => (
          <span key={i} style={c ? { color: c } : undefined}>
            {t}
          </span>
        ))}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 14,
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 42,
            color: BRANCO,
            ...contorno(7),
            opacity: P(f, at + 6, at + 14),
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

// selo "REGRA N"
const Regra: React.FC<{
  f: number;
  at: number;
  ate: number;
  n: number;
  cor?: string;
}> = ({ f, at, ate, n, cor = AMARELO }) => {
  const k = Math.min(it(f, at, at + 8, 0, 1, OUT), 1 - P(f, ate - 6, ate));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        width: W,
        textAlign: "center",
        opacity: k,
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "8px 30px",
          borderRadius: 12,
          background: cor,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 54,
          color: "#111",
          transform: `rotate(-3deg) scale(${it(f, at, at + 10, 1.6, 1, OUT)})`,
          boxShadow: `0 8px 24px ${rgba("#000000", 0.5)}`,
        }}
      >
        REGRA {n}
      </span>
    </div>
  );
};

// cronômetro do gancho: "os próximos 5 minutos"
const Cronometro: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.min(P(f, 118, 128), 1 - P(f, 168, 176));
  if (k <= 0) return null;
  const s = Math.max(0, 300 - Math.floor((f - 118) / 2));
  const mm = String(Math.floor(s / 60)).padStart(2, "0"),
    ss = String(s % 60).padStart(2, "0");
  return (
    <div
      style={{
        position: "absolute",
        top: 560,
        width: W,
        textAlign: "center",
        opacity: k,
      }}
    >
      <span
        style={{
          fontFamily: "VTThreeTwoThree, monospace",
          fontSize: 150,
          color: VERMELHO,
          ...contorno(8),
          letterSpacing: 6,
        }}
      >
        {mm}:{ss}
      </span>
    </div>
  );
};

// número do Disque-Intoxicação montando por partes
const Numero: React.FC<{
  f: number;
  at: number;
  ate: number;
  y?: number;
  grupos: [string, number][];
}> = ({ f, at, ate, y = 1060, grupos }) => {
  const k = Math.min(P(f, at, at + 6), 1 - P(f, ate - 6, ate));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        width: W,
        textAlign: "center",
        opacity: k,
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: "18px 34px",
          borderRadius: 22,
          background: rgba(ESCURO, 0.82),
          border: `5px solid ${AMARELO}`,
          boxShadow: `0 0 ${30 + 14 * Math.sin(f / 5)}px ${rgba(AMARELO, 0.5)}`,
        }}
      >
        {grupos.map(([g, t], i) => (
          <span
            key={i}
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 104,
              color: AMARELO,
              marginRight: i < grupos.length - 1 ? 22 : 0,
              opacity: P(f, t, t + 4),
              display: "inline-block",
              transform: `translateY(${(1 - it(f, t, t + 8, 0, 1, OUT)) * 30}px)`,
            }}
          >
            {g}
          </span>
        ))}
      </div>
    </div>
  );
};

// etiquetas de sintoma
const Chips: React.FC<{
  f: number;
  itens: [string, number][];
  ate: number;
  y: number;
}> = ({ f, itens, ate, y }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 60,
      right: 60,
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 16,
      opacity: 1 - P(f, ate - 6, ate),
    }}
  >
    {itens.map(([t, at]) => {
      const k = it(f, at, at + 8, 0, 1, OUT);
      return f < at ? null : (
        <span
          key={t}
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            background: rgba(VERMELHO, 0.9),
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 44,
            color: BRANCO,
            opacity: k,
            transform: `scale(${0.7 + 0.3 * k})`,
          }}
        >
          {t}
        </span>
      );
    })}
  </div>
);

// X vermelho carimbado
const Xis: React.FC<{ f: number; at: number; ate: number; y: number }> = ({
  f,
  at,
  ate,
  y,
}) => {
  const k = it(f, at, at + 7, 0, 1, IN);
  const out = 1 - P(f, ate - 6, ate);
  if (k <= 0 || out <= 0) return null;
  return (
    <svg width={W} height={1920} style={{ position: "absolute", opacity: out }}>
      <g
        transform={`translate(540 ${y}) scale(${2 - k})`}
        opacity={k}
        stroke={VERMELHO}
        strokeWidth={34}
        strokeLinecap="round"
      >
        <line x1={-110} y1={-110} x2={110} y2={110} />
        <line x1={110} y1={-110} x2={-110} y2={110} />
      </g>
    </svg>
  );
};

// legenda: uma linha, palavra da vez em amarelo
type Frase = { ini: number; fim: number; w: { t: string; f: number }[] };
const FRASES: Frase[] = (() => {
  const out: Frase[] = [];
  let cur: { t: string; f: number }[] = [];
  const ws = (FALA as { w: string; f: number }[]).filter((x) => x.f < ME_SIGA);
  ws.forEach((p, i) => {
    cur.push({ t: p.w, f: p.f });
    if (/[.,?:;!]$/.test(p.w) || cur.length >= 3 || i === ws.length - 1) {
      out.push({ ini: cur[0].f, fim: 0, w: cur });
      cur = [];
    }
  });
  out.forEach((o, i) => {
    const ult = o.w[o.w.length - 1].f;
    o.fim = Math.min(out[i + 1]?.ini ?? ult + 24, ult + 24);
  });
  return out;
})();
const Legenda: React.FC<{ f: number }> = ({ f }) => {
  const c = FRASES.find((o) => f >= o.ini - 1 && f < o.fim);
  if (!c) return null;
  const k = it(f, c.ini - 1, c.ini + 3, 0, 1, OUT);
  return (
    <div
      style={{
        position: "absolute",
        top: 1450,
        left: 40,
        right: 40,
        textAlign: "center",
        opacity: k,
      }}
    >
      {c.w.map((w, i) => {
        const atual = f >= w.f && (c.w[i + 1] ? f < c.w[i + 1].f : true);
        return (
          <span
            key={i}
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 60,
              textTransform: "uppercase",
              color: atual ? AMARELO : BRANCO,
              marginRight: 16,
              ...contorno(9),
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

// efeitos: [quadro, arquivo, volume] — "k:" = SFX Kit CC0; "c:" = sons desta pasta (Wikimedia Commons); sem prefixo = Openverse já baixado
const SFX: [number, string, number][] = [
  [0, "c:c_relogio", 0.22],
  [40, "c:c_comprimidos", 0.16],
  [86, "k:whooshes/whoosh-medium-soft", 0.12],
  [173, "c:c_porta", 0.24],
  [182, "c:c_passo", 0.2],
  [196, "c:c_passo", 0.2],
  [242, "grave_curto", 0.22],
  [370, "pop", 0.16],
  [462, "k:whooshes/whoosh-medium-soft", 0.1],
  [478, "carimbo", 0.24],
  [618, "k:whooshes/whoosh-medium-soft", 0.1],
  [640, "c:c_comprimidos", 0.24],
  [777, "k:whooshes/whoosh-medium-soft", 0.1],
  [826, "k:phone/phone-keypad", 0.22],
  [1071, "c:c_sirene", 0.16],
  [1198, "grave_curto", 0.22],
  [1245, "k:whooshes/whoosh-medium-soft", 0.1],
  [1330, "c:c_armario", 0.22],
  [1346, "k:mechanical/mechanical-lock-light", 0.3],
  [1380, "k:whooshes/whoosh-medium-soft", 0.1],
  [1412, "pop", 0.16],
  [1464, "k:whooshes/whoosh-medium-soft", 0.12],
  [ME_SIGA, "k:whooshes/whoosh-medium-soft", 0.12],
];
const sfxSrc = (n: string) =>
  n.startsWith("k:")
    ? "sfxkit/sfx-kit-main/sounds/" + n.slice(2) + ".wav"
    : n.startsWith("c:")
      ? "criancaB4/sfx/" + n.slice(2) + ".wav"
      : "sfx_openverse/" + n + ".mp3";

export const VideoCriancaB4: React.FC = () => {
  const f = useCurrentFrame();
  const naNarracao = f < ME_SIGA;
  // pulso vermelho do alerta no gancho e no 192
  const alerta = Math.max(
    P(f, 150, 160) * (1 - P(f, 170, 176)),
    f >= 1198 && f < 1245 ? 0.5 + 0.5 * Math.sin(f / 3) : 0,
  );
  return (
    <AbsoluteFill style={{ background: ESCURO }}>
      {f < ME_SIGA + 6 && <Cena f={f} />}
      {alerta > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 ${180 * alerta}px ${rgba(VERMELHO, 0.55 * alerta)}`,
          }}
        />
      )}

      {/* 1 · gancho */}
      <Titulo
        f={f}
        at={4}
        ate={84}
        partes={[["SEU FILHO ACHOU UM "], ["FRASCO", AMARELO]]}
        size={84}
      />
      <Titulo
        f={f}
        at={86}
        ate={174}
        partes={[["O QUE VOCÊ "], ["FAZ?", AMARELO]]}
        size={112}
      />
      <Cronometro f={f} />

      {/* 2 · o problema */}
      <Titulo
        f={f}
        at={176}
        ate={240}
        partes={[
          ["MAIOR CAUSA DE "],
          ["INTOXICAÇÃO", AMARELO],
          [" EM CRIANÇA"],
        ]}
        size={74}
      />
      <Titulo
        f={f}
        at={242}
        ate={368}
        partes={[["63,8%", AMARELO]]}
        size={190}
        y={300}
        sub="das intoxicações em crianças são por REMÉDIO"
      />
      <Titulo
        f={f}
        at={370}
        ate={462}
        partes={[["1 A 4 ", AMARELO], ["ANOS"]]}
        size={150}
        y={300}
        sub="a idade mais atingida"
      />
      {f >= 242 && f < 462 && (
        <div
          style={{
            position: "absolute",
            top: 1370,
            width: W,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 26,
            color: BRANCO,
            opacity: 0.85,
            ...contorno(4),
          }}
        >
          Fonte: Sociedade Brasileira de Pediatria (dados SINAN 2022)
        </div>
      )}

      {/* 3 · regra 1 */}
      <Regra f={f} at={464} ate={618} n={1} cor={VERMELHO} />
      <Titulo
        f={f}
        at={496}
        ate={618}
        partes={[["NÃO PROVOQUE "], ["VÔMITO", VERMELHO]]}
        y={360}
        size={88}
        sub="sem orientação, pode piorar"
      />
      <Xis f={f} at={474} ate={560} y={760} />

      {/* 4 · regra 2 */}
      <Regra f={f} at={620} ate={776} n={2} />
      <Titulo
        f={f}
        at={650}
        ate={776}
        partes={[["PEGUE A "], ["EMBALAGEM", AMARELO]]}
        y={360}
        size={92}
      />
      <Titulo
        f={f}
        at={720}
        ate={776}
        partes={[["o que foi engolido · quanto tinha"]]}
        y={1180}
        size={44}
      />

      {/* 5 · regra 3 */}
      <Regra f={f} at={779} ate={1070} n={3} />
      <Titulo
        f={f}
        at={810}
        ate={1070}
        partes={[["LIGUE PARA O "], ["DISQUE‑INTOXICAÇÃO", AMARELO]]}
        y={360}
        size={64}
      />
      <Numero
        f={f}
        at={826}
        ate={1070}
        y={620}
        grupos={[
          ["0800", 828],
          ["722", 866],
          ["6001", 912],
        ]}
      />
      <Titulo
        f={f}
        at={1000}
        ate={1070}
        partes={[["GRÁTIS · 24 HORAS"]]}
        y={820}
        size={58}
      />
      {f >= 960 && f < 1070 && (
        <div
          style={{
            position: "absolute",
            top: 930,
            width: W,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 30,
            color: BRANCO,
            ...contorno(4),
          }}
        >
          No AC, AP, MA e TO: ligue 192 (SAMU)
        </div>
      )}

      {/* 6 · sinais de alerta → 192 */}
      <Titulo
        f={f}
        at={1073}
        ate={1196}
        partes={[["SE A CRIANÇA "], ["FICAR", VERMELHO], [":"]]}
        y={330}
        size={80}
      />
      <Chips
        f={f}
        ate={1245}
        y={520}
        itens={[
          ["SONOLENTA", 1100],
          ["FALTA DE AR", 1128],
          ["CONVULSÃO", 1157],
        ]}
      />
      <Titulo
        f={f}
        at={1198}
        ate={1245}
        partes={[["LIGUE "], ["192", VERMELHO]]}
        y={300}
        size={150}
      />

      {/* 7 · prevenção */}
      <Titulo
        f={f}
        at={1247}
        ate={1332}
        partes={[["A REGRA QUE "], ["EVITA TUDO", AMARELO]]}
        y={330}
        size={80}
      />
      <Titulo
        f={f}
        at={1334}
        ate={1380}
        partes={[["NO ALTO E "], ["TRANCADO", AMARELO]]}
        y={330}
        size={88}
      />

      {/* 8 · docinho */}
      <Titulo
        f={f}
        at={1382}
        ate={1464}
        partes={[["REMÉDIO NÃO É "], ["DOCINHO", VERMELHO]]}
        y={330}
        size={84}
      />

      {/* 9 · salva o número */}
      <Titulo
        f={f}
        at={1464}
        ate={ME_SIGA}
        partes={[["SALVA ESSE "], ["NÚMERO", AMARELO]]}
        y={360}
        size={84}
      />
      <Numero
        f={f}
        at={1464}
        ate={ME_SIGA + 2}
        y={620}
        grupos={[
          ["0800", 1464],
          ["722", 1464],
          ["6001", 1464],
        ]}
      />

      {naNarracao && <Legenda f={f} />}

      {/* me siga */}
      {f >= ME_SIGA - 4 && f < FINAL && (
        <AbsoluteFill
          style={{
            background: ESCURO,
            opacity: Math.min(
              P(f, ME_SIGA - 4, ME_SIGA + 8),
              1 - P(f, FINAL - 6, FINAL),
            ),
          }}
        >
          <Img
            src={staticFile("anlodipinoNovo/logo.jpg")}
            style={{
              position: "absolute",
              left: 350,
              top: 470,
              width: 380,
              height: 380,
              borderRadius: "50%",
              border: `6px solid ${AMARELO}`,
              boxSizing: "border-box",
              boxShadow: `0 0 60px ${rgba(AMARELO, 0.4)}`,
              transform: `scale(${it(f, ME_SIGA, ME_SIGA + 14, 0.8, 1, OUT)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 900,
              width: W,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 120,
              color: BRANCO,
            }}
          >
            ME SIGA
          </div>
          <div
            style={{
              position: "absolute",
              top: 1060,
              left: 110,
              width: 860,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 44,
              lineHeight: 1.3,
              color: BRANCO,
            }}
          >
            para mais dicas de farmacologia e curiosidades sobre a área
          </div>
        </AbsoluteFill>
      )}

      {/* tela final */}
      {f >= FINAL &&
        ["Consulte um", "profissional de saúde", "para orientações."].map(
          (l, i) => {
            const at = FINAL + 4 + i * 8;
            const k = it(f, at, at + 14, 0, 1, OUT);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 760 + i * 110,
                  width: W,
                  textAlign: "center",
                  fontFamily: SERIF,
                  fontWeight: i === 1 ? 600 : 400,
                  fontSize: i === 1 ? 92 : 80,
                  color: i === 1 ? AMARELO : BRANCO,
                  opacity:
                    k *
                    (1 -
                      it(
                        f,
                        DURATION_CRIANCA_B4 - 8,
                        DURATION_CRIANCA_B4,
                        0,
                        1,
                        IN,
                      )),
                  transform: `translateY(${(1 - k) * 40}px)`,
                }}
              >
                {l}
              </div>
            );
          },
        )}

      <Audio src={staticFile("criancaB4/narracao_limpa.mp3")} />
      <Sequence
        from={FINAL + 2}
        durationInFrames={DURATION_CRIANCA_B4 - FINAL - 2}
      >
        <Audio
          src={staticFile(
            "sfxkit/sfx-kit-main/sounds/logo-stings/sting-bright-short.wav",
          )}
          volume={0.7}
        />
      </Sequence>
      {SFX.map(([x, n, v], i) => (
        <Sequence key={i} from={x} durationInFrames={200}>
          <Audio src={staticFile(sfxSrc(n))} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
