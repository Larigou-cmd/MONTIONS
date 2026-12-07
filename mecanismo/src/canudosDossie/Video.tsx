import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import falaJson from "./fala.json";
import { JORNAL } from "../fonts";
import {
  MESA,
  PAPEL,
  TINTA,
  VERMELHO,
  MAQUINA,
  cl,
  P,
  Mesa,
  Grao,
  Vinheta,
  Digita,
  Etiqueta,
  Carimbo,
  Credito,
  Foto,
  Ficha,
} from "../etDossie/Video";

// Canudos debaixo d'água — documentário de arquivo, 1920×1080 (@historicodebusca).
// Fotos de 1897 (Flávio de Barros e outros, domínio público), fotos de 2013 (CC BY-SA)
// e ilustrações geradas no Gemini (marcadas "ILUSTRAÇÃO").

type Pal = { w: string; f: number };
const FALA = falaJson as Pal[];
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9']/g, "");
const Tw = (w: string, n = 1) => {
  let c = 0;
  for (const p of FALA) if (norm(p.w) === norm(w) && ++c === n) return p.f;
  throw new Error("palavra não achada: " + w + " " + n);
};

const T = {
  igreja1: Tw("igreja", 1) - 6,
  busca: Tw("no", 2) - 4,
  mil1: Tw("mil", 1) - 6,
  pregador: Tw("pregador") - 8,
  poucos: Tw("poucos") - 8,
  governo1: Tw("para", 1) - 4,
  ameaca: Tw("ameaca"),
  em1896: Tw("seis", 1) - 52,
  primeira: Tw("primeira"),
  perde1: Tw("perde", 1),
  segunda1: Tw("segunda", 1),
  perde2: Tw("perde", 2),
  terceira: Tw("terceira"),
  morre1: Tw("morre", 1),
  quarta: Tw("so", 1) - 4,
  setembro: Tw("setembro") - 6,
  cinco: Tw("cinco"),
  cai: Tw("cai"),
  numeros: Tw("numeros") - 8,
  fotografo: Tw("fotografo"),
  jornalista: Tw("jornalista") - 8,
  soQue: Tw("so", 2) - 4,
  depois: Tw("depois", 1) - 6,
  nasce: Tw("nasce"),
  ate: Tw("ate") - 6,
  barragem: Tw("barragem"),
  familias: Tw("familias") - 6,
  agua1: Tw("agua", 1) - 6,
  cobreTambem: Tw("cobre", 2),
  apagada: Tw("apagada") - 18,
  segundaVez: Tw("segunda", 3),
  mas: Tw("mas", 2) - 4,
  seis1996: Tw("seis", 2),
  paredes: Tw("paredes"),
  igrejaSeg: Tw("igreja", 3),
  depois2: Tw("depois", 2) - 6,
  cem: Tw("cem"),
  verdadeira: Tw("verdadeira"),
  treze: Tw("dois", 1) - 8,
  hoje: Tw("hoje", 2) - 4,
  fim: Tw("fim", 2) - 8,
  canhao: Tw("canhao"),
  aguaFim: Tw("agua", 3),
  volta: Tw("volta", 2),
  cta: Tw("voce") - 6,
  siga: Tw("siga"),
  final: FALA[FALA.length - 1].f + 30,
};
export const DURACAO_CANUDOS = T.final + 60;

const ILUSTRA =
  "Ilustração gerada com IA (Gemini), sem valor de registro histórico";
const C_FB =
  "Foto: Flávio de Barros, 1897 · domínio público · Museu da República / Wikimedia Commons";

type C = { t: number };

// título grande em tela escura
const Titulo: React.FC<{
  t: number;
  linhas: [string, string?][];
  tam?: number;
}> = ({ t, linhas, tam = 96 }) => (
  <AbsoluteFill style={{ background: "#0b0a08" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
      }}
    >
      {linhas.map(([txt, cor], i) => (
        <div
          key={i}
          style={{
            fontFamily: JORNAL,
            fontWeight: 900,
            fontSize: tam,
            color: cor ?? PAPEL,
            letterSpacing: 4,
            whiteSpace: "nowrap",
            opacity: P(t, 4 + i * 0, 14),
          }}
        >
          {txt}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// círculo de caneta vermelha desenhado sobre a tela
const CirculoTela: React.FC<{
  t: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  seed?: number;
}> = ({ t, cx, cy, rx, ry, seed = 0 }) => {
  const u = interpolate(t, [0, 14], [0, 1], cl);
  if (u <= 0) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 46; i++) {
    const a = -2.6 + (i / 46) * Math.PI * 2.15;
    const k = 1 + 0.05 * Math.sin(i * 0.9 + seed) + (i / 46) * 0.07;
    pts.push(
      `${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`,
    );
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <path
        d={"M" + pts.join(" L")}
        fill="none"
        stroke={VERMELHO}
        strokeWidth={8}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - u}
        opacity={0.92}
      />
    </svg>
  );
};

const C0Gancho: React.FC<C> = ({ t }) => {
  const troca = T.igreja1;
  return (
    <AbsoluteFill>
      <Mesa />
      {t < troca + 10 && (
        <AbsoluteFill style={{ opacity: 1 - P(t, troca, troca + 10) }}>
          <Foto
            src="canudos/2013_seca.jpg"
            t={t + 10}
            dur={troca + 20}
            zoom={[1.02, 1.14]}
            pan={[0, 2, 2, -1]}
          />
          <Etiqueta
            texto="AÇUDE DE COCOROBÓ · CANUDOS · BAHIA"
            t={t - 30}
            x={640}
            y={140}
            tam={36}
          />
          <Credito texto="Foto: Ricardo Delegado, 2013 · CC BY-SA 3.0 · Wikimedia Commons" />
        </AbsoluteFill>
      )}
      {t >= troca && (
        <AbsoluteFill style={{ opacity: P(t, troca, troca + 10) }}>
          <Foto
            src="canudos/07_igreja_submersa.jpg"
            t={t - troca + 10}
            dur={120}
            zoom={[1.0, 1.1]}
            sepia={0.1}
          />
          <Credito texto={ILUSTRA} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const C1Busca: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 470,
        transform: "translateX(-50%)",
        width: 1180,
        height: 110,
        borderRadius: 55,
        background: "#f6f1e4",
        boxShadow: "0 14px 34px rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        padding: "0 50px",
        boxSizing: "border-box",
        fontFamily: MAQUINA,
        fontSize: 46,
        fontWeight: 700,
        color: TINTA,
        opacity: P(t, 0, 8),
      }}
    >
      <span style={{ marginRight: 28, fontSize: 50 }}>⌕</span>
      <Digita texto="canudos debaixo d'água" t={t - 6} vel={0.6} cursor />
    </div>
  </AbsoluteFill>
);

const C2Planta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/1897_planta.jpg"
      t={t}
      dur={200}
      x={960}
      y={540}
      w={720}
      h={940}
      rot={-1.5}
      zoom={[1.0, 1.12]}
      pan={[0, 0, 0, -3]}
      sepia={0.4}
    />
    <Etiqueta
      texto="SERTÃO DA BAHIA · 1893"
      t={t - 20}
      x={1500}
      y={300}
      tam={38}
      rot={2}
    />
    <Etiqueta
      texto="RIO VAZA-BARRIS"
      t={t - (Tw("vaza-barris", 1) - T.mil1)}
      x={1500}
      y={420}
      tam={34}
      rot={-1}
    />
    <Credito texto="Planta do arraial de Canudos, cel. Siqueira Menezes, 1897 · domínio público · Wikimedia Commons" />
  </AbsoluteFill>
);

const C3Pregador: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/01_conselheiro_pregando.jpg"
      t={t}
      dur={T.poucos - T.pregador}
      zoom={[1.0, 1.1]}
      pan={[2, 0, -2, 0]}
      sepia={0.1}
    />
    <Etiqueta texto="ANTÔNIO CONSELHEIRO" t={t - 26} x={480} y={140} tam={40} />
    <Etiqueta
      texto="BELO MONTE"
      t={t - (Tw("belo") - T.pregador)}
      x={1500}
      y={930}
      tam={40}
      rot={2}
    />
    <Etiqueta
      texto="ILUSTRAÇÃO"
      t={t - 4}
      x={1680}
      y={110}
      tam={24}
      rot={0}
      cor="#d9c9a3"
    />
    <Credito texto={ILUSTRA} />
  </AbsoluteFill>
);

const C4Arraial: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/1897_arraial.jpg"
      t={t}
      dur={T.governo1 - T.poucos}
      zoom={[1.04, 1.16]}
      pan={[-2, 0, 2, 0]}
      sepia={0.45}
    />
    <Etiqueta
      texto="O ARRAIAL DE BELO MONTE · 1897"
      t={t - 10}
      x={560}
      y={140}
      tam={36}
    />
    <Etiqueta
      texto="CASAS DE TAIPA"
      t={t - (Tw("casas", 1) - T.poucos)}
      x={1460}
      y={930}
      tam={34}
      rot={2}
    />
    <Credito texto="Foto: autor desconhecido, 1897 · domínio público · Wikimedia Commons" />
  </AbsoluteFill>
);

const C5Ameaca: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/1897_mapa_operacoes.jpg"
      t={t}
      dur={140}
      x={960}
      y={540}
      w={900}
      h={900}
      rot={1.2}
      zoom={[1.0, 1.15]}
      sepia={0.2}
    />
    <Etiqueta
      texto="A RECÉM-CRIADA REPÚBLICA"
      t={t - 10}
      x={420}
      y={200}
      tam={34}
      rot={-2}
    />
    <Carimbo
      texto="AMEAÇA"
      t={t - (T.ameaca - T.governo1)}
      x={1500}
      y={760}
      tam={70}
      rot={-10}
    />
    <Credito texto="Plano de operações de guerra no Estado da Bahia, 1897 · domínio público · Wikimedia Commons" />
  </AbsoluteFill>
);

const C6Expedicoes: React.FC<C> = ({ t }) => {
  const b = T.em1896;
  const fichas: [string[], number, number, number, number, string, number][] = [
    [
      ["1ª EXPEDIÇÃO", "NOVEMBRO DE 1896"],
      T.primeira - b,
      470,
      330,
      -3,
      "DERROTA",
      T.perde1 - b,
    ],
    [
      ["2ª EXPEDIÇÃO", "JANEIRO DE 1897"],
      T.segunda1 - b,
      1450,
      330,
      3,
      "DERROTA",
      T.perde2 - b,
    ],
    [
      ["3ª EXPEDIÇÃO", "CEL. MOREIRA CÉSAR"],
      T.terceira - b,
      960,
      720,
      -1.5,
      "MORTO EM COMBATE",
      T.morre1 - b,
    ],
  ];
  return (
    <AbsoluteFill>
      <Mesa />
      <Etiqueta
        texto="O EXÉRCITO CONTRA BELO MONTE"
        t={t}
        x={960}
        y={90}
        tam={34}
        rot={0}
      />
      {fichas.map(([l, ini, x, y, r, carimbo, ic]) => (
        <React.Fragment key={l[0]}>
          <Ficha
            t={t - ini}
            x={x}
            y={y}
            rot={r}
            larg={760}
            linhas={[l[0], l[1]]}
          />
          <Carimbo
            texto={carimbo}
            t={t - ic}
            x={x + 180}
            y={y + 70}
            tam={44}
            rot={-9}
          />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

const C7Quarta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/1897_batalhao.jpg"
      t={t}
      dur={T.setembro - T.quarta}
      zoom={[1.02, 1.14]}
      pan={[0, 0, -2, 1]}
      sepia={0.3}
    />
    <Etiqueta
      texto="4ª EXPEDIÇÃO · MILHARES DE SOLDADOS"
      t={t - 10}
      x={620}
      y={140}
      tam={36}
    />
    <Credito texto={C_FB} />
  </AbsoluteFill>
);

const C8Queda: React.FC<C> = ({ t }) => {
  const dur = T.numeros - T.setembro;
  const entra = P(t, 0, 10);
  return (
    <AbsoluteFill>
      <Mesa />
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 540,
          width: 1560,
          height: 878,
          transform: `translate(-50%,-50%) rotate(-0.8deg) scale(${0.97 + 0.03 * entra})`,
          opacity: entra,
          background: "#f4efe3",
          padding: 16,
          boxSizing: "border-box",
          boxShadow: "0 24px 50px rgba(0,0,0,0.6)",
        }}
      >
        <Sequence from={T.setembro} layout="none">
          <OffthreadVideo
            src={staticFile("canudos/igreja_parallax.mp4")}
            playbackRate={180 / Math.max(180, dur)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      </div>
      <Etiqueta
        texto={"SETEMBRO DE 1897\nMORRE ANTÔNIO CONSELHEIRO"}
        t={t - 14}
        x={1540}
        y={260}
        tam={32}
        rot={1.5}
      />
      <Etiqueta
        texto="5 DE OUTUBRO DE 1897"
        t={t - (T.cinco - T.setembro)}
        x={1540}
        y={470}
        tam={38}
        rot={-1}
      />
      <Carimbo
        texto={"CANUDOS\nCAI"}
        t={t - (T.cai - T.setembro)}
        x={760}
        y={800}
        tam={84}
        rot={-8}
      />
      <Credito texto={C_FB + " · profundidade animada em 3D (Blender)"} />
    </AbsoluteFill>
  );
};

const C9Mortos: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/1897_prisioneiros.jpg"
      t={t}
      dur={T.jornalista - T.numeros}
      zoom={[1.08, 1.0]}
      sepia={0.4}
    />
    <Etiqueta
      texto="MAIS DE 20 MIL MORTOS · AS ESTIMATIVAS VARIAM"
      t={t - 30}
      x={700}
      y={140}
      tam={34}
    />
    <Etiqueta
      texto="FOTO: FLÁVIO DE BARROS, FOTÓGRAFO DO EXÉRCITO"
      t={t - (T.fotografo - T.numeros)}
      x={1260}
      y={940}
      tam={28}
      rot={1.5}
    />
    <Credito texto={C_FB} />
  </AbsoluteFill>
);

const C10Sertoes: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/1902_os_sertoes.jpg"
      t={t}
      dur={T.soQue - T.jornalista}
      x={720}
      y={540}
      w={600}
      h={900}
      rot={-2}
      zoom={[1.0, 1.06]}
      sepia={0.2}
    />
    <Etiqueta
      texto={"EUCLIDES DA CUNHA\nCORRESPONDENTE DE GUERRA"}
      t={t - 10}
      x={1380}
      y={420}
      tam={34}
      rot={1.5}
    />
    <Etiqueta
      texto="OS SERTÕES · 1902"
      t={t - (Tw("sertoes") - T.jornalista)}
      x={1380}
      y={650}
      tam={42}
      rot={-1}
    />
    <Credito texto="Os Sertões, 1ª edição, 1902 · domínio público · Wikimedia Commons" />
  </AbsoluteFill>
);

const C11SoQue: React.FC<C> = ({ t }) => (
  <Titulo t={t} linhas={[["SÓ QUE...", VERMELHO]]} tam={130} />
);

const C12Segunda: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/03_segunda_canudos.jpg"
      t={t}
      dur={T.ate - T.depois}
      zoom={[1.0, 1.14]}
      pan={[-2, 0, 2, -1]}
      sepia={0.1}
    />
    <Etiqueta
      texto="A SEGUNDA CANUDOS"
      t={t - (T.nasce - T.depois)}
      x={480}
      y={140}
      tam={42}
    />
    <Etiqueta
      texto="1897 → 1968"
      t={t - (Tw("sessenta", 1) - T.depois)}
      x={1520}
      y={930}
      tam={40}
      rot={2}
    />
    <Etiqueta
      texto="ILUSTRAÇÃO"
      t={t - 4}
      x={1680}
      y={110}
      tam={24}
      rot={0}
      cor="#d9c9a3"
    />
    <Credito texto={ILUSTRA} />
  </AbsoluteFill>
);

const C13Acude: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/2013_acude.jpg"
      t={t}
      dur={T.familias - T.ate}
      zoom={[1.02, 1.14]}
      sepia={0.3}
    />
    <Etiqueta
      texto="AÇUDE NO RIO VAZA-BARRIS"
      t={t - (Tw("acude", 2) - T.ate)}
      x={520}
      y={140}
      tam={36}
    />
    <Carimbo
      texto={"BARRAGEM DE\nCOCOROBÓ · 1968"}
      t={t - (T.barragem - T.ate)}
      x={1440}
      y={830}
      tam={44}
      rot={-7}
    />
    <Credito texto="Foto: A. Duarte, 2013 · CC BY-SA 2.0 · Wikimedia Commons (o açude hoje)" />
  </AbsoluteFill>
);

const C14Familias: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/04_familias_saindo.png"
      t={t}
      dur={T.agua1 - T.familias}
      zoom={[1.0, 1.1]}
      pan={[0, 0, 2, 0]}
      sepia={0.1}
    />
    <Etiqueta
      texto="ORDEM DE SAIR · 1968"
      t={t - 10}
      x={480}
      y={140}
      tam={40}
    />
    <Etiqueta
      texto="ILUSTRAÇÃO"
      t={t - 4}
      x={1680}
      y={110}
      tam={24}
      rot={0}
      cor="#d9c9a3"
    />
    <Credito texto={ILUSTRA} />
  </AbsoluteFill>
);

const C15Agua: React.FC<C> = ({ t }) => {
  const troca = T.cobreTambem - T.agua1;
  return (
    <AbsoluteFill>
      <Mesa />
      <AbsoluteFill style={{ opacity: 1 - P(t, troca - 6, troca + 8) }}>
        <Foto
          src="canudos/05b_agua_subindo_variacao.jpg"
          t={t + 10}
          dur={troca + 20}
          zoom={[1.0, 1.08]}
          sepia={0.1}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: P(t, troca - 6, troca + 8) }}>
        <Foto
          src="canudos/05_agua_subindo.jpg"
          t={t - troca + 20}
          dur={120}
          zoom={[1.04, 1.12]}
          sepia={0.1}
        />
      </AbsoluteFill>
      <Etiqueta
        texto="A ÁGUA SOBE · 1969"
        t={t - 10}
        x={480}
        y={140}
        tam={40}
      />
      <Etiqueta
        texto="ILUSTRAÇÃO"
        t={t - 4}
        x={1680}
        y={110}
        tam={24}
        rot={0}
        cor="#d9c9a3"
      />
      <Credito texto={ILUSTRA} />
    </AbsoluteFill>
  );
};

const C16Apagada: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/07_igreja_submersa.jpg"
      t={t}
      dur={T.mas - T.apagada}
      zoom={[1.1, 1.0]}
      sepia={0.1}
    />
    <Carimbo
      texto={"APAGADA\nPELA 2ª VEZ"}
      t={t - (T.segundaVez - T.apagada)}
      x={1300}
      y={270}
      tam={72}
      rot={-8}
    />
    <Etiqueta
      texto="ILUSTRAÇÃO"
      t={t - 4}
      x={1680}
      y={110}
      tam={24}
      rot={0}
      cor="#d9c9a3"
    />
    <Credito texto={ILUSTRA} />
  </AbsoluteFill>
);

const C17Seca: React.FC<C> = ({ t }) => {
  const b = T.mas;
  return (
    <AbsoluteFill>
      <Mesa />
      <Foto
        src="canudos/2013_seca.jpg"
        t={t}
        dur={T.treze - b}
        zoom={[1.02, 1.1]}
        pan={[0, 0, 0, 0]}
        sepia={0.25}
      />
      <Etiqueta
        texto="1996 · A SECA BAIXA O AÇUDE"
        t={t - (T.seis1996 - b)}
        x={560}
        y={140}
        tam={36}
      />
      <CirculoTela
        t={t - (T.paredes - b)}
        cx={690}
        cy={640}
        rx={270}
        ry={150}
      />
      <Etiqueta
        texto="IGREJA DA SEGUNDA CANUDOS"
        t={t - (T.igrejaSeg - b)}
        x={690}
        y={860}
        tam={30}
        rot={-1.5}
      />
      <CirculoTela
        t={t - (T.cem - b)}
        cx={1330}
        cy={560}
        rx={190}
        ry={110}
        seed={3}
      />
      <Etiqueta
        texto={"~100 M DALI: A IGREJA\nDE ANTÔNIO CONSELHEIRO"}
        t={t - (T.verdadeira - b)}
        x={1430}
        y={790}
        tam={28}
        rot={1.5}
      />
      <Etiqueta
        texto="FOTO DE 2013 · MARCAS ILUSTRATIVAS"
        t={t - 4}
        x={1600}
        y={110}
        tam={22}
        rot={0}
        cor="#d9c9a3"
      />
      <Credito texto="Foto: Ricardo Delegado, 2013 · CC BY-SA 3.0 · Wikimedia Commons" />
    </AbsoluteFill>
  );
};

const C18Treze: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <Foto
      src="canudos/2013_acude.jpg"
      t={t}
      dur={T.hoje - T.treze}
      zoom={[1.12, 1.02]}
      sepia={0.25}
    />
    <Etiqueta
      texto="2013 · AS RUÍNAS VOLTAM DE NOVO"
      t={t - 10}
      x={600}
      y={140}
      tam={36}
    />
    <Credito texto="Foto: A. Duarte, 2013 · CC BY-SA 2.0 · Wikimedia Commons" />
  </AbsoluteFill>
);

const C19Parque: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <div
      style={{
        position: "absolute",
        left: 260,
        top: 130,
        width: 1400,
        height: 820,
        background: "#e6dcc2",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        transform: "rotate(-0.6deg)",
      }}
    >
      <svg width={1400} height={820}>
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={`v${i}`}
            x1={i * 100}
            y1={0}
            x2={i * 100}
            y2={820}
            stroke="#c3b591"
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={i * 100}
            x2={1400}
            y2={i * 100}
            stroke="#c3b591"
            strokeWidth={1}
          />
        ))}
        <path
          d="M760 160 Q960 120 1080 260 Q1180 420 1040 560 Q880 690 720 600 Q600 520 640 360 Q660 220 760 160 Z"
          fill="#8fa3a6"
          opacity={0.85 * P(t, 10, 40)}
          stroke={TINTA}
          strokeWidth={3}
        />
        {Array.from({ length: 9 }).map((_, i) => (
          <path
            key={i}
            d={`M${180 + i * 38} ${300 + (i % 3) * 120} l24 -10 l10 22 l24 -10`}
            fill="none"
            stroke={TINTA}
            strokeWidth={4}
            opacity={P(t, 50 + i * 4, 60 + i * 4)}
          />
        ))}
      </svg>
    </div>
    <Etiqueta
      texto="AÇUDE (A CIDADE EMBAIXO)"
      t={t - 30}
      x={1200}
      y={760}
      tam={30}
      rot={1.5}
    />
    <Etiqueta
      texto="PARQUE ESTADUAL DE CANUDOS · TRINCHEIRAS"
      t={t - (Tw("trincheiras") - T.hoje)}
      x={620}
      y={260}
      tam={30}
      rot={-1.5}
    />
    <Credito texto="Ilustração: esquema sem escala" />
  </AbsoluteFill>
);

const C20Fim: React.FC<C> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0b0a08" }}>
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 430,
        transform: "translate(-50%,-50%)",
        textAlign: "center",
        fontFamily: JORNAL,
        fontWeight: 900,
      }}
    >
      <div
        style={{
          fontSize: 64,
          color: PAPEL,
          letterSpacing: 4,
          opacity: P(t, 4, 16),
          whiteSpace: "nowrap",
        }}
      >
        APAGADA DUAS VEZES
      </div>
      <div
        style={{
          display: "flex",
          gap: 80,
          justifyContent: "center",
          marginTop: 46,
          fontSize: 92,
          letterSpacing: 3,
        }}
      >
        <span
          style={{
            color: VERMELHO,
            opacity: P(t, T.canhao - T.fim, T.canhao - T.fim + 10),
          }}
        >
          CANHÃO
        </span>
        <span
          style={{
            color: "#8fb3c4",
            opacity: P(t, T.aguaFim - T.fim, T.aguaFim - T.fim + 10),
          }}
        >
          ÁGUA
        </span>
      </div>
      <div
        style={{
          fontFamily: MAQUINA,
          fontSize: 40,
          color: "#e9d9a8",
          marginTop: 60,
          letterSpacing: 4,
          opacity: P(t, T.volta - T.fim - 20, T.volta - T.fim),
        }}
      >
        E TODA SECA, ELA VOLTA.
      </div>
    </div>
  </AbsoluteFill>
);

const C21Cta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Mesa />
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 400,
        transform: "translate(-50%,-50%)",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: 88,
        color: PAPEL,
        textAlign: "center",
        opacity: P(t, 0, 10),
        whiteSpace: "nowrap",
      }}
    >
      VOCÊ CONHECIA ESSA HISTÓRIA?
    </div>
    <Etiqueta
      texto="COMENTA AÍ"
      t={t - 60}
      x={960}
      y={600}
      tam={44}
      rot={-1.5}
    />
    <Etiqueta
      texto="ME SIGA · @HISTORICODEBUSCA"
      t={t - (T.siga - T.cta) + 6}
      x={960}
      y={760}
      tam={44}
      rot={1}
      cor="#e9d9a8"
    />
  </AbsoluteFill>
);

const CENAS: [number, React.FC<C>][] = [
  [0, C0Gancho],
  [T.busca, C1Busca],
  [T.mil1, C2Planta],
  [T.pregador, C3Pregador],
  [T.poucos, C4Arraial],
  [T.governo1, C5Ameaca],
  [T.em1896, C6Expedicoes],
  [T.quarta, C7Quarta],
  [T.setembro, C8Queda],
  [T.numeros, C9Mortos],
  [T.jornalista, C10Sertoes],
  [T.soQue, C11SoQue],
  [T.depois, C12Segunda],
  [T.ate, C13Acude],
  [T.familias, C14Familias],
  [T.agua1, C15Agua],
  [T.apagada, C16Apagada],
  [T.mas, C17Seca],
  [T.treze, C18Treze],
  [T.hoje, C19Parque],
  [T.fim, C20Fim],
  [T.cta, C21Cta],
];

export const VideoCanudos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {CENAS.map(([ini, Cena], i) => {
        const fim =
          i + 1 < CENAS.length ? CENAS[i + 1][0] + 8 : DURACAO_CANUDOS;
        if (frame < ini || frame >= fim) return null;
        const t = frame - ini;
        return (
          <AbsoluteFill key={i} style={{ opacity: i === 0 ? 1 : P(t, 0, 8) }}>
            <Cena t={t} />
          </AbsoluteFill>
        );
      })}
      <Vinheta />
      <Grao />
      <Audio src={staticFile("canudos/narracao.mp3")} />
    </AbsoluteFill>
  );
};

// capa 1280×720
export const CapaCanudos: React.FC = () => (
  <AbsoluteFill style={{ background: MESA }}>
    <Img
      src={staticFile("canudos/07_igreja_submersa.jpg")}
      style={{
        position: "absolute",
        inset: 0,
        width: 1280,
        height: 720,
        objectFit: "cover",
        filter: "sepia(0.2) contrast(1.1) brightness(0.85)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, rgba(11,10,8,0.05) 30%, rgba(11,10,8,0.85) 75%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: 60,
        top: 120,
        width: 600,
        textAlign: "right",
        fontFamily: JORNAL,
        fontWeight: 900,
        color: PAPEL,
        lineHeight: 1.02,
      }}
    >
      <div
        style={{
          fontSize: 40,
          fontFamily: MAQUINA,
          letterSpacing: 3,
          color: "#e9d9a8",
        }}
      >
        BAHIA · 1897–1969
      </div>
      <div style={{ fontSize: 110, marginTop: 16 }}>CANUDOS</div>
      <div style={{ fontSize: 76, color: "#8fb3c4" }}>DEBAIXO</div>
      <div style={{ fontSize: 76, color: "#8fb3c4" }}>D'ÁGUA</div>
    </div>
    <Vinheta />
  </AbsoluteFill>
);
