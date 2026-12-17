import type { CSSProperties } from "react";

/**
 * Static Zentaichi brand mark rendered from /public/zentaichi_logo.svg.
 * Tinted with the current text color via CSS mask so it stays legible
 * on both light and dark themes.
 */
export function BrandLogo({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`brand-logo${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size } as CSSProperties}
      aria-hidden="true"
    />
  );
}
