"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { api } from "@/lib/client/api";

interface Entry {
  id: number;
  name: string;
  message: string;
  created_at: number;
}

/** The newest guestbook note, pinned to the home screen like a sticky note. */
export function GuestbookNote({ style }: { style?: CSSProperties }) {
  const [entry, setEntry] = useState<Entry | null | undefined>(undefined);

  useEffect(() => {
    void api<{ entries: Entry[] }>("/guestbook").then((r) => setEntry(r.ok ? r.data.entries[0] ?? null : null));
  }, []);

  return (
    <Link href="/guestbook/" className="w w-link note-widget" data-widget="note" data-label="Guestbook note" style={style}>
      {entry ? (
        <>
          <blockquote>“{entry.message}”</blockquote>
          <p className="w-caption">{entry.name} · in the guestbook · Sign it too</p>
        </>
      ) : (
        <>
          <p className="w-figure-sm">{entry === undefined ? "Checking the guestbook…" : "Leave a note in the guestbook"}</p>
          <p className="w-caption">Say hi, share a link, tell me what you’re building.</p>
        </>
      )}
      <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
    </Link>
  );
}
