export interface Env {
  DB: D1Database;
  HMAC_SECRET?: string;
  TURNSTILE_SECRET?: string;
  /** Public Turnstile site key. Read at runtime so the browser never depends on a build-time value. */
  TURNSTILE_SITE_KEY?: string;
  NEXT_PUBLIC_TURNSTILE_SITE_KEY?: string;
  ADMIN_TOKEN?: string;
}

export type Handler = PagesFunction<Env>;
