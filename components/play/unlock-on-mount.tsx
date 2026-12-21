"use client";

import { useEffect } from "react";
import { unlock } from "@/lib/client/achievements";

export function UnlockOnMount({ id, delay = 900 }: { id: string; delay?: number }) {
  useEffect(() => {
    const timer = window.setTimeout(() => unlock(id), delay);
    return () => window.clearTimeout(timer);
  }, [id, delay]);
  return null;
}
