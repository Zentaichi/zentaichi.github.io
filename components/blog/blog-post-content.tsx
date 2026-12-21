import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BlogPost } from "@/lib/blog";
import { SiteHeader } from "@/components/shared/site-header";
import { Dock } from "@/components/shared/dock";
import { ViewCount } from "@/components/portfolio/view-count";
import { ReadToEnd } from "@/components/blog/read-to-end";

export function BlogPostContent({ post }: { post: BlogPost }) {
  return (
    <div className="screen">
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <article className="w post-sheet">
          <Link href="/blog" className="back-link">
            <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" /> All notes
          </Link>
          <h1 className="blog-title">{post.title}</h1>
          <p className="post-meta">
            Ernest Endrino ·{" "}
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
            </time>{" "}
            · {post.readingTime}
            <ViewCount path={`/blog/${post.slug}/`} prefix=" · " />
          </p>
          {post.tags && post.tags.length > 0 ? (
            <ul className="post-tags" aria-label="Tags">
              {post.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : null}
          <div className="prose post-prose" dangerouslySetInnerHTML={{ __html: post.content }} />
          <ReadToEnd />
        </article>
      </main>
      <Dock />
    </div>
  );
}
