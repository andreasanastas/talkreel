# Brands

Each brand is one folder here. To add a brand, copy `example-brand/` and edit:

```
brands/
  <your-brand>/
    brand.json       # machine-readable tokens — colors, fonts, subtitle style, language, lexicon
    logo.svg         # the brand mark (SVG preferred; PNG fine)
    guidelines.md    # freeform notes the coding agent reads before building graphics
```

### `brand.json` fields

| Field | What it does |
|---|---|
| `name` | Display name; also the canonical spelling fed to transcription. |
| `language` | BCP-47 hint for transcription (`en`, `es`, `ar`, `ja`…). Omit to auto-detect. |
| `colors` | `primary`, `accent`, `darkBg`, `text`, `mutedText`, `cardBg`, `cardBgLight`, `inkText`. Any subset; the rest fall back to kit defaults. |
| `fonts.family` | CSS font-family stack. Load custom fonts with `@remotion/google-fonts`. |
| `subtitle` | `highlight` (karaoke color — defaults to `accent`), `fontSize`, `fontWeight`, `bottom`. |
| `logo` | Logo filename in this folder. |
| `lexicon` | `lowercase variant → canonical` spelling fixes applied when building transcripts. |

### Using a brand

1. **Graphics/theme:** the composition imports the brand JSON and wraps scenes in the theme (see `src/compositions/ExampleVideo.tsx`). Everything reads brand colors/fonts via `useTheme()`.
2. **Logo on screen:** copy the logo into `public/` so `staticFile()` can resolve it — `cp brands/<brand>/logo.svg public/<brand>-logo.svg`.
3. **Transcription:** pass `--brand <id>` to the scripts so the right language + name spelling are used.

> Adding a new language is just `language` + matching `fonts.family` (one with glyph coverage). The phrase grouper already handles full-width CJK punctuation; for right-to-left scripts, see the multilingual note in `GUIDE.md`.
