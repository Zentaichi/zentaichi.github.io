import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getSortedPostsData } from "@/lib/blog";
import { ogImage } from "@/lib/seo";
import { SiteHeader } from "@/components/shared/site-header";
import { Dock } from "@/components/shared/dock";
import { ViewCount } from "@/components/portfolio/view-count";

const siteUrl = "https://zentaichi.me";

export const metadata: Metadata = {
  title: "Blog",
  description: "Technical notes on development, architecture, and building for the web.",
  alternates: {
    canonical: "/blog/",
  },
  openGraph: {
    title: "Blog | Ernest Endrino",
    description: "Technical notes on development, architecture, and building for the web.",
    url: `${siteUrl}/blog/`,
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Ernest Endrino",
    description: "Technical notes on development, architecture, and building for the web.",
    images: [ogImage.url],
  },
};

export default function BlogPage() {
  const posts = getSortedPostsData();
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Ernest Endrino Blog",
    description: "Technical notes on development, architecture, and building for the web.",
    url: `${siteUrl}/blog/`,
    inLanguage: "en",
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      datePublished: post.date,
      url: `${siteUrl}/blog/${post.slug}/`,
      keywords: post.tags,
    })),
  };

  return (
    <div className="screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Link href="/" className="back-link">
          <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" /> Home
        </Link>
        <h1 className="blog-title">Writing</h1>
        <p className="page-lede">Technical notes on development, architecture, and building for the web.</p>

        {posts.length === 0 ? (
          <div className="w" style={{ marginTop: 28 }}>
            <p className="w-figure-sm">No notes yet</p>
            <p className="w-caption">The first one is in progress.</p>
          </div>
        ) : (
          <div className="grid-6" style={{ marginTop: 28 }}>
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="w w-link post-card">
                <h2>{post.title}</h2>
                <p>{post.excerpt}</p>
                <p className="w-caption">
                  {new Date(post.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  <span>{post.readingTime}</span>
                  <ViewCount path={`/blog/${post.slug}/`} wrap />
                </p>
                <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
      </main>
      <Dock />
    </div>
  );
}
