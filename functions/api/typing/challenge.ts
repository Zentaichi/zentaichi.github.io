import type { Handler } from "../../_shared/env";
import { fail, json, readJson } from "../../_shared/http";
import { randomId, sign } from "../../_shared/crypto";
import { notConfigured, secretOrNull } from "../../_shared/guard";
import { isMode } from "../../../lib/shared/typing";

export interface Challenge extends Record<string, unknown> {
  n: string;
  m: number;
  t: number;
}

/** Issued when a test starts; the score can't be submitted until the clock could really have run out. */
export const onRequestPost: Handler = async ({ request, env }) => {
  const secret = secretOrNull(env);
  if (!secret) return notConfigured();
  const body = await readJson<{ mode?: number }>(request);
  if (!isMode(body?.mode)) return fail(400, "Pick a 15, 30 or 60 second test.");
  const token = await sign({ n: randomId(), m: body.mode, t: Date.now() } satisfies Challenge, secret);
  return json({ token });
};
