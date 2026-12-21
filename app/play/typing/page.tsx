import type { Metadata } from "next";
import { PlayShell } from "@/components/play/play-shell";
import { TypingTest } from "@/components/play/typing-test";

export const metadata: Metadata = {
  title: "Typing test",
  description: "A typing test that uses text from Ernest Endrino’s own projects and notes, with a global leaderboard.",
  alternates: { canonical: "/play/typing/" },
};

export default function TypingPage() {
  return (
    <PlayShell title="Typing test" lede="Every passage comes from my own project write-ups and notes, so you may learn something about my work while you type.">
      <TypingTest />
    </PlayShell>
  );
}
