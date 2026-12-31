// Short "7 sinais de golpe de calor em você" (31/12/2026) — HUD Neon com cenas 3D em three.js, narração Juliana.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";
import { it, OUT, P, rgba } from "../lib";
import { CabecalhoHud12, COR12, EtiquetaHud12, FinaisPadrao12, frasesHud12, LegendaHud12, TransicaoScan12, VarianteHud12 } from "../modelo12/kit";
import FALA from "./fala.json";
import { C, criar, DUR, H, I, Modelos, Mundo, PESSOAS, q, tela, V, W } from "./mundo";

export { DUR };
let cache: Promise<Modelos> | null = null;
const carregar = () => (cache ??= Promise.all((["cerebro", "cabeca", "corpo"] as const).map(async (n) => [n, await (await fetch(staticFile(`anestesiaShort/${n}.bin`))).arrayBuffer()])).then((x) => Object.fromEntries(x) as Modelos));
export const Tela3D: React.FC<{ f: number }> = ({ f }) => {
  const ref = React.useRef<HTMLCanvasElement>(null); const mundo = React.useRef<Mundo | null>(null);
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender("mundo 3D", { timeoutInMilliseconds: 120000 }));
  React.useEffect(() => { let vivo = true; carregar().then((m) => { if (!vivo || !ref.current) return; mundo.current = criar(ref.current, m); setOk(true); }).catch((e) => cancelRender(e)); return () => { vivo = false; mundo.current?.dispose(); }; }, []);
  React.useLayoutEffect(() => { if (ok && mundo.current) { mundo.current.render(f); continueRender(h); } }, [f, ok, h]);
  return <canvas ref={ref} width={W} height={H} style={{ width: W, height: H, position: "absolute" }} />;
};

const FR = frasesHud12(FALA.fala, I.siga - 6, 3);
const CHAVES = ["7", "golpe", "calor", "casa", "controle", "alta", "cabeça", "tontura", "enjoo", "acelerado", "estranha", "confusão", "risco", "idosos", "crianças", "gestantes", "diabetes", "rim", "coração", "lítio", "desidratar", "nunca", "192", "samu", "fresco", "roupa", "fresca", "não", "água", "álcool", "quente", "idosa"];
const corDe = (v: VarianteHud12) => ({ cheia: COR12.NEON, neon: COR12.NEON, ciano: COR12.CIANO, ouro: COR12.OURO, verm: COR12.VERM })[v];
// etiqueta presa a um ponto do mundo 3D, com linha
const Preso: React.FC<{ f: number; at: number; ate: number; p: THREE.Vector3; dx: number; dy: number; texto: string; v: VarianteHud12; size?: number }> = ({ f, at, ate, p, dx, dy, texto, v, size = 40 }) => {
  if (f < at || f > ate) return null; const t = tela(f, p), k = it(f, at, at + 9, 0, 1, OUT) * (1 - P(f, ate - 6, ate)), cor = corDe(v), x = t.x + dx, y = t.y + dy;
  return (<><svg width={W} height={H} style={{ position: "absolute", opacity: k }}><line x1={t.x} y1={t.y} x2={t.x + (x - t.x) * k} y2={t.y + (y - t.y) * k} stroke={cor} strokeWidth={3} /><circle cx={t.x} cy={t.y} r={7} fill={cor} /></svg><EtiquetaHud12 f={f} at={at + 3} ate={ate} x={x} y={y} texto={texto} variante={v} size={size} /></>);
};
const SINAIS: [string, number, VarianteHud12][] = [["CORPO MUITO QUENTE", C.corpo + 20, "verm"], ["DOR DE CABEÇA", C.cabeca + 3, "verm"], ["TONTURA", C.tonto + 3, "ouro"], ["ENJOO", C.enjoo + 3, "neon"], ["PULSO ACELERADO", C.pulso + 3, "verm"], ["VISÃO ESTRANHA", C.visao + 3, "ciano"], ["CONFUSÃO MENTAL", C.confusao + 3, "verm"]];
// contador dos 7 sinais: número grande, nome e 7 barrinhas
const Sinais: React.FC<{ f: number }> = ({ f }) => {
  if (f < SINAIS[0][1] - 4 || f >= C.risco) return null; const n = SINAIS.filter((s) => s[1] <= f).length, i = Math.max(0, n - 1), [nome, at, v] = SINAIS[i], cor = corDe(v), k = it(f, at, at + 9, 0, 1, OUT), sai = 1 - P(f, C.risco - 5, C.risco);
  return (<div style={{ position: "absolute", top: 172, left: 0, right: 0, opacity: sai, fontFamily: SANS }}>
    <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>{SINAIS.map((s, j) => <div key={j} style={{ width: 92, height: 12, borderRadius: 6, background: j < n ? corDe(s[2]) : rgba(COR12.CIANO, 0.2), boxShadow: j < n ? `0 0 18px ${corDe(s[2])}` : "none" }} />)}</div>
    <div style={{ marginTop: 26, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: k, transform: `scale(${0.86 + 0.14 * k})` }}>
      <div style={{ width: 104, height: 104, borderRadius: 26, background: cor, color: COR12.BG0, fontWeight: 900, fontSize: 76, lineHeight: "104px", textAlign: "center", boxShadow: `0 0 40px ${rgba(cor, 0.5)}` }}>{i + 1}</div>
      <div style={{ fontWeight: 900, fontSize: 66, letterSpacing: -1.5, color: COR12.BRANCO, textShadow: "0 6px 26px rgba(0,0,0,.8)" }}>{nome}</div>
    </div></div>);
};
// traçado do pulso
const Pulso: React.FC<{ f: number }> = ({ f }) => {
  if (f < C.pulso || f >= C.visao) return null; const u = f - C.pulso, L = 270, pts: string[] = [];
  for (let x = 0; x <= W; x += 5) { const t = (((x + u * 26) % L) + L) % L, s = t < 100 ? 0 : t < 112 ? -(t - 100) * 1.6 : t < 132 ? -20 + (t - 112) * 9 : t < 152 ? 160 - (t - 132) * 11.5 : t < 168 ? -70 + (t - 152) * 4.4 : 0; pts.push(`${x},${1085 - s}`); }
  return <svg width={W} height={H} style={{ position: "absolute", opacity: Math.min(P(f, C.pulso, C.pulso + 8), 1 - P(f, C.visao - 5, C.visao)) }}><polyline points={pts.join(" ")} fill="none" stroke={COR12.VERM} strokeWidth={7} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 14px ${COR12.VERM})` }} /></svg>;
};

export const VideoCalorHud: React.FC = () => {
  const f = useCurrentFrame();
  // rótulo principal, sempre no mesmo lugar
  const T = (at: number, ate: number, texto: string, variante: VarianteHud12, size = 54, y = 262) => <EtiquetaHud12 f={f} at={at} ate={ate} x={540} y={y} texto={texto} variante={variante} size={size} />;
  const g = 1 - P(f, C.casa - 6, C.casa);
  return (
    <AbsoluteFill style={{ background: COR12.BG0 }}>
      <Tela3D f={f} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,16,21,.6) 0%, transparent 18%, transparent 56%, rgba(3,16,21,.6) 82%, rgba(3,16,21,.9) 100%)" }} />
      <Pulso f={f} />
      {f < C.casa && (
        <div style={{ position: "absolute", top: 165, left: 40, right: 40, textAlign: "center", fontFamily: SANS, fontWeight: 900, lineHeight: 1, opacity: g, textShadow: "0 6px 30px rgba(0,0,0,.8)" }}>
          <div style={{ fontSize: 168, letterSpacing: -6, color: COR12.VERM, transform: `scale(${1 + 0.03 * Math.sin(f / 5)})` }}>7 SINAIS</div>
          <div style={{ fontSize: 80, letterSpacing: -2.5, color: COR12.BRANCO, marginTop: 14 }}>DE GOLPE DE CALOR</div>
        </div>)}
      {T(q("dentro"), q("sem", q("casa")) - 2, "ATÉ DENTRO DE CASA", "verm")}
      {T(q("sem", q("casa")), C.termo - 1, "SEM SOL DIRETO", "ouro", 58)}
      {T(q("perdendo"), C.corpo - 1, "TEMPERATURA SEM CONTROLE", "verm", 48)}
      {f >= C.corpo && f < C.cabeca && <CabecalhoHud12 f={f} at={C.corpo + 2} ate={SINAIS[0][1] - 1} texto="escaneando o corpo" />}
      <Sinais f={f} />
      {T(q("mais", C.risco), C.doenca - 1, "QUEM CORRE MAIS RISCO", "ouro", 52)}
      <Preso f={f} at={q("idosos")} ate={C.doenca - 1} p={V(PESSOAS.idoso.x, 1.5, 0)} dx={0} dy={-80} texto="IDOSOS" v="ouro" size={38} />
      <Preso f={f} at={q("crianças")} ate={C.doenca - 1} p={V(0, 0.55, 0.5)} dx={0} dy={-90} texto="CRIANÇAS" v="ouro" size={38} />
      <Preso f={f} at={q("gestantes")} ate={C.doenca - 1} p={V(PESSOAS.gestante.x, 1.45, 0)} dx={-25} dy={-80} texto="GESTANTES" v="ouro" size={38} />
      {T(C.doenca + 6, C.remedios - 1, "E QUEM TEM...", "ouro", 50)}
      <Preso f={f} at={q("diabetes")} ate={C.remedios - 1} p={V(-0.02, 0.62, 0.12)} dx={-330} dy={130} texto="DIABETES" v="neon" />
      <Preso f={f} at={q("pressão")} ate={C.remedios - 1} p={V(-0.4, 1.0, 0.02)} dx={-150} dy={-190} texto="PRESSÃO ALTA" v="ciano" />
      <Preso f={f} at={q("rim")} ate={C.remedios - 1} p={V(0.17, 0.5, 0.06)} dx={310} dy={120} texto="RIM" v="ouro" />
      <Preso f={f} at={q("rim") + 9} ate={C.remedios - 1} p={V(0.1, 1.02, 0.16)} dx={270} dy={-210} texto="CORAÇÃO" v="verm" />
      {T(q("remédios"), C.litio - 1, "ALGUNS REMÉDIOS PEDEM CUIDADO", "ouro", 42)}
      {T(q("lítio"), q("mais", C.litio) - 1, "LÍTIO", "ouro", 72)}
      {T(q("mais", C.litio), q("se", C.litio) - 1, "MAIS RISCO DE INTOXICAÇÃO", "verm", 48)}
      {T(q("se", C.litio), C.nunca - 1, "SE VOCÊ DESIDRATAR", "verm", 54)}
      {T(C.nunca + 3, C.alerta - 1, "NÃO PARE POR CONTA PRÓPRIA", "cheia", 50)}
      {T(q("confusão", C.alerta), q("desmaio") - 1, "CONFUSÃO", "verm", 64)}
      {T(q("desmaio"), q("convulsão") - 1, "DESMAIO", "verm", 64)}
      {T(q("convulsão"), C.samu - 1, "CONVULSÃO", "verm", 64)}
      {T(C.samu + 4, C.socorro - 1, "LIGUE PARA O SAMU", "cheia", 58)}
      {T(q("enquanto") + 2, q("lugar") - 3, "ENQUANTO ESPERA", "ciano", 48)}
      {T(q("lugar") - 1, q("tire") - 1, "1 · LUGAR FRESCO", "cheia", 58)}
      {T(q("tire") + 1, q("molhe") - 1, "2 · TIRE O EXCESSO DE ROUPA", "ouro", 48)}
      {T(q("molhe") + 1, C.liquido - 1, "3 · ÁGUA FRESCA NO CORPO", "ciano", 50)}
      {T(C.liquido + 2, C.agua - 1, "CONFUSA? NÃO DÊ LÍQUIDO", "verm", 56)}
      {T(q("beba"), C.alcool - 1, "BEBA ÁGUA SEM ESPERAR A SEDE", "cheia", 46)}
      {T(q("álcool") - 4, C.sol - 1, "EVITE ÁLCOOL", "verm", 58)}
      {T(q("horário") - 6, C.manda - 1, "FUJA DO HORÁRIO MAIS QUENTE", "ouro", 46)}
      {T(C.manda + 4, C.fim - 1, "MANDA PARA QUEM MORA COM IDOSO", "cheia", 44)}
      <TransicaoScan12 f={f} cortes={Object.values(C).slice(1)} />
      {f < C.fim && <LegendaHud12 f={f} frases={FR} chaves={CHAVES} y={1275} />}
      {f >= C.nunca && f < C.agua && <div style={{ position: "absolute", bottom: 330, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: rgba(COR12.BRANCO, 0.72) }}>Fonte: Ministério da Saúde, cartilha Calor Extremo (2026)</div>}
      <FinaisPadrao12 f={f} meSiga={I.siga} final={I.consulte - 3} duracao={DUR} />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 160px ${rgba("#000000", 0.45)}` }} />
      <Audio src={staticFile("calorHud/mix.wav")} />
    </AbsoluteFill>
  );
};
