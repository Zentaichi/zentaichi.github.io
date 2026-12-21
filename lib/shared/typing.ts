// Shared between the browser and Pages Functions.

/** Timed modes. These are the only runs that can go on the leaderboard. */
export const TYPING_MODES = [15, 30, 60, 120] as const;
export type TypingMode = (typeof TYPING_MODES)[number];

/** Word-count modes: practice only, with personal bests kept in the browser. */
export const WORD_COUNTS = [10, 25, 50, 100] as const;
export type WordCount = (typeof WORD_COUNTS)[number];

export const TYPING_SOURCES = ["work", "notes", "common"] as const;
export type TypingSource = (typeof TYPING_SOURCES)[number];

/** Anything above this is treated as a bot or a paste. */
export const MAX_WPM = 250;

/** "work", "notes+p", "common+p+n" … describes what a leaderboard run was typed with. */
export const VARIANT_RE = /^(work|notes|common)(\+p)?(\+n)?$/;

export function variantOf(source: TypingSource, punctuation: boolean, numbers: boolean) {
  return `${source}${punctuation ? "+p" : ""}${numbers ? "+n" : ""}`;
}

/** Standard WPM: five characters per word, counting only correctly typed characters. */
export function computeWpm(correctChars: number, seconds: number) {
  if (seconds <= 0) return 0;
  return Math.round(((correctChars / 5) / (seconds / 60)) * 10) / 10;
}

export function isMode(value: unknown): value is TypingMode {
  return TYPING_MODES.includes(value as TypingMode);
}
