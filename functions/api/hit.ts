import type { Handler } from "../_shared/env";
import { fail, json, readJson, today } from "../_shared/http";
import { sha256 } from "../_shared/crypto";
import { notConfigured, requestIpHash, secretOrNull, sweep, VISITOR_RE } from "../_shared/guard";

const PATH_RE = /^\/[a-z0-9\-/]{0,80}$/;
import { ONLINE_WINDOW } from "../_shared/guard";

/**
 * One call per page view: counts a unique daily view for the path and the
 * site, registers the anonymous visitor, marks them present, and returns the
 * numbers the live widgets show.
 */
export const onRequestPost: Handler = async (context) => {
  const { request, env } = context;
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();

  const body = await readJson<{ path?: string; visitor?: string }>(request);
  const rawPath = typeof body?.path === "string" ? body.path.toLowerCase() : "";
  const path = rawPath.endsWith("/") ? rawPath : `${rawPath}/`;
  const visitor = body?.visitor;
  if (!PATH_RE.test(path) || typeof visitor !== "string" || !VISITOR_RE.test(visitor)) {
    return fail(400, "That request didn’t look right.");
  }

  const db = env.DB;
  const now = Date.now();
  const day = today(now);
  const ih = await requestIpHash(request, secret);
  const [pageKey, siteKey] = await Promise.all([sha256(`${ih}:${path}`), sha256(`${ih}:*`)]);

  const [page, site, fresh] = await db.batch([
    db.prepare("INSERT OR IGNORE INTO view_dedupe (key, day) VALUES (?, ?)").bind(pageKey, day),
    db.prepare("INSERT OR IGNORE INTO view_dedupe (key, day) VALUES (?, ?)").bind(siteKey, day),
    db.prepare("INSERT OR IGNORE INTO visitors (id, created_at) VALUES (?, ?)").bind(visitor, now),
    db
      .prepare("INSERT INTO presence (visitor, last_seen) VALUES (?1, ?2) ON CONFLICT(visitor) DO UPDATE SET last_seen = ?2")
      .bind(visitor, now),
  ]);

  const bump = (key: string) =>
    db.prepare("INSERT INTO counters (key, value) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET value = value + 1").bind(key);
  const writes: D1PreparedStatement[] = [];
  if (page.meta.changes) writes.push(bump(`view:${path}`));
  if (site.meta.changes) writes.push(bump("visits"));
  if (fresh.meta.changes) writes.push(bump("visitors"));

  const reads = await db.batch<{ value?: number; n?: number }>([
    ...writes,
    db.prepare("SELECT value FROM counters WHERE key = 'visits'"),
    db.prepare("SELECT value FROM counters WHERE key = ?").bind(`view:${path}`),
    db.prepare("SELECT COUNT(*) AS n FROM presence WHERE last_seen > ?").bind(now - ONLINE_WINDOW),
  ]);
  const [visits, views, online] = reads.slice(writes.length);

  sweep(context);
  return json({
    visits: visits.results[0]?.value ?? 0,
    views: views.results[0]?.value ?? 0,
    online: Math.max(1, online.results[0]?.n ?? 1),
  });
};
