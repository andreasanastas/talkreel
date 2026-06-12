# AGENTS.md — build a video with this kit

You are a coding agent producing a vertical (9:16) talking-head social video: a person on camera, word-by-word karaoke subtitles, and on-brand motion-graphic cutaways. This file is your operating manual. Read [`GUIDE.md`](./GUIDE.md) for the *why* behind each rule and the harder techniques (screenshot-to-scene rebuild, beat discipline). Read the target brand's `brands/<id>/guidelines.md` before building any graphics.

> This file works with any coding agent. If you use Claude Code, you can also symlink or copy it to `CLAUDE.md`.

## Hard rules (the ones most often broken)

1. **Transcribe first.** Never invent subtitle timings — generate them from the audio. Beat boundaries align to sentence breaks in the transcript.
2. **Karaoke subtitles are the default.** Use the shared `<Subtitles>` component and mount it as the **last** child of the composition. Don't add per-scene caption text.
3. **Keep the face clear.** The speaker's head is in the **middle** of the frame. Graphics live in the **top zone** (top 5–35%) or **bottom zone** (above the subtitle band). Never cover the face.
4. **Move graphics, not subs.** The subtitle band is at `bottom: 6%`. If a graphic collides, move the graphic (e.g. CTA button → `bottom: 22%`), not the subtitles.
5. **Rebuild UI from screenshots in JSX/CSS.** Never embed a screenshot PNG — it won't scale to 9:16 or animate. Treat screenshots as design references.
6. **Don't reuse the on-camera person as a graphic.** No static cut-out of the same speaker elsewhere in the frame — it reads as a duplicate.
7. **Everything reads the brand.** Use `useTheme()` for colors/fonts. No hard-coded hex values in scenes. A new brand must require **zero** code changes.
8. **Copy assets into `public/`** (`cp`, never symlink — Remotion's dev server fails on symlinks).

## Per-video workflow

1. **Gather inputs:** the 9:16 clip, the brand id, any product screenshots, and the narration intent. Confirm the brand folder exists in `brands/`.
2. **Specs:** `ffprobe -v error -show_entries stream=width,height,r_frame_rate -show_entries format=duration <file>`. Confirm it's vertical 9:16. The kit renders at 1080×1920 @ 25fps.
3. **Copy the clip** into `public/`.
4. **Transcribe:**
   ```bash
   npm run transcribe -- public/<file> transcripts-json/<slug>.json --brand <id>
   ```
5. **Read the transcript JSON.** Find sentence-ending words — these are your beat boundaries. Catalog screenshots: which UI element is the hero, and which sentence does it support?
6. **Draft a beat plan** (markdown table: beat name, frame range @ 25fps, mode [cutaway vs overlay], concept). **Confirm it with the user before writing scene code.**
7. **Build the transcript module:**
   ```bash
   npm run build-transcript -- transcripts-json/<slug>.json src/compositions/<slug>-transcript.ts --brand <id>
   ```
8. **Create the composition** `src/compositions/<Slug>.tsx` — copy `ExampleVideo.tsx`, replace the `SpeakerPlaceholder` with a real `<OffthreadVideo src={staticFile("<file>")} …/>`, set the `BEATS` map from your plan, mount scenes, keep `<Subtitles>` last.
9. **Register it** in `src/Root.tsx` (copy the `<Composition>` block; pull `DURATION_FRAMES` from the new transcript).
10. **Copy the brand logo** into `public/` if a scene uses it: `cp brands/<id>/logo.svg public/<id>-logo.svg`.
11. **Verify:** `npm run typecheck` (zero errors) → `npm run studio`, scrub the timeline, watch for subtitle/graphic collisions and cuts that land mid-sentence.
12. **Render:** `npm run render -- <CompositionId> out/<slug>.mp4`.

## Building scenes

Every scene follows the template in `src/components/scenes/StatScene.tsx`:

- Props `{ startFrame, endFrame, ... }`; bail with `if (frame < startFrame || frame > endFrame) return null;`.
- Root opacity from `useSceneOpacity(...)` (enter spring + 15-frame fade-out).
- Animate elements with `delayedSpring` (cards/rows/pills, staggered) and `delayedRamp` (bars/counters).
- Pull every color/font from `useTheme()`.
- **Cutaway** mode = a full-frame backdrop `div` as the first child (replaces the speaker). **Overlay** mode = no backdrop, graphics float over the speaker. Pick per the matrix in `GUIDE.md`.
- When a UI pattern repeats in 2+ scenes, extract a reusable component rather than copy-pasting.

## Where things live

- Brand tokens/types + theme: `src/theme.ts` · Subtitle/Word types: `src/transcript.ts`
- Reusable components: `src/components/` (`Subtitles`, `BrandLogo`, `sceneAnim`, `scenes/`)
- One file per video + its transcript: `src/compositions/`
- Composition registry: `src/Root.tsx`

If the input isn't a 9:16 talking-head clip (e.g. a screen-recording demo), this kit is the wrong pattern — say so rather than forcing it.
