// "Dois cientistas tomaram remédio para verme e beberam: a origem do dissulfiram" — Farma pixel falando (06/12/2026).
// Roteiro: roteiros/dissulfiram_farma_pixel.md. Narração dela (Juliana, ElevenLabs v4) em public/dissulfiramPixel/narracao.mp3, 55,6 s.
// Clipes: Google Vids (folha da Farma + cenário do laboratório) cortados no tempo da fala, boca no ElevenLabs (Veed Lipsync) = eboca1..6.
// Base: src/acatisiaFlow (legenda na caixa verde palavra por palavra, Me siga com logo e tela final). Sem trilha de fundo: voz + efeitos reais.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SANS } from "../fonts";
import { MeSiga, TelaFinal } from "../ondansetronaFlow/Video";
import FALA from "./fala.json";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NEON = "#3dff8f";
const VERM = "#ff5a5a";
const INK = "#f3fbf5";
const FUNDO = "#04120f";

type Palavra = { w: string; f: number };
const W = FALA as Palavra[];
// quadro da palavra que começa com `ini` (a n-ésima ocorrência)
const q = (ini: string, n = 1) => {
  let c = 0;
  for (const p of W)
    if (p.w.toLowerCase().startsWith(ini.toLowerCase()) && ++c === n)
      return p.f;
  throw new Error("palavra não achada: " + ini);
};

// cada clipe começa no bloco da fala: Dois · Dinamarca · Dias · A substância · Virou · Manda
const INICIOS = [
  0,
  q("Dinamarca"),
  q("Dias"),
  q("substância", 2) - 3,
  q("Virou"),
  q("Manda"),
];
const CORTE = W.find((p) => p.w === "Me")!.f; // "Me siga..." → tela do Me siga, com a voz continuando
const FIM_VOZ = 1679; // 55,95 s (fim do clipe 6)
const SIGA = FIM_VOZ - CORTE;
const FINAL = 90;
export const DURATION_DISSULFIRAM_PIXEL = FIM_VOZ + FINAL;
const durCena = (i: number) =>
  (i + 1 < INICIOS.length ? INICIOS[i + 1] : CORTE) - INICIOS[i];

const ent = (f: number, a: number, b = a + 8) =>
  interpolate(f, [a, b], [0, 1], clamp);

// ---------------- legenda palavra por palavra na caixa verde ----------------
const FRASES: { ini: number; fim: number; w: Palavra[] }[] = (() => {
  const out: { ini: number; fim: number; w: Palavra[] }[] = [];
  let cur: Palavra[] = [];
  W.forEach((p, i) => {
    if (p.f >= CORTE) return;
    cur.push(p);
    const fimFrase =
      /[.?!]$/.test(p.w) || (/[,:;]$/.test(p.w) && cur.length >= 4);
    if (
      fimFrase ||
      cur.length >= 7 ||
      i === W.length - 1 ||
      W[i + 1].f >= CORTE
    ) {
      out.push({ ini: cur[0].f, fim: 0, w: cur });
      cur = [];
    }
  });
  out.forEach((o, i) => (o.fim = out[i + 1]?.ini ?? CORTE));
  return out;
})();
const CHAVES = new Set([
  "verme",
  "festa",
  "mal",
  "alcoolismo",
  "dinamarca",
  "1947",
  "dose",
  "vermelho",
  "disparado",
  "enjoo",
  "dois",
  "dissulfiram",
  "enzima",
  "fígado",
  "acetaldeído",
  "tóxico",
  "acompanhamento",
  "médico",
  "saber",
]);

const Legenda: React.FC<{ f: number }> = ({ f }) => {
  const c = FRASES.find((o) => f >= o.ini && f < o.fim);
  if (!c) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1490,
        minHeight: 150,
        padding: "22px 30px",
        boxSizing: "border-box",
        borderRadius: 18,
        border: `3px solid ${NEON}`,
        background: "rgba(4,18,15,0.82)",
        boxShadow: `0 0 26px rgba(61,255,143,0.35)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 50,
        lineHeight: 1.22,
        color: INK,
        opacity: ent(f, c.ini, c.ini + 5),
      }}
    >
      <span>
        {c.w.map((p, i) => {
          const dita = f >= p.f;
          const limpa = p.w.toLowerCase().replace(/[.,?!:;]/g, "");
          const chave = CHAVES.has(limpa) && !(limpa === "dois" && p.f < 800);
          return (
            <span
              key={i}
              style={{
                color: !dita ? "rgba(243,251,245,0.38)" : chave ? NEON : INK,
                textShadow: dita && chave ? `0 0 16px ${NEON}` : "none",
                fontWeight: chave ? 800 : 700,
              }}
            >
              {p.w}{" "}
            </span>
          );
        })}
      </span>
    </div>
  );
};

// ---------------- etiquetas no topo (o que a fala está dizendo) ----------------
type Etiqueta = {
  de: number;
  ate: number;
  linhas: { t: string; f: number; cor?: string }[];
};
const ETIQUETAS: Etiqueta[] = [
  {
    de: q("verme") - 4,
    ate: INICIOS[1] - 2,
    linhas: [
      { t: "REMÉDIO PARA VERME", f: q("verme") - 4 },
      { t: "+ FESTA", f: q("festa") - 2 },
    ],
  },
  {
    de: INICIOS[1] + 4,
    ate: INICIOS[2] - 2,
    linhas: [
      { t: "DINAMARCA · 1947", f: INICIOS[1] + 4 },
      { t: "ELES MESMOS TOMARAM", f: q("eles") },
    ],
  },
  {
    de: q("Rosto") - 2,
    ate: INICIOS[3] - 2,
    linhas: [
      { t: "ROSTO VERMELHO", f: q("Rosto") - 2, cor: VERM },
      { t: "CORAÇÃO DISPARADO", f: q("coração") - 2, cor: VERM },
      { t: "ENJOO", f: q("enjoo") - 2, cor: VERM },
    ],
  },
  {
    de: q("dissulfiram") - 2,
    ate: INICIOS[4] - 2,
    linhas: [
      { t: "DISSULFIRAM", f: q("dissulfiram") - 2 },
      { t: "TRAVA A LIMPEZA DO ACETALDEÍDO", f: q("trava") },
    ],
  },
  {
    de: q("acompanhamento") - 2,
    ate: INICIOS[5] - 2,
    linhas: [
      { t: "SÓ COM ACOMPANHAMENTO MÉDICO", f: q("acompanhamento") - 2 },
      { t: "NUNCA ESCONDIDO", f: q("precisa") },
    ],
  },
];

const Etiquetas: React.FC<{ f: number }> = ({ f }) => {
  const e = ETIQUETAS.find((x) => f >= x.de && f < x.ate);
  if (!e) return null;
  const sai = 1 - interpolate(f, [e.ate - 6, e.ate], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 150,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        opacity: sai,
      }}
    >
      {e.linhas.map((l, i) => {
        const k = ent(f, l.f, l.f + 7);
        if (f < l.f) return null;
        const cor = l.cor ?? NEON;
        return (
          <div
            key={i}
            style={{
              transform: `scale(${interpolate(k, [0, 1], [0.8, 1])})`,
              opacity: k,
              padding: "12px 28px",
              borderRadius: 14,
              border: `3px solid ${cor}`,
              background: "rgba(4,18,15,0.86)",
              boxShadow: `0 0 22px ${cor}66`,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 44,
              letterSpacing: 1,
              color: cor,
              textShadow: `0 0 12px ${cor}aa`,
              whiteSpace: "nowrap",
            }}
          >
            {l.t}
          </div>
        );
      })}
    </div>
  );
};

// 1 enquanto a voz fala, suavizado (efeitos abaixam sob a voz)
const FALANDO: number[] = (() => {
  const a = new Array(DURATION_DISSULFIRAM_PIXEL + 1).fill(0);
  W.forEach((p, i) => {
    const fim =
      i + 1 < W.length && W[i + 1].f - p.f < 15 ? W[i + 1].f : p.f + 14;
    for (let fr = p.f; fr < fim + 4 && fr < a.length; fr++) a[fr] = 1;
  });
  return a.map((_, i) => {
    let s = 0,
      n = 0;
    for (let j = i - 8; j <= i + 8; j++)
      if (a[j] !== undefined) {
        s += a[j];
        n++;
      }
    return s / n;
  });
})();

const OV = "sfx_openverse/";
const K = "sfxkit/sfx-kit-main/sounds/";
// [quadro, efeito, volume] — efeitos reais, sempre de fundo
const SFX: [number, string, number][] = [
  [q("festa") - 2, "vidro_tilintar", 0.2], // copo da festa
  [q("mal") - 2, "grave_curto", 0.2], // passaram muito mal
  [q("nasceu"), "ding", 0.14], // nasceu um remédio
  [q("1947") - 2, "papel", 0.2], // arquivo de 1947
  [q("dose"), "pop", 0.18], // tomaram uma dose
  [q("gole") - 2, "vidro_tilintar", 0.22], // um gole de bebida
  [q("coração"), "coracao", 0.26], // coração disparado
  [q("coração") + 18, "coracao", 0.24],
  [q("dois", 2) - 2, "grave_curto", 0.2], // nos dois
  [q("trava"), "trava", 0.24], // trava a enzima
  [q("acumula"), "alerta", 0.12], // acetaldeído acumula
  [q("acompanhamento"), "carimbo", 0.22], // só com acompanhamento médico
  ...INICIOS.slice(1).map(
    (de) =>
      [de - 4, "kit:whooshes/whoosh-medium-soft.wav", 0.1] as [
        number,
        string,
        number,
      ],
  ),
  [CORTE, "kit:whooshes/whoosh-medium-soft.wav", 0.14],
  [CORTE + 4, "pop", 0.24],
];

export const VideoDissulfiramPixel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      {INICIOS.map((de, i) => (
        <Sequence key={i} from={de} durationInFrames={durCena(i)}>
          <OffthreadVideo
            src={staticFile(`dissulfiramPixel/eboca${i + 1}.mp4`)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      ))}
      {f < CORTE && <Etiquetas f={f} />}
      {f < CORTE && <Legenda f={f} />}
      {f < CORTE && (
        // logo Farma.exe por cima da estrelinha do Google Vids (canto inferior direito, centro ~900,1740) — pedido dela 06/12/2026
        <div
          style={{
            position: "absolute",
            left: 900 - 70,
            top: 1740 - 70,
            width: 140,
            height: 140,
            borderRadius: 22,
            overflow: "hidden",
            border: `3px solid ${NEON}`,
            boxShadow: `0 0 18px ${NEON}88`,
            background: FUNDO,
          }}
        >
          <img
            src={staticFile("dissulfiramPixel/logo_farma_exe.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}
      <Sequence from={CORTE} durationInFrames={SIGA}>
        <MeSiga />
      </Sequence>
      <Sequence from={FIM_VOZ} durationInFrames={FINAL}>
        <TelaFinal />
      </Sequence>

      <Audio src={staticFile("dissulfiramPixel/narracao.mp3")} />
      {SFX.map(([x, nome, vol], i) => (
        <Sequence key={"s" + i} from={x} durationInFrames={75}>
          <Audio
            src={staticFile(
              nome.startsWith("kit:") ? K + nome.slice(4) : OV + nome + ".mp3",
            )}
            volume={(fr) =>
              vol *
              (1 - 0.6 * (FALANDO[x + fr] ?? 0)) *
              interpolate(fr, [0, 2, 60, 74], [0, 1, 1, 0], clamp)
            }
          />
        </Sequence>
      ))}
      <Sequence from={FIM_VOZ + 2} durationInFrames={FINAL - 2}>
        <Audio
          src={staticFile(K + "logo-stings/sting-bright-short.wav")}
          volume={0.7}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
