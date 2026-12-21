"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { api } from "@/lib/client/api";
import { unlock } from "@/lib/client/achievements";
import { containsBlockedWord, containsLink } from "@/lib/shared/filter";

interface Entry {
  id: number;
  name: string;
  message: string;
  website: string | null;
  created_at: number;
}

const NAME_KEY = "zt:guestbook-name";
const MAX = 280;

function when(ts: number) {
  const diff = Date.now() - ts;
  const minute = 60_000;
  if (diff < minute) return "just now";
  if (diff < 60 * minute) return `${Math.round(diff / minute)} min ago`;
  if (diff < 24 * 60 * minute) return `${Math.round(diff / (60 * minute))} h ago`;
  return new Date(ts).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function Guestbook() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "offline">("loading");
  const [more, setMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [form, setForm] = useState({ name: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ field?: string; text: string } | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    try {
      const name = localStorage.getItem(NAME_KEY);
      if (name) setForm((f) => ({ ...f, name }));
    } catch {}
    void api<{ entries: Entry[]; more: boolean }>("/guestbook").then((r) => {
      if (!r.ok) return setStatus("offline");
      setEntries(r.data.entries);
      setMore(r.data.more);
      setStatus("ready");
    });
  }, []);

  const loadMore = async () => {
    setLoadingMore(true);
    const last = entries[entries.length - 1];
    const r = await api<{ entries: Entry[]; more: boolean }>(`/guestbook?before=${last?.id ?? 0}`);
    setLoadingMore(false);
    if (!r.ok) return;
    setEntries((e) => [...e, ...r.data.entries]);
    setMore(r.data.more);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();
    const message = form.message.trim();
    if (name.length < 2) return setError({ field: "name", text: "Add a name, even a made-up one." });
    if (message.length < 2) return setError({ field: "message", text: "The note is empty." });
    if (containsLink(message)) return setError({ field: "message", text: "Links go in the website field, not the note." });
    if (containsBlockedWord(name)) return setError({ field: "name", text: "Pick a different name." });
    if (containsBlockedWord(message)) return setError({ field: "message", text: "Keep it friendly. The note has a word the filter doesn’t allow." });

    setSending(true);
    setError(null);
    const r = await api<{ entry: Entry }>("/guestbook", { body: { name, message, website: form.website.trim() }, session: true });
    setSending(false);
    if (!r.ok) return setError({ field: r.field, text: r.error });
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch {}
    setEntries((e) => [r.data.entry, ...e]);
    setForm((f) => ({ ...f, message: "", website: "" }));
    setSent(true);
    setStatus("ready");
    unlock("signed");
  };

  const invalid = (field: string) => (error?.field === field ? true : undefined);

  return (
    <div className="guestbook-layout">
      <form className="w gb-form" onSubmit={onSubmit} noValidate>
        <h2 className="w-heading">Sign the guestbook</h2>
        <label htmlFor="gb-name">Name</label>
        <input id="gb-name" className="field" value={form.name} maxLength={32} autoComplete="nickname" aria-invalid={invalid("name")} aria-describedby={invalid("name") && "gb-error"} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        <label htmlFor="gb-message">Note</label>
        <textarea id="gb-message" className="field" rows={4} value={form.message} maxLength={MAX} aria-invalid={invalid("message")} aria-describedby={invalid("message") ? "gb-error gb-count" : "gb-count"} onChange={(e) => { setForm({ ...form, message: e.target.value }); setSent(false); }} />
        <p id="gb-count" className="field-hint tnum">{form.message.length}/{MAX}</p>

        <label htmlFor="gb-site">Website <span>(optional)</span></label>
        <input id="gb-site" className="field" value={form.website} maxLength={120} inputMode="url" autoComplete="url" placeholder="yoursite.dev" aria-invalid={invalid("website")} aria-describedby={invalid("website") && "gb-error"} onChange={(e) => setForm({ ...form, website: e.target.value })} />

        {error ? <p id="gb-error" className="form-error" role="alert">{error.text}</p> : null}
        {sent ? <p className="form-ok" role="status">Thanks for signing. Your note is up.</p> : null}

        <button type="submit" className="button-primary button-sm" disabled={sending}>
          {sending ? "Signing…" : "Sign"}
        </button>
        <p className="board-note">Notes go up right away and pass through a word filter. Be kind; anything unkind gets removed.</p>
      </form>

      <section className="gb-feed" aria-labelledby="gb-feed-title">
        <h2 id="gb-feed-title" className="sr-only">Notes</h2>
        {status === "loading" ? (
          <p className="w gb-empty">Loading notes…</p>
        ) : status === "offline" ? (
          <p className="w gb-empty">The guestbook is offline right now. Try again in a bit.</p>
        ) : entries.length === 0 ? (
          <p className="w gb-empty">No notes yet. Be the first.</p>
        ) : (
          <ol className="gb-list">
            {entries.map((entry) => (
              <li key={entry.id} className="w gb-entry">
                <p className="gb-message">{entry.message}</p>
                <p className="w-caption">
                  {entry.website ? (
                    <a href={entry.website} target="_blank" rel="nofollow ugc noopener noreferrer" className="gb-name">
                      {entry.name} <ArrowUpRight size={13} strokeWidth={2.4} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="gb-name">{entry.name}</span>
                  )}{" "}
                  · <time dateTime={new Date(entry.created_at).toISOString()}>{when(entry.created_at)}</time>
                </p>
              </li>
            ))}
          </ol>
        )}
        {more ? (
          <button type="button" className="pill-button pill-sm gb-more" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "Loading…" : "Older notes"}
          </button>
        ) : null}
      </section>
    </div>
  );
}
