import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";
import { ZionsWalkthrough } from "./zions-walkthrough/ZionsWalkthrough";

export const RemotionRoot = () => (
  <>
    <Composition
      id="main"
      component={MainVideo}
      durationInFrames={1100}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="zionsWalkthrough"
      component={ZionsWalkthrough}
      durationInFrames={1800}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
