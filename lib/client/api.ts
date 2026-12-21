"use client";

import { getSessionToken, clearSession } from "@/lib/client/session";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; retryAfter?: number; field?: string };

const OFFLINE = "Couldn’t reach the server. The rest of the site still works; try again in a moment.";

/**
 * Every live feature goes through here. Failures resolve to a readable error
 * instead of throwing, so a missing backend (for example `next dev`) only
 * turns the live widgets quiet.
 */
export async function api<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown; session?: boolean; timeout?: number; keepalive?: boolean } = {}
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), init.timeout ?? 8000);
  try {
    const headers: Record<string, string> = {};
    if (init.body !== undefined) headers["content-type"] = "application/json";
    if (init.session) {
      const token = await getSessionToken();
      if (!token) return { ok: false, status: 403, error: "The human check didn’t finish. Reload the page and try again." };
      headers["x-session"] = token;
    }
    const res = await fetch(`/api${path}`, {
      method: init.method ?? (init.body === undefined ? "GET" : "POST"),
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: controller.signal,
      keepalive: init.keepalive,
    });
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("application/json")) return { ok: false, status: res.status, error: OFFLINE };
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 && init.session) clearSession();
      return { ok: false, status: res.status, error: data.error ?? OFFLINE, retryAfter: data.retryAfter, field: data.field };
    }
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, status: 0, error: OFFLINE };
  } finally {
    window.clearTimeout(timer);
  }
}
