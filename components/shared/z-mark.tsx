"use client";

import { useEffect, useRef, useState } from "react";

export const WINK_EVENT = "zmark:wink";

type Mood = "idle" | "wink" | "sleep";

function isLateInManila() {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", hour12: false }).format(new Date())
  );
  return hour >= 23 || hour < 6;
}

export function ZMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const [mood, setMood] = useState<Mood>("idle");

  useEffect(() => {
    const sleepCheck = () => setMood((m) => (m === "wink" ? m : isLateInManila() ? "sleep" : "idle"));
    sleepCheck();
    const timer = window.setInterval(sleepCheck, 60_000);

    let winkTimer = 0;
    const onWink = () => {
      setMood("wink");
      window.clearTimeout(winkTimer);
      winkTimer = window.setTimeout(() => setMood(isLateInManila() ? "sleep" : "idle"), 900);
    };
    window.addEventListener(WINK_EVENT, onWink);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (reduce || !ref.current || !eyes.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = ref.current!.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, distance / 400) * 1.8;
        eyes.current!.style.transform = `translate(${(dx / distance) * reach}px, ${(dy / distance) * reach}px)`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(winkTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener(WINK_EVENT, onWink);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <svg
      ref={ref}
      className={`zmark ${className}`}
      data-mood={mood}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="zmark-face" x="1" y="1" width="38" height="38" rx="11.5" />
      <g ref={eyes} className="zmark-eyes">
        <g className="zmark-open">
          <ellipse className="zmark-eye" cx="14" cy="16.5" rx="2.6" ry="3.3" />
          <ellipse className="zmark-eye zmark-eye-r" cx="26" cy="16.5" rx="2.6" ry="3.3" />
        </g>
        <path className="zmark-closed zmark-closed-l" d="M11.2 17.2c1.6 1.5 4 1.5 5.6 0" />
        <path className="zmark-closed zmark-closed-r" d="M23.2 17.2c1.6 1.5 4 1.5 5.6 0" />
      </g>
      <path className="zmark-mouth" d="M15 24.5h10l-10 6h10" />
      <text className="zmark-z" x="31" y="9">z</text>
    </svg>
  );
}
