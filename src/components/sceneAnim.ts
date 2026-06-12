import { spring, interpolate } from "remotion";

const STANDARD_SPRING = { damping: 15, stiffness: 80 };

export interface SceneTiming {
  relativeFrame: number;
  fps: number;
  durationFrames: number;
}

// Standard enter (spring) + linear 15-frame fade-out at the end. Returns the
// composite opacity to apply to the scene root. Use in every scene so
// entrances/exits feel uniform across the video.
export const useSceneOpacity = ({
  relativeFrame,
  fps,
  durationFrames,
}: SceneTiming): number => {
  const enter = spring({ frame: relativeFrame, fps, config: STANDARD_SPRING });
  const exitStart = durationFrames - 15;
  const exit =
    relativeFrame > exitStart
      ? interpolate(relativeFrame, [exitStart, exitStart + 15], [0, 1], {
          extrapolateRight: "clamp",
        })
      : 0;
  return interpolate(exit, [0, 1], [enter, 0]);
};

// Spring that fires after `delay` frames. Returns 0 before the delay.
// Use for staggered card/row/pill entrances: delayedSpring(rel, fps, base + i * step).
export const delayedSpring = (
  relativeFrame: number,
  fps: number,
  delay: number,
  config = STANDARD_SPRING,
): number => {
  if (relativeFrame < delay) return 0;
  return spring({ frame: relativeFrame - delay, fps, config });
};

// Linear fill from 0 to 1 starting at `delay`, over `duration` frames.
// Use for progress bars, chart fills, and counting numbers up.
export const delayedRamp = (
  relativeFrame: number,
  delay: number,
  duration: number,
): number => {
  if (relativeFrame < delay) return 0;
  return interpolate(relativeFrame, [delay, delay + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};
