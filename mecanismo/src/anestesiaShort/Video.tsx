// Short "Anestesia geral: quase ninguém termina a contagem" (30/12/2026) — HUD Neon com cenas 3D em three.js.
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, cancelRender } from "remotion";
import { SANS } from "../fonts";
import { it, OUT, P, rgba } from "../lib";
import { CabecalhoHud12, COR12, EtiquetaHud12, FinaisPadrao12, frasesHud12, LegendaHud12, TransicaoScan12, VarianteHud12 } from "../modelo12/kit";
import * as THREE from "three";
import FALA from "./fala.json";
import { C, camera, criar, DUR, H, I, Modelos, MOOCA, Mundo, PINH, q, r, RARO_ID, tela, W } from "./mundo";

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
const CHAVES = ["10", "1", "ninguém", "não", "coma", "controla", "desfazer", "param", "paulo", "mooca", "pinheiros", "completa", "peças", "acordar", "surpresa", "remédio", "músculo", "gordura", "medo"];
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// etiqueta presa a um ponto do mundo 3D, com linha
const Preso: React.FC<{ f: number; at: number; ate: number; p: THREE.Vector3; dx: number; dy: number; texto: string; v: VarianteHud12; size?: number }> = ({ f, at, ate, p, dx, dy, texto, v, size = 42 }) => {
  if (f < at || f > ate) return null; const t = tela(f, p), k = it(f, at, at + 9, 0, 1, OUT) * (1 - P(f, ate - 6, ate)); const cor = { cheia: COR12.NEON, neon: COR12.NEON, ciano: COR12.CIANO, ouro: COR12.OURO, verm: COR12.VERM }[v];
  const x = Math.max(190, Math.min(W - 190, t.x + dx)), y = t.y + dy;
  return (<><svg width={W} height={H} style={{ position: "absolute", opacity: k }}><line x1={t.x} y1={t.y} x2={t.x + (x - t.x) * k} y2={t.y + (y - t.y) * k} stroke={cor} strokeWidth={3} /><circle cx={t.x} cy={t.y} r={7} fill={cor} /></svg><EtiquetaHud12 f={f} at={at + 3} ate={ate} x={x} y={y} texto={texto} variante={v} size={size} /></>);
};

export const VideoAnestesiaShort: React.FC = () => {
  const f = useCurrentFrame();
  const E = (o: Omit<React.ComponentProps<typeof EtiquetaHud12>, "f">) => <EtiquetaHud12 f={f} {...o} />;
  const olho = f < C.lua ? r(f, q("quase") + 4, q("termina") + 18) : f < C.lua + 8 ? 1 - r(f, C.lua, C.lua + 8) : 0; // pálpebras fechando
  const X = q("não", q("ligação")), N1 = q("ninguém", C.som), cam = C;
  void camera;
  return (
    <AbsoluteFill style={{ background: COR12.BG0 }}>
      <Tela3D f={f} />
      {olho > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse ${1100 + (1 - olho) * 900}px ${Math.max(1, (1 - olho) * 1500)}px at 50% 41%, rgba(2,8,9,0) 55%, rgba(2,8,9,.8) 80%, #020809 100%)` }} />}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,16,21,.55) 0%, transparent 17%, transparent 56%, rgba(3,16,21,.6) 82%, rgba(3,16,21,.9) 100%)" }} />

      {/* gancho */}
      {f < C.lua && (
        <div style={{ position: "absolute", top: 195, left: 40, right: 40, textAlign: "center", fontFamily: SANS, fontWeight: 900, letterSpacing: -2, lineHeight: 1.04, opacity: 1 - olho, textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>
          <div style={{ fontSize: 98, color: COR12.BRANCO }}>ANESTESIA GERAL</div>
          <div style={{ display: "inline-block", padding: "6px 26px 10px", borderRadius: 18, background: "rgba(3,14,18,.86)", fontSize: 50, letterSpacing: -0.5, fontWeight: 800, color: COR12.NEON, marginTop: 12 }}>você apaga em menos de 1 minuto</div>
        </div>
      )}
      {f >= cam.lua && f < cam.acorda && <CabecalhoHud12 f={f} at={C.lua + 4} ate={q("não", C.lua)} texto="anestesia geral" />}
      {E({ at: q("não", C.lua), ate: C.acorda - 1, x: 540, y: 262, texto: "NÃO É SONO", variante: "verm", size: 64 })}
      {E({ at: C.acorda + 6, ate: q("acordaria"), x: 540, y: 262, texto: "SE FOSSE SONO...", variante: "ciano", size: 46 })}
      {E({ at: q("acordaria") + 4, ate: C.coma - 1, x: 540, y: 262, texto: "VOCÊ ACORDARIA", variante: "verm", size: 56 })}
      {E({ at: q("coma"), ate: q("médico") - 2, x: 540, y: 262, texto: "COMA PROVOCADO", variante: "ouro", size: 56 })}
      {E({ at: q("médico"), ate: q("sabe") - 1, x: 540, y: 262, texto: "O MÉDICO CONTROLA", variante: "ciano", size: 52 })}
      {E({ at: q("sabe") + 1, ate: C.cerebro - 1, x: 540, y: 262, texto: "E SABE DESFAZER", variante: "cheia", size: 54 })}
      {f >= C.cerebro && f < C.cidade && <CabecalhoHud12 f={f} at={C.cerebro + 4} ate={q("não", C.cerebro)} texto="escaneando o cérebro" />}
      {E({ at: q("não", C.cerebro), ate: q("partes") - 4, x: 540, y: 262, texto: "CONTINUA LIGADO", variante: "cheia", size: 54 })}
      {E({ at: q("param"), ate: C.cidade - 1, x: 540, y: 262, texto: "SEM CONVERSA", variante: "verm", size: 56 })}
      {E({ at: q("são") + 2, ate: q("com", q("telefone")) - 2, x: 540, y: 262, texto: "CÉREBRO = SÃO PAULO", variante: "ciano", size: 48 })}
      {E({ at: q("com", q("telefone")) + 4, ate: X - 2, x: 540, y: 262, texto: "COM ANESTESIA", variante: "ouro", size: 48 })}
      <Preso f={f} at={q("mooca")} ate={C.som - 1} p={V3(MOOCA.x, 1.5, MOOCA.z)} dx={-20} dy={-90} texto="MOOCA" v="ouro" size={46} />
      <Preso f={f} at={q("pinheiros")} ate={C.som - 1} p={V3(PINH.x, 1.5, PINH.z)} dx={30} dy={-90} texto="PINHEIROS" v="ouro" size={46} />
      {E({ at: X + 2, ate: C.som - 1, x: 540, y: 262, texto: "A LIGAÇÃO NÃO COMPLETA", variante: "verm", size: 48 })}
      {E({ at: q("som") + 2, ate: N1 - 3, x: 540, y: 262, texto: "O SOM ENTRA", variante: "neon", size: 54 })}
      {E({ at: N1 + 2, ate: C.volta - 1, x: 540, y: 262, texto: "NINGUÉM JUNTA AS PEÇAS", variante: "ouro", size: 48 })}
      {E({ at: q("surpresa"), ate: q("você", C.corpo) - 2, x: 540, y: 262, texto: "SURPRESA", variante: "cheia", size: 58 })}
      {E({ at: q("acorda", C.corpo), ate: q("saiu") - 8, x: 540, y: 262, texto: "ACORDA COM REMÉDIO NO CORPO", variante: "ouro", size: 42 })}
      <Preso f={f} at={q("saiu") + 14} ate={C.raro - 1} p={V3(0.12, 1.78, 0.05)} dx={250} dy={-20} texto="CÉREBRO" v="neon" size={40} />
      <Preso f={f} at={q("músculo")} ate={C.raro - 1} p={V3(-0.2, -0.45, 0.12)} dx={-230} dy={10} texto="MÚSCULO" v="ouro" size={44} />
      <Preso f={f} at={q("gordura")} ate={C.raro - 1} p={V3(0.2, 0.18, 0.14)} dx={250} dy={0} texto="GORDURA" v="ouro" size={44} />
      <Preso f={f} at={q("percebe") + 6} ate={C.fim - 1} p={RARO_ID} dx={215} dy={150} texto="PERCEBEU ALGO" v="ouro" size={36} />
      {f >= q("percebe") - 2 && f < C.fim && (() => { const k = it(f, q("percebe") - 2, q("percebe") + 9, 0, 1, OUT) * (1 - P(f, C.fim - 4, C.fim)); return (
        <div style={{ position: "absolute", top: 215, left: 50, right: 50, textAlign: "center", fontFamily: SANS, opacity: k, transform: `scale(${0.9 + 0.1 * k})`, textShadow: "0 6px 30px rgba(0,0,0,.8)" }}>
          <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -5, color: COR12.NEON }}>É RARO</div>
          <div style={{ fontSize: 50, fontWeight: 800, color: COR12.BRANCO, lineHeight: 1.2 }}>os números estão no<br /><span style={{ color: COR12.OURO }}>vídeo completo, no canal</span></div>
        </div>); })()}

      <TransicaoScan12 f={f} cortes={Object.values(C).slice(1)} />
      {f < C.fim && <LegendaHud12 f={f} frases={FR} chaves={CHAVES} y={1275} />}
      <FinaisPadrao12 f={f} meSiga={I.siga} final={I.consulte - 3} duracao={DUR} />
      {f >= q("dicas") && f < I.consulte - 3 && <EtiquetaHud12 f={f} at={q("dicas")} ate={I.consulte - 4} x={540} y={1290} texto="VÍDEO COMPLETO NO CANAL" variante="cheia" size={46} />}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 160px ${rgba("#000000", 0.45)}` }} />
      <Audio src={staticFile("anestesiaShort/mix.wav")} />
    </AbsoluteFill>
  );
};
