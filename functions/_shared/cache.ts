/**
 * Short-lived edge caching for public reads, so popular GETs cost one D1
 * query per data centre per window instead of one per visitor.
 */
export async function cached(
  request: Request,
  context: { waitUntil: (p: Promise<unknown>) => void },
  seconds: number,
  produce: () => Promise<Response>
) {
  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(new URL(request.url).toString(), { method: "GET" });
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await produce();
  if (response.ok) {
    const copy = new Response(response.clone().body, response);
    copy.headers.set("cache-control", `public, max-age=${seconds}`);
    context.waitUntil(cache.put(key, copy));
  }
  return response;
}

export async function purge(url: string) {
  const cache = (caches as unknown as { default: Cache }).default;
  await cache.delete(new Request(url, { method: "GET" }));
}
