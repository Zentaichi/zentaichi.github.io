"use client";

import { addToSet, unlock } from "@/lib/client/achievements";

export interface StorySave {
  path: string[];
  line: number;
}

export type StorySpeed = "slow" | "normal" | "fast" | "instant";
export const SPEEDS: StorySpeed[] = ["slow", "normal", "fast", "instant"];

const saveKey = (slug: string) => `zt:story:${slug}`;
const seenKey = (slug: string) => `zt:story:${slug}:seen`;
const SPEED_KEY = "zt:story:speed";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function readSave(slug: string, scenes: Record<string, unknown>): StorySave | null {
  const save = read<StorySave | null>(saveKey(slug), null);
  if (!save || !Array.isArray(save.path) || !save.path.length || !save.path.every((id) => id in scenes)) return null;
  return { path: save.path, line: Math.max(0, Number(save.line) || 0) };
}

export function writeSave(slug: string, save: StorySave | null) {
  write(saveKey(slug), save);
}

export function readSeen(slug: string): string[] {
  const seen = read<string[]>(seenKey(slug), []);
  return Array.isArray(seen) ? seen : [];
}

export function markSeen(slug: string, id: string) {
  const seen = new Set(readSeen(slug));
  seen.add(id);
  write(seenKey(slug), [...seen]);
  return [...seen];
}

export function readEndings(slug: string): string[] {
  const found = read<string[]>(`zt:progress:endings:${slug}`, []);
  // The 2 a.m. Deploy used to be the only story, and kept its endings under a shared key.
  const legacy = slug === "2am-deploy" ? read<string[]>("zt:progress:endings", []) : [];
  return [...new Set([...(Array.isArray(found) ? found : []), ...(Array.isArray(legacy) ? legacy : [])])];
}

export function recordEnding(slug: string, id: string, all: string[]) {
  const set = addToSet(`endings:${slug}`, id);
  for (const old of readEndings(slug)) set.add(old);
  unlock("story-time");
  if (all.every((e) => set.has(e))) unlock("every-ending");
  return [...set];
}

export function readSpeed(): StorySpeed {
  const speed = read<StorySpeed>(SPEED_KEY, "normal");
  return SPEEDS.includes(speed) ? speed : "normal";
}

export function writeSpeed(speed: StorySpeed) {
  write(SPEED_KEY, speed);
}
