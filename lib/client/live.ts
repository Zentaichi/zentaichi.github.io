"use client";

import { createStore, useStore } from "@/lib/client/store";

export interface LiveStats {
  status: "loading" | "ready" | "offline";
  visits: number;
  online: number;
  views: Record<string, number>;
}

export const liveStore = createStore<LiveStats>({ status: "loading", visits: 0, online: 0, views: {} });

export function useLive() {
  return useStore(liveStore, liveStore.get());
}
