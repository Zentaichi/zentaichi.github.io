import Link from "next/link";
import { ArrowUpRight, Building2, Download, FileText, GraduationCap, Landmark, School, Shield, Users } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { SiteHeader } from "@/components/shared/site-header";
import { Dock } from "@/components/shared/dock";
import { ZMark } from "@/components/shared/z-mark";
import { CopyEmail } from "@/components/shared/copy-email";
import { LiveClock } from "@/components/portfolio/live-clock";
import { SmartStack } from "@/components/portfolio/smart-stack";
import { BrowserFrame } from "@/components/portfolio/browser-frame";
import { StatusLabel } from "@/components/portfolio/status-label";
import {
  archive,
  certifications,
  clientSystems,
  education,
  experiences,
  profile,
  projects,
  skillRows,
  socials,
} from "@/components/portfolio/data";

const week = ["M", "T", "W", "T", "F", "S", "S"];

function formatDate(date: string, month: "short" | "long" = "short") {
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month, day: "numeric" });
}

export function HomeScreen({ posts }: { posts: BlogPostMeta[] }) {
  const latest = posts[0];
  const [flagship, ...others] = projects;

  return (
    <div className="screen">
      <SiteHeader home />

      <main id="main-content">
        <div className="home-grid" aria-label="Overview">
          <section className="w w-hero" style={{ "--i": 0 } as React.CSSProperties}>
            <h1>
              Ernest
              <br />
              Endrino
            </h1>
            <p className="hero-role">{profile.role}</p>
            <p className="hero-summary">{profile.summary}</p>
          </section>

          <div className="w w-s clock" style={{ "--i": 1 } as React.CSSProperties}>
            <LiveClock />
            <p className="w-caption">
              Quezon City
              <span>{profile.timezone}</span>
            </p>
          </div>

          <div className="w w-s w-ink status-widget" style={{ "--i": 2 } as React.CSSProperties}>
            <span className="live-dot" aria-hidden="true" />
            <p className="w-figure-sm">Open to work</p>
            <p className="w-caption">{profile.workPreference}</p>
          </div>

          <div className="w w-s week-widget" style={{ "--i": 3 } as React.CSSProperties}>
            <ol className="week" aria-hidden="true">
              {week.map((day, index) => (
                <li key={index} data-on={index >= 4}>{day}</li>
              ))}
            </ol>
            <p className="w-figure-sm">{profile.availability}</p>
            <p className="w-caption">Available for calls</p>
          </div>

          <div className="w w-m now-widget" style={{ "--i": 4 } as React.CSSProperties}>
            <span className="tile" aria-hidden="true"><Building2 size={20} strokeWidth={2} /></span>
            <div>
              <p className="w-figure-sm">{experiences[0].company}</p>
              <p className="w-caption">
                {experiences[0].title}
                <span>{experiences[0].period.replace("—", "–")}</span>
              </p>
            </div>
          </div>

          <div className="w w-s metric-widget" style={{ "--i": 5 } as React.CSSProperties}>
            <p className="w-figure">1–5<small> min</small></p>
            <p className="w-caption">50,000-row report exports, down from 20–30 min</p>
          </div>

          <SmartStack projects={projects} />

          <div className="w w-m client-widget">
            <h2 className="w-heading">Production systems for</h2>
            <ul>
              <li><Shield size={16} strokeWidth={2} aria-hidden="true" />National law enforcement</li>
              <li><Landmark size={16} strokeWidth={2} aria-hidden="true" />National government exams</li>
              <li><School size={16} strokeWidth={2} aria-hidden="true" />A university</li>
              <li><Users size={16} strokeWidth={2} aria-hidden="true" />A barangay LGU</li>
            </ul>
          </div>

          <div className="w w-s honors-widget">
            <span className="tile" aria-hidden="true"><GraduationCap size={20} strokeWidth={2} /></span>
            <p className="w-figure-sm">{education.honors}</p>
            <p className="w-caption">BSIT · STI College Novaliches · 2024</p>
          </div>

          {latest ? (
            <Link href={`/blog/${latest.slug}`} className="w w-m w-link post-widget">
              <p className="w-figure-sm">{latest.title}</p>
              <p className="w-caption">
                Writing · {formatDate(latest.date)}
                <span>{latest.readingTime}</span>
              </p>
              <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          ) : (
            <div className="w w-m post-widget">
              <p className="w-figure-sm">Notes are on the way</p>
              <p className="w-caption">Writing · nothing published yet</p>
            </div>
          )}

          <a href="/resume.pdf" download="Ernest-Endrino-Resume.pdf" className="w w-s w-link resume-widget">
            <span className="tile tile-amber" aria-hidden="true"><FileText size={20} strokeWidth={2} /></span>
            <p className="w-figure-sm">Resume</p>
            <p className="w-caption">PDF · download</p>
          </a>
        </div>

        <section id="work" className="page" aria-labelledby="work-title">
          <h2 id="work-title" className="page-title">Work</h2>
          <p className="page-lede">Open-source tools I design, build and maintain.</p>

          <div className="grid-6">
            <article id={flagship.slug} className="w project project-flagship">
              <BrowserFrame project={flagship} />
              <div className="project-copy">
                <div className="project-title">
                  <h3>{flagship.title}</h3>
                  <StatusLabel status={flagship.status} />
                </div>
                <p>{flagship.description}</p>
                <p className="stack-line">{flagship.technologies.join(" · ")}</p>
                {flagship.github ? (
                  <a className="text-link" href={flagship.github} target="_blank" rel="noopener noreferrer">
                    Source on GitHub <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </article>

            {others.map((project) => (
              <article key={project.slug} id={project.slug} className="w project project-half">
                <BrowserFrame project={project} />
                <div className="project-copy">
                  <div className="project-title">
                    <h3>{project.title}</h3>
                    <StatusLabel status={project.status} />
                  </div>
                  <p>{project.description}</p>
                  <p className="stack-line">{project.technologies.join(" · ")}</p>
                  {project.github ? (
                    <a className="text-link" href={project.github} target="_blank" rel="noopener noreferrer">
                      Source on GitHub <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>

          <p className="archive-line">
            Earlier side projects: {archive.map((item, index) => (
              <span key={item.title}>
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">{item.title}</a>
                ) : (
                  item.title
                )}
                {index < archive.length - 1 ? " · " : ""}
              </span>
            ))}
            {" · "}
            <a href={socials.repositories} target="_blank" rel="noopener noreferrer">All repositories</a>
          </p>

          <h3 className="sub-title">Client systems</h3>
          <p className="page-lede">
            Client systems are anonymized. I can walk through the architecture, trade-offs and decisions in an interview.
          </p>
          <div className="grid-6">
            {clientSystems.map((system, index) => (
              <article key={system.title} className={`w client${index === 0 ? " client-lead" : ""}`}>
                <div className="client-main">
                  <h4>{system.title}</h4>
                  <StatusLabel status={system.status} />
                  <p>{system.description}</p>
                </div>
                <div className="client-meta">
                  <p className="stack-line">{system.technologies.join(" · ")}</p>
                  {system.note ? <p className="client-note">{system.note}</p> : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="experience" className="page" aria-labelledby="experience-title">
          <h2 id="experience-title" className="page-title">Experience</h2>
          <ol className="w list">
            {experiences.map((exp) => (
              <li key={exp.period} className="list-row exp-row">
                <p className="exp-period">{exp.period.replace("—", "–")}</p>
                <div>
                  <h3>{exp.title}</h3>
                  <p className="exp-company">{exp.company}</p>
                  <p>{exp.description}</p>
                  <p className="stack-line">{exp.technologies.join(" · ")}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="page" aria-labelledby="skills-title">
          <h2 id="skills-title" className="page-title">Skills and education</h2>
          <div className="grid-6">
            <dl className="w list skills">
              {skillRows.map((row) => (
                <div key={row.key} className="list-row skill-row">
                  <dt>{row.key}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="edu-col">
              <article className="w edu">
                <span className="tile" aria-hidden="true"><GraduationCap size={20} strokeWidth={2} /></span>
                <h3>{education.school}</h3>
                <p className="edu-degree">{education.degree}</p>
                <p className="edu-honors">{education.honors} · {education.gwa}</p>
                <p className="w-caption">{education.period}</p>
                <h4>Capstone</h4>
                <p>{education.capstoneTitle}</p>
                <ul>
                  {education.capstoneHighlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article className="w certs">
                <h3>Certifications</h3>
                <ul>
                  {certifications.map((cert) => (
                    <li key={cert}>{cert}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="writing" className="page" aria-labelledby="writing-title">
          <div className="page-head">
            <h2 id="writing-title" className="page-title">Writing</h2>
            <Link href="/blog" className="text-link">
              All notes <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          </div>
          {posts.length === 0 ? (
            <p className="page-lede">No notes yet. The first one is in progress.</p>
          ) : (
            <div className="grid-6">
              {posts.slice(0, 2).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="w w-link post-card">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <p className="w-caption">
                    {formatDate(post.date, "long")}
                    <span>{post.readingTime}</span>
                  </p>
                  <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section id="contact" className="page" aria-labelledby="contact-title">
          <div className="w contact">
            <div className="contact-copy">
              <h2 id="contact-title" className="page-title">Let’s talk.</h2>
              <p className="page-lede">
                Hiring for a full-stack role, or need a system built? Email is the fastest way to reach me.
              </p>
              <div className="contact-actions">
                <a className="button-primary" href={socials.email}>{profile.email}</a>
                <CopyEmail email={profile.email} />
              </div>
              <ul className="contact-links">
                <li><a href={socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" /></a></li>
                <li><a href={socials.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" /></a></li>
                <li><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">View resume <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" /></a></li>
                <li><a href="/resume.pdf" download="Ernest-Endrino-Resume.pdf">Download resume <Download size={15} strokeWidth={2.2} aria-hidden="true" /></a></li>
              </ul>
            </div>
            <div className="contact-side">
              <ZMark size={112} className="zmark-large" />
              <dl>
                <div><dt>Based in</dt><dd>{profile.location}</dd></div>
                <div><dt>Time zone</dt><dd>{profile.timezone}</dd></div>
                <div><dt>Available</dt><dd>{profile.availability}</dd></div>
                <div><dt>Prefers</dt><dd>{profile.workPreference}</dd></div>
                <div><dt>Languages</dt><dd>{profile.languages}</dd></div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {profile.name} · {profile.alias}</span>
        <span>Built with Next.js · Hosted on Cloudflare Pages</span>
      </footer>

      <Dock />
    </div>
  );
}
