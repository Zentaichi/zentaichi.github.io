import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Brush, Keyboard, PenLine, ScrollText, Trophy } from "lucide-react";
import { PlayShell } from "@/components/play/play-shell";

export const metadata: Metadata = {
  title: "Play",
  description: "Small toys on Ernest Endrino’s site: a typing test, a shared pixel canvas, choose-your-own-adventure stories, a guestbook and achievements.",
  alternates: { canonical: "/play/" },
};

const toys = [
  {
    href: "/play/typing/",
    title: "Typing test",
    body: "Timed or word-count runs over my own projects, notes or common words, with punctuation and numbers optional. Timed runs go on a leaderboard.",
    icon: Keyboard,
    size: "big",
  },
  {
    href: "/play/canvas/",
    title: "Pixel canvas",
    body: "A shared 64 × 64 board. One pixel every 15 seconds, for everyone.",
    icon: Brush,
    size: "big",
  },
  {
    href: "/play/stories/",
    title: "Stories",
    body: "Small choose-your-own-adventure stories, read like visual novels. Every one has a few endings.",
    icon: ScrollText,
    size: "small",
  },
  {
    href: "/guestbook/",
    title: "Guestbook",
    body: "Leave a note for me and whoever comes next.",
    icon: PenLine,
    size: "small",
  },
  {
    href: "/achievements/",
    title: "Achievements",
    body: "Little things you can find around the site.",
    icon: Trophy,
    size: "small",
  },
];

export default function PlayPage() {
  return (
    <PlayShell title="Play" lede="Things to poke at between reading about my work." back={{ href: "/", label: "Home" }}>
      <ul className="toy-grid">
        {toys.map(({ href, title, body, icon: Icon, size }) => (
          <li key={href} data-size={size}>
            <Link href={href} className="w w-link toy">
              <span className="app-icon" aria-hidden="true">
                <Icon size={24} strokeWidth={2} />
              </span>
              <span className="toy-copy">
                <strong>{title}</strong>
                <span>{body}</span>
              </span>
              <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </PlayShell>
  );
}
