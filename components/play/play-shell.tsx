import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/shared/site-header";
import { Dock } from "@/components/shared/dock";

export function PlayShell({
  title,
  lede,
  back = { href: "/play/", label: "Play" },
  children,
}: {
  title: string;
  lede?: ReactNode;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="screen">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="play-main">
        <div className="play-head">
          <Link href={back.href} className="back-link">
            <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" /> {back.label}
          </Link>
          <h1 className="blog-title">{title}</h1>
          {lede ? <p className="page-lede">{lede}</p> : null}
        </div>
        {children}
      </main>
      <Dock />
    </div>
  );
}
