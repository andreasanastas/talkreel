#!/usr/bin/env node
/**
 * Transcribe a video/audio file to word-level timestamps using the OpenAI API.
 *
 * Pipeline: ffmpeg extracts a small mono MP3 (keeps you under the 25MB API
 * limit), then POSTs it to the Whisper endpoint asking for word timestamps.
 *
 * Usage:
 *   node scripts/transcribe.mjs <input.mp4> <out.json> [options]
 *
 * Options:
 *   --brand <id>     read brands/<id>/brand.json for language + a name prompt
 *   --lang <code>    BCP-47 language hint (overrides brand). Omit to auto-detect.
 *   --prompt "..."   spelling/context hint, e.g. product & brand names
 *
 * Requires: ffmpeg on PATH, Node 18+, and OPENAI_API_KEY (env or .env).
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// --- tiny .env loader (no dependency) -------------------------------------
function loadEnv() {
  const envPath = join(ROOT, ".env");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

function parseArgs(argv) {
  const [input, out] = argv;
  const opts = { input, out };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--brand") opts.brand = argv[++i];
    else if (a === "--lang") opts.lang = argv[++i];
    else if (a === "--prompt") opts.prompt = argv[++i];
  }
  return opts;
}

async function main() {
  loadEnv();
  const opts = parseArgs(process.argv.slice(2));

  if (!opts.input || !opts.out) {
    console.error("usage: transcribe.mjs <input> <out.json> [--brand id] [--lang code] [--prompt \"...\"]");
    process.exit(1);
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("OPENAI_API_KEY not set. Copy .env.example to .env and add your key.");
    process.exit(1);
  }

  // Pull language + a default name-spelling prompt from the brand, if given.
  let lang = opts.lang;
  let prompt = opts.prompt;
  if (opts.brand) {
    const brandPath = join(ROOT, "brands", opts.brand, "brand.json");
    if (existsSync(brandPath)) {
      const brand = JSON.parse(readFileSync(brandPath, "utf8"));
      lang = lang ?? brand.language;
      if (!prompt && brand.name) {
        const terms = [brand.name, ...Object.values(brand.lexicon ?? {})];
        prompt = `Spell these names correctly: ${[...new Set(terms)].join(", ")}.`;
      }
    } else {
      console.warn(`brand "${opts.brand}" not found at ${brandPath} — continuing without it.`);
    }
  }

  // 1) Extract small mono MP3 for upload.
  const audioPath = join(tmpdir(), `bvk-${Date.now()}.mp3`);
  console.log("Extracting audio with ffmpeg...");
  execFileSync(
    "ffmpeg",
    ["-y", "-i", opts.input, "-vn", "-ac", "1", "-ar", "16000", "-b:a", "64k", audioPath],
    { stdio: ["ignore", "ignore", "inherit"] },
  );

  // 2) Send to the Whisper transcription endpoint with word timestamps.
  console.log(`Transcribing${lang ? ` (lang=${lang})` : " (auto language)"}...`);
  const form = new FormData();
  const buf = readFileSync(audioPath);
  form.append("file", new Blob([buf], { type: "audio/mpeg" }), "audio.mp3");
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  if (lang) form.append("language", lang);
  if (prompt) form.append("prompt", prompt);

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  unlinkSync(audioPath);

  if (!res.ok) {
    console.error(`OpenAI API error ${res.status}: ${await res.text()}`);
    process.exit(1);
  }

  const data = await res.json();
  const words = (data.words ?? []).map((w) => ({
    word: String(w.word).trim(),
    start: Math.round(w.start * 1000) / 1000,
    end: Math.round(w.end * 1000) / 1000,
  }));

  if (words.length === 0) {
    console.error("No word timestamps returned. The model/endpoint must support word granularity.");
    process.exit(1);
  }

  writeFileSync(opts.out, JSON.stringify({ text: data.text, words }, null, 2));
  console.log(`done ${opts.input} -> ${opts.out} (${words.length} words, ${words[words.length - 1].end.toFixed(1)}s)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
