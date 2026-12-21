"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, Trophy } from "lucide-react";
import { achievements } from "@/lib/shared/achievements";
import { useUnlocked } from "@/lib/client/achievements";

export function AchievementsWidget({ style }: { style?: CSSProperties }) {
  const unlocked = useUnlocked();
  const count = achievements.filter((a) => unlocked[a.id]).length;

  return (
    <Link href="/achievements/" className="w w-s w-link ach-widget" data-widget="achievements" data-label="Achievements" style={style}>
      <span className="tile" aria-hidden="true"><Trophy size={20} strokeWidth={2} /></span>
      <p className="w-figure-sm">
        <span className="tnum">{count}</span> of {achievements.length}
      </p>
      <p className="w-caption">Achievements found</p>
      <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
    </Link>
  );
}
