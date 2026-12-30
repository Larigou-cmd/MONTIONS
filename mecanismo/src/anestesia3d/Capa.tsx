// Capa 1280x720: cérebro com metade acesa e metade desligada.
import { AbsoluteFill, Composition, Img, registerRoot, staticFile } from "remotion";
import { AM, B, N, SANS } from "./base";
const img = { position: "absolute", width: 1420, height: 799, left: 215, top: -48 } as const;
const Capa = () => (
  <AbsoluteFill style={{ background: "#020c0d", overflow: "hidden" }}>
    <Img src={staticFile("cerebro.png")} style={{ ...img, filter: "brightness(1.35) saturate(1.5) contrast(1.1)" }} />
    <Img src={staticFile("cerebro.png")} style={{ ...img, filter: "grayscale(1) brightness(.24) contrast(1.15)", clipPath: "polygon(52% 0, 100% 0, 100% 100%, 47% 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(to right, rgba(2,12,13,.96) 0%, rgba(2,12,13,.6) 28%, transparent 48%), linear-gradient(to top, rgba(2,12,13,.97) 14%, rgba(2,12,13,.55) 36%, transparent 54%)" }} />
    <div style={{ position: "absolute", left: 52, top: 60, fontFamily: SANS, fontWeight: 800, fontSize: 76, lineHeight: 1.04, color: B, letterSpacing: "-0.02em" }}>Anestesia<br />geral <span style={{ color: AM }}>não<br />é sono</span></div>
    <div style={{ position: "absolute", left: 44, bottom: 34, fontFamily: SANS, fontWeight: 900, fontSize: 208, lineHeight: 1, letterSpacing: "-0.045em", whiteSpace: "nowrap" }}>
      {"DESLIGADO".split("").map((c, i) => <span key={i} style={{ color: i < 5 ? N : i === 5 ? "#9fc7b4" : "#5d7470", textShadow: i < 5 ? `0 0 38px ${N}77` : "0 0 4px #000" }}>{c}</span>)}
    </div>
  </AbsoluteFill>
);
registerRoot(() => <Composition id="CapaAnestesia" component={Capa} durationInFrames={1} fps={30} width={1280} height={720} />);
