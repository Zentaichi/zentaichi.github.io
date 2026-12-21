import type { Handler } from "../_shared/env";
import { fail, json, readJson } from "../_shared/http";
import { ONLINE_WINDOW, VISITOR_RE } from "../_shared/guard";


/** Heartbeat sent about once a minute while a tab is visible. */
export const onRequestPost: Handler = async ({ request, env }) => {
  const body = await readJson<{ visitor?: string }>(request);
  if (typeof body?.visitor !== "string" || !VISITOR_RE.test(body.visitor)) {
    return fail(400, "That request didn’t look right.");
  }
  const now = Date.now();
  const [, online] = await env.DB.batch<{ n: number }>([
    env.DB
      .prepare("INSERT INTO presence (visitor, last_seen) VALUES (?1, ?2) ON CONFLICT(visitor) DO UPDATE SET last_seen = ?2")
      .bind(body.visitor, now),
    env.DB.prepare("SELECT COUNT(*) AS n FROM presence WHERE last_seen > ?").bind(now - ONLINE_WINDOW),
  ]);
  return json({ online: Math.max(1, online.results[0]?.n ?? 1) });
};
