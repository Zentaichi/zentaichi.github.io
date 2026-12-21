import type { Metadata } from "next";
import { PlayShell } from "@/components/play/play-shell";
import { Guestbook } from "@/components/play/guestbook";

export const metadata: Metadata = {
  title: "Guestbook",
  description: "Leave a note for Ernest Endrino and whoever visits next.",
  alternates: { canonical: "/guestbook/" },
};

export default function GuestbookPage() {
  return (
    <PlayShell title="Guestbook" lede="Like the old web. Say hi, tell me what you’re building, or leave a recommendation for the next visitor.">
      <Guestbook />
    </PlayShell>
  );
}
