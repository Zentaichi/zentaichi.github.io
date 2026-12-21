"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { achievements } from "@/lib/shared/achievements";
import { UNLOCK_EVENT, useUnlocked } from "@/lib/client/achievements";
import { AchievementIcon } from "@/components/play/achievement-icon";

interface Toast {
  key: number;
  id: string;
  leaving?: boolean;
}

/** Unlocks arrive as notification banners from the top of the screen, one at a time. */
export function AchievementToaster() {
  const [queue, setQueue] = useState<Toast[]>([]);
  const counter = useRef(0);
  const unlocked = useUnlocked();
  const total = achievements.length;
  const count = Object.keys(unlocked).length;

  useEffect(() => {
    const onUnlock = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      setQueue((q) => [...q, { key: ++counter.current, id }]);
    };
    window.addEventListener(UNLOCK_EVENT, onUnlock);
    return () => window.removeEventListener(UNLOCK_EVENT, onUnlock);
  }, []);

  const current = queue[0];

  useEffect(() => {
    if (!current || current.leaving) return;
    const leave = window.setTimeout(() => {
      setQueue((q) => q.map((t, i) => (i === 0 ? { ...t, leaving: true } : t)));
    }, 4200);
    return () => window.clearTimeout(leave);
  }, [current]);

  useEffect(() => {
    if (!current?.leaving) return;
    const done = window.setTimeout(() => setQueue((q) => q.slice(1)), 380);
    return () => window.clearTimeout(done);
  }, [current]);

  const item = current ? achievements.find((a) => a.id === current.id) : undefined;

  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      {item && current ? (
        <Link
          key={current.key}
          href="/achievements"
          className="toast"
          data-leaving={current.leaving ? "" : undefined}
          onMouseEnter={() => setQueue((q) => q.map((t, i) => (i === 0 ? { ...t, leaving: false, key: t.key } : t)))}
        >
          <span className="toast-tile">
            <AchievementIcon name={item.icon} size={20} />
          </span>
          <span className="toast-copy">
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </span>
          <span className="toast-count">
            {count}/{total}
          </span>
        </Link>
      ) : null}
    </div>
  );
}
