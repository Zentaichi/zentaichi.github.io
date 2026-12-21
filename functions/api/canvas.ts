import type { Handler } from "../_shared/env";
import { fail, json, readJson } from "../_shared/http";
import { cached } from "../_shared/cache";
import { notConfigured, rateLimit, requestIpHash, requireSession, secretOrNull, tooMany } from "../_shared/guard";
import { CANVAS_COOLDOWN, CANVAS_DAILY_LIMIT, CANVAS_SIZE, palette } from "../../lib/shared/canvas";

/** Pixels travel as a flat [x, y, color, x, y, color, ...] array to keep payloads small. */
async function read(db: D1Database, since: number) {
  const rows = await db
    .prepare("SELECT x, y, color, seq FROM pixels WHERE seq > ? ORDER BY seq LIMIT 4096")
    .bind(since)
    .all<{ x: number; y: number; color: number; seq: number }>();
  const flat: number[] = [];
  let seq = since;
  for (const row of rows.results) {
    flat.push(row.x, row.y, row.color);
    seq = Math.max(seq, row.seq);
  }
  return { seq, pixels: flat };
}

export const onRequestGet: Handler = async (context) => {
  const since = Math.max(0, Number(new URL(context.request.url).searchParams.get("since")) || 0);
  // The full board is cached for a few seconds at the edge; incremental polls are cheap index reads.
  if (since === 0) return cached(context.request, context, 5, async () => json(await read(context.env.DB, 0)));
  return json(await read(context.env.DB, since));
};

export const onRequestPost: Handler = async ({ request, env }) => {
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();
  if (!(await requireSession(request, secret))) return fail(401, "Your session expired. Reload the page to keep painting.");

  const body = await readJson<{ x?: number; y?: number; color?: number }>(request);
  const { x, y, color } = body ?? {};
  const inRange = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < max;
  if (!inRange(x, CANVAS_SIZE) || !inRange(y, CANVAS_SIZE) || !inRange(color, palette.length)) {
    return fail(400, "That pixel is off the canvas.");
  }

  const ih = await requestIpHash(request, secret);
  const cooldown = await rateLimit(env.DB, `px:${ih}`, 1, CANVAS_COOLDOWN);
  if (cooldown) return tooMany(cooldown, "Your brush is still drying.");
  const daily = await rateLimit(env.DB, `px-day:${ih}`, CANVAS_DAILY_LIMIT, 86_400);
  if (daily) return tooMany(daily, "That’s all the paint for today. Come back tomorrow.");

  const row = await env.DB
    .prepare(
      `INSERT INTO pixels (x, y, color, seq, ip_hash, placed_at)
       VALUES (?1, ?2, ?3, (SELECT COALESCE(MAX(seq), 0) + 1 FROM pixels), ?4, ?5)
       ON CONFLICT(x, y) DO UPDATE SET
         color = excluded.color, seq = excluded.seq, ip_hash = excluded.ip_hash, placed_at = excluded.placed_at
       RETURNING seq`
    )
    .bind(x, y, color, ih, Date.now())
    .first<{ seq: number }>();

  return json({ seq: row?.seq ?? 0, cooldown: CANVAS_COOLDOWN });
};
