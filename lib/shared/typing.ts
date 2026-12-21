// Shared between the browser and Pages Functions.

export const TYPING_MODES = [15, 30, 60] as const;
export type TypingMode = (typeof TYPING_MODES)[number];

/** Anything above this is treated as a bot or a paste. */
export const MAX_WPM = 250;

/** Standard WPM: five characters per word, counting only correctly typed characters. */
export function computeWpm(correctChars: number, seconds: number) {
  if (seconds <= 0) return 0;
  return Math.round(((correctChars / 5) / (seconds / 60)) * 10) / 10;
}

export function isMode(value: unknown): value is TypingMode {
  return TYPING_MODES.includes(value as TypingMode);
}
