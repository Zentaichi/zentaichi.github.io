"use client";

import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { endings, story } from "@/lib/adventure-story";
import { addToSet, unlock } from "@/lib/client/achievements";

const FOUND_KEY = "zt:progress:endings";

export function Adventure() {
  const [path, setPath] = useState<string[]>(["start"]);
  const [found, setFound] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const node = story[path[path.length - 1]];
  const moved = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FOUND_KEY) ?? "[]");
      if (Array.isArray(saved)) setFound(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
    if (!node.ending) return;
    const set = addToSet("endings", node.ending.id);
    setFound([...set]);
    unlock("story-time");
    if (endings.every((e) => set.has(e.id))) unlock("every-ending");
  }, [node]);

  const go = (to: string) => {
    moved.current = true;
    setPath((p) => [...p, to]);
  };

  return (
    <div className="story-layout">
      <article className="w story">
        <h2 ref={heading} tabIndex={-1} className="story-step">
          {node.ending ? node.ending.title : path.length === 1 ? "The alert" : `Step ${path.length}`}
        </h2>
        <div key={path.length} className="story-text">
          {node.text.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {node.choices ? (
          <ul className="story-choices">
            {node.choices.map((choice) => (
              <li key={choice.to}>
                <button type="button" className="choice" onClick={() => go(choice.to)}>
                  {choice.label}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="story-end">
            <p className="w-caption">Ending {endings.findIndex((e) => e.id === node.ending?.id) + 1} of {endings.length}</p>
            <button type="button" className="button-primary button-sm" onClick={() => { moved.current = true; setPath(["start"]); }}>
              <RotateCcw size={16} strokeWidth={2.2} aria-hidden="true" /> Start over
            </button>
          </div>
        )}
      </article>

      <aside className="w endings" aria-labelledby="endings-title">
        <h2 id="endings-title" className="w-heading">Endings found · {found.length} of {endings.length}</h2>
        <ul>
          {endings.map((e) => {
            const got = found.includes(e.id);
            return (
              <li key={e.id} data-found={got ? "" : undefined}>
                <span className="tile tile-sm" aria-hidden="true">{got ? <Check size={16} strokeWidth={2.6} /> : "?"}</span>
                {got ? e.title : "Not found yet"}
              </li>
            );
          })}
        </ul>
        {path.length > 1 && !node.ending ? (
          <button type="button" className="quiet-button" onClick={() => setPath((p) => p.slice(0, -1))}>
            Go back a step
          </button>
        ) : null}
      </aside>
    </div>
  );
}
