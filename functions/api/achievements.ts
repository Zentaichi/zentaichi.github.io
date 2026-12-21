import type { Handler } from "../_shared/env";
import { fail, json, readJson } from "../_shared/http";
import { cached } from "../_shared/cache";
import { notConfigured, rateLimit, requestIpHash, secretOrNull, tooMany, VISITOR_RE } from "../_shared/guard";
import { achievementIds } from "../../lib/shared/achievements";

/** Global unlock counts plus the visitor total, for "found by N% of visitors". */
export const onRequestGet: Handler = (context) =>
  cached(context.request, context, 300, async () => {
    const rows = await context.env.DB
      .prepare("SELECT key, value FROM counters WHERE key = 'visitors' OR key LIKE 'ach:%'")
      .all<{ key: string; value: number }>();
    const counts: Record<string, number> = {};
    let visitors = 0;
    for (const row of rows.results) {
      if (row.key === "visitors") visitors = row.value;
      else counts[row.key.slice(4)] = row.value;
    }
    return json({ visitors, counts });
  });

/** Report unlocks. Each (visitor, achievement) pair counts once. */
export const onRequestPost: Handler = async ({ request, env }) => {
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();

  const body = await readJson<{ visitor?: string; ids?: unknown }>(request);
  const visitor = body?.visitor;
  const ids = Array.isArray(body?.ids) ? [...new Set(body.ids.filter((id): id is string => typeof id === "string" && achievementIds.has(id)))] : [];
  if (typeof visitor !== "string" || !VISITOR_RE.test(visitor) || ids.length === 0 || ids.length > achievementIds.size) {
    return fail(400, "That request didn’t look right.");
  }

  const ih = await requestIpHash(request, secret);
  const wait = await rateLimit(env.DB, `ach:${ih}`, 60, 3600);
  if (wait) return tooMany(wait);

  const db = env.DB;
  const now = Date.now();
  const inserts = await db.batch([
    db.prepare("INSERT OR IGNORE INTO visitors (id, created_at) VALUES (?, ?)").bind(visitor, now),
    ...ids.map((id) =>
      db.prepare("INSERT OR IGNORE INTO achievement_unlocks (visitor, achievement, created_at) VALUES (?, ?, ?)").bind(visitor, id, now)
    ),
  ]);

  const bump = (key: string) =>
    db.prepare("INSERT INTO counters (key, value) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET value = value + 1").bind(key);
  const writes: D1PreparedStatement[] = [];
  if (inserts[0].meta.changes) writes.push(bump("visitors"));
  ids.forEach((id, i) => {
    if (inserts[i + 1].meta.changes) writes.push(bump(`ach:${id}`));
  });
  if (writes.length) await db.batch(writes);

  return json({ ok: true, counted: writes.length });
};
