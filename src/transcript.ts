// Shared transcript types. `scripts/build-transcript.mjs` emits modules that
// conform to these (a WORDS array + a PHRASES array + DURATION_FRAMES).

export interface Word {
  word: string;
  start: number; // seconds, on the video timeline
  end: number; // seconds
}

export interface Phrase {
  startIdx: number; // inclusive index into WORDS
  endIdx: number; // inclusive index into WORDS
}
