"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { WINK_EVENT } from "@/components/shared/z-mark";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
      window.dispatchEvent(new Event(WINK_EVENT));
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <button type="button" className="pill-button" onClick={copy} aria-live="polite">
      {state === "copied" ? <Check size={16} strokeWidth={2.4} aria-hidden="true" /> : <Copy size={16} strokeWidth={2.2} aria-hidden="true" />}
      <span>{state === "copied" ? "Copied" : state === "failed" ? "Copy failed, select the address" : "Copy address"}</span>
    </button>
  );
}
