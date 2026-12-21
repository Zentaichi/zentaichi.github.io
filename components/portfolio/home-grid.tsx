"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { LayoutGrid, Move, RotateCcw } from "lucide-react";
import { unlock } from "@/lib/client/achievements";

const KEY = "zt:layout";

interface Handle {
  id: string;
  label: string;
  x: number;
  y: number;
}

function readSaved() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? (parsed as string[]) : null;
  } catch {
    return null;
  }
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The home screen's widget grid, with an iOS-style edit mode: long-press a
 * widget (or press "Edit home screen"), then drag the handles or use the
 * arrow keys to rearrange. The layout is saved in this browser only.
 */
export function HomeGrid({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  const defaults = useRef<string[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [handles, setHandles] = useState<Handle[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const suppressClick = useRef(false);
  const press = useRef<{ timer: number; x: number; y: number } | null>(null);
  const dragState = useRef<{ id: string; x: number; y: number; target: string | null; handle: HTMLElement } | null>(null);

  const widgets = useCallback(
    () => Array.from(grid.current?.querySelectorAll<HTMLElement>(":scope > [data-widget]") ?? []),
    []
  );
  const byId = useCallback((id: string) => grid.current?.querySelector<HTMLElement>(`:scope > [data-widget="${id}"]`) ?? null, []);

  useLayoutEffect(() => {
    const ids = widgets().map((el) => el.dataset.widget!);
    defaults.current = ids;
    const saved = readSaved();
    if (saved) {
      const valid = saved.filter((id) => ids.includes(id));
      setOrder([...valid, ...ids.filter((id) => !valid.includes(id))]);
    } else {
      setOrder(ids);
    }
  }, [widgets]);

  const measure = useCallback(() => {
    if (!grid.current) return;
    setHandles(
      widgets().map((el) => ({ id: el.dataset.widget!, label: el.dataset.label ?? el.dataset.widget!, x: el.offsetLeft, y: el.offsetTop }))
    );
  }, [widgets]);

  // Apply the order with a FLIP animation so widgets glide to their new slots.
  const firstRects = useRef<Map<string, DOMRect> | null>(null);
  useLayoutEffect(() => {
    if (order.length === 0) return;
    order.forEach((id, index) => {
      const el = byId(id);
      if (el) el.style.order = String(index);
    });
    const before = firstRects.current;
    firstRects.current = null;
    if (before && !reduceMotion()) {
      for (const el of widgets()) {
        const old = before.get(el.dataset.widget!);
        if (!old) continue;
        el.style.translate = "";
        const now = el.getBoundingClientRect();
        const dx = old.left - now.left;
        const dy = old.top - now.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
        el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      }
    } else {
      widgets().forEach((el) => (el.style.translate = ""));
    }
    measure();
  }, [order, byId, widgets, measure]);

  useEffect(() => {
    if (!editing || !grid.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, [editing, measure]);

  const commit = useCallback(
    (next: string[], announce?: string) => {
      firstRects.current = new Map(widgets().map((el) => [el.dataset.widget!, el.getBoundingClientRect()]));
      setOrder(next);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      unlock("interior-designer");
      if (announce) setMessage(announce);
    },
    [widgets]
  );

  const move = (id: string, to: number) => {
    const from = order.indexOf(id);
    const target = Math.max(0, Math.min(order.length - 1, to));
    if (from < 0 || from === target) return;
    const next = [...order];
    next.splice(from, 1);
    next.splice(target, 0, id);
    const label = handles.find((h) => h.id === id)?.label ?? id;
    commit(next, `${label} moved to position ${target + 1} of ${order.length}.`);
  };

  const start = () => {
    setEditing(true);
    setMessage("Editing the home screen. Drag a handle or focus it and use the arrow keys. Press Escape when you’re done.");
  };
  const stop = () => {
    setEditing(false);
    setDragging(null);
    setMessage("Done editing.");
  };
  const reset = () => {
    commit(defaults.current, "Layout reset.");
    try {
      localStorage.removeItem(KEY);
    } catch {}
  };

  useEffect(() => {
    if (!editing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing]);

  // Long-press anywhere on a widget to start editing.
  const onPointerDown = (event: React.PointerEvent) => {
    if (editing || event.button !== 0) return;
    if (!(event.target as Element).closest("[data-widget]")) return;
    const timer = window.setTimeout(() => {
      suppressClick.current = true;
      navigator.vibrate?.(12);
      start();
    }, 560);
    press.current = { timer, x: event.clientX, y: event.clientY };
  };
  const cancelPress = () => {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 8) cancelPress();
  };

  // While editing, widgets are not links: taps rearrange instead of navigating.
  const onClickCapture = (event: React.MouseEvent) => {
    const target = event.target as Element;
    if (suppressClick.current) {
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!editing || target.closest(".jiggle-handle")) return;
    event.preventDefault();
    event.stopPropagation();
    if (target === grid.current) stop();
  };

  const onHandleDown = (event: React.PointerEvent<HTMLButtonElement>, id: string) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragState.current = { id, x: event.clientX, y: event.clientY, target: null, handle: event.currentTarget };
    byId(id)?.setAttribute("data-dragging", "");
    setDragging(id);
  };
  const onHandleMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragState.current;
    if (!state) return;
    const el = byId(state.id);
    const offset = `${event.clientX - state.x}px ${event.clientY - state.y}px`;
    if (el) el.style.translate = offset;
    state.handle.style.translate = offset;
    const under = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((node) => node.closest<HTMLElement>("[data-widget]"))
      .find((node) => node && node.dataset.widget !== state.id && node.parentElement === grid.current);
    const target = under?.dataset.widget ?? null;
    if (target !== state.target) {
      if (state.target) byId(state.target)?.removeAttribute("data-drop");
      if (target) byId(target)?.setAttribute("data-drop", "");
      state.target = target;
    }
  };
  const onHandleUp = () => {
    const state = dragState.current;
    dragState.current = null;
    setDragging(null);
    if (!state) return;
    state.handle.style.translate = "";
    byId(state.id)?.removeAttribute("data-dragging");
    if (state.target) {
      byId(state.target)?.removeAttribute("data-drop");
      move(state.id, order.indexOf(state.target));
    } else {
      const el = byId(state.id);
      if (el) {
        const [dx, dy] = (el.style.translate || "0px 0px").split(" ");
        el.style.translate = "";
        if (!reduceMotion()) el.animate([{ translate: `${dx} ${dy ?? "0px"}` }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(0.3, 1.25, 0.5, 1)" });
      }
    }
  };
  const onHandleKey = (event: React.KeyboardEvent, id: string) => {
    const index = order.indexOf(id);
    const steps: Record<string, number> = { ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1, Home: 0, End: order.length - 1 };
    if (event.key in steps) {
      event.preventDefault();
      move(id, steps[event.key]);
    }
  };

  // Keep keyboard focus on the moved handle after its widget changes place.
  const focused = useRef<string | null>(null);
  useEffect(() => {
    if (!editing || !focused.current) return;
    grid.current?.querySelector<HTMLButtonElement>(`.jiggle-handle[data-for="${focused.current}"]`)?.focus();
  }, [handles, editing]);

  return (
    <>
      <div
        ref={grid}
        className="home-grid"
        aria-label="Overview"
        data-editing={editing ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
        onPointerLeave={cancelPress}
        onClickCapture={onClickCapture}
        onContextMenu={(event) => editing && event.preventDefault()}
      >
        {children}
        {editing
          ? handles.map((handle) => (
              <button
                key={handle.id}
                type="button"
                className="jiggle-handle"
                data-for={handle.id}
                data-active={dragging === handle.id ? "" : undefined}
                style={{ left: handle.x - 10, top: handle.y - 10, order: order.indexOf(handle.id) }}
                aria-label={`Move ${handle.label}, position ${order.indexOf(handle.id) + 1} of ${order.length}`}
                onPointerDown={(event) => onHandleDown(event, handle.id)}
                onPointerMove={onHandleMove}
                onPointerUp={onHandleUp}
                onPointerCancel={onHandleUp}
                onFocus={() => (focused.current = handle.id)}
                onBlur={() => (focused.current = null)}
                onKeyDown={(event) => onHandleKey(event, handle.id)}
              >
                <Move size={16} strokeWidth={2.4} aria-hidden="true" />
              </button>
            ))
          : null}
      </div>
      <div className="grid-tools">
        {editing ? (
          <>
            <button type="button" className="pill-button pill-sm" onClick={reset}>
              <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" /> Reset layout
            </button>
            <button type="button" className="button-primary button-sm" onClick={stop}>
              Done
            </button>
          </>
        ) : (
          <button type="button" className="quiet-button" onClick={start}>
            <LayoutGrid size={15} strokeWidth={2.2} aria-hidden="true" /> Edit home screen
          </button>
        )}
        <p className="sr-only" aria-live="polite">{message}</p>
      </div>
    </>
  );
}
