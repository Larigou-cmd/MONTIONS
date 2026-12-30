// Entrada própria (bundle rápido): npx remotion render src/anestesia3d/entrada.tsx Anestesia3D
import { Composition, registerRoot } from "remotion";
import { DUR, VideoAnestesia } from "./Video";
registerRoot(() => <Composition id="Anestesia3D" component={VideoAnestesia} durationInFrames={DUR} fps={30} width={1920} height={1080} />);
