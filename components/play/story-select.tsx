"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock3, Flag, GitBranch, RotateCcw } from "lucide-react";
import type { StoryMeta } from "@/lib/story-types";
import { readEndings, writeSave } from "@/lib/client/story-progress";

interface Progress {
  found: string[];
  saved: boolean;
}

export function StorySelect({ stories }: { stories: StoryMeta[] }) {
  const [progress, setProgress] = useState<Record<string, Progress>>({});

  useEffect(() => {
    const next: Record<string, Progress> = {};
    for (const s of stories) {
      let saved = false;
      try {
        const save = JSON.parse(localStorage.getItem(`zt:story:${s.slug}`) ?? "null");
        const at = save?.path?.[save.path.length - 1];
        // A run that ended is finished, not in progress.
        saved = typeof at === "string" && !s.endings.some((e) => e.id === at);
      } catch {}
      next[s.slug] = { found: readEndings(s.slug), saved };
    }
    setProgress(next);
  }, [stories]);

  if (!stories.length) return <p className="w-caption">No stories yet. Check back soon.</p>;

  return (
    <ul className="story-shelf">
      {stories.map((story) => {
        const p = progress[story.slug];
        const found = p?.found.length ?? 0;
        const href = `/play/stories/${story.slug}/`;
        return (
          <li key={story.slug} className="w story-card">
            <div className="story-cover vn-art" data-mood={story.mood} aria-hidden="true">
              <span className="vn-orb" />
              <span className="vn-floor" />
              <span className="story-cover-title">{story.title}</span>
            </div>
            <div className="story-card-body">
              {story.tags.length ? (
                <ul className="story-tags" aria-label="Tags">
                  {story.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              ) : null}
              <h2 className="story-card-title">
                <Link href={href} className="story-card-link">
                  {story.title}
                </Link>
              </h2>
              <p className="story-card-summary">{story.summary}</p>
              <ul className="story-facts">
                <li>
                  <Clock3 size={15} strokeWidth={2.3} aria-hidden="true" /> {story.minutes} min a run
                </li>
                <li>
                  <GitBranch size={15} strokeWidth={2.3} aria-hidden="true" /> {story.sceneCount} scenes
                </li>
                <li>
                  <Flag size={15} strokeWidth={2.3} aria-hidden="true" /> {`${found}/${story.endings.length}`} endings found
                </li>
              </ul>
              <span className="story-endbar" aria-hidden="true">
                {story.endings.map((e) => (
                  <i key={e.id} data-found={p?.found.includes(e.id) ? "" : undefined} />
                ))}
              </span>
              <div className="story-card-actions">
                <Link href={href} className="button-primary button-sm" onClick={() => !p?.saved && writeSave(story.slug, null)}>
                  {p?.saved ? "Continue" : found ? "Play again" : "Start reading"} <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                </Link>
                {p?.saved ? (
                  <Link href={href} className="quiet-button" onClick={() => writeSave(story.slug, null)}>
                    <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" /> Start over
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
