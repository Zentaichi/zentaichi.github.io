"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import Balatro from "@/components/react-bits/balatro";

/**
 * Full-viewport Balatro background.
 * The palette follows the wallpaper identity in both themes (slate and sand
 * paint over the page ground), so page edges blend into the swirl and the
 * widgets stay readable on top of it.
 */
export function BalatroBackdrop() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Wait for the client-side theme before painting. Rendering earlier would
  // initialize the canvas with the light palette and flash white in dark mode.
  if (!mounted || !resolvedTheme) return null;

  const dark = resolvedTheme === "dark";

  return (
    <Balatro
      className="page-balatro"
      offset={dark ? [0.15, -0.1] : [-0.1, 0.05]}
      color1={dark ? "#1e2a3a" : "#b8c9dc"}   // Midnight Blueprint / Sunlit Sky
      color2={dark ? "#b87333" : "#e8c9a0"}   // Copper / Warm Sand
      color3={dark ? "#0b0e12" : "#f4f1ea"}   // Ink Gap / Parchment Gap
      contrast={dark ? 2.8 : 2.2}             // Softer separation in light mode
      lighting={dark ? 0.42 : 0.25}           // Glossier highlights on dark
      swirl={dark ? 0.04 : 0.16}              // Tighter spiral on dark
      speed={dark ? 0.18 : 0.14}              // Slightly slower flow
      scale={dark ? 1.2 : 1.0}                // Zoom in on dark, breathe on light
      detail={dark ? 5 : 4}                   // More folds on dark for depth
      pixelSize={0}
      mouseInteraction={false}
      clickSwirl={false}
      intro={false}
      lightMode={!dark}                        // Component's own light-mode gap lightening
      opacity={dark ? 1 : 0.9}                // Slight transparency on light
      maxDevicePixelRatio={2}
    />
  );
}
