import { clientSystems, experiences, projects } from "@/components/portfolio/data";
import type { TypingSource } from "@/lib/shared/typing";

// Lines from my own notes, kept verbatim apart from punctuation.
const notes = [
  "I came to realize, once again, how refreshing it feels to learn something new after years on end using the same Laravel and Vue.js stack.",
  "I'm slowly pushing through FreeCodeCamp's course and I'm currently halfway done.",
  "I followed the basic tutorial project to make my very own Tic-Tac-Toe game.",
  "It's really inspiring to see the portfolios of other web developers and designers.",
  "First I'll have to study them and build my skills slow and steady.",
  "Five years from now, I'll surely be adept in using all the juicy tech I can get my grimy hands on.",
  "Currently playing Deadlock.",
  "Currently learning Python, Rust and mobile development.",
  "I like board games, and lately that means Onitama.",
  "I like dogs and cats.",
  "I like choose-your-own-adventure stories.",
];

// The 200 most common English words, for plain speed practice.
const common = (
  "the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase early course change help line"
).split(" ");

const sources: Record<Exclude<TypingSource, "common">, string[]> = {
  work: [
    ...projects.flatMap((p) => sentences(p.description)),
    ...projects.map((p) => p.summary),
    ...clientSystems.flatMap((c) => sentences(c.description)),
    ...experiences.flatMap((e) => sentences(e.description)),
  ],
  notes,
};

export const sourceLabels: Record<TypingSource, string> = {
  work: "My work",
  notes: "My notes",
  common: "Common words",
};

/** Typing tests are plain ASCII so every character is on a standard keyboard. */
export function toAscii(text: string) {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/→|›/g, "to")
    .replace(/·/g, ",")
    .replace(/…/g, "...")
    .replace(/×/g, "x")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sentences(text: string) {
  return text.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()).filter((s) => s.length > 24) ?? [];
}

export interface TextOptions {
  source: TypingSource;
  punctuation: boolean;
  numbers: boolean;
  /** Stop after this many words (word mode), or after enough text for the time (time mode). */
  words?: number;
  seconds?: number;
}

function strip(word: string, punctuation: boolean, numbers: boolean) {
  let w = word;
  if (!numbers && /\d/.test(w)) return "";
  if (!punctuation) w = w.toLowerCase().replace(/[^a-z0-9']/g, "").replace(/^'+|'+$/g, "");
  return w;
}

function randomNumber(random: () => number) {
  const r = random();
  if (r < 0.5) return String(Math.floor(random() * 100));
  if (r < 0.8) return String(Math.floor(random() * 9000) + 1000);
  return `${Math.floor(random() * 50) + 1},${String(Math.floor(random() * 1000)).padStart(3, "0")}`;
}

/** Sprinkle sentence punctuation over plain words, the way a prose passage would have it. */
function punctuate(words: string[], random: () => number) {
  let capital = true;
  return words.map((word, i) => {
    let w = capital ? word[0].toUpperCase() + word.slice(1) : word;
    capital = false;
    const r = random();
    if (i === words.length - 1 || r < 0.09) {
      w += random() < 0.8 ? "." : random() < 0.5 ? "?" : "!";
      capital = true;
    } else if (r < 0.19) w += ",";
    else if (r < 0.215) w += ";";
    else if (r < 0.23) w = `"${w}"`;
    else if (r < 0.245) w = `(${w})`;
    return w;
  });
}

export function buildText(options: TextOptions, random = Math.random) {
  const target = options.words ?? Math.ceil((options.seconds ?? 30) * 4.4);
  let words: string[] = [];

  if (options.source === "common") {
    while (words.length < target) {
      words.push(options.numbers && random() < 0.1 ? randomNumber(random) : common[Math.floor(random() * common.length)]);
    }
    if (options.punctuation) words = punctuate(words, random);
  } else {
    const all = sources[options.source].map(toAscii);
    const pool: string[] = [];
    while (words.length < target) {
      if (pool.length === 0) pool.push(...all);
      const [pick] = pool.splice(Math.floor(random() * pool.length), 1);
      for (const raw of pick.split(" ")) {
        const w = strip(raw, options.punctuation, options.numbers);
        if (w) words.push(w);
      }
      if (options.numbers && !options.punctuation) words.push(randomNumber(random));
    }
  }

  return words.slice(0, target).join(" ");
}
