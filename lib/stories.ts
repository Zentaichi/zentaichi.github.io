import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { EFFECTS, MOODS, type Effect, type Mood, type Story, type StoryLine, type StoryMeta, type StoryScene, type Token } from "@/lib/story-types";

/**
 * Stories live in content/stories/*.md. The format is documented in
 * content/stories/README.md. Mistakes in a story file fail the build with
 * the file, scene and line, so a broken story never ships.
 */
const storiesDirectory = path.join(process.cwd(), "content/stories");

class StoryError extends Error {
  constructor(file: string, line: number, message: string) {
    super(`${file}:${line}: ${message}`);
  }
}

const SCENE_RE = /^#\s+([a-z0-9][a-z0-9-]*)\s*$/;
const CHOICE_RE = /^[-*]\s+\[(.+?)\]\(([a-z0-9][a-z0-9-]*)\)\s*$/;
const DIRECTIVE_RE = /^@(\w+)\s*(.*)$/;
const SPEAKER_RE = /^([^:{}]{1,32})::\s*(.*)$/;

/** Inline markup: {wave}…{/wave}, {/} closes the latest effect, {pause} or {pause=800}, **strong**. */
function parseInline(source: string, file: string, lineNo: number): { tokens: Token[]; plain: string } {
  const tokens: Token[] = [];
  const stack: Effect[] = [];
  let buffer = "";
  let plain = "";

  const flush = () => {
    if (!buffer) return;
    tokens.push({ t: "text", text: buffer, fx: [...stack] });
    plain += buffer;
    buffer = "";
  };

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "\\" && i + 1 < source.length) {
      buffer += source[++i];
      continue;
    }
    if (ch === "*" && source[i + 1] === "*") {
      flush();
      const at = stack.lastIndexOf("strong");
      if (at >= 0) stack.splice(at, 1);
      else stack.push("strong");
      i++;
      continue;
    }
    if (ch === "{") {
      const end = source.indexOf("}", i);
      if (end < 0) throw new StoryError(file, lineNo, `Unclosed "{" in: ${source}`);
      const tag = source.slice(i + 1, end).trim();
      i = end;
      flush();
      if (tag === "/") {
        if (!stack.length) throw new StoryError(file, lineNo, `"{/}" with no effect open.`);
        stack.pop();
      } else if (tag.startsWith("/")) {
        const name = tag.slice(1) as Effect;
        const at = stack.lastIndexOf(name);
        if (at < 0) throw new StoryError(file, lineNo, `"{/${name}}" closes an effect that isn't open.`);
        stack.splice(at, 1);
      } else if (tag === "pause" || tag.startsWith("pause=")) {
        const ms = tag === "pause" ? 500 : Number(tag.slice(6));
        if (!Number.isFinite(ms) || ms < 0 || ms > 5000) throw new StoryError(file, lineNo, `Pauses are 0 to 5000 ms, got "${tag}".`);
        tokens.push({ t: "pause", ms });
      } else if ((EFFECTS as readonly string[]).includes(tag)) {
        stack.push(tag as Effect);
      } else {
        throw new StoryError(file, lineNo, `Unknown effect "{${tag}}". Use one of: ${EFFECTS.join(", ")}, pause.`);
      }
      continue;
    }
    buffer += ch;
  }
  flush();
  // Effects left open simply end with the line.
  return { tokens, plain: plain.replace(/\s+/g, " ").trim() };
}

function parseStory(file: string, raw: string): Story {
  const { data, content } = matter(raw);
  const slug = path.basename(file, ".md");
  const scenes: Record<string, StoryScene> = {};
  const order: string[] = [];
  let scene: StoryScene | null = null;
  const lineOffset = raw.split("\n").length - content.split("\n").length;

  content.split(/\r?\n/).forEach((rawLine, index) => {
    const lineNo = index + 1 + lineOffset;
    const line = rawLine.trim();
    if (!line || line.startsWith("//") || /^<!--.*-->$/.test(line)) return;

    const sceneMatch = SCENE_RE.exec(line);
    if (sceneMatch) {
      const id = sceneMatch[1];
      if (scenes[id]) throw new StoryError(file, lineNo, `Scene "${id}" is defined twice.`);
      scene = { id, title: "", mood: (data.mood as Mood) ?? "calm", lines: [], choices: [] };
      if (order.length) {
        const previous = scenes[order[order.length - 1]];
        scene.mood = previous.mood;
        scene.place = previous.place;
        scene.time = previous.time;
      }
      scenes[id] = scene;
      order.push(id);
      return;
    }
    if (!scene) throw new StoryError(file, lineNo, `Text before the first scene. Start scenes with "# scene-id".`);
    const current: StoryScene = scene;

    const choice = CHOICE_RE.exec(line);
    if (choice) {
      current.choices.push({ label: choice[1], to: choice[2] });
      return;
    }

    const directive = DIRECTIVE_RE.exec(line);
    if (directive) {
      const [, name, value] = directive;
      if (name === "title") current.title = value;
      else if (name === "place") current.place = value || undefined;
      else if (name === "time") current.time = value || undefined;
      else if (name === "mood") {
        if (!(MOODS as readonly string[]).includes(value)) throw new StoryError(file, lineNo, `Unknown mood "${value}". Use one of: ${MOODS.join(", ")}.`);
        current.mood = value as Mood;
      } else if (name === "ending") current.ending = { title: value || "The end" };
      else throw new StoryError(file, lineNo, `Unknown directive "@${name}". Use @title, @place, @time, @mood or @ending.`);
      return;
    }

    const speaker = SPEAKER_RE.exec(line);
    const body = speaker ? speaker[2] : line;
    const parsed = parseInline(body, file, lineNo);
    const storyLine: StoryLine = { tokens: parsed.tokens, plain: parsed.plain };
    if (speaker) storyLine.speaker = speaker[1].trim();
    current.lines.push(storyLine);
  });

  if (!order.length) throw new StoryError(file, 1, "The story has no scenes.");
  const start = typeof data.start === "string" ? data.start : order[0];
  if (!scenes[start]) throw new StoryError(file, 1, `The start scene "${start}" doesn't exist.`);

  for (const id of order) {
    const s = scenes[id];
    if (!s.lines.length) throw new StoryError(file, 1, `Scene "${id}" has no text.`);
    if (s.ending && s.choices.length) throw new StoryError(file, 1, `Scene "${id}" is an ending but also has choices.`);
    if (!s.ending && !s.choices.length) throw new StoryError(file, 1, `Scene "${id}" has no choices. Add "* [Choice](scene-id)" lines or "@ending Title".`);
    for (const c of s.choices) {
      if (!scenes[c.to]) throw new StoryError(file, 1, `Scene "${id}" links to "${c.to}", which doesn't exist.`);
    }
    if (!s.title) s.title = s.ending?.title ?? s.lines[0].plain.split(" ").slice(0, 5).join(" ").replace(/[.,;:!?]+$/, "");
  }

  const endings = order.filter((id) => scenes[id].ending).map((id) => ({ id, title: scenes[id].ending!.title }));
  if (!endings.length) throw new StoryError(file, 1, "The story has no ending. Mark at least one scene with @ending.");

  const mood = (MOODS as readonly string[]).includes(data.mood) ? (data.mood as Mood) : scenes[start].mood;
  return {
    slug,
    title: String(data.title ?? slug),
    summary: String(data.summary ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    minutes: Number(data.minutes) || Math.max(1, Math.round(order.reduce((n, id) => n + scenes[id].lines.length, 0) / 6)),
    mood,
    start,
    sceneCount: order.length,
    endings,
    published: data.published !== false,
    scenes,
    order,
  };
}

let cache: Story[] | null = null;

export function getAllStories(): Story[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  if (!fs.existsSync(storiesDirectory)) return [];
  cache = fs
    .readdirSync(storiesDirectory)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_") && f.toLowerCase() !== "readme.md")
    .map((f) => parseStory(f, fs.readFileSync(path.join(storiesDirectory, f), "utf8")))
    .filter((s) => s.published)
    .sort((a, b) => a.title.localeCompare(b.title));
  return cache;
}

export function getStory(slug: string) {
  return getAllStories().find((s) => s.slug === slug) ?? null;
}

export function toMeta({ scenes: _scenes, order: _order, ...meta }: Story): StoryMeta {
  return meta;
}
