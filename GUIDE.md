# The Method — 9:16 talking-head videos, subtitled and on-brand

This is the distilled approach behind the kit: how to take a vertical recording of a person and turn it into a tight, subtitled, on-brand social video. It's written to be **brand-agnostic and language-agnostic** — every brand-specific value lives in `brands/<id>/`, and the techniques transfer across languages.

[`AGENTS.md`](./AGENTS.md) is the checklist. This document is the reasoning, so you know *why* each rule exists and when it's safe to bend.

---

## Why this pattern works

- **Vertical-first.** Reels / Shorts / TikTok demand 9:16 and motion. A horizontal crop wastes 60% of the screen.
- **A person builds trust.** A real face narrating keeps identity and warmth that pure motion graphics lack.
- **Cutaways show, while the voice tells.** Graphics surface data, product UI, and concepts without interrupting the narration.
- **Karaoke subtitles win the feed.** Most social video is watched muted. Word-by-word highlighting improves retention and accessibility, and reads as intentional craft.

---

## The pipeline

```
9:16 clip ─► ffprobe (specs) ─► transcribe (OpenAI, word timestamps)
          ─► read transcript, find sentence breaks ─► beat plan (confirm!)
          ─► build transcript.ts ─► composition + scenes ─► verify ─► render
```

The order matters: **transcription comes before any code.** The transcript's sentence boundaries *are* your edit points. Designing beats before you have real word timings means redoing them.

### Transcription is the foundation

`scripts/transcribe.mjs` extracts a small mono MP3 and asks the OpenAI Whisper endpoint for **word-level** timestamps. Two things make it reliable:

- **A spelling prompt.** Brand and product names get mis-heard ("Acme" → "ACME", "PromoGoat" → "Promo Goat"). Pass `--brand <id>` and the script feeds the brand name + lexicon as a prompt so the model spells them right at the source.
- **A language hint.** Pass `--brand <id>` (uses `language` from `brand.json`) or `--lang <code>`. Omit both to auto-detect. Accuracy is higher when you name the language.

`scripts/build-transcript.mjs` then groups words into subtitle phrases and emits a `transcript.ts`. Anything the model still got wrong, fix by hand in that file — it's a small, readable surface.

---

## Multilingual & cross-brand notes

The whole point is reuse across brands and languages. What changes, and what doesn't:

| Concern | How to handle it |
|---|---|
| **Colors / fonts / logo** | All in `brand.json` + the brand folder. Zero code changes. |
| **Language of narration** | `language` in `brand.json`, or `--lang`. The transcriber and phrase grouper are language-neutral. |
| **Font glyph coverage** | Pick a `fonts.family` that covers the script (e.g. Noto Sans for CJK/Arabic/Devanagari). Subtitles use the brand font. |
| **Sentence/clause punctuation** | The phrase grouper already recognizes full-width CJK punctuation (`。！？、；：`) alongside Latin. |
| **Right-to-left scripts** | Add `direction: "rtl"` on the subtitle/scene containers for Arabic/Hebrew. Logo and zone layout are unaffected. |
| **Brand name spelling** | `lexicon` in `brand.json` + the transcription prompt. |
| **Text length** | Translations expand/contract. Keep phrases at 3–5 words *by sense*, not by mirroring the source language's word count. |

If a brand needs a genuinely different *look* (not just tokens) — e.g. light backgrounds instead of dark — extend `theme.ts` with the new structural option rather than hard-coding it in a scene.

---

## Subtitles — the karaoke band

One band, mounted **last** so it overlays every scene. Behavior (in `components/Subtitles.tsx`):

- Position `bottom: 6%`, centered, large + heavy with a multi-layer shadow so it's legible over any backdrop.
- Finds the active phrase from word timings; shows 3–5 words at a time.
- **Per-word highlight:** each word turns the brand accent during its `[start, end + 0.12s]` window, then settles to the text color — the highlight tracks the spoken syllable.
- Subtle scale pop per word (0.94 → 1.08 → 1.04); phrase springs in and fades out 4 frames before the next phrase.

**Phrase grouping rules** (in `build-transcript.mjs`):
- 3–5 words per phrase is the sweet spot for vertical.
- Always close at sentence end (`. ! ?`).
- Close at a clause end (`, ; :`) once you have ≥3 words.
- Keep proper nouns / product names together — never split them.

---

## Layout — keep the face clear

The speaker's head sits in the **middle third**. Graphics avoid it:

- **Top zone (top 5–35%):** cards, data, logos, platform marks.
- **Bottom zone (above the subtitle band):** short messages, CTA buttons.
- **Top gradient** over the upper ~50% gives text contrast on overlay beats: `linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0))`.

```tsx
// Top-anchored
position: "absolute", top: "8%", left: "50%", transform: "translate(-50%, 0)"
// Bottom-anchored (clears the subtitle band)
position: "absolute", bottom: "22%", left: "50%", transform: "translate(-50%, 0)"
```

### Subtitle-vs-graphic collisions — move the graphic

The band lives around y≈1700–1820 (+ shadow). **Default: move the graphic, not the subs** — consistent subtitle rhythm beats per-scene convenience.

| Conflict | Fix |
|---|---|
| Card/button at bottom 6–8% | Move to bottom 20–22% |
| List extending to frame bottom | Cap to ~5 items, fade older ones |
| Bottom-anchored pill | Re-anchor to top, or bottom 22% |

---

## Text sizing — built for a phone

These are **minimums** for vertical video viewed on a phone.

| Element | fontSize | weight |
|---|---|---|
| Hero / headline | 52–56 | 700 |
| Scene titles | 48–56 | 600 |
| Big emphasis (VS, a number) | 110–130 | 900 |
| Card labels | 36–44 | 600 |
| Data values | 56 | 700 |
| Body / message | 48–52 | 600–700 |
| Small labels (inside cards) | 24–28 | 600 |
| Absolute minimum | 22 | — |

Bottom-screen messages must be `text` color (white) at weight 700 with a shadow — muted grey is unreadable over video.

---

## Cutaway vs overlay — pick per beat

**Cutaway** (a solid/gradient backdrop replaces the speaker full-frame):
- Concrete content — walking through a feature, showing data, a UI flow.
- A specific screenshot maps to this line, and the beat is ≥4s.

**Overlay** (speaker stays visible, graphics float on top):
- Conceptual narration — hooks, emotional beats, taglines, the CTA.
- Short beats (<4s) where a full scene change would feel rushed.

A typical 45s video lands ~50/50 by duration. **Cut only at sentence boundaries** — a cutaway that starts or ends mid-sentence feels broken.

---

## Rebuilding product UI from screenshots

The hardest skill. Screenshots are **references, not assets** — never embed the PNG.

1. **Reverse-engineer the visual language** — background, text inks, accent colors, radii, shadow, weights, spacing. Add new tokens to `brand.json`/`theme.ts`; don't change existing ones.
2. **Extract shared chrome** (a stepper, header, tab bar) into one reusable shell component.
3. **Vertical-ize.** Desktop screens are wide and dense; pick **one hero element per beat** and give it full width with 60–80px gutters.
4. **Upscale text aggressively** — source 14–22px → target 22–64px.
5. **Map shapes to primitives:** cards/rows/pills → `delayedSpring` with stagger; bars/fills → `delayedRamp` × target width; numbers → `Math.round(target * ramp)` counts up.
6. **Keep enough texture to read as the product** — lift the exact labels and column headers so viewers recognize the app, even though no pixel was copied.

---

## Beat discipline

The `BEATS` map drives every scene's frame range. Bad boundaries are the #1 reason a video feels off.

1. Cut at sentence boundaries (periods, question marks) — never mid-sentence.
2. Convert transcript seconds → frames at 25fps; align each scene start to the first word of its sentence.
3. No dead air — every frame has a scene mounted (even if it's just speaker + subs).
4. The final beat (usually the CTA) runs to the last frame; `durationInFrames` = the transcript's `DURATION_FRAMES`.

---

## Asset rules

- **Logos:** use the real SVG/PNG from the brand folder, copied into `public/`. Never hand-draw an inline approximation of a brand logo.
- **Utility icons** (✓ ✕ ⚠ 🎯 ⭐): inline emoji or simple SVG is fine — brand fidelity isn't required.
- **Never reuse the on-camera person** as a static graphic — it reads as a duplicate of the narrator.
- **Always `cp` into `public/`** — never symlink (Remotion's dev server fails on symlinks).

---

## Common pitfalls

- **Designing beats before transcribing.** The transcript defines the edit points; do it first.
- **Per-scene caption text instead of `<Subtitles>`.** The karaoke band is the single source of captions.
- **Forgetting to mount `<Subtitles>` last.** Render order matters — it must overlay every scene.
- **Cutaways that start/end mid-sentence.** Always cut at punctuation.
- **Graphics over the face or the subtitle band.** Move the graphic.
- **Embedding screenshots as PNGs.** Rebuild in JSX so it scales and animates.
- **Hard-coded colors in scenes.** Read `useTheme()` so brands stay swappable.
- **`durationInFrames` ≠ transcript.** Set it from the generated `DURATION_FRAMES`.
- **Mis-spelled brand names in subs.** Use the transcription `--brand` prompt + the `lexicon`.

---

## When to deviate

This pattern is for **9:16 recordings of a person narrating**. For other formats — screen-recording demos, no-avatar explainers, multi-clip montages — the layout, timing, and subtitle placement differ. Don't force this pattern onto them; write a new guide for the new format instead.
