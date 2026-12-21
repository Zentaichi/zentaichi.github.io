import { clientSystems, experiences, projects } from "@/components/portfolio/data";

// Lines from my own notes, kept verbatim apart from punctuation.
const notes = [
  "I came to realize, once again, how refreshing it feels to learn something new after years on end using the same Laravel and Vue.js stack.",
  "I'm slowly pushing through FreeCodeCamp's course and I'm currently halfway done.",
  "I followed the basic tutorial project to make my very own Tic-Tac-Toe game.",
  "It's really inspiring to see the portfolios of other web developers and designers.",
  "First I'll have to study them and build my skills slow and steady.",
  "Five years from now, I'll surely be adept in using all the juicy tech I can get my grimy hands on.",
];

const personal = [
  "Currently playing Deadlock.",
  "Currently learning Python, Rust and mobile development.",
  "I like board games, and lately that means Onitama.",
  "I like dogs and cats.",
  "I like choose-your-own-adventure stories.",
];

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

export const passages: string[] = [
  ...projects.flatMap((p) => sentences(p.description)),
  ...projects.map((p) => p.summary),
  ...clientSystems.flatMap((c) => sentences(c.description)),
  ...experiences.flatMap((e) => sentences(e.description)),
  ...notes,
  ...personal,
].map(toAscii);

/** Shuffle whole sentences together until there is more text than anyone could type in the time. */
export function buildText(seconds: number, random = Math.random) {
  const target = seconds * 22;
  const pool = [...passages];
  const out: string[] = [];
  let length = 0;
  while (length < target) {
    if (pool.length === 0) pool.push(...passages);
    const [pick] = pool.splice(Math.floor(random() * pool.length), 1);
    out.push(pick);
    length += pick.length + 1;
  }
  return out.join(" ");
}
