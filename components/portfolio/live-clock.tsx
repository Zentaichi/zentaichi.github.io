"use client";

import { useEffect, useState } from "react";

function manilaParts() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { time: `${get("hour")}:${get("minute")}`, period: get("dayPeriod") };
}

export function LiveClock() {
  const [now, setNow] = useState<{ time: string; period: string } | null>(null);

  useEffect(() => {
    const tick = () => setNow(manilaParts());
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="clock-time" aria-label={now ? `Local time in Quezon City: ${now.time} ${now.period}` : "Local time in Quezon City"}>
      <span>{now?.time ?? "--:--"}</span>
      <small>{now?.period ?? ""}</small>
    </p>
  );
}
