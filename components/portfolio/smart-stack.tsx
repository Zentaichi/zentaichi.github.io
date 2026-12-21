"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { BrowserFrame } from "@/components/portfolio/browser-frame";
import { StatusLabel } from "@/components/portfolio/status-label";
import type { Project } from "@/components/portfolio/data";
import { unlock } from "@/lib/client/achievements";

export function SmartStack({ projects, style }: { projects: Project[]; style?: CSSProperties }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const seen = useRef(new Set<number>([0]));

  useEffect(() => {
    seen.current.add(active);
    if (seen.current.size === projects.length) unlock("window-shopper");
  }, [active, projects.length]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            setActive(items.indexOf(entry.target as HTMLElement));
          }
        }
      },
      { root: el, threshold: [0.6] }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const go = (index: number) => {
    const el = track.current;
    if (!el) return;
    const next = (index + projects.length) % projects.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(active + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(active - 1);
    }
  };

  return (
    <section className="w stack" data-widget="stack" data-label="Projects" style={style} aria-roledescription="carousel" aria-label="Open-source projects">
      <div className="stack-layers" aria-hidden="true"><i /><i /></div>
      <div className="stack-track" ref={track} tabIndex={0} onKeyDown={onKey} aria-label="Swipe or use arrow keys to change project">
        {projects.map((project, index) => (
          <article
            key={project.slug}
            className="stack-card"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${projects.length}: ${project.title}`}
          >
            <div className="stack-copy">
              <div className="stack-title">
                <h2>{project.title}</h2>
                <StatusLabel status={project.status} />
              </div>
              <p>{project.summary}</p>
              <a className="text-link" href={`#${project.slug}`} tabIndex={index === active ? 0 : -1}>
                Details <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </div>
            <BrowserFrame project={project} compact />
          </article>
        ))}
      </div>
      <div className="stack-dots">
        {projects.map((project, index) => (
          <button
            key={project.slug}
            type="button"
            aria-label={`Show ${project.title}`}
            aria-current={index === active}
            onClick={() => go(index)}
          />
        ))}
      </div>
    </section>
  );
}
