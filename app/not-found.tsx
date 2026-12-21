import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/shared/site-header";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UnlockOnMount } from "@/components/play/unlock-on-mount";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
};

export default function NotFound() {
  return (
    <div className="screen">
      <SiteHeader />
      <UnlockOnMount id="lost" />
      <main id="main-content" tabIndex={-1}>
        <div className="w notfound">
          <BrandLogo size={88} />
          <h1 className="blog-title">Page not found</h1>
          <p>This page doesn’t exist, or it moved. The work and the writing are one tap away.</p>
          <div className="notfound-actions">
            <Link href="/" className="button-primary">Back to home</Link>
            <Link href="/blog" className="pill-button">Read the notes</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
