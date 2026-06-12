import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "../../theme";
import { useSceneOpacity, delayedSpring, delayedRamp } from "../sceneAnim";

// Example TOP-ZONE cutaway: a card with a label and a number that counts up.
// Demonstrates the three core animation primitives (scene opacity, staggered
// spring entrance, linear ramp for a counter) and brand theming. The card sits
// in the top zone so it never overlaps the speaker's face (frame middle) or
// the subtitle band (bottom). Use this as a template for data/UI cutaways.

interface SceneProps {
  startFrame: number;
  endFrame: number;
  label: string;
  value: number;
  suffix?: string;
}

export const StatScene: React.FC<SceneProps> = ({
  startFrame,
  endFrame,
  label,
  value,
  suffix = "",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const relativeFrame = frame - startFrame;
  const durationFrames = endFrame - startFrame;
  if (frame < startFrame || frame > endFrame) return null;

  const opacity = useSceneOpacity({ relativeFrame, fps, durationFrames });
  const card = delayedSpring(relativeFrame, fps, 4);
  const count = Math.round(value * delayedRamp(relativeFrame, 14, 30));

  return (
    <div style={{ opacity, position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          top: "8%",
          left: "50%",
          transform: `translate(-50%, ${(1 - card) * -40}px) scale(${0.9 + card * 0.1})`,
          width: "78%",
          background: theme.colors.cardBg,
          border: `2px solid ${theme.colors.accent}`,
          borderRadius: theme.cardRadius,
          padding: 40,
          textAlign: "center",
          fontFamily: theme.font,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            fontSize: 36,
            fontWeight: 600,
            color: theme.colors.mutedText,
            marginBottom: 12,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {label}
        </div>
        <div style={{ fontSize: 130, fontWeight: 900, color: theme.colors.accent }}>
          {count}
          {suffix}
        </div>
      </div>
    </div>
  );
};
