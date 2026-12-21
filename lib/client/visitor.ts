"use client";

const KEY = "zt:visitor";

/** Random, anonymous, and only ever stored in this browser. */
export function visitorId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id || !/^[A-Za-z0-9_-]{16,40}$/.test(id)) {
      const bytes = crypto.getRandomValues(new Uint8Array(18));
      id = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anonymous-visitor-0000";
  }
}
