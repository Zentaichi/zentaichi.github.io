"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { sections } from "@/components/portfolio/data";

export function SiteHeader({ home = false }: { home?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Zentaichi, home">
        <BrandLogo size={36} />
        <span>Zentaichi</span>
      </Link>
      <nav aria-label="Sections" className="site-nav">
        {sections.map((section) => (
          <Link key={section.id} href={home ? `#${section.id}` : `/#${section.id}`}>
            {section.label}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        className="icon-button"
        onClick={() => setTheme(dark ? "light" : "dark")}
        aria-label={dark ? "Switch to light appearance" : "Switch to dark appearance"}
      >
        {mounted ? dark ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} /> : <span className="icon-placeholder" />}
      </button>
    </header>
  );
}
