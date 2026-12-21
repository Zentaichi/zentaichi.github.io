import type { Handler } from "../../_shared/env";
import { cleanText, fail, json, readJson } from "../../_shared/http";
import { verify } from "../../_shared/crypto";
import { cached, purge } from "../../_shared/cache";
import { notConfigured, rateLimit, requestIpHash, requireSession, secretOrNull, tooMany } from "../../_shared/guard";
import { computeWpm, isMode, MAX_WPM, VARIANT_RE } from "../../../lib/shared/typing";
import { containsBlockedWord, containsLink } from "../../../lib/shared/filter";
import type { Challenge } from "./challenge";

const NAME_RE = /^[\p{L}\p{N} _.\-]{2,16}$/u;

function boardQuery(db: D1Database, mode: number) {
  // SQLite returns the row that holds MAX(wpm) for the bare columns, so each name shows its best run.
  return db
    .prepare(
      `SELECT name, MAX(wpm) AS wpm, accuracy, variant, created_at AS at
       FROM typing_scores WHERE mode = ? GROUP BY name ORDER BY wpm DESC, at ASC LIMIT 10`
    )
    .bind(mode)
    .all<{ name: string; wpm: number; accuracy: number; variant: string; at: number }>();
}

export const onRequestGet: Handler = (context) =>
  cached(context.request, context, 30, async () => {
    const mode = Number(new URL(context.request.url).searchParams.get("mode"));
    if (!isMode(mode)) return fail(400, "Pick a 15, 30, 60 or 120 second test.");
    const rows = await boardQuery(context.env.DB, mode);
    return json({ mode, scores: rows.results });
  });

export const onRequestPost: Handler = async (context) => {
  const { request, env } = context;
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();
  if (!(await requireSession(request, secret))) return fail(401, "Your session expired. Reload the page to submit.");

  const body = await readJson<{
    token?: string;
    name?: string;
    wpm?: number;
    accuracy?: number;
    correct?: number;
    typed?: number;
    variant?: string;
  }>(request);
  if (!body) return fail(400, "That request didn’t look right.");

  const challenge = await verify<Challenge>(body.token, secret);
  if (!challenge || !isMode(challenge.m)) return fail(400, "That run couldn’t be verified. Try another test.");
  const mode = challenge.m;
  const elapsed = Date.now() - challenge.t;
  if (elapsed < mode * 1000 - 2000) return fail(400, "That run finished faster than its own timer.");
  if (elapsed > 30 * 60_000) return fail(400, "That run is too old to submit. Try another test.");

  const correct = Number(body.correct);
  const typed = Number(body.typed);
  const wpm = Number(body.wpm);
  const accuracy = Number(body.accuracy);
  if (![correct, typed, wpm, accuracy].every(Number.isFinite) || correct < 0 || typed < correct || typed > mode * 40) {
    return fail(400, "Those numbers don’t add up.");
  }
  const expectedWpm = computeWpm(correct, mode);
  const expectedAccuracy = typed ? (correct / typed) * 100 : 0;
  if (Math.abs(expectedWpm - wpm) > 0.6 || Math.abs(expectedAccuracy - accuracy) > 1) return fail(400, "Those numbers don’t add up.");
  if (wpm > MAX_WPM) return fail(400, "That’s faster than any human on record. Scores above 250 WPM aren’t accepted.");
  if (wpm < 10 || accuracy < 75) return fail(400, "Scores need at least 10 WPM and 75% accuracy to make the board.");

  const variant = typeof body.variant === "string" && VARIANT_RE.test(body.variant) ? body.variant : null;
  if (!variant) return fail(400, "That run’s settings weren’t recognised.");

  const name = cleanText(body.name, 16);
  if (!NAME_RE.test(name)) return fail(400, "Names are 2 to 16 letters, numbers, spaces, dots, dashes or underscores.");
  if (containsBlockedWord(name) || containsLink(name)) return fail(400, "Pick a different name.");

  const ih = await requestIpHash(request, secret);
  const wait = await rateLimit(env.DB, `typing:${ih}`, 20, 3600);
  if (wait) return tooMany(wait, "That’s a lot of runs. Take a breather and submit again later.");

  const inserted = await env.DB
    .prepare("INSERT OR IGNORE INTO typing_scores (nonce, name, mode, wpm, accuracy, variant, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(challenge.n, name, mode, Math.round(wpm * 10) / 10, Math.round(accuracy * 10) / 10, variant, ih, Date.now())
    .run();
  if (!inserted.meta.changes) return fail(409, "That run was already submitted.");

  const url = new URL(request.url);
  context.waitUntil(purge(`${url.origin}/api/typing/scores?mode=${mode}`));
  const rows = await boardQuery(env.DB, mode);
  return json({ mode, scores: rows.results });
};
