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
  if (!isMode(body?.mode)) return fail(400, "Only timed tests (15, 30, 60 or 120 seconds) can go on the board.");
  const token = await sign({ n: randomId(), m: body.mode, t: Date.now() } satisfies Challenge, secret);
  return json({ token });
};
