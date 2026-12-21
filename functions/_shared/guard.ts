import type { Env } from "./env";
import { clientIp, fail, today } from "./http";
import { ipHash, sign, verify } from "./crypto";

export interface Session extends Record<string, unknown> {
  sid: string;
  exp: number;
}

export const SESSION_HEADER = "x-session";
export const SESSION_TTL = 2 * 60 * 60 * 1000;

export function secretOrNull(env: Env) {
  return env.HMAC_SECRET && env.HMAC_SECRET.length >= 16 ? env.HMAC_SECRET : null;
}

export function notConfigured() {
  return fail(503, "This feature isn’t set up on the server yet.");
}

export async function requestIpHash(request: Request, secret: string) {
  return ipHash(clientIp(request), secret, today());
}

export async function issueSession(sid: string, secret: string) {
  const exp = Date.now() + SESSION_TTL;
  return { token: await sign({ sid, exp } satisfies Session, secret), exp };
}

/** Writes from people (scores, notes, pixels) need a session earned through Turnstile. */
export async function requireSession(request: Request, secret: string) {
  const session = await verify<Session>(request.headers.get(SESSION_HEADER), secret);
  if (!session || typeof session.exp !== "number" || session.exp < Date.now()) return null;
  return session;
}

export async function verifyTurnstile(env: Env, token: unknown, ip: string) {
  // Without a secret (local development) the human check is skipped.
  if (!env.TURNSTILE_SECRET) return true;
  if (typeof token !== "string" || !token) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  body.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/**
 * Fixed-window limiter. Returns the seconds to wait when the limit is hit, or 0 when allowed.
 * One D1 write per call.
 */
export async function rateLimit(db: D1Database, key: string, limit: number, windowSeconds: number) {
  const now = Date.now();
  const resetAt = now + windowSeconds * 1000;
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= ?3 THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= ?3 THEN ?2 ELSE rate_limits.reset_at END
       RETURNING count, reset_at`
    )
    .bind(key, resetAt, now)
    .first<{ count: number; reset_at: number }>();
  if (!row || row.count <= limit) return 0;
  return Math.max(1, Math.ceil((row.reset_at - now) / 1000));
}

export function tooMany(seconds: number, message = "Slow down a little.") {
  return fail(429, message, { retryAfter: seconds });
}

export function isAdmin(request: Request, env: Env) {
  const header = request.headers.get("authorization") ?? "";
  return Boolean(env.ADMIN_TOKEN && env.ADMIN_TOKEN.length >= 16 && header === `Bearer ${env.ADMIN_TOKEN}`);
}

/** Occasional housekeeping so the small tables never grow without bound. */
export function sweep(context: { env: Env; waitUntil: (p: Promise<unknown>) => void }) {
  if (Math.random() > 0.02) return;
  const now = Date.now();
  const cutoffDay = today(now - 2 * 86_400_000);
  context.waitUntil(
    context.env.DB.batch([
      context.env.DB.prepare("DELETE FROM rate_limits WHERE reset_at < ?").bind(now - 60_000),
      context.env.DB.prepare("DELETE FROM view_dedupe WHERE day < ?").bind(cutoffDay),
      context.env.DB.prepare("DELETE FROM presence WHERE last_seen < ?").bind(now - 10 * 60_000),
    ])
  );
}

export const VISITOR_RE = /^[A-Za-z0-9_-]{16,40}$/;
export const ONLINE_WINDOW = 2 * 60_000;
