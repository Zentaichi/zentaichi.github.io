export interface Env {
  DB: D1Database;
  HMAC_SECRET?: string;
  TURNSTILE_SECRET?: string;
  ADMIN_TOKEN?: string;
}

export type Handler = PagesFunction<Env>;
