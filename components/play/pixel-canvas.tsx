"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CANVAS_COOLDOWN, CANVAS_SIZE, palette } from "@/lib/shared/canvas";
import { api } from "@/lib/client/api";
import { bumpProgress, unlock } from "@/lib/client/achievements";

const N = CANVAS_SIZE;
const rgb = palette.map(({ hex }) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]);
const COLOR_KEY = "zt:canvas-color";

type Status = "loading" | "ready" | "offline";

export function PixelCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const board = useRef(new Uint8Array(N * N));
  const seq = useRef(0);
  const wrap = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [color, setColor] = useState(3);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [focusCell, setFocusCell] = useState({ x: N / 2, y: N / 2 });
  const [readyAt, setReadyAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [painted, setPainted] = useState(0);
  const [visible, setVisible] = useState(true);

  const paint = useCallback((x: number, y: number, c: number) => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const [r, g, b] = rgb[c] ?? rgb[0];
    ctx.fillStyle = `rgb(${r} ${g} ${b})`;
    ctx.fillRect(x, y, 1, 1);
  }, []);

  const countPainted = useCallback(() => setPainted(board.current.reduce((n, c) => n + (c ? 1 : 0), 0)), []);

  const apply = useCallback(
    (flat: number[]) => {
      for (let i = 0; i + 2 < flat.length; i += 3) {
        const [x, y, c] = [flat[i], flat[i + 1], flat[i + 2]];
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        board.current[y * N + x] = c;
        paint(x, y, c);
      }
      countPainted();
    },
    [paint, countPainted]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COLOR_KEY);
      const saved = raw === null ? NaN : Number(raw);
      if (Number.isInteger(saved) && saved >= 0 && saved < palette.length) setColor(saved);
    } catch {}
    const ctx = canvas.current?.getContext("2d");
    if (ctx) {
      ctx.fillStyle = palette[0].hex;
      ctx.fillRect(0, 0, N, N);
    }
    void api<{ seq: number; pixels: number[] }>("/canvas").then((r) => {
      if (!r.ok) return setStatus("offline");
      seq.current = r.data.seq;
      apply(r.data.pixels);
      setStatus("ready");
    });
  }, [apply]);

  // Poll for other people's pixels while the board is on screen and the tab is visible.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status !== "ready" || !visible) return;
    const poll = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await api<{ seq: number; pixels: number[] }>(`/canvas?since=${seq.current}`);
      if (r.ok && r.data.seq > seq.current) {
        seq.current = r.data.seq;
        apply(r.data.pixels);
      }
    };
    const timer = window.setInterval(poll, 10_000);
    return () => window.clearInterval(timer);
  }, [status, visible, apply]);

  useEffect(() => {
    if (readyAt <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [readyAt]);

  const wait = Math.max(0, Math.ceil((readyAt - now) / 1000));

  const place = async (x: number, y: number) => {
    if (status !== "ready") return;
    if (wait > 0) {
      setMessage({ tone: "error", text: `Your brush is still drying: ${wait}s to go.` });
      return;
    }
    const previous = board.current[y * N + x];
    if (previous === color) return;
    board.current[y * N + x] = color;
    paint(x, y, color);
    countPainted();
    setReadyAt(Date.now() + CANVAS_COOLDOWN * 1000);
    setNow(Date.now());
    setMessage(null);
    const r = await api<{ seq: number; cooldown: number }>("/canvas", { body: { x, y, color }, session: true });
    if (!r.ok) {
      board.current[y * N + x] = previous;
      paint(x, y, previous);
      countPainted();
      setReadyAt(r.retryAfter ? Date.now() + r.retryAfter * 1000 : 0);
      setMessage({ tone: "error", text: r.error });
      return;
    }
    unlock("first-pixel");
    if (bumpProgress("pixels") >= 25) unlock("pixel-pusher");
    setMessage({ tone: "ok", text: `Painted ${palette[color].name.toLowerCase()} at ${x}, ${y}.` });
  };

  const cellFrom = (event: { clientX: number; clientY: number }) => {
    const rect = canvas.current!.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * N);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * N);
    return x >= 0 && y >= 0 && x < N && y < N ? { x, y } : null;
  };

  const choose = (c: number) => {
    setColor(c);
    try {
      localStorage.setItem(COLOR_KEY, String(c));
    } catch {}
  };

  const onKey = (event: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (event.key in moves) {
      event.preventDefault();
      const [dx, dy] = moves[event.key];
      const step = event.shiftKey ? 8 : 1;
      setFocusCell((c) => ({ x: Math.min(N - 1, Math.max(0, c.x + dx * step)), y: Math.min(N - 1, Math.max(0, c.y + dy * step)) }));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      void place(focusCell.x, focusCell.y);
    } else if (event.key === "i") {
      choose(board.current[focusCell.y * N + focusCell.x]);
    }
  };

  const shown = cursor ?? focusCell;

  return (
    <div className="canvas-layout">
      <div className="w canvas-board" ref={wrap}>
        <div
          className="canvas-frame"
          tabIndex={0}
          role="application"
          aria-roledescription="pixel canvas"
          aria-label={`Shared pixel canvas, ${N} by ${N}. Arrow keys move the cursor, Shift moves faster, Enter paints, I picks the colour under the cursor.`}
          onKeyDown={onKey}
          onPointerMove={(e) => setCursor(cellFrom(e))}
          onPointerLeave={() => setCursor(null)}
          onClick={(e) => {
            const cell = cellFrom(e);
            if (cell) {
              setFocusCell(cell);
              void place(cell.x, cell.y);
            }
          }}
          onContextMenu={(e) => {
            const cell = cellFrom(e);
            if (cell) {
              e.preventDefault();
              choose(board.current[cell.y * N + cell.x]);
            }
          }}
          data-status={status}
        >
          <canvas ref={canvas} width={N} height={N} />
          {status === "ready" ? (
            <span
              className="canvas-cursor"
              style={{ left: `${(shown.x / N) * 100}%`, top: `${(shown.y / N) * 100}%`, width: `${100 / N}%`, height: `${100 / N}%`, background: palette[color].hex }}
              aria-hidden="true"
            />
          ) : null}
          {status !== "ready" ? (
            <p className="canvas-state">{status === "loading" ? "Loading the canvas…" : "The canvas is offline right now. Try again in a bit."}</p>
          ) : null}
        </div>
      </div>

      <aside className="w canvas-tools" aria-label="Brush">
        <div className="canvas-meta">
          <p className="w-figure tnum">{shown.x}, {shown.y}</p>
          <p className="w-caption">{painted.toLocaleString("en-US")} of {(N * N).toLocaleString("en-US")} pixels painted</p>
        </div>

        <div className="swatches" role="radiogroup" aria-label="Colour">
          {palette.map((p, i) => (
            <button
              key={p.hex}
              type="button"
              role="radio"
              aria-checked={color === i}
              aria-label={p.name}
              className="swatch"
              style={{ background: p.hex }}
              onClick={() => choose(i)}
            />
          ))}
        </div>

        <div className="brush" aria-live="polite">
          <span className="brush-bar" aria-hidden="true">
            <i style={{ scale: `${wait ? 1 - wait / CANVAS_COOLDOWN : 1} 1` }} />
          </span>
          <p className="w-caption">{status !== "ready" ? "Painting is paused" : wait ? `Brush drying · ${wait}s` : `Ready to paint ${palette[color].name.toLowerCase()}`}</p>
        </div>

        {message ? <p className={message.tone === "error" ? "form-error" : "form-ok"} role={message.tone === "error" ? "alert" : "status"}>{message.text}</p> : null}

        <p className="board-note">
          One pixel every {CANVAS_COOLDOWN} seconds. Right-click or press I to pick a colour from the board. Everyone shares one canvas, so be kind.
        </p>
      </aside>
    </div>
  );
}
