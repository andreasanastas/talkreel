import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThemeContext, buildTheme, type BrandConfig } from "../theme";
import { Subtitles } from "../components/Subtitles";
import { StatScene } from "../components/scenes/StatScene";
import { CTAScene } from "../components/scenes/CTAScene";
import { WORDS, PHRASES } from "./example-transcript";
import exampleBrand from "../../brands/example-brand/brand.json";

// A minimal, fully-runnable talking-head composition. It demonstrates the
// whole pattern WITHOUT requiring a downloaded MP4: instead of an
// <OffthreadVideo>, it draws a placeholder "speaker" panel. To make a real
// video, swap the placeholder for the OffthreadVideo line below and point the
// imports at a generated transcript.

const theme = buildTheme(exampleBrand as BrandConfig);

// Beats map to sentence boundaries in the transcript (frames @ 25fps).
const BEATS = {
  stat: { start: 90, end: 175 }, // "Subtitles sync to every word."
  cta: { start: 200, end: 270 }, // "Let's make something great."
};

// Placeholder standing in for the talking-head video, so the example renders
// with zero assets. DELETE THIS for a real video.
const SpeakerPlaceholder: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, #1b2440 0%, ${theme.colors.darkBg} 70%)`,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 360,
          height: 360,
          borderRadius: "50%",
          border: `4px dashed ${theme.colors.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: theme.font,
          color: theme.colors.mutedText,
          fontSize: 28,
          textAlign: "center",
          opacity: 0.7 + 0.3 * Math.sin(frame * 0.1),
        }}
      >
        your 9:16
        <br />
        talking head
      </div>
    </AbsoluteFill>
  );
};

export const ExampleVideo: React.FC = () => (
  <ThemeContext.Provider value={theme}>
    <AbsoluteFill style={{ backgroundColor: theme.colors.darkBg }}>
      {/* === Speaker layer ===
          REAL VIDEO: replace <SpeakerPlaceholder/> with:
          <OffthreadVideo src={staticFile("your-video.mp4")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }} /> */}
      <SpeakerPlaceholder />

      {/* Top gradient for text contrast over the speaker */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "50%",
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Scenes in beat order */}
      <StatScene
        startFrame={BEATS.stat.start}
        endFrame={BEATS.stat.end}
        label="Words synced"
        value={100}
        suffix="%"
      />
      <CTAScene
        startFrame={BEATS.cta.start}
        endFrame={BEATS.cta.end}
        logo="example-logo.svg"
        cta="Get started"
      />

      {/* Karaoke subtitles — ALWAYS LAST so they overlay every scene */}
      <Subtitles words={WORDS} phrases={PHRASES} />
    </AbsoluteFill>
  </ThemeContext.Provider>
);
