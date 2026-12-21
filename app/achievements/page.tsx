import type { Metadata } from "next";
import { PlayShell } from "@/components/play/play-shell";
import { AchievementsList } from "@/components/play/achievements-list";

export const metadata: Metadata = {
  title: "Achievements",
  description: "Small things to find around Ernest Endrino’s site.",
  alternates: { canonical: "/achievements/" },
};

export default function AchievementsPage() {
  return (
    <PlayShell
      title="Achievements"
      lede="Small things to find around the site. Progress stays in this browser; only anonymous totals go to the server."
      back={{ href: "/", label: "Home" }}
    >
      <AchievementsList />
    </PlayShell>
  );
}
