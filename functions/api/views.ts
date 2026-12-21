import type { Handler } from "../_shared/env";
import { fail, json } from "../_shared/http";
import { cached } from "../_shared/cache";

/** GET /api/views?paths=/blog/a/,/blog/b/  →  { "/blog/a/": 12, ... } */
export const onRequestGet: Handler = (context) =>
  cached(context.request, context, 60, async () => {
    const param = new URL(context.request.url).searchParams.get("paths") ?? "";
    const paths = [...new Set(param.split(",").map((p) => p.trim().toLowerCase()).filter((p) => /^\/[a-z0-9\-/]{0,80}$/.test(p)))].slice(0, 30);
    if (paths.length === 0) return fail(400, "No pages were asked for.");

    const placeholders = paths.map(() => "?").join(",");
    const rows = await context.env.DB
      .prepare(`SELECT key, value FROM counters WHERE key IN (${placeholders})`)
      .bind(...paths.map((p) => `view:${p}`))
      .all<{ key: string; value: number }>();

    const out: Record<string, number> = Object.fromEntries(paths.map((p) => [p, 0]));
    for (const row of rows.results) out[row.key.slice(5)] = row.value;
    return json(out);
  });
