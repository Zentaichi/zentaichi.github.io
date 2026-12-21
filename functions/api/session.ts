import type { Handler } from "../_shared/env";
import { clientIp, fail, json, readJson } from "../_shared/http";
import { randomId } from "../_shared/crypto";
import { issueSession, notConfigured, rateLimit, requestIpHash, secretOrNull, tooMany, verifyTurnstile } from "../_shared/guard";

/** The public site key the browser needs to render Turnstile. Empty when the check is off. */
export const onRequestGet: Handler = async ({ env }) => {
  const siteKey = env.TURNSTILE_SECRET ? (env.TURNSTILE_SITE_KEY ?? env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "") : "";
  return json({ siteKey, required: !!env.TURNSTILE_SECRET });
};

/** Trade a Turnstile token for a two-hour signed session used by every write endpoint. */
export const onRequestPost: Handler = async ({ request, env }) => {
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();

  const body = await readJson<{ turnstile?: string }>(request);
  if (!body) return fail(400, "That request didn’t look right.");

  const ih = await requestIpHash(request, secret);
  const wait = await rateLimit(env.DB, `session:${ih}`, 20, 3600);
  if (wait) return tooMany(wait);

  if (!(await verifyTurnstile(env, body.turnstile, clientIp(request)))) {
    return fail(403, "The human check didn’t pass. Reload the page and try again.");
  }

  return json(await issueSession(randomId(), secret));
};
