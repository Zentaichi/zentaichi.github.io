import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Brush,
  Building2,
  Code2,
  Dices,
  Download,
  FileText,
  Gamepad2,
  GraduationCap,
  Keyboard,
  Landmark,
  PawPrint,
  PenLine,
  School,
  ScrollText,
  Shield,
  Users,
} from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { SiteHeader } from "@/components/shared/site-header";
import { Dock } from "@/components/shared/dock";
import { BrandLogo } from "@/components/shared/brand-logo";
import { CopyEmail } from "@/components/shared/copy-email";
import { LiveClock } from "@/components/portfolio/live-clock";
import { SmartStack } from "@/components/portfolio/smart-stack";
import { BrowserFrame } from "@/components/portfolio/browser-frame";
import { StatusLabel } from "@/components/portfolio/status-label";
import { HomeGrid } from "@/components/portfolio/home-grid";
import { PetsWidget } from "@/components/portfolio/pets-widget";
import { LiveWidget } from "@/components/portfolio/live-widget";
import { AchievementsWidget } from "@/components/portfolio/achievements-widget";
import { GuestbookNote } from "@/components/portfolio/guestbook-note";
import { ViewCount } from "@/components/portfolio/view-count";
import {
  archive,
  certifications,
  clientSystems,
  education,
  experiences,
  offTheClock,
  profile,
  projects,
  skillRows,
  socials,
} from "@/components/portfolio/data";

const week = ["M", "T", "W", "T", "F", "S", "S"];

function formatDate(date: string, month: "short" | "long" = "short") {
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month, day: "numeric" });
}

/** Grid spans per breakpoint: desktop (12 columns), tablet (6) and phone (2). */
function span(c: number, r = 1, ct = Math.min(c, 6), cm = c >= 3 ? 2 : 1, i = 8): CSSProperties {
  return { "--c": c, "--r": r, "--ct": ct, "--cm": cm, "--i": i } as CSSProperties;
}

const offIcons: Record<string, ReactNode> = {
  playing: <Gamepad2 size={18} strokeWidth={2} />,
  learning: <Code2 size={18} strokeWidth={2} />,
  board: <Dices size={18} strokeWidth={2} />,
  stories: <BookOpen size={18} strokeWidth={2} />,
  pets: <PawPrint size={18} strokeWidth={2} />,
};

const toys = [
  { href: "/play/typing/", label: "Typing test", icon: <Keyboard size={22} strokeWidth={2} /> },
  { href: "/play/canvas/", label: "Pixel canvas", icon: <Brush size={22} strokeWidth={2} /> },
  { href: "/play/adventure/", label: "2 a.m. Deploy", icon: <ScrollText size={22} strokeWidth={2} /> },
  { href: "/guestbook/", label: "Guestbook", icon: <PenLine size={22} strokeWidth={2} /> },
];

export function HomeScreen({ posts }: { posts: BlogPostMeta[] }) {
  const latest = posts[0];
  const [flagship, ...others] = projects;

  return (
    <div className="screen">
      <SiteHeader home />

      <main id="main-content" tabIndex={-1}>
        <HomeGrid>
          <section className="w w-hero" data-widget="hero" data-label="Name" style={span(7, 2, 6, 2, 0)}>
            <h1>
              Ernest
              <br />
              Endrino
            </h1>
            <p className="hero-role">{profile.role}</p>
            <p className="hero-summary">{profile.summary}</p>
          </section>

          <div className="w w-s clock" data-widget="clock" data-label="Clock" style={span(2, 1, 2, 1, 1)}>
            <LiveClock />
            <p className="w-caption">
              Quezon City
              <span>{profile.timezone}</span>
            </p>
          </div>

          <div className="w w-ink status-widget" data-widget="status" data-label="Availability" style={span(3, 1, 4, 1, 2)}>
            <div className="status-top">
              <span className="live-dot" aria-hidden="true" />
              <ol className="week" aria-hidden="true">
                {week.map((day, index) => (
                  <li key={index} data-on={index >= 4}>{day}</li>
                ))}
              </ol>
            </div>
            <p className="w-figure-sm">Open to work</p>
            <p className="w-caption">
              Calls {profile.availability}
              <span>{profile.workPreference}</span>
            </p>
          </div>

          <div className="w now-widget" data-widget="role" data-label="Current role" style={span(5, 1, 6, 2, 3)}>
            <span className="tile" aria-hidden="true"><Building2 size={20} strokeWidth={2} /></span>
            <div>
              <p className="w-figure-sm">{experiences[0].company}</p>
              <p className="w-caption">
                {experiences[0].title} · {experiences[0].period.replace("—", "–")}
              </p>
            </div>
          </div>

          <div className="w client-widget" data-widget="clients" data-label="Production systems" style={span(5, 1, 6, 2, 4)}>
            <h2 className="w-heading">Production systems for</h2>
            <ul>
              <li><Shield size={16} strokeWidth={2} aria-hidden="true" />National law enforcement</li>
              <li><Landmark size={16} strokeWidth={2} aria-hidden="true" />National government exams</li>
              <li><School size={16} strokeWidth={2} aria-hidden="true" />A university</li>
              <li><Users size={16} strokeWidth={2} aria-hidden="true" />A barangay LGU</li>
            </ul>
          </div>

          <SmartStack projects={projects} style={span(7, 2, 6, 2, 5)} />

          <div className="w w-s metric-widget" data-widget="metric" data-label="Export metric" style={span(3, 1, 3, 1, 6)}>
            <p className="w-figure">1–5<small> min</small></p>
            <p className="w-caption">50,000-row report exports, down from 20–30 min</p>
          </div>

          <PetsWidget style={span(2, 1, 3, 1, 7)} />

          <section className="w off-widget" data-widget="off" data-label="Off the clock" style={span(4, 2, 3, 2)} aria-labelledby="off-title">
            <h2 id="off-title" className="w-heading">Off the clock</h2>
            <ul>
              {offTheClock.map((item) => (
                <li key={item.key}>
                  <span className="tile tile-sm" aria-hidden="true">{offIcons[item.key]}</span>
                  <span>
                    <strong>{item.title}</strong>
                    {item.detail ? <span>{item.detail}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="w folder" data-widget="play" data-label="Play" style={span(4, 2, 3, 2)} aria-labelledby="play-title">
            <div className="folder-head">
              <h2 id="play-title" className="w-heading">Play</h2>
              <Link href="/play/" className="folder-all">All toys</Link>
            </div>
            <ul className="folder-apps">
              {toys.map((toy) => (
                <li key={toy.href}>
                  <Link href={toy.href} className="app">
                    <span className="app-icon" aria-hidden="true">{toy.icon}</span>
                    <span className="app-label">{toy.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {latest ? (
            <Link href={`/blog/${latest.slug}`} className="w w-link post-widget" data-widget="post" data-label="Latest note" style={span(4, 1, 6, 2)}>
              <p className="w-figure-sm">{latest.title}</p>
              <p className="w-caption">
                Writing · {formatDate(latest.date)} · {latest.readingTime}
                <ViewCount path={`/blog/${latest.slug}/`} prefix=" · " />
              </p>
              <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          ) : (
            <div className="w post-widget" data-widget="post" data-label="Latest note" style={span(4, 1, 6, 2)}>
              <p className="w-figure-sm">Notes are on the way</p>
              <p className="w-caption">Writing · nothing published yet</p>
            </div>
          )}

          <LiveWidget style={span(2, 1, 3, 1)} />

          <AchievementsWidget style={span(2, 1, 3, 1)} />

          <div className="w w-s honors-widget" data-widget="honors" data-label="Honors" style={span(3, 1, 2, 1)}>
            <span className="tile" aria-hidden="true"><GraduationCap size={20} strokeWidth={2} /></span>
            <p className="w-figure-sm">{education.honors}</p>
            <p className="w-caption">BSIT · STI College Novaliches · 2024</p>
          </div>

          <a href="/resume.pdf" download="Ernest-Endrino-Resume.pdf" className="w w-s w-link resume-widget" data-widget="resume" data-label="Resume" style={span(2, 1, 2, 1)}>
            <span className="tile tile-amber" aria-hidden="true"><FileText size={20} strokeWidth={2} /></span>
            <p className="w-figure-sm">Resume</p>
            <p className="w-caption">PDF · download</p>
          </a>

          <GuestbookNote style={span(7, 1, 2, 2)} />
        </HomeGrid>

        <section id="work" className="page" aria-labelledby="work-title">
          <div className="page-rail">
            <h2 id="work-title" className="page-title">Work</h2>
            <p className="page-lede">Open-source tools I design, build and maintain.</p>
          </div>

          <div className="page-body">
            <div className="work-grid">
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
          </div>

          <div className="page-rail">
            <h3 className="sub-title">Client systems</h3>
            <p className="page-lede">
              Client systems are anonymized. I can walk through the architecture, trade-offs and decisions in an interview.
            </p>
          </div>
          <div className="page-body client-grid">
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
          <div className="page-rail">
            <h2 id="experience-title" className="page-title">Experience</h2>
          </div>
          <ol className="page-body w list">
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
          <div className="page-rail">
            <h2 id="skills-title" className="page-title">Skills and education</h2>
          </div>
          <div className="page-body skills-grid">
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
          <div className="page-rail">
            <h2 id="writing-title" className="page-title">Writing</h2>
            <Link href="/blog" className="text-link">
              All notes <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          </div>
          {posts.length === 0 ? (
            <p className="page-body page-lede">No notes yet. The first one is in progress.</p>
          ) : (
            <div className="page-body post-grid">
              {posts.slice(0, 2).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="w w-link post-card">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <p className="w-caption">
                    {formatDate(post.date, "long")}
                    <span>{post.readingTime}</span>
                    <ViewCount path={`/blog/${post.slug}/`} wrap />
                  </p>
                  <ArrowUpRight className="corner-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section id="contact" className="page page-contact" aria-labelledby="contact-title">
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
              <BrandLogo size={112} />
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
