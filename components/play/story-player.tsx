"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Check, ChevronsDown, Clock3, Flag, Gauge, History, Map as MapIcon, MapPin, Pause, Play, RotateCcw } from "lucide-react";
import type { Story } from "@/lib/story-types";
import {
  markSeen,
  readEndings,
  readSave,
  readSeen,
  readSpeed,
  recordEnding,
  SPEEDS,
  writeSave,
  writeSpeed,
  type StorySpeed,
} from "@/lib/client/story-progress";
import { StoryText } from "@/components/play/story-text";
import { StoryMap } from "@/components/play/story-map";
import { Sheet } from "@/components/play/sheet";

const speedLabel: Record<StorySpeed, string> = { slow: "Slow", normal: "Normal", fast: "Fast", instant: "Instant" };

export function StoryPlayer({ story }: { story: Story }) {
  const [ready, setReady] = useState(false);
  const [path, setPath] = useState<string[]>([story.start]);
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState(false);
  const [all, setAll] = useState(false);
  const [speed, setSpeed] = useState<StorySpeed>("normal");
  const [auto, setAuto] = useState(false);
  const [panel, setPanel] = useState<null | "map" | "log">(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const recorded = useRef("");

  const sceneId = path[path.length - 1];
  const scene = story.scenes[sceneId];
  const last = scene.lines.length - 1;
  const current = scene.lines[Math.min(line, last)];
  const atEnd = all || (typed && line >= last);
  const showChoices = atEnd && scene.choices.length > 0;
  const ending = atEnd && scene.ending ? scene.ending : null;

  useEffect(() => {
    setSpeed(readSpeed());
    setSeen(readSeen(story.slug));
    setFound(readEndings(story.slug));
    const save = readSave(story.slug, story.scenes);
    if (save) {
      setPath(save.path);
      setLine(Math.min(save.line, story.scenes[save.path[save.path.length - 1]].lines.length - 1));
      setTyped(true);
    }
    setReady(true);
  }, [story]);

  useEffect(() => {
    if (!ready) return;
    writeSave(story.slug, { path, line });
  }, [ready, story.slug, path, line]);

  useEffect(() => {
    if (ready) setSeen(markSeen(story.slug, sceneId));
  }, [ready, story.slug, sceneId]);

  useEffect(() => {
    if (!ending) return;
    const key = `${path.length}:${sceneId}`;
    if (recorded.current === key) return;
    recorded.current = key;
    setFound(recordEnding(story.slug, sceneId, story.endings.map((e) => e.id)));
  }, [ending, path.length, sceneId, story]);

  const advance = useCallback(() => {
    if (all) return;
    if (!typed) setTyped(true);
    else if (line < last) {
      setLine(line + 1);
      setTyped(false);
    }
  }, [all, typed, line, last]);

  const enter = (next: string[]) => {
    setPath(next);
    setLine(0);
    setTyped(false);
    setAll(false);
    setPanel(null);
    stage.current?.focus({ preventScroll: true });
  };

  const choose = useCallback(
    (to: string) => {
      setPath((p) => [...p, to]);
      setLine(0);
      setTyped(false);
      setAll(false);
      stage.current?.focus({ preventScroll: true });
    },
    [],
  );

  const showAll = () => {
    setAll(true);
    setLine(last);
    setTyped(true);
    setAuto(false);
  };

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    writeSpeed(next);
  };

  // Auto mode reads on by itself, pausing a little longer for longer lines.
  useEffect(() => {
    if (!auto || !typed || atEnd || panel) return;
    const timer = window.setTimeout(advance, 900 + current.plain.length * 22);
    return () => window.clearTimeout(timer);
  }, [auto, typed, atEnd, panel, advance, current]);

  const keys = useRef({ advance, choose, choices: showChoices ? scene.choices : [] });
  keys.current = { advance, choose, choices: showChoices ? scene.choices : [] };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      const target = e.target as HTMLElement;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
      const control = typing || /^(BUTTON|A|SUMMARY)$/.test(target.tagName);
      const ours = target === document.body || !!stage.current?.closest(".vn")?.contains(target);
      if (!ours || typing) return;
      if ((e.key === " " || e.key === "Enter" || e.key === "ArrowRight") && !control) {
        e.preventDefault();
        keys.current.advance();
      } else if (/^[1-9]$/.test(e.key)) {
        const choice = keys.current.choices[Number(e.key) - 1];
        if (choice) {
          e.preventDefault();
          keys.current.choose(choice.to);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onStageClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, a, .vn-all")) return;
    advance();
  };

  const endingNumber = ending ? story.endings.findIndex((x) => x.id === sceneId) + 1 : 0;
  const announce = ready
    ? all
      ? scene.lines.map((l) => (l.speaker ? `${l.speaker}: ${l.plain}` : l.plain)).join(" ")
      : `${current.speaker ? `${current.speaker}: ` : ""}${current.plain}`
    : "";

  return (
    <div className="vn-page">
      <section className="vn" aria-label={story.title}>
        <div
          ref={stage}
          className="vn-stage"
          data-mood={scene.mood}
          tabIndex={0}
          aria-label="Story. Press Space, Enter or click to continue. Number keys pick a choice."
          onClick={onStageClick}
        >
          <div key={`${sceneId}-${scene.mood}`} className="vn-art" data-mood={scene.mood} aria-hidden="true">
            <span className="vn-orb" />
            <span className="vn-floor" />
          </div>
          {scene.place ? (
            <p key={scene.place} className="vn-set" aria-hidden="true">
              {scene.place}
            </p>
          ) : null}

          <div className="vn-top">
            <ul className="vn-chips" aria-label="Where and when">
              {scene.place ? (
                <li>
                  <MapPin size={14} strokeWidth={2.4} aria-hidden="true" /> {scene.place}
                </li>
              ) : null}
              {scene.time ? (
                <li>
                  <Clock3 size={14} strokeWidth={2.4} aria-hidden="true" /> {scene.time}
                </li>
              ) : null}
            </ul>
            <div className="vn-tools" role="toolbar" aria-label="Story controls">
              <button type="button" className="vn-tool" onClick={() => setPanel("map")}>
                <MapIcon size={16} strokeWidth={2.3} aria-hidden="true" /> <span>Story map</span>
              </button>
              <button type="button" className="vn-tool" onClick={() => setPanel("log")}>
                <History size={16} strokeWidth={2.3} aria-hidden="true" /> <span>Log</span>
              </button>
              <button type="button" className="vn-tool" aria-pressed={auto} onClick={() => setAuto((a) => !a)} disabled={atEnd}>
                {auto ? <Pause size={16} strokeWidth={2.3} aria-hidden="true" /> : <Play size={16} strokeWidth={2.3} aria-hidden="true" />} <span>Auto</span>
              </button>
              <button type="button" className="vn-tool" onClick={cycleSpeed} aria-label={`Text speed: ${speedLabel[speed]}. Change`}>
                <Gauge size={16} strokeWidth={2.3} aria-hidden="true" /> <span>{speedLabel[speed]}</span>
              </button>
            </div>
          </div>

          {ending ? (
            <div className="vn-ending" role="status">
              <p className="vn-ending-kicker">
                <Flag size={15} strokeWidth={2.4} aria-hidden="true" /> Ending {endingNumber} of {story.endings.length}
              </p>
              <h2 className="vn-ending-title">{ending.title}</h2>
              <p className="vn-ending-count">
                {found.length === story.endings.length ? "You’ve found every ending." : `${found.length} of ${story.endings.length} found so far.`}
              </p>
              <div className="vn-ending-actions">
                <button type="button" className="button-primary button-sm" onClick={() => enter([story.start])}>
                  <RotateCcw size={16} strokeWidth={2.2} aria-hidden="true" /> Play again
                </button>
                <button type="button" className="pill-button pill-sm" onClick={() => setPanel("map")}>
                  <MapIcon size={16} strokeWidth={2.2} aria-hidden="true" /> Story map
                </button>
                <Link href="/play/stories/" className="pill-button pill-sm">
                  Other stories
                </Link>
              </div>
            </div>
          ) : null}

          {showChoices ? (
            <ol className="vn-choices" aria-label="Choices">
              {scene.choices.map((c, i) => (
                <li key={c.to + c.label} style={{ animationDelay: `${i * 70}ms` }}>
                  <button type="button" className="vn-choice" onClick={() => choose(c.to)}>
                    <kbd aria-hidden="true">{i + 1}</kbd> {c.label}
                  </button>
                </li>
              ))}
            </ol>
          ) : null}

          <div className="vn-box" data-all={all ? "" : undefined}>
            {ready ? (
              all ? (
                <div className="vn-all" tabIndex={0} aria-label="The whole scene">
                  {scene.lines.map((l, i) => (
                    <p key={i} className="vn-line">
                      {l.speaker ? <b className="vn-speaker-inline">{l.speaker}</b> : null}
                      <StoryText line={l} speed={speed} revealed />
                    </p>
                  ))}
                </div>
              ) : (
                <>
                  {current.speaker ? <p className="vn-name">{current.speaker}</p> : null}
                  <p className="vn-line" data-speaker={current.speaker ? "" : undefined}>
                    <StoryText key={`${path.length}-${line}`} line={current} speed={speed} revealed={typed} onDone={() => setTyped(true)} />
                  </p>
                </>
              )
            ) : null}
            <p className="sr-only" aria-live="polite">
              {announce}
              {showChoices ? ` ${scene.choices.length} choices: ${scene.choices.map((c, i) => `${i + 1}, ${c.label}`).join("; ")}.` : ""}
            </p>
            <div className="vn-box-foot">
              <span className="vn-progress tnum" aria-hidden="true">
                {Math.min(line, last) + 1}/{scene.lines.length}
              </span>
              {!atEnd ? (
                <button type="button" className="vn-showall" onClick={showAll}>
                  <ChevronsDown size={15} strokeWidth={2.4} aria-hidden="true" /> Show all
                </button>
              ) : null}
              {!atEnd ? (
                <button type="button" className="vn-next" onClick={advance} aria-label={typed ? "Next line" : "Finish this line"} data-typed={typed ? "" : undefined}>
                  <span aria-hidden="true">{typed ? "Next" : "Skip"}</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="vn-under">
        <div className="vn-endings" aria-label="Endings">
          <p className="w-heading">Endings · {found.length} of {story.endings.length}</p>
          <ul>
            {story.endings.map((e) => {
              const got = found.includes(e.id);
              return (
                <li key={e.id} data-found={got ? "" : undefined}>
                  <span className="tile tile-sm" aria-hidden="true">
                    {got ? <Check size={15} strokeWidth={2.6} /> : "?"}
                  </span>
                  {got ? e.title : "Not found yet"}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="vn-under-actions">
          <p className="vn-keys">
            <kbd>Space</kbd> next <kbd>1</kbd>–<kbd>9</kbd> choose
          </p>
          <button type="button" className="quiet-button" onClick={() => enter([story.start])}>
            <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" /> Restart story
          </button>
        </div>
      </div>

      <Sheet open={panel === "map"} onClose={() => setPanel(null)} title="Story map" wide>
        <StoryMap story={story} path={path} seen={seen} found={found} onJump={(i) => enter(path.slice(0, i + 1))} />
      </Sheet>

      <Sheet open={panel === "log"} onClose={() => setPanel(null)} title="Log">
        <ol className="log">
          {path.map((id, i) => {
            const s = story.scenes[id];
            const isLast = i === path.length - 1;
            const upto = isLast ? (all ? s.lines.length : typed ? line + 1 : line) : s.lines.length;
            const picked = !isLast ? s.choices.find((c) => c.to === path[i + 1])?.label : null;
            return (
              <li key={`${i}-${id}`}>
                <p className="log-scene">{s.title}</p>
                {s.lines.slice(0, upto).map((l, j) => (
                  <p key={j} className="log-line">
                    {l.speaker ? <b>{l.speaker}</b> : null}
                    {l.plain}
                  </p>
                ))}
                {picked ? <p className="log-pick">→ {picked}</p> : null}
              </li>
            );
          })}
        </ol>
      </Sheet>
    </div>
  );
}
