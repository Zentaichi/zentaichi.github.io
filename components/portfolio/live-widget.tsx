"use client";

import type { CSSProperties } from "react";
import { useLive } from "@/lib/client/live";

const format = new Intl.NumberFormat("en-US");

/** Visitors on the site in the last two minutes, and unique daily visits overall. */
export function LiveWidget({ style }: { style?: CSSProperties }) {
  const live = useLive();
  const ready = live.status === "ready";

  return (
    <div className="w w-s live-widget" data-widget="live" data-label="Visitors" style={style}>
      <span className="live-dot" data-off={ready ? undefined : ""} aria-hidden="true" />
      <p className="w-figure">
        {ready ? live.online : "–"}
        <small> here now</small>
      </p>
      <p className="w-caption">
        {ready ? `${format.format(live.visits)} ${live.visits === 1 ? "visit" : "visits"}` : live.status === "loading" ? "Counting visitors…" : "Live counts are offline"}
      </p>
    </div>
  );
}
