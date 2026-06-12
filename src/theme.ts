import { createContext, useContext } from "react";

// ---------------------------------------------------------------------------
// Brand config — the shape of every brands/<id>/brand.json file.
// This is the ONLY brand-specific surface. Everything else in the kit reads
// from the resolved Theme, so a new brand is a new JSON file, not new code.
// ---------------------------------------------------------------------------

export interface BrandConfig {
  /** Display name, also used as the canonical brand spelling in narration. */
  name: string;
  /** BCP-47 language hint passed to transcription, e.g. "en", "es", "ar". */
  language?: string;
  colors?: Partial<ThemeColors>;
  fonts?: {
    /** CSS font-family stack. Load custom fonts via @remotion/google-fonts. */
    family?: string;
  };
  subtitle?: Partial<SubtitleStyle>;
  /** Logo filename, relative to the brand folder. Copy it into public/ to use. */
  logo?: string;
  /**
   * Optional spelling map applied during transcript building: lowercase
   * variant -> canonical form. Catches mis-transcribed product/brand names.
   * e.g. { "promo goat": "PromoGoat", "search planer": "Search Planner" }
   */
  lexicon?: Record<string, string>;
}

export interface ThemeColors {
  primary: string;
  accent: string;
  darkBg: string;
  text: string;
  mutedText: string;
  cardBg: string;
  cardBgLight: string;
  inkText: string;
}

export interface SubtitleStyle {
  /** Color a word turns while it's being spoken (karaoke highlight). */
  highlight: string;
  fontSize: number;
  fontWeight: number;
  /** CSS distance from the bottom of the frame, e.g. "6%". */
  bottom: string;
}

export interface Theme {
  colors: ThemeColors;
  font: string;
  subtitle: SubtitleStyle;
  cardRadius: number;
  cardPadding: number;
  /** Standard entrance spring. */
  springConfig: { damping: number; stiffness: number };
  /** Snappier "pop in" spring for stamps/badges. */
  bounceConfig: { damping: number; stiffness: number };
}

// Structural defaults shared across all brands. Brands override colors/fonts/
// subtitle styling; the motion + spacing tokens are intentionally fixed so the
// "feel" is consistent across every video in the kit.
const DEFAULTS = {
  colors: {
    primary: "#2d9737",
    accent: "#9bcc50",
    darkBg: "#0a0a12",
    text: "#ffffff",
    mutedText: "#a0a0a0",
    cardBg: "rgba(15, 15, 25, 0.92)",
    cardBgLight: "rgba(255, 255, 255, 0.97)",
    inkText: "#0a0a12",
  } as ThemeColors,
  font: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
  subtitle: {
    highlight: "#9bcc50",
    fontSize: 64,
    fontWeight: 800,
    bottom: "6%",
  } as SubtitleStyle,
  cardRadius: 16,
  cardPadding: 24,
  springConfig: { damping: 15, stiffness: 80 },
  bounceConfig: { damping: 10, stiffness: 120 },
};

/** Resolve a brand.json into a complete Theme, falling back to kit defaults. */
export const buildTheme = (brand: BrandConfig): Theme => {
  const colors = { ...DEFAULTS.colors, ...brand.colors };
  return {
    colors,
    font: brand.fonts?.family ?? DEFAULTS.font,
    subtitle: {
      ...DEFAULTS.subtitle,
      // Default the karaoke highlight to the brand accent if not set explicitly.
      highlight: brand.subtitle?.highlight ?? brand.colors?.accent ?? DEFAULTS.subtitle.highlight,
      ...brand.subtitle,
    },
    cardRadius: DEFAULTS.cardRadius,
    cardPadding: DEFAULTS.cardPadding,
    springConfig: DEFAULTS.springConfig,
    bounceConfig: DEFAULTS.bounceConfig,
  };
};

// Theme is provided at the composition root so scenes + subtitles read one
// brand without prop-drilling. See compositions/ExampleVideo.tsx.
export const ThemeContext = createContext<Theme>(buildTheme({ name: "Default" }));

export const useTheme = (): Theme => useContext(ThemeContext);
