// Entrada própria: npx remotion render src/anestesiaShort/entrada.tsx AnestesiaShort --gl=angle (capa: remotion still ... CapaAnestesiaShort)
import { Composition, registerRoot, Still } from "remotion";
import { CapaAnestesiaShort } from "./Capa";
import { DUR, VideoAnestesiaShort } from "./Video";
registerRoot(() => <>
  <Composition id="AnestesiaShort" component={VideoAnestesiaShort} durationInFrames={DUR} fps={30} width={1080} height={1920} />
  <Still id="CapaAnestesiaShort" component={CapaAnestesiaShort} width={1080} height={1920} />
</>);
