"use client";

import { useEffect, useRef } from "react";
import { unlock } from "@/lib/client/achievements";

/** An invisible marker after the last paragraph. Reaching it after a real read unlocks "Bookworm". */
export function ReadToEnd() {
  const marker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = marker.current;
    if (!el) return;
    const opened = Date.now();
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting) return;
      // Skimming straight to the bottom in a few seconds doesn't count.
      timer = window.setTimeout(() => {
        unlock("bookworm");
        observer.disconnect();
      }, Math.max(0, 20_000 - (Date.now() - opened)));
    });
    observer.observe(el);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return <div ref={marker} aria-hidden="true" style={{ height: 1 }} />;
}
