import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "../../theme";
import { useSceneOpacity, delayedSpring } from "../sceneAnim";
import { BrandLogo } from "../BrandLogo";

// Example final beat: brand logo near the top, a call-to-action button above
// the subtitle band. Always keep the speaker visible on the CTA (no full-frame
// backdrop) and keep it sparse — logo + button, nothing else.

interface SceneProps {
  startFrame: number;
  endFrame: number;
  logo: string;
  cta: string;
}

export const CTAScene: React.FC<SceneProps> = ({ startFrame, endFrame, logo, cta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const relativeFrame = frame - startFrame;
  const durationFrames = endFrame - startFrame;
  if (frame < startFrame || frame > endFrame) return null;

  const opacity = useSceneOpacity({ relativeFrame, fps, durationFrames });
  const logoPop = delayedSpring(relativeFrame, fps, 4, theme.bounceConfig);
  const btnPop = delayedSpring(relativeFrame, fps, 16, theme.bounceConfig);

  return (
    <div style={{ opacity, position: "absolute", inset: 0, fontFamily: theme.font }}>
      <div
        style={{
          position: "absolute",
          top: "9%",
          left: "50%",
          transform: `translate(-50%, 0) scale(${0.8 + logoPop * 0.2})`,
        }}
      >
        <BrandLogo src={logo} size={160} />
      </div>

      {/* Button sits at bottom 22% so it clears the subtitle band at bottom 6%. */}
      <div
        style={{
          position: "absolute",
          bottom: "22%",
          left: "50%",
          transform: `translate(-50%, 0) scale(${0.8 + btnPop * 0.2})`,
          background: theme.colors.primary,
          color: theme.colors.text,
          fontSize: 48,
          fontWeight: 800,
          padding: "28px 56px",
          borderRadius: 999,
          boxShadow: `0 0 40px ${theme.colors.primary}aa`,
        }}
      >
        {cta}
      </div>
    </div>
  );
};
