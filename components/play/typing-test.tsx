"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AtSign, Hash, RotateCcw, Timer, Type } from "lucide-react";
import { buildText, sourceLabels } from "@/lib/typing-passages";
import {
  computeWpm,
  TYPING_MODES,
  TYPING_SOURCES,
  variantOf,
  WORD_COUNTS,
  type TypingMode,
  type TypingSource,
  type WordCount,
} from "@/lib/shared/typing";
import { containsBlockedWord } from "@/lib/shared/filter";
import { api } from "@/lib/client/api";
import { unlock } from "@/lib/client/achievements";

interface Score {
  name: string;
  wpm: number;
  accuracy: number;
  variant?: string;
  at: number;
}

interface Config {
  kind: "time" | "words";
  time: TypingMode;
  words: WordCount;
  source: TypingSource;
  punctuation: boolean;
  numbers: boolean;
}

type Phase = "ready" | "running" | "done";

const KEY_ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
const NAME_KEY = "zt:typing-name";
const CONFIG_KEY = "zt:typing-config";
const BEST_KEY = "zt:typing-best";
const DEFAULT: Config = { kind: "time", time: 30, words: 25, source: "work", punctuation: true, numbers: true };

function configKey(c: Config) {
  return `${c.kind === "time" ? `${c.time}s` : `${c.words}w`}:${variantOf(c.source, c.punctuation, c.numbers)}`;
}

function describe(variant = "") {
  const [source, ...flags] = variant.split("+");
  const label = sourceLabels[source as TypingSource] ?? "";
  return [label, flags.includes("p") ? "punctuation" : "", flags.includes("n") ? "numbers" : ""].filter(Boolean).join(" · ");
}

function readBests(): Record<string, { wpm: number; accuracy: number; at: number }> {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function TypingTest() {
  const [config, setConfig] = useState<Config>(DEFAULT);
  const [text, setText] = useState("");
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<Phase>("ready");
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [endedAt, setEndedAt] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [board, setBoard] = useState<{ status: "loading" | "ready" | "offline"; scores: Score[] }>({ status: "loading", scores: [] });
  const [bests, setBests] = useState<ReturnType<typeof readBests>>({});
  const [newBest, setNewBest] = useState(false);
  const [name, setName] = useState("");
  const [submit, setSubmit] = useState<{ state: "idle" | "sending" | "sent" | "error"; message?: string }>({ state: "idle" });
  const challenge = useRef<Promise<string | null> | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState(0);

  const timed = config.kind === "time";

  const reset = useCallback((next: Config) => {
    setText(buildText({ source: next.source, punctuation: next.punctuation, numbers: next.numbers, ...(next.kind === "time" ? { seconds: next.time } : { words: next.words }) }));
    setTyped("");
    setPhase("ready");
    setStartedAt(0);
    setNow(0);
    setEndedAt(0);
    setKeystrokes(0);
    setMisses({});
    setNewBest(false);
    setSubmit({ state: "idle" });
    setOffset(0);
    challenge.current = null;
    window.setTimeout(() => input.current?.focus(), 0);
  }, []);

  useEffect(() => {
    let saved = DEFAULT;
    try {
      saved = { ...DEFAULT, ...JSON.parse(localStorage.getItem(CONFIG_KEY) ?? "{}") };
      if (!TYPING_MODES.includes(saved.time) || !WORD_COUNTS.includes(saved.words) || !TYPING_SOURCES.includes(saved.source)) saved = DEFAULT;
      setName(localStorage.getItem(NAME_KEY) ?? "");
    } catch {}
    setConfig(saved);
    setBests(readBests());
    reset(saved);
  }, [reset]);

  const update = (patch: Partial<Config>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
    } catch {}
    reset(next);
  };

  const loadBoard = useCallback(async (m: TypingMode) => {
    setBoard((b) => ({ ...b, status: "loading" }));
    const result = await api<{ scores: Score[] }>(`/typing/scores?mode=${m}`);
    setBoard(result.ok ? { status: "ready", scores: result.data.scores } : { status: "offline", scores: [] });
  }, []);

  useEffect(() => {
    void loadBoard(config.time);
  }, [config.time, loadBoard]);

  const elapsedRaw = phase === "running" ? (now - startedAt) / 1000 : phase === "done" ? (endedAt - startedAt) / 1000 : 0;
  const elapsed = timed ? Math.min(config.time, elapsedRaw) : elapsedRaw;
  const clock = timed ? Math.max(0, Math.ceil(config.time - elapsed)) : Math.floor(elapsed);

  const finish = useCallback((at: number) => {
    setEndedAt(at);
    setPhase("done");
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setInterval(() => {
      const t = performance.now();
      setNow(t);
      if (timed && (t - startedAt) / 1000 >= config.time) finish(startedAt + config.time * 1000);
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase, startedAt, timed, config.time, finish]);

  const correct = useMemo(() => {
    let n = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) n++;
    return n;
  }, [typed, text]);

  const seconds = phase === "done" ? (timed ? config.time : Math.max(elapsed, 0.5)) : Math.max(elapsed, 1);
  const wpm = computeWpm(correct, seconds);
  const raw = computeWpm(keystrokes, seconds);
  const accuracy = keystrokes ? Math.round((correct / keystrokes) * 1000) / 10 : 100;
  const progress = timed ? 0 : Math.min(1, typed.length / Math.max(1, text.length));

  useEffect(() => {
    if (phase !== "done") return;
    input.current?.blur();
    unlock("warmed-up");
    if (wpm >= 60) unlock("quick-fingers");
    if (wpm >= 100) unlock("speed-demon");
    const key = configKey(config);
    const all = readBests();
    if (accuracy >= 75 && (!all[key] || wpm > all[key].wpm)) {
      all[key] = { wpm, accuracy, at: Date.now() };
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(all));
      } catch {}
      setBests(all);
      setNewBest(true);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the caret on the second visible line.
  useLayoutEffect(() => {
    const el = caret.current;
    if (!el) return;
    const parent = el.closest(".typing-text");
    const line = parent ? parseFloat(getComputedStyle(parent).lineHeight) || 44 : 44;
    const row = Math.floor(el.offsetTop / line);
    setOffset(Math.max(0, (row - 1) * line));
  }, [typed.length, text]);

  const onChange = (value: string) => {
    if (phase === "done") return;
    if (value.length > text.length) value = value.slice(0, text.length);
    let start = startedAt;
    if (phase === "ready") {
      if (!value) return;
      start = performance.now();
      setStartedAt(start);
      setNow(start);
      setPhase("running");
      if (timed) {
        challenge.current = api<{ token: string }>("/typing/challenge", { body: { mode: config.time } }).then((r) => (r.ok ? r.data.token : null));
      }
    }
    if (value.length > typed.length) {
      const added = value.slice(typed.length);
      setKeystrokes((k) => k + added.length);
      const wrong: Record<string, number> = {};
      for (let i = 0; i < added.length; i++) {
        const expected = text[typed.length + i];
        if (added[i] !== expected) {
          const key = /[a-z0-9]/i.test(expected) ? expected.toLowerCase() : expected === " " ? "space" : "symbols";
          wrong[key] = (wrong[key] ?? 0) + 1;
        }
      }
      if (Object.keys(wrong).length) setMisses((m) => Object.fromEntries([...new Set([...Object.keys(m), ...Object.keys(wrong)])].map((k) => [k, (m[k] ?? 0) + (wrong[k] ?? 0)])));
    }
    setTyped(value);
    // Word mode ends when the last character is typed.
    if (!timed && value.length === text.length) finish(performance.now() || start);
  };

  const sendScore = async (event: FormEvent) => {
    event.preventDefault();
    const clean = name.trim();
    if (!/^[\p{L}\p{N} _.\-]{2,16}$/u.test(clean)) {
      setSubmit({ state: "error", message: "Names are 2 to 16 letters, numbers, spaces, dots, dashes or underscores." });
      return;
    }
    if (containsBlockedWord(clean)) {
      setSubmit({ state: "error", message: "Pick a different name." });
      return;
    }
    setSubmit({ state: "sending" });
    const token = await challenge.current;
    if (!token) {
      setSubmit({ state: "error", message: "This run couldn’t be verified because the server was unreachable when it started. Try another test." });
      return;
    }
    try {
      localStorage.setItem(NAME_KEY, clean);
    } catch {}
    const result = await api<{ scores: Score[] }>("/typing/scores", {
      body: {
        token,
        name: clean,
        wpm: computeWpm(correct, config.time),
        accuracy: keystrokes ? (correct / keystrokes) * 100 : 0,
        correct,
        typed: keystrokes,
        variant: variantOf(config.source, config.punctuation, config.numbers),
      },
      session: true,
    });
    if (!result.ok) {
      setSubmit({ state: "error", message: result.error });
      return;
    }
    unlock("on-the-board");
    setBoard({ status: "ready", scores: result.data.scores });
    setSubmit({ state: "sent", message: "You’re on the board." });
  };

  const words = useMemo(() => {
    const out: { start: number; chars: string }[] = [];
    let start = 0;
    for (const word of text.split(/(?<= )/)) {
      out.push({ start, chars: word });
      start += word.length;
    }
    return out;
  }, [text]);

  const maxMiss = Math.max(1, ...Object.values(misses));
  const canSubmit = phase === "done" && timed && wpm >= 10 && accuracy >= 75;
  const bestHere = bests[configKey(config)];
  const bestList = Object.entries(bests)
    .sort((a, b) => b[1].wpm - a[1].wpm)
    .slice(0, 6);

  return (
    <div className="typing-page">
      <div className="typing-config" role="group" aria-label="Test settings">
        <div className="segmented" role="radiogroup" aria-label="Test type">
          <button type="button" role="radio" aria-checked={timed} onClick={() => update({ kind: "time" })}>
            <Timer size={15} strokeWidth={2.2} aria-hidden="true" /> Time
          </button>
          <button type="button" role="radio" aria-checked={!timed} onClick={() => update({ kind: "words" })}>
            <Type size={15} strokeWidth={2.2} aria-hidden="true" /> Words
          </button>
        </div>

        <div className="segmented" role="radiogroup" aria-label={timed ? "Seconds" : "Words"}>
          {timed
            ? TYPING_MODES.map((m) => (
                <button key={m} type="button" role="radio" aria-checked={config.time === m} onClick={() => update({ time: m })}>
                  {m}s
                </button>
              ))
            : WORD_COUNTS.map((w) => (
                <button key={w} type="button" role="radio" aria-checked={config.words === w} onClick={() => update({ words: w })}>
                  {w}
                </button>
              ))}
        </div>

        <div className="segmented" role="radiogroup" aria-label="Text">
          {TYPING_SOURCES.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={config.source === s} onClick={() => update({ source: s })}>
              {sourceLabels[s]}
            </button>
          ))}
        </div>

        <div className="toggles">
          <button type="button" className="toggle" aria-pressed={config.punctuation} onClick={() => update({ punctuation: !config.punctuation })}>
            <AtSign size={15} strokeWidth={2.2} aria-hidden="true" /> Punctuation
          </button>
          <button type="button" className="toggle" aria-pressed={config.numbers} onClick={() => update({ numbers: !config.numbers })}>
            <Hash size={15} strokeWidth={2.2} aria-hidden="true" /> Numbers
          </button>
        </div>
      </div>

      <section className="w typing" aria-labelledby="typing-title">
        <h2 id="typing-title" className="sr-only">Typing test</h2>
        <div className="typing-stats" aria-live="off">
          <p><strong className="tnum">{clock}</strong><span>{timed ? "seconds left" : "seconds"}</span></p>
          <p><strong className="tnum">{Math.round(wpm)}</strong><span>wpm</span></p>
          <p><strong className="tnum">{Math.round(accuracy)}%</strong><span>accuracy</span></p>
          {!timed ? (
            <p><strong className="tnum">{typed.split(" ").length - (typed.endsWith(" ") || !typed ? 1 : 0)}/{config.words}</strong><span>words</span></p>
          ) : null}
        </div>
        {!timed ? (
          <span className="typing-progress" aria-hidden="true"><i style={{ scale: `${progress} 1` }} /></span>
        ) : null}

        <div className="typing-stage" data-phase={phase} onClick={() => input.current?.focus()}>
          <div className="typing-viewport">
            <p className="typing-text" style={{ translate: `0 ${-offset}px` }} aria-hidden="true">
              {words.map((word) => (
                <span key={word.start} className="tw">
                  {[...word.chars].map((ch, j) => {
                    const i = word.start + j;
                    const state = i < typed.length ? (typed[i] === ch ? "ok" : "bad") : i === typed.length ? "cur" : undefined;
                    return (
                      <span key={i} data-s={state} ref={state === "cur" ? caret : undefined}>
                        {ch}
                      </span>
                    );
                  })}
                </span>
              ))}
            </p>
          </div>
          <input
            ref={input}
            className="typing-input"
            value={typed}
            onChange={(e) => onChange(e.target.value)}
            onPaste={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                reset(config);
              }
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={phase === "done" ? "Test finished" : `Type the passage. The test starts with your first key. ${text.slice(typed.length, typed.length + 80)}`}
            disabled={phase === "done"}
          />
        </div>
        <div className="typing-foot">
          <p className="typing-hint">{phase === "ready" ? "Start typing to begin." : phase === "running" ? "Esc restarts." : "Done."}</p>
          <button type="button" className="pill-button pill-sm" onClick={() => reset(config)}>
            <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" /> {phase === "done" ? "Next test" : "Restart"}
          </button>
        </div>

        {phase === "done" ? (
          <div className="typing-result" aria-live="polite">
            <div className="result-figures">
              <p><strong className="w-figure">{Math.round(wpm)}</strong><span>wpm{newBest ? " · personal best" : ""}</span></p>
              <p><strong className="w-figure">{Math.round(accuracy)}%</strong><span>accuracy</span></p>
              <p><strong className="w-figure tnum">{Math.round(raw)}</strong><span>raw wpm</span></p>
              <p><strong className="w-figure tnum">{correct}<small>/{keystrokes}</small></strong><span>correct keystrokes</span></p>
              <p><strong className="w-figure tnum">{Math.round(seconds)}<small>s</small></strong><span>time</span></p>
            </div>

            <div className="result-grid">
              <div className="heatmap" aria-label="Keys you missed">
                <p className="w-heading">Missed keys</p>
                {Object.keys(misses).length === 0 ? (
                  <p className="w-caption">No misses. Clean run.</p>
                ) : (
                  <>
                    {KEY_ROWS.map((row) => (
                      <div key={row} className="key-row">
                        {[...row].map((k) => (
                          <span key={k} className="key" style={{ "--heat": misses[k] ? 0.25 + (misses[k] / maxMiss) * 0.75 : 0 } as React.CSSProperties} title={misses[k] ? `${k}: missed ${misses[k]}` : undefined}>
                            {k}
                          </span>
                        ))}
                      </div>
                    ))}
                    <p className="w-caption">
                      {Object.entries(misses)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 6)
                        .map(([k, n]) => `${k} ×${n}`)
                        .join(" · ")}
                    </p>
                  </>
                )}
              </div>

              <form className="score-form" onSubmit={sendScore}>
                {!timed ? (
                  <p className="w-caption">Word tests are practice. Switch to a timed test to go on the leaderboard.</p>
                ) : canSubmit ? (
                  <>
                    <label htmlFor="typing-name">Name on the {config.time}s board</label>
                    <div className="score-row">
                      <input id="typing-name" className="field" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} disabled={submit.state === "sending" || submit.state === "sent"} />
                      <button type="submit" className="button-primary button-sm" disabled={submit.state === "sending" || submit.state === "sent"}>
                        {submit.state === "sending" ? "Submitting…" : submit.state === "sent" ? "Submitted" : "Submit score"}
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="w-caption">Scores need at least 10 WPM and 75% accuracy to go on the board.</p>
                )}
                {submit.message ? <p className={submit.state === "error" ? "form-error" : "form-ok"} role={submit.state === "error" ? "alert" : "status"}>{submit.message}</p> : null}
              </form>
            </div>
          </div>
        ) : null}
      </section>

      <div className="typing-boards">
        <aside className="w board" aria-labelledby="board-title">
          <h2 id="board-title" className="w-heading">Leaderboard · {config.time} seconds</h2>
          {board.status === "loading" ? (
            <p className="w-caption">Loading scores…</p>
          ) : board.status === "offline" ? (
            <p className="w-caption">The leaderboard is offline right now. You can still play.</p>
          ) : board.scores.length === 0 ? (
            <p className="w-caption">No scores yet. The top spot is yours to take.</p>
          ) : (
            <ol className="board-list">
              {board.scores.map((s, i) => (
                <li key={`${s.name}-${s.at}`}>
                  <span className="board-rank tnum">{i + 1}</span>
                  <span className="board-name">
                    {s.name}
                    {s.variant ? <small>{describe(s.variant)}</small> : null}
                  </span>
                  <span className="board-wpm tnum">{Math.round(s.wpm)}<small> wpm</small></span>
                  <span className="board-acc tnum">{Math.round(s.accuracy)}%</span>
                </li>
              ))}
            </ol>
          )}
          <p className="board-note">Timed runs only, one best run per name. Runs are checked on the server, so pasting won’t help.</p>
        </aside>

        <aside className="w bests" aria-labelledby="bests-title">
          <h2 id="bests-title" className="w-heading">Your personal bests</h2>
          <p className="bests-now">
            {bestHere ? (
              <>
                <strong className="w-figure tnum">{Math.round(bestHere.wpm)}</strong> wpm with these settings
              </>
            ) : (
              "No run with these settings yet."
            )}
          </p>
          {bestList.length > 0 ? (
            <ul className="bests-list">
              {bestList.map(([key, b]) => {
                const [mode, variant] = key.split(":");
                return (
                  <li key={key}>
                    <span>{mode.endsWith("s") ? `${mode.slice(0, -1)} seconds` : `${mode.slice(0, -1)} words`}<small>{describe(variant)}</small></span>
                    <strong className="tnum">{Math.round(b.wpm)}</strong>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <p className="board-note">Kept in this browser only.</p>
        </aside>
      </div>
    </div>
  );
}
