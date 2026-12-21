"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { RotateCcw } from "lucide-react";
import { buildText } from "@/lib/typing-passages";
import { computeWpm, TYPING_MODES, type TypingMode } from "@/lib/shared/typing";
import { containsBlockedWord } from "@/lib/shared/filter";
import { api } from "@/lib/client/api";
import { unlock } from "@/lib/client/achievements";

interface Score {
  name: string;
  wpm: number;
  accuracy: number;
  at: number;
}

type Phase = "ready" | "running" | "done";

const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const NAME_KEY = "zt:typing-name";

export function TypingTest() {
  const [mode, setMode] = useState<TypingMode>(30);
  const [text, setText] = useState("");
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<Phase>("ready");
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [board, setBoard] = useState<{ status: "loading" | "ready" | "offline"; scores: Score[] }>({ status: "loading", scores: [] });
  const [name, setName] = useState("");
  const [submit, setSubmit] = useState<{ state: "idle" | "sending" | "sent" | "error"; message?: string }>({ state: "idle" });
  const challenge = useRef<Promise<string | null> | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState(0);

  const reset = useCallback((nextMode = mode) => {
    setText(buildText(nextMode));
    setTyped("");
    setPhase("ready");
    setStartedAt(0);
    setNow(0);
    setKeystrokes(0);
    setMisses({});
    setSubmit({ state: "idle" });
    setOffset(0);
    challenge.current = null;
    window.setTimeout(() => input.current?.focus(), 0);
  }, [mode]);

  useEffect(() => {
    setText(buildText(30));
    try {
      setName(localStorage.getItem(NAME_KEY) ?? "");
    } catch {}
  }, []);

  const loadBoard = useCallback(async (m: TypingMode) => {
    setBoard((b) => ({ ...b, status: "loading" }));
    const result = await api<{ scores: Score[] }>(`/typing/scores?mode=${m}`);
    setBoard(result.ok ? { status: "ready", scores: result.data.scores } : { status: "offline", scores: [] });
  }, []);

  useEffect(() => {
    void loadBoard(mode);
  }, [mode, loadBoard]);

  const elapsed = phase === "running" ? Math.min(mode, (now - startedAt) / 1000) : phase === "done" ? mode : 0;
  const remaining = Math.max(0, Math.ceil(mode - elapsed));

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setInterval(() => {
      const t = performance.now();
      setNow(t);
      if ((t - startedAt) / 1000 >= mode) setPhase("done");
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase, startedAt, mode]);

  const correct = useMemo(() => {
    let n = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) n++;
    return n;
  }, [typed, text]);

  const wpm = computeWpm(correct, phase === "done" ? mode : Math.max(elapsed, 1));
  const accuracy = keystrokes ? Math.round((correct / keystrokes) * 1000) / 10 : 100;

  useEffect(() => {
    if (phase !== "done") return;
    input.current?.blur();
    unlock("warmed-up");
    const final = computeWpm(correct, mode);
    if (final >= 60) unlock("quick-fingers");
    if (final >= 100) unlock("speed-demon");
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the caret on the second visible line.
  useLayoutEffect(() => {
    const el = caret.current;
    if (!el) return;
    const parent = el.closest(".typing-text");
    const line = parent ? parseFloat(getComputedStyle(parent).lineHeight) || 40 : 40;
    const row = Math.floor(el.offsetTop / line);
    setOffset(Math.max(0, (row - 1) * line));
  }, [typed.length, text]);

  const onChange = (value: string) => {
    if (phase === "done") return;
    if (value.length > text.length) value = value.slice(0, text.length);
    if (phase === "ready") {
      if (!value) return;
      const t = performance.now();
      setStartedAt(t);
      setNow(t);
      setPhase("running");
      challenge.current = api<{ token: string }>("/typing/challenge", { body: { mode } }).then((r) => (r.ok ? r.data.token : null));
    }
    if (value.length > typed.length) {
      const added = value.slice(typed.length);
      setKeystrokes((k) => k + added.length);
      const wrong: Record<string, number> = {};
      for (let i = 0; i < added.length; i++) {
        const expected = text[typed.length + i];
        if (added[i] !== expected) {
          const key = /[a-z]/i.test(expected) ? expected.toLowerCase() : expected === " " ? "space" : "other";
          wrong[key] = (wrong[key] ?? 0) + 1;
        }
      }
      if (Object.keys(wrong).length) setMisses((m) => Object.fromEntries([...new Set([...Object.keys(m), ...Object.keys(wrong)])].map((k) => [k, (m[k] ?? 0) + (wrong[k] ?? 0)])));
    }
    setTyped(value);
  };

  const pickMode = (m: TypingMode) => {
    setMode(m);
    reset(m);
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
    const final = computeWpm(correct, mode);
    const result = await api<{ scores: Score[] }>("/typing/scores", {
      body: { token, name: clean, wpm: final, accuracy: keystrokes ? (correct / keystrokes) * 100 : 0, correct, typed: keystrokes },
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
  const finalWpm = computeWpm(correct, mode);
  const canSubmit = phase === "done" && finalWpm >= 10 && accuracy >= 75;

  return (
    <div className="typing-layout">
      <section className="w typing" aria-labelledby="typing-title">
        <div className="typing-bar">
          <h2 id="typing-title" className="sr-only">Typing test</h2>
          <div className="segmented" role="radiogroup" aria-label="Test length">
            {TYPING_MODES.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => pickMode(m)}>
                {m}s
              </button>
            ))}
          </div>
          <p className="typing-stats" aria-live="off">
            <span><strong className="tnum">{remaining}</strong> s</span>
            <span><strong className="tnum">{Math.round(wpm)}</strong> wpm</span>
            <span><strong className="tnum">{Math.round(accuracy)}</strong>%</span>
          </p>
        </div>

        <div className="typing-stage" data-phase={phase} onClick={() => input.current?.focus()}>
          <div className="typing-viewport" ref={viewport}>
            <p className="typing-text" style={{ translate: `0 ${-offset}px` }} aria-hidden="true">
              {words.map((word) => (
                <span key={word.start} className="tw">
                  {[...word.chars].map((ch, j) => {
                    const i = word.start + j;
                    const state = i < typed.length ? (typed[i] === ch ? "ok" : "bad") : i === typed.length ? "cur" : undefined;
                    return (
                      <span key={i} data-s={state} ref={state === "cur" ? caret : undefined} data-space={ch === " " ? "" : undefined}>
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
                reset();
              }
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={phase === "done" ? "Test finished" : `Type the passage. The test starts with your first key. ${text.slice(typed.length, typed.length + 80)}`}
            disabled={phase === "done"}
          />
          {phase === "ready" ? <p className="typing-hint">Start typing to begin. Esc restarts.</p> : null}
        </div>

        {phase === "done" ? (
          <div className="typing-result" aria-live="polite">
            <div className="result-figures">
              <p><strong className="w-figure">{Math.round(finalWpm)}</strong><span>wpm</span></p>
              <p><strong className="w-figure">{Math.round(accuracy)}%</strong><span>accuracy</span></p>
              <p><strong className="w-figure tnum">{correct}</strong><span>correct characters</span></p>
            </div>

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
                      .slice(0, 5)
                      .map(([k, n]) => `${k} ×${n}`)
                      .join(" · ")}
                  </p>
                </>
              )}
            </div>

            <form className="score-form" onSubmit={sendScore}>
              {canSubmit ? (
                <>
                  <label htmlFor="typing-name">Name on the board</label>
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
              <button type="button" className="pill-button pill-sm" onClick={() => reset()}>
                <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" /> Try again
              </button>
            </form>
          </div>
        ) : null}
      </section>

      <aside className="w board" aria-labelledby="board-title">
        <h2 id="board-title" className="w-heading">Top 10 · {mode} seconds</h2>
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
                <span className="board-name">{s.name}</span>
                <span className="board-wpm tnum">{Math.round(s.wpm)}<small> wpm</small></span>
                <span className="board-acc tnum">{Math.round(s.accuracy)}%</span>
              </li>
            ))}
          </ol>
        )}
        <p className="board-note">One best run per name. Runs are checked on the server, so pasting won’t help.</p>
      </aside>
    </div>
  );
}
