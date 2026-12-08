import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { SANS, JORNAL, SERIF } from "../fonts";

// Talidomida · "O carimbo que salvou milhares" — versão 2 (horizontal, documentário).
// Tempos em segundos da narração (src/talidomida_palavras.json).
const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const FALA = 193.2;
const SIGA = 5.2;
const AVISO = 4;
export const DURATION_TALIDOMIDA = fr(FALA + SIGA + AVISO);

// paleta verde do canal Farma.exe; o vermelho fica só nos carimbos (alerta)
const VERM = "#d63a34";
const NEON = "#3dff8f";
const MINT = "#8fc4ae";
const VERDE1 = "#17603f";
const PAPEL = NEON;
const TINTA = "#f7f3df";
const FUNDO = "#0d3b2a";
const DEGRADE = `radial-gradient(circle at 50% 42%, ${VERDE1} 0%, ${FUNDO} 70%, #0a2e21 100%)`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const src = (f: string) => staticFile(`talidomida/${f}`);

/* ---------- imagem com recorte e movimento ---------- */
// x,y = ponto de foco em % da imagem; z = zoom inicial e final
type Cam = {
  x: number;
  y: number;
  z: [number, number];
  x2?: number;
  y2?: number;
};

const Foto: React.FC<{
  f: string;
  cam: Cam;
  dur: number;
  ia?: boolean;
  pb?: boolean;
}> = ({ f, cam, dur, ia = true, pb }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dur], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const z = cam.z[0] + (cam.z[1] - cam.z[0]) * p;
  const x = cam.x + ((cam.x2 ?? cam.x) - cam.x) * p;
  const y = cam.y + ((cam.y2 ?? cam.y) - cam.y) * p;
  // mantém o recorte sempre dentro da imagem
  const lim = (v: number) => Math.min(Math.max(v, 50 / z), 100 - 50 / z);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: FUNDO }}>
      <Img
        src={src(f)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transformOrigin: "0 0",
          transform: `translate(${960 - (lim(x) / 100) * 1920 * z}px, ${540 - (lim(y) / 100) * 1080 * z}px) scale(${z})`,
          filter: pb
            ? "grayscale(1) contrast(1.08)"
            : f.startsWith("cena_12")
              ? "brightness(0.68) contrast(1.12)"
              : undefined,
        }}
      />
      <AbsoluteFill style={{ background: "#12a06a", mixBlendMode: "color", opacity: f.startsWith("cena_12") ? 0.3 : 0.26 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(11,52,36,0) 50%, rgba(11,52,36,.7) 100%)" }} />
      {ia ? (
        <div
          style={{
            position: "absolute",
            right: 36,
            top: 30,
            font: `500 24px ${SANS}`,
            color: "#fff",
            opacity: 0.75,
            textShadow: "0 1px 6px #000",
          }}
        >
          imagem ilustrativa (IA)
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- foto real de arquivo ---------- */
const Arquivo: React.FC<{
  f: string;
  w: number;
  h: number;
  credito: string;
  dur: number;
  lado?: "centro" | "direita";
  z?: [number, number];
  foco?: string;
}> = ({
  f,
  w,
  h,
  credito,
  dur,
  lado = "centro",
  z = [1, 1.07],
  foco = "50% 30%",
}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], z, clamp);
  const entra = interpolate(frame, [0, 6], [0, 1], clamp);
  const alt = Math.min(lado === "centro" ? 750 : 900, (1500 / w) * h);
  const larg = (alt / h) * w;
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <Img
        src={src(f)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(40px) brightness(0.5) grayscale(1)",
          transform: "scale(1.15)",
        }}
      />
      <AbsoluteFill style={{ background: "rgba(16,92,60,.74)" }} />
      <div
        style={{
          position: "absolute",
          top: lado === "centro" ? 62 : 70,
          left: lado === "centro" ? (1920 - larg) / 2 : 1920 - larg - 110,
          width: larg,
          height: alt,
          border: `8px solid ${PAPEL}`,
          boxShadow: "0 30px 80px rgba(0,0,0,.7)",
          overflow: "hidden",
          opacity: entra,
          boxSizing: "content-box",
          marginLeft: -8,
        }}
      >
        <Img
          src={src(f)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${s})`,
            transformOrigin: foco,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 22,
          font: `500 24px ${SANS}`,
          color: "#fff",
          opacity: 0.8,
        }}
      >
        {credito}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- legenda grande ---------- */
const Legenda: React.FC<{
  olho: string;
  titulo: string;
  dur: number;
  largura?: number;
}> = ({ olho, titulo, dur, largura = 1500 }) => {
  const frame = useCurrentFrame();
  const o = Math.min(
    interpolate(frame, [0, 7], [0, 1], clamp),
    interpolate(frame, [dur - 7, dur], [1, 0], clamp),
  );
  const y = interpolate(frame, [0, 10], [24, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to top, rgba(9,48,33,.96) 0%, rgba(9,48,33,.74) 24%, rgba(9,48,33,0) 48%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 110,
          bottom: 90,
          maxWidth: largura,
          transform: `translateY(${y}px)`,
          borderLeft: `10px solid ${NEON}`,
          paddingLeft: 32,
        }}
      >
        <div
          style={{
            font: `700 38px ${SANS}`,
            letterSpacing: 3,
            color: NEON,
            marginBottom: 8,
          }}
        >
          {olho}
        </div>
        <div
          style={{
            font: `800 82px/1.08 ${JORNAL}`,
            color: TINTA,
            textShadow: "0 4px 18px rgba(0,0,0,.8)",
          }}
        >
          {titulo}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- carimbo de tinta ---------- */
const Carimbo: React.FC<{
  texto: string;
  sub?: string;
  x?: number;
  y?: number;
  rot?: number;
  tam?: number;
}> = ({ texto, sub, x = 960, y = 480, rot = -8, tam = 116 }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 5], [2.1, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const o = interpolate(frame, [0, 3], [0, 1], clamp);
  const tremor =
    frame >= 5 && frame < 11 ? Math.sin(frame * 3.1) * (11 - frame) * 1.2 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x + tremor,
        top: y - tremor,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
        opacity: o,
      }}
    >
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="tinta">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.55"
            numOctaves="3"
            seed="7"
            result="r"
          />
          <feColorMatrix
            in="r"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.4"
            result="m"
          />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </svg>
      <div
        style={{
          filter: "url(#tinta)",
          background: "rgba(240,232,214,.94)",
          padding: 14,
          borderRadius: 18,
        }}
      >
        <div
          style={{
            border: `12px solid ${VERM}`,
            borderRadius: 12,
            padding: "22px 54px",
            textAlign: "center",
            whiteSpace: "nowrap",
            color: VERM,
          }}
        >
          <div style={{ font: `800 ${tam}px/1.05 ${SANS}`, letterSpacing: 5 }}>
            {texto}
          </div>
          {sub ? (
            <div
              style={{
                font: `700 36px ${SANS}`,
                letterSpacing: 6,
                marginTop: 8,
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/* ---------- número gigante sobre fundo escurecido ---------- */
const Numero: React.FC<{ valor: string; legenda: string; veu?: number }> = ({
  valor,
  legenda,
  veu = 0.72,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <AbsoluteFill
      style={{
        background: `rgba(13,66,45,${veu + 0.1})`,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          font: `900 260px/1 ${JORNAL}`,
          color: NEON,
          transform: `scale(${0.85 + 0.15 * s})`,
          opacity: s,
        }}
      >
        {valor}
      </div>
      <div
        style={{ width: 180, height: 8, background: NEON, margin: "30px 0" }}
      />
      <div
        style={{
          font: `600 60px ${SANS}`,
          color: TINTA,
          opacity: s,
          textAlign: "center",
        }}
      >
        {legenda}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- ficha de papel com itens ---------- */
const Ficha: React.FC<{
  titulo: string;
  itens: { t: string; at: number }[];
  marca?: string;
  rodape?: string;
}> = ({ titulo, itens, marca = "✓", rodape }) => {
  const frame = useCurrentFrame();
  const entra = interpolate(frame, [0, 9], [60, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        background: DEGRADE,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: 1380,
          background: "#0a3123",
          border: `4px solid ${NEON}`,
          borderRadius: 22,
          padding: "62px 80px",
          boxShadow: "0 40px 90px rgba(0,0,0,.65)",
          transform: `translateY(${entra}px) rotate(-0.8deg)`,
        }}
      >
        <div
          style={{
            font: `900 70px/1.1 ${JORNAL}`,
            color: NEON,
            borderBottom: `3px solid ${MINT}`,
            paddingBottom: 24,
          }}
        >
          {titulo}
        </div>
        {itens.map((i) => {
          const o = interpolate(frame, [i.at, i.at + 6], [0, 1], clamp);
          return (
            <div
              key={i.t}
              style={{
                display: "flex",
                gap: 32,
                alignItems: "center",
                marginTop: 38,
                opacity: o,
                transform: `translateX(${(1 - o) * -30}px)`,
              }}
            >
              <div style={{ font: `800 62px ${SANS}`, color: NEON, width: 60 }}>
                {marca}
              </div>
              <div style={{ font: `600 54px/1.2 ${SERIF}`, color: TINTA }}>
                {i.t}
              </div>
            </div>
          );
        })}
        {rodape ? (
          <div
            style={{
              font: `500 30px ${SANS}`,
              color: MINT,
              marginTop: 44,
            }}
          >
            {rodape}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- telas finais ---------- */
const MeSiga: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8], [0, 1], clamp);
  return (
    <AbsoluteFill
      style={{
        background: DEGRADE,
        justifyContent: "center",
        alignItems: "center",
        opacity: o,
      }}
    >
      <Img
        src={src("logo.jpg")}
        style={{
          width: 330,
          height: 330,
          borderRadius: "50%",
          objectFit: "cover",
          boxShadow: `0 0 60px rgba(61,255,143,.35)`,
        }}
      />
      <div style={{ font: `900 110px ${JORNAL}`, color: NEON, marginTop: 44 }}>
        Me siga
      </div>
      <div
        style={{
          font: `600 48px/1.35 ${SANS}`,
          color: TINTA,
          textAlign: "center",
          maxWidth: 1000,
        }}
      >
        para mais dicas de farmacologia e curiosidades sobre a área
      </div>
    </AbsoluteFill>
  );
};
const Aviso: React.FC = () => (
  <AbsoluteFill
    style={{
      background: DEGRADE,
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <div
      style={{ width: 180, height: 8, background: NEON, marginBottom: 48 }}
    />
    <div
      style={{
        font: `800 78px/1.25 ${JORNAL}`,
        color: TINTA,
        textAlign: "center",
        maxWidth: 1400,
      }}
    >
      Consulte um profissional de saúde para orientações.
    </div>
  </AbsoluteFill>
);

/* ---------- roteiro de planos ---------- */
type Plano = { de: number; el: (dur: number) => React.ReactNode };
const F = (f: string, cam: Cam, extra?: { pb?: boolean }) => (dur: number) => (
  <Foto f={f} cam={cam} dur={dur} {...extra} />
);
const CRED_FDA = "Foto: U.S. FDA · domínio público";

const PLANOS: Plano[] = [
  // abertura
  { de: 0, el: F("cena_01_mesa_fda.jpg", { x: 38, y: 36, z: [1.75, 1.95] }) },
  { de: 3.0, el: F("cena_01_mesa_fda.jpg", { x: 50, y: 50, z: [1.0, 1.1] }) },
  { de: 7.1, el: F("cena_01_mesa_fda.jpg", { x: 30, y: 70, z: [1.7, 1.85] }) },
  {
    de: 10.0,
    el: F("cena_01_mesa_fda.jpg", { x: 36, y: 62, z: [1.45, 1.55] }),
  },
  // 1957
  {
    de: 13.0,
    el: F("cena_02_farmacia_europa.jpg", { x: 50, y: 50, z: [1.0, 1.12] }),
  },
  {
    de: 16.7,
    el: F("cena_02_farmacia_europa.jpg", {
      x: 20,
      y: 40,
      x2: 34,
      z: [1.8, 1.8],
    }),
  },
  {
    de: 19.4,
    el: (d) => (
      <>
        <Foto
          f="cena_02_farmacia_europa.jpg"
          cam={{ x: 50, y: 50, z: [1.12, 1.2] }}
          dur={d}
        />
        <Numero valor="46" legenda="países vendiam sem receita" />
      </>
    ),
  },
  {
    de: 22.2,
    el: F("cena_02_farmacia_europa.jpg", { x: 78, y: 72, z: [1.8, 2.0] }),
  },
  // testes
  {
    de: 27.9,
    el: F("cena_03_laboratorio_1950.jpg", { x: 50, y: 50, z: [1.0, 1.1] }),
  },
  {
    de: 32.6,
    el: F("cena_03_laboratorio_1950.jpg", {
      x: 38,
      y: 62,
      x2: 52,
      z: [1.9, 1.9],
    }),
  },
  {
    de: 37.1,
    el: F("cena_03_laboratorio_1950.jpg", { x: 75, y: 70, z: [1.9, 2.15] }),
  },
  // Kelsey
  {
    de: 43.2,
    el: F("cena_05_regra_60_dias.jpg", { x: 70, y: 28, z: [1.7, 1.55] }),
  },
  {
    de: 48.4,
    el: (d) => (
      <Arquivo
        f="fotos/kelsey_1960s.jpg"
        w={1296}
        h={1548}
        dur={d}
        lado="direita"
        credito={CRED_FDA}
      />
    ),
  },
  {
    de: 53.6,
    el: (d) => (
      <Arquivo
        f="fotos/kelsey_1960s.jpg"
        w={1296}
        h={1548}
        dur={d}
        lado="direita"
        z={[1.9, 2.05]}
        foco="30% 4%"
        credito={CRED_FDA}
      />
    ),
  },
  // 60 dias
  {
    de: 56.7,
    el: F("cena_05_regra_60_dias.jpg", { x: 36, y: 42, z: [1.6, 1.8] }),
  },
  {
    de: 61.0,
    el: (d) => (
      <>
        <Foto
          f="cena_05_regra_60_dias.jpg"
          cam={{ x: 50, y: 50, z: [1.1, 1.18] }}
          dur={d}
        />
        <Numero valor="60 dias" legenda="sem apontar falhas = aprovado" />
      </>
    ),
  },
  {
    de: 66.1,
    el: F("cena_05_regra_60_dias.jpg", { x: 70, y: 66, z: [1.75, 1.9] }),
  },
  // alerta no BMJ
  { de: 73.7, el: F("cena_06_carta_bmj.jpg", { x: 50, y: 50, z: [1.0, 1.1] }) },
  { de: 77.8, el: F("cena_06_carta_bmj.jpg", { x: 47, y: 45, z: [2.0, 2.2] }) },
  {
    de: 82.3,
    el: () => (
      <Ficha
        titulo="British Medical Journal · o alerta"
        marca="!"
        itens={[
          { t: "Pacientes em uso de talidomida", at: 4 },
          { t: "Lesões nos nervos das mãos", at: 96 },
          { t: "Lesões nos nervos dos pés", at: 150 },
        ]}
        rodape="Ficha ilustrativa, não é o texto original da revista."
      />
    ),
  },
  {
    de: 89.2,
    el: F("cena_06_carta_bmj.jpg", { x: 56, y: 72, z: [1.8, 1.65] }),
  },
  // pressão
  {
    de: 92.4,
    el: F("cena_07_pressao_industria.jpg", { x: 50, y: 50, z: [1.0, 1.12] }),
  },
  { de: 96.2, el: F("cena_01_mesa_fda.jpg", { x: 76, y: 38, z: [2.0, 2.2] }) },
  {
    de: 99.9,
    el: F("cena_07_pressao_industria.jpg", { x: 52, y: 36, z: [2.0, 2.15] }),
  },
  {
    de: 103.1,
    el: F("cena_05_regra_60_dias.jpg", { x: 75, y: 40, z: [1.5, 1.6] }),
  },
  // tragédia
  {
    de: 109.8,
    el: (d) => (
      <Arquivo
        f="fotos/kelsey_1960s.jpg"
        w={1296}
        h={1548}
        dur={d}
        z={[1.12, 1.22]}
        foco="40% 0%"
        credito={CRED_FDA}
      />
    ),
  },
  {
    de: 113.1,
    el: F(
      "cena_08_alerta_alemanha.jpg",
      { x: 62, y: 66, z: [1.8, 1.95] },
      { pb: true },
    ),
  },
  {
    de: 117.9,
    el: F(
      "cena_08_alerta_alemanha.jpg",
      { x: 82, y: 76, z: [2.2, 2.4] },
      { pb: true },
    ),
  },
  {
    de: 123.3,
    el: F("cena_09_jornais_1961.jpg", { x: 68, y: 40, z: [1.7, 1.9] }),
  },
  {
    de: 128.5,
    el: F("cena_09_jornais_1961.jpg", { x: 50, y: 50, z: [1.12, 1.0] }),
  },
  {
    de: 132.8,
    el: (d) => (
      <>
        <Foto
          f="cena_09_jornais_1961.jpg"
          cam={{ x: 50, y: 50, z: [1.05, 1.12] }}
          dur={d}
        />
        <Numero valor="10.000+" legenda="bebês afetados no mundo" veu={0.8} />
      </>
    ),
  },
  {
    de: 137.3,
    el: F("cena_09_jornais_1961.jpg", { x: 24, y: 70, z: [1.8, 1.95] }),
  },
  // 1962
  {
    de: 145.1,
    el: (d) => (
      <Arquivo
        f="fotos/kelsey_kennedy_premio.jpg"
        w={2239}
        h={2909}
        dur={d}
        lado="direita"
        credito="Foto: National Library of Medicine · domínio público"
      />
    ),
  },
  {
    de: 151.8,
    el: (d) => (
      <Arquivo
        f="fotos/kelsey_kennedy_premio.jpg"
        w={2239}
        h={2909}
        dur={d}
        lado="direita"
        z={[1.18, 1.3]}
        foco="40% 12%"
        credito="Foto: National Library of Medicine · domínio público"
      />
    ),
  },
  // lei
  {
    de: 159.8,
    el: (d) => (
      <Arquivo
        f="fotos/assinatura_1962.jpg"
        w={2824}
        h={2256}
        dur={d}
        z={[1.0, 1.15]}
        foco="60% 40%"
        credito="Foto: Abbie Rowe / JFK Library · domínio público"
      />
    ),
  },
  {
    de: 164.8,
    el: () => (
      <Ficha
        titulo="Emenda Kefauver-Harris · 1962"
        itens={[
          { t: "Provar segurança", at: 30 },
          { t: "Provar eficácia em estudos controlados", at: 168 },
          { t: "Acompanhar os efeitos adversos", at: 250 },
        ]}
      />
    ),
  },
  // legado
  {
    de: 177.0,
    el: (d) => (
      <Arquivo
        f="fotos/kennedy_kelsey_caneta.jpg"
        w={1728}
        h={1155}
        dur={d}
        z={[1.0, 1.12]}
        foco="30% 40%"
        credito={CRED_FDA}
      />
    ),
  },
  {
    de: 181.1,
    el: F("cena_12_legado_laboratorio.jpg", { x: 78, y: 68, z: [1.7, 1.55] }),
  },
  {
    de: 185.5,
    el: F("cena_12_legado_laboratorio.jpg", { x: 50, y: 50, z: [1.15, 1.0] }),
  },
];

// [início, fim, olho, título]
const LEGENDAS: [number, number, string, string][] = [
  [0.1, 9.6, "WASHINGTON · SETEMBRO DE 1960", "O carimbo que salvou milhares"],
  [13.2, 19.2, "ALEMANHA · 1957", "Um calmante chamado talidomida"],
  [22.4, 27.6, "O QUE DIZIAM", "“Segura até na gravidez”"],
  [32.8, 36.9, "TESTES EM ANIMAIS", "Doses enormes não matavam"],
  [37.2, 42.9, "O QUE FALTOU", "Quase ninguém estudou a gestação"],
  [49.8, 56.4, "FARMACOLOGISTA DA FDA", "Frances Oldham Kelsey"],
  [56.9, 60.8, "A LEI DA ÉPOCA", "A regra dos 60 dias"],
  [74.0, 82.1, "FEVEREIRO DE 1961", "Uma nota curta numa revista"],
  [92.6, 99.7, "A FARMACÊUTICA INSISTE", "Pressão de todos os lados"],
  [113.3, 117.7, "DO OUTRO LADO DO OCEANO", "Uma tragédia silenciosa"],
  [
    118.1,
    128.2,
    "NOVEMBRO DE 1961 · ALEMANHA E AUSTRÁLIA",
    "Médicos ligam o remédio a malformações",
  ],
  [128.7, 132.6, "1961", "Retirada do mercado às pressas"],
  [137.5, 144.8, "ESTADOS UNIDOS", "A venda nunca foi liberada"],
  [145.4, 159.6, "AGOSTO DE 1962", "Prêmio do presidente a servidores civis"],
  [160.0, 164.6, "OUTUBRO DE 1962", "Nasce uma nova lei"],
  [177.2, 185.3, "DÉCADAS DEPOIS", "A talidomida volta, sob controle rigoroso"],
  [
    189.3,
    FALA,
    "O LEGADO DE FRANCES KELSEY",
    "Na saúde, pressa nunca substitui prova.",
  ],
];

// [segundo, arquivo, volume]
const SONS: [number, string, number][] = [
  [11.75, "carimbo", 0.8],
  [19.4, "ding", 0.18],
  [48.4, "papel", 0.35],
  [56.8, "relogio", 0.3],
  [61.0, "grave_curto", 0.3],
  [71.15, "carimbo", 0.8],
  [73.7, "papel", 0.35],
  [82.3, "papel", 0.3],
  [105.4, "carimbo", 0.8],
  [113.2, "grave", 0.28],
  [132.8, "grave_curto", 0.35],
  [145.1, "ding", 0.18],
  [159.8, "papel", 0.35],
  [194.0, "ding", 0.15],
  [FALA + SIGA + AVISO - 0.5, "sting", 0.5],
];
const WHOOSH = [13.0, 27.9, 43.2, 92.4, 145.1, 177.0];
const TIQUES = [34.6 - 0, 87.0, 88.0, 169.4, 174.0, 176.0];

export const VideoTalidomida: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      {PLANOS.map((p, i) => {
        const ate = i + 1 < PLANOS.length ? PLANOS[i + 1].de : FALA;
        const dur = fr(ate) - fr(p.de);
        return (
          <Sequence key={i} from={fr(p.de)} durationInFrames={dur}>
            {p.el(dur)}
          </Sequence>
        );
      })}
      {LEGENDAS.map(([a, b, olho, t]) => (
        <Sequence key={t} from={fr(a)} durationInFrames={fr(b) - fr(a)}>
          <Legenda
            olho={olho}
            titulo={t}
            dur={fr(b) - fr(a)}
            largura={(a >= 49 && a < 57) || (a >= 145 && a < 159) ? 900 : 1600}
          />
        </Sequence>
      ))}
      <Sequence from={fr(11.7)} durationInFrames={fr(13.0) - fr(11.7)}>
        <Carimbo texto="APROVAR?" sub="FALTA SÓ UM CARIMBO" x={800} y={600} />
      </Sequence>
      <Sequence from={fr(71.1)} durationInFrames={fr(73.7) - fr(71.1)}>
        <Carimbo texto="DADOS VAGOS" sub="FALTA PROVA" />
      </Sequence>
      <Sequence from={fr(105.35)} durationInFrames={fr(109.8) - fr(105.35)}>
        <Carimbo texto="DEVOLVIDO 6×" sub="EXIGIDAS PROVAS SOBRE A GRAVIDEZ" />
      </Sequence>
      <Sequence from={fr(141.9)} durationInFrames={fr(145.1) - fr(141.9)}>
        <Carimbo texto="NÃO LIBERADA" y={420} rot={-5} />
      </Sequence>

      <Sequence from={fr(FALA)} durationInFrames={fr(SIGA)}>
        <MeSiga />
      </Sequence>
      <Sequence from={fr(FALA + SIGA)}>
        <Aviso />
      </Sequence>

      {/* abertura e cortes de capítulo com um mergulho rápido no escuro */}
      <AbsoluteFill
        style={{
          background: FUNDO,
          opacity: Math.max(
            interpolate(frame, [0, 8], [1, 0], clamp),
            ...[13.0, 43.2, 73.7, 92.4, 109.8, 145.1].map((c) =>
              interpolate(Math.abs(frame - fr(c)), [0, 4], [0.7, 0], clamp),
            ),
          ),
        }}
      />

      <Audio src={src("narracao.mp3")} />
      {SONS.map(([s, f, v], i) => (
        <Sequence key={i} from={fr(s)}>
          <Audio src={staticFile(`sfx_openverse/${f}.mp3`)} volume={v} />
        </Sequence>
      ))}
      {WHOOSH.map((s) => (
        <Sequence key={s} from={fr(s) - 5}>
          <Audio src={staticFile("sfx_openverse/whoosh.mp3")} volume={0.16} />
        </Sequence>
      ))}
      {TIQUES.map((s) => (
        <Sequence key={s} from={fr(s)}>
          <Audio src={staticFile("sfx_openverse/tique.mp3")} volume={0.22} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
