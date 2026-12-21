import type { Handler } from "../../_shared/env";
import { fail, json, readJson } from "../../_shared/http";
import { isAdmin } from "../../_shared/guard";
import { CANVAS_SIZE } from "../../../lib/shared/canvas";

/**
 * Paint a rectangle back to white (inclusive bounds). Needs `Authorization: Bearer <ADMIN_TOKEN>`.
 *   POST /api/admin/canvas { x0, y0, x1, y1 }    omit the bounds to wipe the whole board
 * Cleared pixels get a fresh seq so open tabs pick up the change on their next poll.
 */
export const onRequestPost: Handler = async ({ request, env }) => {
  if (!isAdmin(request, env)) return fail(401, "Not allowed.");
  const body = (await readJson<{ x0?: number; y0?: number; x1?: number; y1?: number }>(request)) ?? {};
  const clamp = (n: unknown, fallback: number) => (Number.isInteger(n) ? Math.min(CANVAS_SIZE - 1, Math.max(0, n as number)) : fallback);
  const x0 = clamp(body.x0, 0);
  const y0 = clamp(body.y0, 0);
  const x1 = clamp(body.x1, CANVAS_SIZE - 1);
  const y1 = clamp(body.y1, CANVAS_SIZE - 1);
  const result = await env.DB
    .prepare(
      `UPDATE pixels SET color = 0, seq = (SELECT COALESCE(MAX(seq), 0) + 1 FROM pixels)
       WHERE x BETWEEN ? AND ? AND y BETWEEN ? AND ?`
    )
    .bind(Math.min(x0, x1), Math.max(x0, x1), Math.min(y0, y1), Math.max(y0, y1))
    .run();
  return json({ ok: true, cleared: result.meta.changes });
};
