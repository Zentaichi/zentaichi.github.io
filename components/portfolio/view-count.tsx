"use client";

import { useEffect } from "react";
import { api } from "@/lib/client/api";
import { liveStore, useLive } from "@/lib/client/live";

const format = new Intl.NumberFormat("en-US");
const queue = new Set<string>();
let timer: number | undefined;

// Every ViewCount on a page asks in one request.
function request(path: string) {
  queue.add(path);
  window.clearTimeout(timer);
  timer = window.setTimeout(async () => {
    const paths = [...queue];
    queue.clear();
    const result = await api<Record<string, number>>(`/views?paths=${encodeURIComponent(paths.join(","))}`);
    if (result.ok) liveStore.set((s) => ({ ...s, views: { ...result.data, ...s.views } }));
  }, 50);
}

export function ViewCount({ path, prefix = "", wrap = false }: { path: string; prefix?: string; wrap?: boolean }) {
  const live = useLive();
  const views = live.views[path];

  useEffect(() => {
    if (liveStore.get().views[path] === undefined) request(path);
  }, [path]);

  if (views === undefined) return null;
  const text = `${format.format(views)} ${views === 1 ? "view" : "views"}`;
  return wrap ? <span>{text}</span> : <>{prefix}{text}</>;
}
