import type { Handler } from "../_shared/env";
import { cleanText, fail, json, readJson } from "../_shared/http";
import { cached, purge } from "../_shared/cache";
import { notConfigured, rateLimit, requestIpHash, requireSession, secretOrNull, tooMany } from "../_shared/guard";
import { containsBlockedWord, containsLink } from "../../lib/shared/filter";

const PAGE = 20;

interface Row {
  id: number;
  name: string;
  message: string;
  website: string | null;
  created_at: number;
}

function cleanWebsite(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim().startsWith("http") ? value.trim() : `https://${value.trim()}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    const out = `${url.origin}${url.pathname === "/" ? "" : url.pathname}`;
    return out.length <= 120 ? out : undefined;
  } catch {
    return undefined;
  }
}

export const onRequestGet: Handler = (context) =>
  cached(context.request, context, 30, async () => {
    const before = Number(new URL(context.request.url).searchParams.get("before")) || Number.MAX_SAFE_INTEGER;
    const rows = await context.env.DB
      .prepare("SELECT id, name, message, website, created_at FROM guestbook WHERE hidden = 0 AND id < ? ORDER BY id DESC LIMIT ?")
      .bind(before, PAGE + 1)
      .all<Row>();
    const entries = rows.results.slice(0, PAGE);
    return json({ entries, more: rows.results.length > PAGE });
  });

export const onRequestPost: Handler = async (context) => {
  const { request, env } = context;
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();
  if (!(await requireSession(request, secret))) return fail(401, "Your session expired. Reload the page and try again.");

  const body = await readJson<{ name?: string; message?: string; website?: string }>(request);
  if (!body) return fail(400, "That request didn’t look right.");

  const name = cleanText(body.name, 32).replace(/\s+/g, " ");
  const message = cleanText(body.message, 280);
  const website = cleanWebsite(body.website);
  if (name.length < 2) return fail(400, "Add a name, even a made-up one.", { field: "name" });
  if (message.length < 2) return fail(400, "The note is empty.", { field: "message" });
  if (website === undefined) return fail(400, "That website doesn’t look like a web address.", { field: "website" });
  if (containsLink(message)) return fail(400, "Links go in the website field, not the note.", { field: "message" });
  if (containsBlockedWord(name)) return fail(400, "Pick a different name.", { field: "name" });
  if (containsBlockedWord(message)) return fail(400, "Keep it friendly. The note has a word the filter doesn’t allow.", { field: "message" });

  const ih = await requestIpHash(request, secret);
  const burst = await rateLimit(env.DB, `gb:${ih}`, 3, 600);
  if (burst) return tooMany(burst, "You’ve signed a few times already. Try again in a few minutes.");
  const daily = await rateLimit(env.DB, `gb-day:${ih}`, 10, 86_400);
  if (daily) return tooMany(daily, "That’s the limit for today. Come back tomorrow.");

  const row = await env.DB
    .prepare("INSERT INTO guestbook (name, message, website, ip_hash, created_at) VALUES (?, ?, ?, ?, ?) RETURNING id, name, message, website, created_at")
    .bind(name, message, website, ih, Date.now())
    .first<Row>();

  context.waitUntil(purge(`${new URL(request.url).origin}/api/guestbook`));
  return json({ entry: row }, { status: 201 });
};
