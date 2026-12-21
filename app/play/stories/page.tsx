import type { Metadata } from "next";
import { PlayShell } from "@/components/play/play-shell";
import { StorySelect } from "@/components/play/story-select";
import { getAllStories, toMeta } from "@/lib/stories";

export const metadata: Metadata = {
  title: "Stories",
  description: "Short choose-your-own-adventure stories by Ernest Endrino, played like little visual novels.",
  alternates: { canonical: "/play/stories/" },
};

export default function StoriesPage() {
  const stories = getAllStories().map(toMeta);
  return (
    <PlayShell
      title="Stories"
      lede="I like choose-your-own-adventure stories, so I write small ones. Every choice branches, and each story has a few endings to find."
    >
      <StorySelect stories={stories} />
    </PlayShell>
  );
}
