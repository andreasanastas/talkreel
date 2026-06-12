import React from "react";
import { Composition } from "remotion";
import { ExampleVideo } from "./compositions/ExampleVideo";
import { DURATION_FRAMES } from "./compositions/example-transcript";

// Vertical social spec. FPS 25 matches the talking-head convention; 1080×1920
// is the 9:16 canvas. Add one <Composition> per video — copy the block below,
// point it at the new composition + its generated transcript's DURATION_FRAMES.
const FPS = 25;
const WIDTH = 1080;
const HEIGHT = 1920;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ExampleVideo"
      component={ExampleVideo}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </>
);
