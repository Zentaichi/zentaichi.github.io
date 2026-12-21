import type { Handler } from "../../_shared/env";
import { fail, json, readJson } from "../../_shared/http";
import { purge } from "../../_shared/cache";
import { isAdmin } from "../../_shared/guard";

/**
 * Moderation. Every call needs `Authorization: Bearer <ADMIN_TOKEN>`.
 *   GET   /api/admin/guestbook            latest 100 entries, hidden ones included
 *   POST  /api/admin/guestbook {id, hidden}  hide (true) or restore (false) an entry
 */
export const onRequestGet: Handler = async ({ request, env }) => {
  if (!isAdmin(request, env)) return fail(401, "Not allowed.");
  const rows = await env.DB.prepare("SELECT * FROM guestbook ORDER BY id DESC LIMIT 100").all();
  return json({ entries: rows.results });
};

export const onRequestPost: Handler = async (context) => {
  const { request, env } = context;
  if (!isAdmin(request, env)) return fail(401, "Not allowed.");
  const body = await readJson<{ id?: number; hidden?: boolean }>(request);
  if (!Number.isInteger(body?.id)) return fail(400, "Send the entry id.");
  const result = await env.DB.prepare("UPDATE guestbook SET hidden = ? WHERE id = ?").bind(body?.hidden === false ? 0 : 1, body?.id).run();
  context.waitUntil(purge(`${new URL(request.url).origin}/api/guestbook`));
  return json({ ok: true, changed: result.meta.changes });
};
