// Shapes shared by the story parser (build time) and the story player (browser).

export const EFFECTS = ["wave", "bounce", "shake", "big", "small", "slow", "fast", "fade", "strong", "code"] as const;
export type Effect = (typeof EFFECTS)[number];

export const MOODS = ["night", "dawn", "day", "calm", "warm", "screen", "tense"] as const;
export type Mood = (typeof MOODS)[number];

export type Token = { t: "text"; text: string; fx: Effect[] } | { t: "pause"; ms: number };

export interface StoryLine {
  speaker?: string;
  tokens: Token[];
  /** The line without markup, for screen readers and the backlog. */
  plain: string;
}

export interface StoryChoice {
  label: string;
  to: string;
}

export interface StoryScene {
  id: string;
  title: string;
  place?: string;
  time?: string;
  mood: Mood;
  lines: StoryLine[];
  choices: StoryChoice[];
  ending?: { title: string };
}

export interface StoryMeta {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  minutes: number;
  mood: Mood;
  start: string;
  sceneCount: number;
  endings: { id: string; title: string }[];
  published: boolean;
}

export interface Story extends StoryMeta {
  scenes: Record<string, StoryScene>;
  /** Scene ids in file order. */
  order: string[];
}
