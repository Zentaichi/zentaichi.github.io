"use client";

import { useEffect, useState } from "react";
import { ArrowUp, FileText, Github, Linkedin, Mail } from "lucide-react";
import { socials } from "@/components/portfolio/data";

/**
 * A phone dock: app icons with their names underneath, magnifying under the
 * pointer. Once the page has scrolled, a "Top" app slides in after a divider.
 */
export function Dock() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  };

  return (
    <nav className="dock" aria-label="Contact" data-scrolled={scrolled ? "" : undefined}>
      <ul className="dock-apps">
        <li>
          <a className="dock-app" href={socials.email}>
            <span className="app-tile tile-mail">
              <Mail size={24} strokeWidth={2.1} aria-hidden="true" />
              <i className="app-badge" title="Open to work" aria-hidden="true" />
            </span>
            <span className="app-name">Email me</span>
          </a>
        </li>
        <li>
          <a className="dock-app" href={socials.linkedin} target="_blank" rel="noopener noreferrer">
            <span className="app-tile tile-ink">
              <Linkedin size={22} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="app-name">LinkedIn</span>
          </a>
        </li>
        <li>
          <a className="dock-app" href={socials.github} target="_blank" rel="noopener noreferrer">
            <span className="app-tile tile-ink">
              <Github size={22} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="app-name">GitHub</span>
          </a>
        </li>
        <li>
          <a className="dock-app" href="/resume.pdf" download="Ernest-Endrino-Resume.pdf">
            <span className="app-tile tile-paper">
              <FileText size={22} strokeWidth={2} aria-hidden="true" />
              <i className="paper-fold" aria-hidden="true" />
            </span>
            <span className="app-name">Resume</span>
          </a>
        </li>
        <li className="dock-divider" aria-hidden="true" />
        <li className="dock-top-slot">
          <button type="button" className="dock-app dock-top" onClick={toTop} tabIndex={scrolled ? 0 : -1} aria-hidden={scrolled ? undefined : true}>
            <span className="app-tile tile-glass">
              <ArrowUp size={22} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="app-name">Back to top</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
