import type { Metadata } from "next";
import { PlayShell } from "@/components/play/play-shell";
import { PixelCanvas } from "@/components/play/pixel-canvas";

export const metadata: Metadata = {
  title: "Pixel canvas",
  description: "A shared 64 by 64 pixel canvas on Ernest Endrino’s site. Everyone paints on the same board.",
  alternates: { canonical: "/play/canvas/" },
};

export default function CanvasPage() {
  return (
    <PlayShell title="Pixel canvas" lede="One board for every visitor. Add a pixel, come back later, and see what grew around it.">
      <PixelCanvas />
    </PlayShell>
  );
}
