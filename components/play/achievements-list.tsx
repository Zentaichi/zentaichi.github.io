"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { achievements } from "@/lib/shared/achievements";
import { resetAchievements, useUnlocked } from "@/lib/client/achievements";
import { api } from "@/lib/client/api";
import { AchievementIcon } from "@/components/play/achievement-icon";

export function AchievementsList() {
  const unlocked = useUnlocked();
  const [stats, setStats] = useState<{ visitors: number; counts: Record<string, number> } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const count = achievements.filter((a) => unlocked[a.id]).length;

  useEffect(() => {
    void api<{ visitors: number; counts: Record<string, number> }>("/achievements").then((r) => r.ok && setStats(r.data));
  }, []);

  const share = (id: string) => {
    if (!stats || stats.visitors < 5) return null;
    const pct = Math.min(100, ((stats.counts[id] ?? 0) / stats.visitors) * 100);
    return pct < 1 ? "Found by under 1% of visitors" : `Found by ${Math.round(pct)}% of visitors`;
  };

  return (
    <>
      <div className="ach-summary">
        <p className="w-figure">
          <span className="tnum">{count}</span>
          <small> of {achievements.length} found</small>
        </p>
        <div className="ach-reset">
          {confirming ? (
            <>
              <span className="w-caption">Clear every achievement in this browser?</span>
              <button type="button" className="pill-button pill-sm" onClick={() => setConfirming(false)}>Keep them</button>
              <button type="button" className="pill-button pill-sm danger" onClick={() => { resetAchievements(); setConfirming(false); }}>Reset</button>
            </>
          ) : (
            <button type="button" className="quiet-button" onClick={() => setConfirming(true)}>Reset progress</button>
          )}
        </div>
      </div>

      <ul className="ach-grid">
        {achievements.map((a) => {
          const got = Boolean(unlocked[a.id]);
          const hidden = a.secret && !got;
          const rarity = share(a.id);
          return (
            <li key={a.id} className="w ach" data-got={got ? "" : undefined}>
              <span className="ach-tile" aria-hidden="true">{hidden ? <Lock size={18} strokeWidth={2.2} /> : <AchievementIcon name={a.icon} size={20} />}</span>
              <div>
                <h2>{hidden ? "Secret" : a.title}</h2>
                <p>{hidden ? a.hint : a.description}</p>
                <p className="w-caption">
                  {got
                    ? `Unlocked ${new Date(unlocked[a.id]).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                    : "Locked"}
                  {rarity ? ` · ${rarity}` : ""}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
