import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { JORNAL } from "../fonts";
import { cl, ease, P, MAQUINA, Digita } from "../etDossie/Video";
import {
  VERM,
  TINTA,
  CREME,
  PAINEL,
  CLARO,
  SANS,
  FOTO_OK,
  Credito,
  GraoLeve,
  Painel,
  Rotulo,
  Chamada,
  Evidencia,
  Circulo,
  Fonte,
  FimInv,
  Pontos,
  Papel,
  Manchete,
  Ficha,
  Telop,
  CarimboP,
  tremor,
  Impressa,
  FimPap,
} from "./pecas";

// A verdade por trás da Revolta da Vacina (1904).
// Mesmo estilo do Grito: alterna INVESTIGAÇÃO VISUAL e DOSSIÊ PONTILHADO.
// Fotos e charges reais de 1904 (domínio público) + pinturas feitas com IA no OpenArt,
// sempre com o aviso "ilustração feita com IA".
// Narração do ElevenLabs (gancho A), 2 min 22 s. Tempos tirados da transcrição (30 fps).

const T = {
  busca: 404,
  capital: 568,
  governo: 869,
  bota: 1044,
  oswaldo: 1262,
  lei: 1525,
  explodiu: 1871,
  mulheres: 2215,
  revolta: 2444,
  dia14: 2767,
  reacao: 3131,
  balanco: 3346,
  final: 3790,
  cta: 4041,
};

export const DURACAO_VACINA = 4300;

type C = { t: number };
const IMG = (n: string) => "revoltaVacina/" + n;
const ARQ = (n: string) => IMG("arquivo/" + n + ".jpg");
const IA = (n: number) => IMG("ia/" + String(n).padStart(2, "0") + ".jpg");
const SFX = (n: string) => "revoltaVacina/sfx/" + n;

const AVISO_IA = "Ilustração feita com IA (OpenArt)";
const CRED = {
  bondeVirado:
    "Bonde virado na Revolta da Vacina, 1904 · autor desconhecido (domínio público)",
  barricada:
    "Barricada no bairro da Saúde, 1904 · autor desconhecido (domínio público)",
  revolta:
    "Bonde virado, 1904 · Centro Cultural do Ministério da Saúde (domínio público)",
  rodrigues: "Rodrigues Alves, 1903 · A Pátria Brazileira (domínio público)",
  passos:
    "Pereira Passos e Rodrigues Alves · foto de Augusto Malta · Brasiliana Fotográfica (CC0)",
  avenida: "Avenida Central, 1906 · Instituto Moreira Salles (domínio público)",
  oswaldo: "Oswaldo Cruz · Casa de Oswaldo Cruz/Fiocruz (domínio público)",
  guerra:
    'Leonidas Freire · "Guerra Vaccino-Obrigateza!" · O Malho, 29/10/1904 (domínio público)',
  escola:
    "Escola Militar da Praia Vermelha · Instituto Moreira Salles (domínio público)",
  agostini:
    'Angelo Agostini · "Na noite de 14" · O Malho, 26/11/1904 (domínio público)',
};

// selo pequeno de IA no canto da imagem
const SeloIA: React.FC<{
  t: number;
  x: number;
  y: number;
  claro?: boolean;
}> = ({ t, x, y, claro }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 17,
        letterSpacing: 2,
        color: claro ? CLARO : TINTA,
        background: claro ? "rgba(18,20,22,0.7)" : "rgba(255,248,232,0.92)",
        border: claro
          ? "1px solid rgba(232,234,236,0.4)"
          : `2px solid ${TINTA}`,
        padding: "4px 10px",
        opacity: P(t, 6, 14),
        whiteSpace: "nowrap",
      }}
    >
      ILUSTRAÇÃO · IA
    </div>
  );

// imagem de tela cheia com zoom lento
const Tela: React.FC<{
  src: string;
  t: number;
  dur: number;
  zoom?: [number, number];
  foco?: [number, number];
  escuro?: number;
}> = ({ src, t, dur, zoom = [1.02, 1.12], foco = [50, 50], escuro = 0 }) => {
  if (t < 0) return null;
  const z = interpolate(t, [0, dur], zoom, cl);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: P(t, 0, 10) }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${foco[0]}% ${foco[1]}%`,
          transform: `scale(${z})`,
          transformOrigin: `${foco[0]}% ${foco[1]}%`,
          filter: FOTO_OK,
        }}
      />
      {escuro ? (
        <AbsoluteFill style={{ background: `rgba(10,11,12,${escuro})` }} />
      ) : null}
    </AbsoluteFill>
  );
};

// número que conta até o valor
const Contador: React.FC<{
  t: number;
  x: number;
  y: number;
  valor: number;
  prefixo?: string;
  rotulo: string;
}> = ({ t, x, y, valor, prefixo = "", rotulo }) => {
  if (t < 0) return null;
  const n = Math.round(
    valor * interpolate(t, [0, 24], [0, 1], { ...cl, easing: ease }),
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: P(t, 0, 6) }}>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 120,
          lineHeight: 1,
          color: CLARO,
        }}
      >
        {prefixo}
        {n.toLocaleString("pt-BR")}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 30,
          letterSpacing: 4,
          color: VERM,
          fontWeight: 700,
          marginTop: 6,
        }}
      >
        {rotulo}
      </div>
    </div>
  );
};

// caixinha vermelha de etiqueta (lista)
const Etiqueta: React.FC<{
  t: number;
  x: number;
  y: number;
  texto: string;
}> = ({ t, x, y, texto }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        background: VERM,
        color: "#fff",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 40,
        letterSpacing: 3,
        padding: "10px 22px",
        opacity: P(t, 0, 6),
        transform: `translateX(${(1 - P(t, 0, 10)) * 30}px)`,
      }}
    >
      {texto}
    </div>
  );

// =====================================================================
// CENAS
// =====================================================================

// ---------- C0: gancho — pintura do bonde em chamas, depois as fotos reais ----------
const C0Gancho: React.FC<C> = ({ t }) => {
  const fotos = t >= 163;
  const tr = tremor(t, [362]);
  if (!fotos)
    return (
      <AbsoluteFill>
        <Tela src={IA(1)} t={t} dur={170} zoom={[1.0, 1.1]} foco={[30, 55]} />
        <Pontos op={0.55} />
        <Manchete
          texto={"RIO DE JANEIRO\nNOVEMBRO DE 1904"}
          t={t - 14}
          y={90}
          tam={96}
          cor={CREME}
        />
        <Telop
          t={t - 128}
          x={96}
          y={330}
          antes={"virou "}
          chave={"CAMPO DE BATALHA"}
        />
        <SeloIA t={t} x={1700} y={40} claro />
        <GraoLeve forca={0.06} />
        <Credito texto={AVISO_IA} claro />
      </AbsoluteFill>
    );
  const f = t - 163;
  return (
    <AbsoluteFill style={{ transform: `translateX(${tr}px)` }}>
      <Papel />
      <Impressa
        src={ARQ("bonde_virado")}
        t={f}
        x={110}
        y={150}
        w={860}
        h={484}
        rot={-2.5}
      />
      <Telop t={f - 4} x={130} y={690} antes={"bondes "} chave={"QUEIMADOS"} />
      <Impressa
        src={ARQ("barricada")}
        t={f - 45}
        x={1010}
        y={190}
        w={800}
        h={549}
        rot={2.5}
      />
      <Telop
        t={f - 77}
        x={1040}
        y={790}
        antes={"ruas com "}
        chave={"BARRICADAS"}
      />
      <Ficha texto={"TIROS."} t={f - 111} x={140} y={790} tam={44} />
      <CarimboP
        texto={"POR CAUSA DE UMA VACINA"}
        t={t - 362}
        x={960}
        y={950}
        tam={78}
        rot={-4}
      />
      <FimPap credito={f < 45 ? CRED.bondeVirado : CRED.barricada} />
    </AbsoluteFill>
  );
};

// ---------- C1: barra de busca ----------
const C1Busca: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Ficha
      texto={"no meu histórico de busca de hoje:"}
      t={t}
      x={260}
      y={330}
      tam={34}
    />
    <div
      style={{
        position: "absolute",
        left: 260,
        right: 260,
        top: 410,
        height: 120,
        background: "#fff8e8",
        border: `5px solid ${TINTA}`,
        boxShadow: `10px 10px 0 ${TINTA}`,
        opacity: P(t, 0, 8),
        transform: `scale(${0.94 + 0.06 * P(t, 0, 12)})`,
        display: "flex",
        alignItems: "center",
        paddingLeft: 50,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 46,
        color: TINTA,
      }}
    >
      <span style={{ marginRight: 26, fontSize: 44 }}>🔍</span>
      <Digita
        texto={"a verdade por trás da revolta da vacina"}
        t={t - 62}
        vel={1.5}
        cursor
      />
    </div>
    <FimPap />
  </AbsoluteFill>
);

// ---------- C2: a capital doente (investigação) ----------
const C2Capital: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Rotulo texto={"RIO DE JANEIRO · 1904"} t={t} x={100} y={110} />
    <Evidencia
      src={IA(45)}
      t={t}
      x={100}
      y={160}
      w={1060}
      h={596}
      zoom={[1, 1.08]}
      dur={300}
    />
    <SeloIA t={t} x={1020} y={176} claro />
    <Chamada
      texto={"CAPITAL\nDO BRASIL"}
      t={t - 75}
      x={1230}
      y={170}
      tam={70}
      w={620}
    />
    <Chamada
      texto={"UMA CIDADE\nDOENTE"}
      t={t - 140}
      x={1230}
      y={360}
      tam={70}
      w={620}
      cor={VERM}
    />
    <Etiqueta t={t - 177} x={1230} y={580} texto={"FEBRE AMARELA"} />
    <Etiqueta t={t - 216} x={1230} y={670} texto={"PESTE"} />
    <Etiqueta t={t - 234} x={1230} y={760} texto={"VARÍOLA"} />
    <Rotulo
      texto={"MATAVAM TODOS OS ANOS"}
      t={t - 262}
      x={1232}
      y={862}
      cor={CLARO}
      tam={26}
    />
    <FimInv credito={AVISO_IA} />
  </AbsoluteFill>
);

// ---------- C3: o presidente e o prefeito (pontilhado) ----------
const C3Governo: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Impressa
      src={ARQ("rodrigues_alves")}
      t={t - 8}
      x={140}
      y={130}
      w={540}
      h={610}
      rot={-3}
      foco={[50, 30]}
    />
    <Ficha texto={"RODRIGUES ALVES · PRESIDENTE"} t={t - 20} x={140} y={790} />
    <Manchete
      texto={"MUDAR A CARA\nDA CIDADE"}
      t={t - 70}
      x={780}
      y={120}
      tam={96}
    />
    <Impressa
      src={ARQ("passos_alves")}
      t={t - 131}
      x={800}
      y={420}
      w={820}
      h={516}
      rot={2}
    />
    <Ficha
      texto={"O PREFEITO PEREIRA PASSOS"}
      t={t - 140}
      x={810}
      y={980}
      tam={26}
    />
    <FimPap credito={t < 131 ? CRED.rodrigues : CRED.passos} />
  </AbsoluteFill>
);

// ---------- C4: o bota-abaixo (investigação) ----------
const C4Bota: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Rotulo texto={"CORTIÇOS DO CENTRO"} t={t} x={80} y={120} />
    <Evidencia src={IA(5)} t={t} x={80} y={165} w={900} h={506} />
    <Evidencia
      src={IA(7)}
      t={t - 36}
      x={80}
      y={165}
      w={900}
      h={506}
      zoom={[1.04, 1.1]}
    />
    <SeloIA t={t} x={840} y={180} claro />
    <Chamada
      texto={"DERRUBAR\nCORTIÇOS"}
      t={t - 8}
      x={1040}
      y={150}
      tam={66}
      w={800}
    />
    <Evidencia
      src={ARQ("avenida_central")}
      t={t - 75}
      x={1040}
      y={400}
      w={780}
      h={480}
      foco={[50, 60]}
      rotulo={"PARA ABRIR AVENIDAS · 1906"}
    />
    <Chamada
      texto={"E muita gente pobre\nperdeu onde morar."}
      t={t - 133}
      x={80}
      y={730}
      tam={52}
      w={900}
      cor={VERM}
    />
    <FimInv credito={t < 75 ? AVISO_IA : `${AVISO_IA} · ${CRED.avenida}`} />
  </AbsoluteFill>
);

// ---------- C5: Oswaldo Cruz e as brigadas (pontilhado) ----------
const C5Oswaldo: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Impressa
      src={ARQ("oswaldo")}
      t={t - 30}
      x={130}
      y={110}
      w={560}
      h={720}
      rot={-2}
      foco={[50, 35]}
    />
    <Ficha texto={"OSWALDO CRUZ · SAÚDE PÚBLICA"} t={t - 44} x={140} y={880} />
    <Impressa
      src={IA(13)}
      t={t - 131}
      x={800}
      y={200}
      w={980}
      h={551}
      rot={2}
    />
    <SeloIA t={t - 131} x={1610} y={226} />
    <Telop
      t={t - 150}
      x={820}
      y={820}
      antes={"equipes "}
      chave={"DENTRO DAS CASAS"}
    />
    <Telop
      t={t - 210}
      x={860}
      y={930}
      antes={"caçando "}
      chave={"MOSQUITOS E RATOS"}
      tam={38}
    />
    <FimPap
      credito={t < 131 ? CRED.oswaldo : `${CRED.oswaldo} · ${AVISO_IA}`}
    />
  </AbsoluteFill>
);

// ---------- C6: a lei (investigação) ----------
const C6Lei: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Rotulo
      texto={"LEI Nº 1.261 · 31 DE OUTUBRO DE 1904"}
      t={t - 20}
      x={100}
      y={110}
      cor={CLARO}
    />
    <Evidencia
      src={IA(43)}
      t={t}
      x={100}
      y={160}
      w={1000}
      h={562}
      zoom={[1, 1.1]}
      dur={340}
    />
    <SeloIA t={t} x={960} y={176} claro />
    <Chamada
      texto={"A VACINA CONTRA\nA VARÍOLA"}
      t={t - 142}
      x={1170}
      y={190}
      tam={62}
      w={700}
    />
    <Chamada
      texto={"VIROU\nOBRIGATÓRIA"}
      t={t - 212}
      x={1170}
      y={360}
      tam={80}
      w={700}
      cor={VERM}
    />
    <Fonte
      t={t - 253}
      x={1170}
      y={600}
      w={660}
      nome={"QUEM NÃO SE VACINASSE"}
      frase={"podia levar multa."}
      grifo={58}
      destaque
    />
    <Circulo t={t - 212} cx={600} cy={440} rx={330} ry={200} />
    <FimInv credito={AVISO_IA} />
  </AbsoluteFill>
);

// ---------- C7: a cidade explodiu, os boatos (pontilhado) ----------
const C7Explodiu: React.FC<C> = ({ t }) => {
  const tr = tremor(t, [302]);
  return (
    <AbsoluteFill style={{ transform: `translateX(${tr}px)` }}>
      <Papel />
      <Manchete texto={"A CIDADE\nEXPLODIU"} t={t - 6} y={80} tam={110} />
      <Impressa
        src={ARQ("charge_guerra")}
        t={t}
        x={860}
        y={110}
        w={960}
        h={674}
        rot={2}
      />
      <Ficha
        texto={"CHARGE · O MALHO, OUTUBRO DE 1904"}
        t={t - 20}
        x={880}
        y={820}
        tam={24}
      />
      <Impressa
        src={IA(17)}
        t={t - 147}
        x={110}
        y={390}
        w={720}
        h={405}
        rot={-3}
      />
      <SeloIA t={t - 147} x={670} y={410} />
      <Telop
        t={t - 220}
        x={120}
        y={860}
        antes={"boato: vacina feita de "}
        chave={"VACA"}
        tam={38}
      />
      <CarimboP
        texto={"CARA DE BOI?"}
        t={t - 302}
        x={1360}
        y={930}
        tam={78}
        rot={-5}
      />
      <FimPap
        credito={t < 147 ? CRED.guerra : `${CRED.guerra} · ${AVISO_IA}`}
      />
    </AbsoluteFill>
  );
};

// ---------- C8: agentes dentro de casa (investigação) ----------
const C8Mulheres: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Evidencia
      src={IA(19)}
      t={t}
      x={90}
      y={150}
      w={880}
      h={495}
      foco={[45, 45]}
    />
    <SeloIA t={t} x={830} y={166} claro />
    <Chamada
      texto={"AGENTES DO GOVERNO\nENTRANDO EM CASA"}
      t={t - 88}
      x={1030}
      y={170}
      tam={54}
      w={840}
    />
    <Evidencia
      src={IA(15)}
      t={t - 149}
      x={1030}
      y={430}
      w={800}
      h={450}
      foco={[40, 50]}
    />
    <SeloIA t={t - 149} x={1690} y={446} claro />
    <Chamada
      texto={"e tocando no braço\ndas mulheres da família"}
      t={t - 149}
      x={90}
      y={700}
      tam={50}
      w={900}
      cor={VERM}
    />
    <FimInv credito={AVISO_IA} />
  </AbsoluteFill>
);

// ---------- C9: 10 de novembro (pontilhado) ----------
const C9Revolta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Manchete texto={"10 DE NOVEMBRO"} t={t - 8} y={70} tam={120} />
    <Ficha texto={"A REVOLTA COMEÇA"} t={t - 56} x={96} y={210} tam={32} />
    <Impressa
      src={ARQ("revolta")}
      t={t - 104}
      x={110}
      y={290}
      w={660}
      h={495}
      rot={-3}
    />
    <Telop
      t={t - 120}
      x={120}
      y={850}
      antes={"bondes "}
      chave={"VIRADOS E INCENDIADOS"}
      tam={38}
    />
    <Impressa
      src={IA(25)}
      t={t - 186}
      x={880}
      y={190}
      w={900}
      h={506}
      rot={2}
    />
    <SeloIA t={t - 186} x={1610} y={214} />
    <Ficha texto={"LAMPIÕES QUEBRADOS"} t={t - 196} x={900} y={740} tam={30} />
    <Impressa
      src={IA(3)}
      t={t - 234}
      x={1080}
      y={640}
      w={680}
      h={382}
      rot={-2}
    />
    <Telop
      t={t - 250}
      x={880}
      y={960}
      antes={"ruas fechadas com "}
      chave={"PEDRAS"}
      tam={34}
    />
    <FimPap
      credito={t < 186 ? CRED.revolta : `${CRED.revolta} · ${AVISO_IA}`}
    />
  </AbsoluteFill>
);

// ---------- C10: 14 de novembro, a Escola Militar (investigação) ----------
const C10Dia14: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Rotulo
      texto={"14 DE NOVEMBRO DE 1904"}
      t={t - 8}
      x={100}
      y={62}
      cor={CLARO}
    />
    <Chamada
      texto={"A COISA FICOU\nMAIS SÉRIA"}
      t={t - 37}
      x={1180}
      y={160}
      tam={62}
      w={680}
    />
    <Evidencia
      src={ARQ("escola_militar")}
      t={t - 90}
      x={100}
      y={160}
      w={1020}
      h={575}
      zoom={[1, 1.07]}
      rotulo={"ESCOLA MILITAR DA PRAIA VERMELHA"}
    />
    <Evidencia src={IA(29)} t={t - 177} x={1180} y={420} w={640} h={360} />
    <SeloIA t={t - 177} x={1680} y={436} claro />
    <Rotulo
      texto={"OS ALUNOS SE REBELAM"}
      t={t - 177}
      x={1180}
      y={800}
      cor={CLARO}
      tam={24}
    />
    <Chamada
      texto={"Por trás da vacina: gente querendo\nderrubar o presidente."}
      t={t - 234}
      x={100}
      y={790}
      tam={50}
      w={1100}
      cor={VERM}
    />
    <FimInv credito={t < 177 ? CRED.escola : `${CRED.escola} · ${AVISO_IA}`} />
  </AbsoluteFill>
);

// ---------- C11: o governo reage (pontilhado) ----------
const C11Reacao: React.FC<C> = ({ t }) => {
  const tr = tremor(t, [49, 131]);
  return (
    <AbsoluteFill style={{ transform: `translateX(${tr}px)` }}>
      <Papel />
      <Manchete texto={"O GOVERNO\nREAGIU"} t={t - 4} y={90} tam={110} />
      <Impressa src={IA(27)} t={t} x={860} y={120} w={940} h={528} rot={2} />
      <SeloIA t={t} x={1630} y={146} />
      <Impressa
        src={ARQ("charge_agostini")}
        t={t - 20}
        x={150}
        y={420}
        w={560}
        h={409}
        rot={-3}
      />
      <CarimboP
        texto={"ESTADO DE SÍTIO"}
        t={t - 49}
        x={1320}
        y={740}
        tam={78}
        rot={-6}
      />
      <Ficha texto={"16 DE NOVEMBRO"} t={t - 112} x={160} y={900} tam={34} />
      <CarimboP
        texto={"VACINA SUSPENSA"}
        t={t - 131}
        x={1320}
        y={930}
        tam={74}
        rot={4}
      />
      <FimPap credito={`${AVISO_IA} · ${CRED.agostini}`} />
    </AbsoluteFill>
  );
};

// ---------- C12: o balanço e o Acre (investigação) ----------
const C12Balanco: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Rotulo texto={"BALANÇO OFICIAL"} t={t - 18} x={100} y={120} cor={CLARO} />
    <Contador t={t - 60} x={100} y={180} valor={30} rotulo={"MORTOS"} />
    <Contador t={t - 101} x={100} y={390} valor={110} rotulo={"FERIDOS"} />
    <Contador
      t={t - 157}
      x={100}
      y={600}
      valor={1000}
      prefixo={"quase "}
      rotulo={"PRESOS"}
    />
    <Rotulo
      texto={"OS NÚMEROS VARIAM CONFORME A FONTE"}
      t={t - 200}
      x={102}
      y={830}
      tam={20}
    />
    <Evidencia src={IA(33)} t={t - 255} x={940} y={170} w={880} h={495} />
    <Evidencia
      src={IA(35)}
      t={t - 315}
      x={940}
      y={170}
      w={880}
      h={495}
      zoom={[1, 1.1]}
    />
    <SeloIA t={t - 255} x={1680} y={186} claro />
    <Chamada
      texto={"Centenas mandadas\npara o Acre"}
      t={t - 255}
      x={940}
      y={710}
      tam={58}
      w={880}
      cor={VERM}
    />
    <Rotulo
      texto={"NO MEIO DA FLORESTA, DO OUTRO LADO DO PAÍS"}
      t={t - 353}
      x={942}
      y={870}
      cor={CLARO}
      tam={22}
    />
    <FimInv credito={t >= 255 ? AVISO_IA : undefined} />
  </AbsoluteFill>
);

// ---------- C13: a frase final ----------
const C13Final: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Painel />
    <Tela src={IA(39)} t={t} dur={260} zoom={[1.05, 1.12]} escuro={0.72} />
    <Chamada
      texto={"A revolta não foi só contra a vacina."}
      t={t - 39}
      centro
      x={0}
      y={360}
      tam={70}
    />
    <Chamada
      texto={"Foi contra o jeito como ela chegou:\nà força."}
      t={t - 133}
      centro
      x={0}
      y={500}
      tam={78}
      cor={VERM}
    />
    <FimInv credito={AVISO_IA} />
  </AbsoluteFill>
);

// ---------- C14: CTA (pontilhado) ----------
const C14Cta: React.FC<C> = ({ t }) => (
  <AbsoluteFill>
    <Papel />
    <Manchete
      texto={"E VOCÊ, JÁ CONHECIA\nESSA HISTÓRIA?"}
      t={t}
      y={250}
      tam={100}
      centro
    />
    {t >= 76 ? (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 560,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: MAQUINA,
            fontWeight: 700,
            fontSize: 44,
            background: "#f2c230",
            border: `4px solid ${TINTA}`,
            boxShadow: `6px 6px 0 ${TINTA}`,
            padding: "10px 28px",
            opacity: P(t, 76, 82),
          }}
        >
          COMENTA AÍ
        </div>
      </div>
    ) : null}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 690,
        textAlign: "center",
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 36,
        color: TINTA,
        opacity: P(t, 94, 108),
      }}
    >
      <Digita texto={"se inscreve: @historicodebusca"} t={t - 94} vel={1.2} />
    </div>
    <FimPap />
  </AbsoluteFill>
);

const CENAS: [number, React.FC<C>][] = [
  [0, C0Gancho],
  [T.busca, C1Busca],
  [T.capital, C2Capital],
  [T.governo, C3Governo],
  [T.bota, C4Bota],
  [T.oswaldo, C5Oswaldo],
  [T.lei, C6Lei],
  [T.explodiu, C7Explodiu],
  [T.mulheres, C8Mulheres],
  [T.revolta, C9Revolta],
  [T.dia14, C10Dia14],
  [T.reacao, C11Reacao],
  [T.balanco, C12Balanco],
  [T.final, C13Final],
  [T.cta, C14Cta],
];

// ---------- efeitos sonoros (todos baixos, sem trilha) ----------
const EFEITOS: [number, string, number][] = [
  [0, "whoosh-slow-soft.wav", 0.3],
  [14, "papel.mp3", 0.22],
  [128, "click-button-soft.wav", 0.25],
  [163, "impact-deep-soft.wav", 0.3],
  [167, "foley-paper-slide.wav", 0.3],
  [208, "foley-paper-slide.wav", 0.28],
  [274, "boom-hit-soft.wav", 0.3],
  [362, "carimbo.mp3", 0.5],
  [T.busca, "whoosh-medium-soft.wav", 0.28],
  [T.busca + 62, "keyboard-typing-quick-short.wav", 0.18],
  [T.capital, "whoosh-medium-soft.wav", 0.28],
  [T.capital + 177, "click-button-soft.wav", 0.25],
  [T.capital + 216, "click-button-soft.wav", 0.25],
  [T.capital + 234, "click-button-soft.wav", 0.25],
  [T.governo, "props-page-turn.wav", 0.32],
  [T.governo + 8, "foley-paper-slide.wav", 0.28],
  [T.governo + 131, "foley-paper-slide.wav", 0.28],
  [T.bota, "whoosh-medium-soft.wav", 0.28],
  [T.bota + 36, "boom-hit-soft.wav", 0.25],
  [T.bota + 75, "click-button-soft.wav", 0.22],
  [T.oswaldo, "props-page-turn.wav", 0.32],
  [T.oswaldo + 30, "foley-paper-slide.wav", 0.28],
  [T.oswaldo + 131, "foley-paper-slide.wav", 0.28],
  [T.lei, "whoosh-slow-soft.wav", 0.3],
  [T.lei + 212, "boom-hit-soft.wav", 0.3],
  [T.explodiu, "impact-deep-soft.wav", 0.35],
  [T.explodiu + 147, "foley-paper-slide.wav", 0.28],
  [T.explodiu + 302, "carimbo.mp3", 0.5],
  [T.mulheres, "whoosh-slow-soft.wav", 0.28],
  [T.mulheres + 149, "click-button-soft.wav", 0.22],
  [T.revolta, "props-page-turn.wav", 0.32],
  [T.revolta + 104, "foley-paper-slide.wav", 0.28],
  [T.revolta + 186, "foley-paper-slide.wav", 0.28],
  [T.revolta + 234, "foley-paper-slide.wav", 0.25],
  [T.dia14, "whoosh-medium-soft.wav", 0.28],
  [T.dia14 + 90, "click-button-soft.wav", 0.22],
  [T.dia14 + 234, "boom-hit-soft.wav", 0.3],
  [T.reacao, "props-page-turn.wav", 0.32],
  [T.reacao + 49, "carimbo.mp3", 0.5],
  [T.reacao + 131, "carimbo.mp3", 0.5],
  [T.balanco, "whoosh-medium-soft.wav", 0.28],
  [T.balanco + 60, "click-button-soft.wav", 0.25],
  [T.balanco + 101, "click-button-soft.wav", 0.25],
  [T.balanco + 157, "click-button-soft.wav", 0.25],
  [T.balanco + 255, "whoosh-slow-soft.wav", 0.25],
  [T.final, "boom-hit-soft.wav", 0.32],
  [T.final + 133, "impact-deep-soft.wav", 0.3],
  [T.cta, "whoosh-medium-soft.wav", 0.25],
];

const TRANS = 12;

export const VideoRevoltaVacina: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = CENAS.reduce((acc, [ini], i) => (frame >= ini ? i : acc), 0);
  const [ini, Comp] = CENAS[idx];
  const tt = frame - ini;
  const emTransicao = idx > 0 && tt < TRANS;
  const [iniAnt, Ant] = emTransicao ? CENAS[idx - 1] : [0, null];
  const p = interpolate(tt, [0, TRANS], [0, 1], { ...cl, easing: ease });
  return (
    <AbsoluteFill style={{ background: PAINEL }}>
      {emTransicao && Ant ? (
        <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * p})` }}>
          <Ant t={frame - iniAnt} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill
        style={{
          opacity: emTransicao ? p : 1,
          transform: emTransicao ? `scale(${1.03 - 0.03 * p})` : undefined,
        }}
      >
        <Comp t={tt} />
      </AbsoluteFill>
      <Audio src={staticFile(IMG("narracao.mp3"))} />
      {EFEITOS.map(([f, arq, vol], i) => (
        <Sequence key={i} from={f} durationInFrames={180} layout="none">
          <Audio src={staticFile(SFX(arq))} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------- capa ----------
export const CapaRevoltaVacina: React.FC = () => (
  <AbsoluteFill style={{ background: CREME }}>
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(IA(1))}
        style={{
          position: "absolute",
          left: 420,
          top: 0,
          width: 1424 * 0.9,
          height: 800 * 0.9,
          filter: FOTO_OK,
        }}
      />
    </AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 620,
        background: CREME,
        borderRight: `6px solid ${TINTA}`,
      }}
    >
      <Pontos mascara="linear-gradient(0deg, black 0%, transparent 60%)" />
    </div>
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 60,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: 24,
        color: TINTA,
        letterSpacing: 2,
      }}
    >
      CASO Nº 1904
    </div>
    <div style={{ position: "absolute", left: 48, top: 110 }}>
      {[VERM, TINTA].map((c, i) => (
        <div
          key={i}
          style={{
            position: i ? "relative" : "absolute",
            left: i ? 0 : 6,
            top: i ? 0 : 5,
            fontFamily: JORNAL,
            fontWeight: 900,
            fontSize: 70,
            lineHeight: 1.02,
            color: c,
            whiteSpace: "pre",
          }}
        >
          {"A VERDADE\nPOR TRÁS DA\nREVOLTA DA\nVACINA"}
        </div>
      ))}
    </div>
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 560,
        transform: "translate(-50%,-50%) rotate(-7deg)",
        border: `9px double ${VERM}`,
        borderRadius: 14,
        padding: "6px 28px",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: 62,
        color: VERM,
        background: "rgba(243,236,218,0.9)",
        whiteSpace: "nowrap",
      }}
    >
      GUERRA NO RIO
    </div>
    <div
      style={{
        position: "absolute",
        right: 16,
        bottom: 12,
        fontFamily: SANS,
        fontSize: 15,
        color: "rgba(255,255,255,0.75)",
        background: "rgba(0,0,0,0.45)",
        padding: "3px 8px",
      }}
    >
      ilustração feita com IA
    </div>
  </AbsoluteFill>
);
