"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Effect, StoryLine, Token } from "@/lib/story-types";
import type { StorySpeed } from "@/lib/client/story-progress";

/** Milliseconds per character at each speed. */
const BASE: Record<StorySpeed, number> = { slow: 52, normal: 30, fast: 13, instant: 0 };

interface Unit {
  ch: string;
  fx: Effect[];
  at: number;
  i: number;
}

type Group = { space: true; unit: Unit } | { space: false; units: Unit[] };

function timeline(tokens: Token[], speed: StorySpeed) {
  const base = BASE[speed];
  const units: Unit[] = [];
  let t = 0;
  for (const token of tokens) {
    if (token.t === "pause") {
      if (speed !== "instant") t += token.ms * (speed === "fast" ? 0.5 : speed === "slow" ? 1.2 : 1);
      continue;
    }
    const mult = token.fx.includes("slow") ? 3 : token.fx.includes("fast") ? 0.35 : 1;
    for (const ch of token.text) {
      units.push({ ch, fx: token.fx, at: t, i: units.length });
      t += base * mult;
      // Let sentences breathe the way someone reading aloud would.
      if (/[.!?…]/.test(ch)) t += base * 7 * mult;
      else if (/[,;:—]/.test(ch)) t += base * 3.5 * mult;
    }
  }
  return { units, total: t };
}

function groups(units: Unit[]) {
  const out: Group[] = [];
  for (const unit of units) {
    if (unit.ch === " ") out.push({ space: true, unit });
    else {
      const last = out[out.length - 1];
      if (last && !last.space) last.units.push(unit);
      else out.push({ space: false, units: [unit] });
    }
  }
  return out;
}

const fxClass = (fx: Effect[]) => fx.map((f) => `fx-${f}`).join(" ");

/** One story line, typed out letter by letter with its effects. */
export function StoryText({
  line,
  speed,
  revealed,
  onDone,
}: {
  line: StoryLine;
  speed: StorySpeed;
  revealed: boolean;
  onDone?: () => void;
}) {
  const { units } = useMemo(() => timeline(line.tokens, speed), [line, speed]);
  const parts = useMemo(() => groups(units), [units]);
  const [shown, setShown] = useState(revealed ? units.length : 0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (revealed || speed === "instant") {
      setShown(units.length);
      if (!revealed) done.current?.();
      return;
    }
    let frame = 0;
    let count = 0;
    const start = performance.now();
    setShown(0);
    const tick = (now: number) => {
      const elapsed = now - start;
      while (count < units.length && units[count].at <= elapsed) count++;
      setShown(count);
      if (count >= units.length) {
        done.current?.();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [units, revealed, speed]);

  return (
    <span className="vn-text" aria-hidden="true">
      {parts.map((part) =>
        part.space ? (
          <span key={part.unit.i} className={fxClass(part.unit.fx)}>
            {" "}
          </span>
        ) : (
          <span key={part.units[0].i} className="vn-w">
            {part.units.map((u) => (
              <span
                key={u.i}
                className={`vn-c ${fxClass(u.fx)}`}
                data-on={u.i < shown ? "" : undefined}
                style={{ "--i": u.i } as CSSProperties}
              >
                {u.ch}
              </span>
            ))}
          </span>
        ),
      )}
    </span>
  );
}
