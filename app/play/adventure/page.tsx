import type { Metadata } from "next";
import { PlayShell } from "@/components/play/play-shell";
import { Adventure } from "@/components/play/adventure";

export const metadata: Metadata = {
  title: "The 2 a.m. Deploy",
  description: "A tiny choose-your-own-adventure about a production alert in the middle of the night.",
  alternates: { canonical: "/play/adventure/" },
};

export default function AdventurePage() {
  return (
    <PlayShell
      title="The 2 a.m. Deploy"
      lede="I like choose-your-own-adventure stories, so here’s a tiny one. It’s fiction, though the bug might feel familiar. Three endings."
    >
      <Adventure />
    </PlayShell>
  );
}
