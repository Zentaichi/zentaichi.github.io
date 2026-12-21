"use client";

const KEY = "zt:session";
const BUILD_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let pending: Promise<string | null> | null = null;

export function clearSession() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

function stored() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const { token, exp } = JSON.parse(raw) as { token: string; exp: number };
    return exp - 60_000 > Date.now() ? token : null;
  } catch {
    return null;
  }
}

function loadScript() {
  if (window.turnstile) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("turnstile"));
    document.head.appendChild(script);
  });
}

/** Runs Turnstile in "interaction only" mode: most people never see it, and it only appears when Cloudflare needs a click. */
/** Prefer the key baked in at build time; otherwise ask the server, which reads it at runtime. */
async function siteKey() {
  if (BUILD_SITE_KEY) return BUILD_SITE_KEY;
  try {
    const res = await fetch("/api/session");
    const data = (await res.json()) as { siteKey?: string };
    return data.siteKey ?? "";
  } catch {
    return "";
  }
}

async function turnstileToken() {
  const key = await siteKey();
  if (!key) return "";
  await loadScript();
  const host = document.createElement("div");
  host.className = "turnstile-host";
  document.body.appendChild(host);
  try {
    return await new Promise<string>((resolve, reject) => {
      const id = window.turnstile!.render(host, {
        sitekey: key,
        appearance: "interaction-only",
        callback: (token: string) => {
          resolve(token);
          window.setTimeout(() => window.turnstile?.remove(id), 0);
        },
        "error-callback": () => reject(new Error("turnstile")),
        "timeout-callback": () => reject(new Error("turnstile")),
      });
    });
  } finally {
    window.setTimeout(() => host.remove(), 50);
  }
}

/** A two-hour signed session that every write endpoint checks, so Turnstile runs at most once per visit. */
export function getSessionToken(): Promise<string | null> {
  const existing = stored();
  if (existing) return Promise.resolve(existing);
  if (pending) return pending;
  pending = (async () => {
    try {
      const turnstile = await turnstileToken();
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ turnstile }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { token: string; exp: number };
      try {
        sessionStorage.setItem(KEY, JSON.stringify(data));
      } catch {}
      return data.token;
    } catch {
      return null;
    } finally {
      pending = null;
    }
  })();
  return pending;
}
