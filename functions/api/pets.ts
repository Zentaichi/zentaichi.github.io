import type { Handler } from "../_shared/env";
import { fail, json, readJson } from "../_shared/http";
import { cached } from "../_shared/cache";
import { notConfigured, rateLimit, requestIpHash, secretOrNull, tooMany } from "../_shared/guard";

async function totals(db: D1Database) {
  const rows = await db.prepare("SELECT key, value FROM counters WHERE key IN ('pets:dog', 'pets:cat')").all<{ key: string; value: number }>();
  const out = { dog: 0, cat: 0 };
  for (const row of rows.results) out[row.key === "pets:dog" ? "dog" : "cat"] = row.value;
  return out;
}

export const onRequestGet: Handler = (context) => cached(context.request, context, 20, async () => json(await totals(context.env.DB)));

/** The browser batches pets and sends them every few seconds. */
export const onRequestPost: Handler = async ({ request, env }) => {
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();

  const body = await readJson<{ dog?: number; cat?: number }>(request);
  const clamp = (n: unknown) => (Number.isInteger(n) ? Math.min(30, Math.max(0, n as number)) : 0);
  const dog = clamp(body?.dog);
  const cat = clamp(body?.cat);
  if (!dog && !cat) return fail(400, "No pets to count.");

  const ih = await requestIpHash(request, secret);
  const wait = await rateLimit(env.DB, `pets:${ih}`, 2, 4);
  if (wait) return tooMany(wait);

  const add = (key: string, n: number) =>
    env.DB.prepare("INSERT INTO counters (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = value + ?2").bind(key, n);
  const writes = [];
  if (dog) writes.push(add("pets:dog", dog));
  if (cat) writes.push(add("pets:cat", cat));
  await env.DB.batch(writes);

  return json(await totals(env.DB));
};
