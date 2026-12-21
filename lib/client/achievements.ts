"use client";

import { achievements, achievementIds } from "@/lib/shared/achievements";
import { api } from "@/lib/client/api";
import { visitorId } from "@/lib/client/visitor";
import { createStore, useStore } from "@/lib/client/store";

const KEY = "zt:achievements";
const PENDING = "zt:achievements:pending";
const PROGRESS = "zt:progress";

export type Unlocked = Record<string, number>;

const store = createStore<Unlocked>({});
let loaded = false;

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
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function loadAchievements() {
  if (loaded) return;
  loaded = true;
  const saved = read<Unlocked>(KEY, {});
  store.set(Object.fromEntries(Object.entries(saved).filter(([id]) => achievementIds.has(id))));
  void flush();
}

let flushTimer: number | undefined;

/** Unlocks are reported in small batches; anything that fails stays queued for the next visit. */
async function flush() {
  const queue = read<string[]>(PENDING, []);
  if (queue.length === 0) return;
  const result = await api("/achievements", { body: { visitor: visitorId(), ids: queue }, keepalive: true });
  if (result.ok || result.status === 400) {
    const still = read<string[]>(PENDING, []).filter((id) => !queue.includes(id));
    write(PENDING, still);
  }
}

export const UNLOCK_EVENT = "zt:unlock";

export function unlock(id: string) {
  loadAchievements();
  if (!achievementIds.has(id) || store.get()[id]) return;
  const next = { ...store.get(), [id]: Date.now() };
  store.set(next);
  write(KEY, next);
  write(PENDING, [...new Set([...read<string[]>(PENDING, []), id])]);
  window.dispatchEvent(new CustomEvent(UNLOCK_EVENT, { detail: id }));
  window.clearTimeout(flushTimer);
  flushTimer = window.setTimeout(() => void flush(), 1500);

  const others = achievements.filter((a) => a.id !== "completionist");
  if (id !== "completionist" && others.every((a) => next[a.id])) {
    window.setTimeout(() => unlock("completionist"), 2600);
  }
}

export function resetAchievements() {
  store.set({});
  write(KEY, {});
  write(PENDING, []);
  write(PROGRESS, {});
}

export function useUnlocked() {
  return useStore(store, {});
}

/** Counters and sets behind multi-step achievements (pixels placed, pages visited, endings found). */
export function bumpProgress(key: string, by = 1) {
  const progress = read<Record<string, number>>(PROGRESS, {});
  progress[key] = (progress[key] ?? 0) + by;
  write(PROGRESS, progress);
  return progress[key];
}

export function addToSet(key: string, value: string) {
  const saved = read<string[]>(`${PROGRESS}:${key}`, []);
  const set = new Set(Array.isArray(saved) ? saved : []);
  set.add(value);
  write(`${PROGRESS}:${key}`, [...set]);
  return set;
}
