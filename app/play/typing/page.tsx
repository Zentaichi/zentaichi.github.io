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
    <PlayShell title="Typing test" lede="Type over my own project write-ups and notes, or plain common words. Pick a time or a word count, and turn punctuation and numbers on or off.">
      <TypingTest />
    </PlayShell>
  );
}
