import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { useTheme } from "../theme";
import type { Word, Phrase } from "../transcript";

// Full-time karaoke subtitle band. Renders the active phrase at the bottom of
// the frame and highlights each word in the brand accent during its exact
// audio window (from word-level transcription timestamps). After a word's
// window closes it settles to the text color, so the highlight tracks the
// syllable being spoken. Mount it as the LAST child of the composition so it
// overlays every scene.

const WORD_GAP_PX = 16;
const HIGHLIGHT_LINGER = 0.12; // seconds the highlight sticks past word.end

interface SubtitlesProps {
  words: Word[];
  phrases: Phrase[];
}

export const Subtitles: React.FC<SubtitlesProps> = ({ words, phrases }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const t = frame / fps;

  // Active phrase: from this phrase's first-word.start until the next phrase's
  // first-word.start (or +0.6s grace after the last word of the video).
  let activePhraseIdx = -1;
  for (let i = 0; i < phrases.length; i++) {
    const phrase = phrases[i];
    const start = words[phrase.startIdx].start;
    const next = phrases[i + 1];
    const end = next ? words[next.startIdx].start : words[phrase.endIdx].end + 0.6;
    if (t >= start && t < end) {
      activePhraseIdx = i;
      break;
    }
  }
  if (activePhraseIdx === -1) return null;

  const phrase = phrases[activePhraseIdx];
  const phraseWords = words.slice(phrase.startIdx, phrase.endIdx + 1);
  const phraseStart = phraseWords[0].start;
  const phraseEnd = phraseWords[phraseWords.length - 1].end;

  // Phrase enter spring, relative to the first word's start.
  const enterFrame = (t - phraseStart) * fps;
  const enter = spring({
    frame: Math.max(0, enterFrame),
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  // Phrase exit fade — 4 frames before the next phrase begins (or end + 0.4s).
  const next = phrases[activePhraseIdx + 1];
  const exitAt = next ? words[next.startIdx].start : phraseEnd + 0.4;
  const exitFrame = (t - exitAt) * fps;
  const exit = interpolate(exitFrame, [-4, 0], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(exit, [0, 1], [enter, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: theme.subtitle.bottom,
        left: 0,
        right: 0,
        padding: "0 60px",
        textAlign: "center",
        fontFamily: theme.font,
        fontSize: theme.subtitle.fontSize,
        fontWeight: theme.subtitle.fontWeight,
        lineHeight: 1.15,
        letterSpacing: -0.5,
        textShadow: `
          0 0 22px rgba(0,0,0,0.95),
          0 0 44px rgba(0,0,0,0.6),
          0 4px 10px rgba(0,0,0,0.85),
          0 2px 4px rgba(0,0,0,1)
        `,
        opacity,
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
      }}
    >
      {phraseWords.map((w, i) => {
        const isActive = t >= w.start && t < w.end + HIGHLIGHT_LINGER;
        const popFrame = (t - w.start) * fps;
        const scale = isActive
          ? interpolate(popFrame, [0, 4, 10], [0.94, 1.08, 1.04], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

        return (
          <span
            key={`${w.word}-${phrase.startIdx + i}`}
            style={{
              display: "inline-block",
              color: isActive ? theme.subtitle.highlight : theme.colors.text,
              transform: `scale(${scale})`,
              marginRight: i < phraseWords.length - 1 ? WORD_GAP_PX : 0,
              transformOrigin: "center bottom",
              transition: "color 60ms linear",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
