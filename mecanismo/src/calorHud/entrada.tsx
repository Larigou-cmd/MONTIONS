// Entrada própria: npx remotion render src/calorHud/entrada.tsx CalorHud --gl=angle (capa: remotion still ... CapaCalorHud)
import { Composition, registerRoot, Still } from "remotion";
import { CapaCalorHud } from "./Capa";
import { DUR, VideoCalorHud } from "./Video";
registerRoot(() => <>
  <Composition id="CalorHud" component={VideoCalorHud} durationInFrames={DUR} fps={30} width={1080} height={1920} />
  <Still id="CapaCalorHud" component={CapaCalorHud} width={1080} height={1920} />
</>);
