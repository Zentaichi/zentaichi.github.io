import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlayShell } from "@/components/play/play-shell";
import { StoryPlayer } from "@/components/play/story-player";
import { getAllStories, getStory } from "@/lib/stories";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllStories().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const story = getStory((await params).slug);
  if (!story) return { title: "Story not found", robots: { index: false, follow: false } };
  return {
    title: story.title,
    description: story.summary,
    alternates: { canonical: `/play/stories/${story.slug}/` },
  };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const story = getStory((await params).slug);
  if (!story) notFound();
  return (
    <PlayShell title={story.title} back={{ href: "/play/stories/", label: "Stories" }}>
      <StoryPlayer story={story} />
    </PlayShell>
  );
}
