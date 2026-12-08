import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import fala from "../../public/medula/fala.json";
import "../fonts";
import { MeSiga, TelaFinal } from "../ondansetronaFlow/Video";

// "Como uma doação de medula salva alguém que você nem conhece" (07/12/2026)
// Estilo A4 · Cozy Storytelling (skill Stickman Video Director), clipes do Flow Veo 3.1 Lite [Lower Priority], 8 s, 9:16.
// Narração: Juliana (ElevenLabs v4), 69,3 s, com o "Me siga" falado. Sem trilha; efeitos do Openverse, baixos.
// Inícios (quadro, 30 fps) tirados do fala.json:
// Cinco 0 · Tem gente 158 · A medula óssea é 386 · Só que 578 · Por isso 788 · tira cinco 1019 ·
// Tem dois jeitos 1225 · Ou você toma 1381 · Nos dois casos 1620 · O cadastro 1756 · Me siga 1951 · fim ~2080
const FPS = 30;
const s = (seg: number) => Math.round(seg * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Cena = {
  rotulo: string;
  top?: number;
  ini: number;
  trim?: number;
  zoom?: number;
  origem?: string;
};
const CENAS: Cena[] = [
  { ini: 0, rotulo: "5 ml" },
  { ini: 158, rotulo: "leucemia →\ntransplante de medula", top: 1480 },
  {
    ini: 386,
    rotulo: "medula óssea ≠\nmedula da coluna",
    top: 1460,
    trim: 1.5,
  },
  { ini: 578, rotulo: "irmão: só 25%", top: 1480 },
  {
    ini: 788,
    rotulo: "cadastro: 18 a 35 anos\n5 ml de sangue",
    top: 1450,
    zoom: 1.12,
    origem: "60% 70%",
  },
  { ini: 1019, rotulo: "REDOME\nbanco de doadores" },
  { ini: 1225, rotulo: "pela bacia,\ncom anestesia", top: 540 },
  {
    ini: 1381,
    rotulo: "remédio + máquina\npela veia do braço",
    zoom: 1.25,
    origem: "right center",
  },
  { ini: 1620, rotulo: "se refaz em\nuns 15 dias", top: 400 },
  { ini: 1756, rotulo: "cadastro no hemocentro", trim: 1.4 },
];
const CORTE = 1951;
const SIGA = 140;
const FINAL = 90;
export const DURATION_MEDULA = CORTE + SIGA + FINAL;
const K = "sfxkit/sfx-kit-main/sounds/";

const Rotulo: React.FC<{ texto: string; top?: number }> = ({
  texto,
  top = 300,
}) => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [4, 8, 12], [0.6, 1.08, 1], clamp);
  const op = interpolate(f, [4, 7], [0, 1], clamp);
  const maior = Math.max(...texto.split("\n").map((l) => l.length));
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 40,
        right: 40,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: "VTThreeTwoThree, monospace",
          fontWeight: 400,
          fontSize: maior > 18 ? 106 : 128,
          lineHeight: 1.0,
          color: "#ffde00",
          WebkitTextStroke: "18px #0a0a14",
          paintOrder: "stroke fill",
          textShadow: "7px 9px 0 #0a0a14",
          textAlign: "center",
          whiteSpace: "pre-line",
          transform: `scale(${pop})`,
          opacity: op,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

// clipe 6: "E se um dia der match?" (quadro 1176) = 157 quadros depois do início da cena
const MATCH = 1176 - 1019;
const Match: React.FC = () => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 5, 10], [0.4, 1.2, 1], clamp);
  const pisca = f < 30 ? (Math.floor(f / 5) % 2 === 0 ? 1 : 0.55) : 1;
  return (
    <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center" }}>
      <div
        style={{
          display: "inline-block",
          fontFamily: "VTThreeTwoThree, monospace",
          fontWeight: 700,
          fontSize: 210,
          color: "#ffde00",
          WebkitTextStroke: "18px #0a0a14",
          paintOrder: "stroke fill",
          textShadow: "7px 9px 0 #0a0a14",
          transform: `scale(${pop}) rotate(-4deg)`,
          opacity: pisca,
        }}
      >
        MATCH!
      </div>
    </div>
  );
};

// clipe 9: véu creme fosco por cima dos números embaralhados do calendário (só na parte do quarto, ~3,6 s)
const VeuCalendario: React.FC = () => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 4, 84, 94], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 360,
        top: 360,
        width: 460,
        height: 300,
        borderRadius: 26,
        background: "rgba(246,240,226,.72)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        opacity: op,
      }}
    />
  );
};

// 1 enquanto a voz fala, suavizado (para abaixar os efeitos sob a voz)
const FALANDO = (() => {
  const w = fala as { w: string; f: number }[];
  const a = new Array(DURATION_MEDULA + 1).fill(0);
  w.forEach((p, i) => {
    const fim =
      i + 1 < w.length && w[i + 1].f - p.f < 15 ? w[i + 1].f : p.f + 14;
    for (let fr = p.f; fr < fim + 4; fr++) a[fr] = 1;
  });
  return a.map((_, i) => {
    let soma = 0,
      n = 0;
    for (let j = i - 8; j <= i + 8; j++)
      if (a[j] !== undefined) {
        soma += a[j];
        n++;
      }
    return soma / n;
  });
})();

// [segundo, arquivo do Openverse, volume, duração]
const SFX: [number, string, number, number][] = [
  [0.2, "vidro_tilintar", 0.2, 1.0], // tubinho
  [2.6, "whoosh", 0.14, 1.2], // tubinho sai voando
  [9.2, "ding", 0.14, 1.2], // a bolsinha dourada acende
  [20.5, "pop", 0.2, 0.4], // peças não encaixam
  [21.6, "pop", 0.18, 0.4],
  [29.5, "papel", 0.22, 0.8], // ficha entregue
  [34.4, "trava", 0.18, 0.6], // gaveta fecha
  [39.0, "ding", 0.18, 1.2], // match
  [47.5, "tique", 0.12, 1.5], // máquina girando
  [54.2, "papel", 0.2, 0.8], // calendário virando
];

export const VideoMedula: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {CENAS.map((c, i) => {
      const de = c.ini;
      const dur = (i + 1 < CENAS.length ? CENAS[i + 1].ini : CORTE) - de;
      const trim = c.trim ?? 0;
      const disponivel = s(7.9 - trim);
      const rate = dur > disponivel ? disponivel / dur : 1;
      return (
        <Sequence key={i} from={de} durationInFrames={dur}>
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <OffthreadVideo
              src={staticFile(`medula/c${i + 1}.mp4`)}
              muted
              startFrom={s(trim)}
              playbackRate={rate}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${c.zoom ?? 1})`,
                transformOrigin: c.origem ?? "center",
              }}
            />
          </AbsoluteFill>
          {i === 8 && <VeuCalendario />}
          {i === 5 ? (
            <>
              <Sequence durationInFrames={MATCH}>
                <Rotulo texto={c.rotulo} top={c.top} />
              </Sequence>
              <Sequence from={MATCH}>
                <Match />
              </Sequence>
            </>
          ) : (
            <Rotulo texto={c.rotulo} top={c.top} />
          )}
        </Sequence>
      );
    })}
    <Sequence from={CORTE} durationInFrames={SIGA}>
      <MeSiga />
    </Sequence>
    <Sequence from={CORTE + SIGA} durationInFrames={FINAL}>
      <TelaFinal />
    </Sequence>
    <Audio src={staticFile("medula/narracao.mp3")} />
    {SFX.map(([ini, arq, vol, dur], i) => (
      <Sequence key={"sfx" + i} from={s(ini)} durationInFrames={s(dur)}>
        <Audio
          src={staticFile("sfx_openverse/" + arq + ".mp3")}
          volume={(fr) => {
            const d = s(dur);
            const e = Math.min(12, Math.floor(d / 4));
            const fade = interpolate(
              fr,
              [0, e + 1, d - e - 1, d],
              [0, 1, 1, 0],
              clamp,
            );
            return vol * fade * (1 - 0.6 * (FALANDO[s(ini) + fr] ?? 0));
          }}
        />
      </Sequence>
    ))}
    {CENAS.slice(1).map((c, i) => (
      <Sequence key={"w" + i} from={c.ini - 4} durationInFrames={30}>
        <Audio
          src={staticFile(K + "whooshes/whoosh-medium-soft.wav")}
          volume={0.1}
        />
      </Sequence>
    ))}
    <Sequence from={CORTE + 3} durationInFrames={30}>
      <Audio src={staticFile("sfx_openverse/pop.mp3")} volume={0.3} />
    </Sequence>
    <Sequence from={CORTE + SIGA + 2} durationInFrames={FINAL - 2}>
      <Audio
        src={staticFile(K + "logo-stings/sting-bright-short.wav")}
        volume={0.7}
      />
    </Sequence>
  </AbsoluteFill>
);

// ===== CAPA (1080x1920; tudo entre y 300 e 1620) =====
export const CapaMedula: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("medula/capa_fundo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,18,15,.35) 0%, rgba(4,18,15,0) 22%, rgba(4,18,15,0) 58%, rgba(4,18,15,.85) 72%, rgba(4,18,15,.95) 100%)" }} />
    <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", fontFamily: "VTThreeTwoThree, monospace", fontWeight: 400, fontSize: 126, lineHeight: 1, color: "#ffde00", WebkitTextStroke: "18px #0a0a14", paintOrder: "stroke fill", textShadow: "7px 9px 0 #0a0a14" }}>
      5 ml do seu sangue
    </div>
    <div style={{ position: "absolute", top: 1270, left: 60, right: 60, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 900, whiteSpace: "nowrap", fontSize: 90, lineHeight: 1.05, letterSpacing: -2, color: "#3dff8f", textShadow: "0 0 30px rgba(61,255,143,.6), 0 4px 0 #04120f" }}>
      PODEM SALVAR
      <br />
      UM DESCONHECIDO
    </div>
    <div style={{ position: "absolute", top: 1520, left: 60, right: 60, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 52, color: "#f7f3df" }}>
      doação de medula óssea
    </div>
  </AbsoluteFill>
);
