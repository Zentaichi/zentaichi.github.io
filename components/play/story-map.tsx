"use client";

import { useEffect, useMemo, useRef } from "react";
import { Flag, Lock } from "lucide-react";
import type { Story } from "@/lib/story-types";

const W = 168;
const H = 58;
const GX = 52;
const GY = 18;
const PAD = 12;

interface Node {
  id: string;
  x: number;
  y: number;
}

/** Lays scenes out in columns by how many choices it takes to reach them. */
function layout(story: Story) {
  const depth: Record<string, number> = { [story.start]: 0 };
  const queue = [story.start];
  while (queue.length) {
    const id = queue.shift()!;
    for (const c of story.scenes[id].choices) {
      if (depth[c.to] === undefined) {
        depth[c.to] = depth[id] + 1;
        queue.push(c.to);
      }
    }
  }
  // Scenes nothing links to still get a place at the end.
  const maxDepth = Math.max(0, ...Object.values(depth));
  for (const id of story.order) if (depth[id] === undefined) depth[id] = maxDepth + 1;

  const columns: string[][] = [];
  for (const id of story.order) (columns[depth[id]] ??= []).push(id);
  const tallest = Math.max(...columns.map((c) => c?.length ?? 0));
  const nodes: Record<string, Node> = {};
  columns.forEach((column, d) => {
    const offset = ((tallest - column.length) * (H + GY)) / 2;
    column.forEach((id, row) => {
      nodes[id] = { id, x: PAD + d * (W + GX), y: PAD + offset + row * (H + GY) };
    });
  });
  return {
    nodes,
    width: PAD * 2 + columns.length * W + (columns.length - 1) * GX,
    height: PAD * 2 + tallest * H + (tallest - 1) * GY,
  };
}

export function StoryMap({
  story,
  path,
  seen,
  found,
  onJump,
}: {
  story: Story;
  path: string[];
  seen: string[];
  found: string[];
  onJump: (index: number) => void;
}) {
  const { nodes, width, height } = useMemo(() => layout(story), [story]);
  const current = path[path.length - 1];
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    const node = nodes[current];
    if (!el || !node) return;
    // Wait a frame: the dialog opens after this panel mounts.
    const frame = requestAnimationFrame(() => {
      el.scrollLeft = node.x + W / 2 - el.clientWidth / 2;
    });
    return () => cancelAnimationFrame(frame);
  }, [nodes, current]);
  const seenSet = new Set(seen);
  const taken = new Set(path.slice(1).map((id, i) => `${path[i]}>${id}`));

  const edges = story.order.flatMap((from) =>
    story.scenes[from].choices.map((c) => {
      const a = nodes[from];
      const b = nodes[c.to];
      const x1 = a.x + W;
      const y1 = a.y + H / 2;
      const y2 = b.y + H / 2;
      // Scenes in the same column link with a loop out to the right.
      const sameColumn = a.x === b.x;
      const x2 = sameColumn ? b.x + W : b.x;
      const bend = sameColumn ? 30 : Math.max(36, Math.abs(x2 - x1) / 2);
      const d = sameColumn
        ? `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 + bend} ${y2}, ${x2} ${y2}`
        : `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
      const state = taken.has(`${from}>${c.to}`) ? "path" : seenSet.has(from) && seenSet.has(c.to) ? "seen" : "unknown";
      return { key: `${from}>${c.to}`, d, state };
    }),
  );

  return (
    <div className="map">
      <div className="map-stats">
        <p><strong className="tnum">{story.order.filter((id) => seenSet.has(id)).length}</strong> of {story.sceneCount} scenes seen</p>
        <p><strong className="tnum">{found.length}</strong> of {story.endings.length} endings found</p>
      </div>
      <div ref={scroller} className="map-scroll" tabIndex={0} aria-label="Story map. Scroll sideways to see every scene.">
        <div className="map-canvas" style={{ width, height }}>
          <svg className="map-edges" width={width} height={height} aria-hidden="true">
            {edges
              .sort((a, b) => (a.state === "path" ? 1 : 0) - (b.state === "path" ? 1 : 0))
              .map((e) => (
                <path key={e.key} d={e.d} data-state={e.state} />
              ))}
          </svg>
          <ol className="map-nodes">
            {story.order.map((id) => {
              const scene = story.scenes[id];
              const node = nodes[id];
              const known = seenSet.has(id);
              const step = path.lastIndexOf(id);
              const isCurrent = id === current;
              const canJump = step >= 0 && !isCurrent;
              const label = known ? scene.title : scene.ending ? "Undiscovered ending" : "Not found yet";
              const body = (
                <>
                  <span className="map-node-title">
                    {scene.ending ? <Flag size={13} strokeWidth={2.4} aria-hidden="true" /> : !known ? <Lock size={12} strokeWidth={2.4} aria-hidden="true" /> : null}
                    {known ? scene.title : "???"}
                  </span>
                  <span className="map-node-meta">
                    {isCurrent ? "You are here" : step >= 0 ? `Step ${step + 1} · go back` : known ? (scene.ending ? "Ending found" : "Seen before") : scene.ending ? "Ending" : "Unexplored"}
                  </span>
                </>
              );
              return (
                <li
                  key={id}
                  className="map-node"
                  data-state={isCurrent ? "current" : step >= 0 ? "path" : known ? "seen" : "unknown"}
                  data-ending={scene.ending ? "" : undefined}
                  style={{ left: node.x, top: node.y, width: W, height: H }}
                >
                  {canJump ? (
                    <button type="button" onClick={() => onJump(step)} aria-label={`Go back to ${label}, step ${step + 1}`}>
                      {body}
                    </button>
                  ) : (
                    <div aria-label={isCurrent ? `${label}, you are here` : label}>{body}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <ul className="map-legend" aria-label="Legend">
        <li data-k="path">Your path</li>
        <li data-k="seen">Seen before</li>
        <li data-k="unknown">Not found yet</li>
      </ul>
    </div>
  );
}
