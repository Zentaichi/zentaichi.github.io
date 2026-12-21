export type Status = "Production" | "In development" | "Active" | "WIP" | "Archived";

export interface Project {
  slug: string;
  title: string;
  summary: string;
  description: string;
  status: Status;
  github?: string;
  href?: string;
  technologies: string[];
  /** Path under /public, e.g. "/projects/vitalis.png" (16:10 desktop screenshot). */
  image?: string;
  imageAlt?: string;
}

export interface ClientSystem {
  title: string;
  description: string;
  status: Status;
  technologies: string[];
  note?: string;
}

export const profile = {
  name: "Ernest Endrino",
  alias: "Zentaichi",
  role: "Full-Stack Developer",
  summary:
    "I build Laravel, Vue.js and TypeScript systems for national government, law enforcement, universities and local government.",
  location: "Quezon City, Philippines",
  timezone: "PHT · UTC+8",
  availability: "Fri – Sun",
  workPreference: "Remote › Hybrid › Onsite",
  email: "ernest.endrino@gmail.com",
  languages: "English (professional) · Filipino (native)",
};

export const socials = {
  github: "https://github.com/zentaichi",
  linkedin: "https://www.linkedin.com/in/ernest-endrino/",
  email: `mailto:${profile.email}`,
  repositories: "https://github.com/zentaichi?tab=repositories",
};

export const skillRows = [
  { key: "Frontend", value: "Vue.js · Nuxt.js · TypeScript · Tailwind CSS · React (<1 yr)" },
  { key: "Backend", value: "Laravel · PHP · REST APIs · Node.js / Express (personal)" },
  { key: "Data", value: "MySQL · SQL Server · PostgreSQL · Redis · TDE" },
  { key: "Auth & security", value: "Spatie RBAC · WebAuthn passkeys · 2FA/OTP · OWASP · RA 10173" },
  { key: "Reliability", value: "Idempotency keys · database locking · N+1 query fixes · export optimization" },
  { key: "Delivery", value: "CI/CD · Docker (local/staging) · Scrum · PHPUnit / Vitest / Playwright" },
  { key: "AI-assisted", value: "GitHub Copilot · Claude Code · DeepSeek" },
];

export const experiences = [
  {
    period: "6/2024 — Present",
    title: "Full-Stack Developer",
    company: "Wizzard Technologies Inc.",
    description:
      "Sole developer and lead maintainer of a national law enforcement operations reporting system; co-built production authentication and RBAC for a national government exam platform; backend owner on a local-government information system. Cut 50,000-row report exports from 20–30 minutes to 1–5, and removed duplicate-report race conditions.",
    technologies: ["Laravel", "Vue.js", "React", "TypeScript", "MySQL", "SQL Server", "PostgreSQL"],
  },
  {
    period: "1/2026 — 3/2026",
    title: "Intern Mentor",
    company: "Wizzard Technologies Inc.",
    description:
      "Mentored three interns through full-stack fundamentals, Scrum, Docker, and internal Apache/IIS deployment. They built and demoed a dental clinic management system.",
    technologies: ["Mentorship", "Scrum", "Docker", "Apache / IIS"],
  },
  {
    period: "2/2024 — 5/2024",
    title: "Full-Stack Developer (Intern)",
    company: "Wizzard Technologies Inc.",
    description:
      "Developed core features for HRIS and OES systems including custom notification trackers and activity audit trail functions. Implemented database design conventions and executed system-wide debugging to maintain production stability.",
    technologies: ["Laravel", "Vue.js", "MSSQL", "Database Design", "Agile Methodologies"],
  },
];

export const education = {
  school: "STI College Novaliches",
  degree: "Bachelor of Science in Information Technology (BSIT)",
  honors: "Magna Cum Laude",
  period: "September 2020 – July 2024",
  gwa: "GWA 1.38 · Cumulative GWA 1.23",
  capstoneTitle:
    "A Web-Based Sales and Inventory Management System with Pre-Built Customization and Chatbot Integration for CJ Industrial Engineering Services",
  capstoneHighlights: [
    "Web-based sales and inventory platform for CJ Industrial Engineering Services.",
    "Integrated Tawk.to chatbot, PayPal billing, and digitized supplier workflows.",
  ],
};

export const certifications = [
  "Database Foundations",
  "SAP Business One Advance — Implementation & Support",
  "Huawei Cloud: Cloud Basics",
  "Huawei Cloud: Network Foundations",
];

export const clientSystems: ClientSystem[] = [
  {
    title: "National Law Enforcement Agency — Operations Reporting System",
    description:
      "Sole developer and lead maintainer of a case and operations reporting system inherited from multiple prior developers. Cut exports on 50,000+ row datasets from 20–30 minutes to 1–5 minutes and stopped duplicate reports with idempotency keys, database locks, and unique constraints. Implemented MySQL TDE in production; built WebAuthn passkeys, 2FA, and Spatie RBAC for the internal Phase 2 build.",
    status: "Production",
    technologies: ["Laravel", "MySQL", "PHPUnit", "WebAuthn", "Reverb / Pusher"],
    note: "Laravel 6 → 8 → 13 and PHP 8.5.12 upgrade in internal testing, ahead of endorsement.",
  },
  {
    title: "National Government Agency — Online Examination System",
    description:
      "Full-stack work on an exam platform with an admin dashboard, exam scheduling, a multi-format question bank, and an examinee portal. Built authentication and RBAC as one of two developers (50/50 split, rolled out to production): four roles plus custom permissions, email OTP, JWT, and email verification. Wrote an OOXML parser that extracts page size, paragraph/word counts, and other properties from .docx, .xlsx, and .pptx submissions for automated grading.",
    status: "Production",
    technologies: ["Laravel", "Vue.js", "MSSQL", "Spatie", "OOXML"],
  },
  {
    title: "University Management System",
    description:
      "Four-developer team covering classroom, subject, and semester management. Owned full-stack delivery of the Student Portal module (API and frontend), handled on-call support, and fixed cross-cutting bugs — including a DomPDF breaking change that silently stripped institutional logos from exported PDF headers.",
    status: "Production",
    technologies: ["Laravel", "Vue.js", "MySQL", "DomPDF", "CI/CD"],
  },
  {
    title: "Barangay Information System — LGU",
    description:
      "Two-person, equal-ownership team building a local-government information system. Own the majority of backend logic — controllers, APIs, and database schema — plus session management and 2FA. Documented with Scramble, validated with Zod, tested with Vitest and Playwright, and contribute React and TypeScript frontend work.",
    status: "In development",
    technologies: ["Laravel", "React", "TypeScript", "PostgreSQL", "Scramble"],
  },
];

export const projects: Project[] = [
  {
    slug: "vitalis",
    title: "Vitalis",
    summary: "Healthcare management for small clinics, with a hash-chained audit log.",
    description:
      "Flagship open-source build: a documentation-first healthcare management system for small independent clinics — scheduling, walk-ins, patient records, roles, and an append-only, SHA-256 hash-chained audit log with PHI redaction. Laravel 13 / PHP 8.4 API, Node/Express/TSOA gateway, and a React 19 SPA in a Docker Compose monorepo.",
    status: "Active",
    github: "https://github.com/Zentaichi/vitalis",
    technologies: ["Laravel 13", "React 19", "TypeScript", "PostgreSQL", "Docker"],
    image: "/projects/vitalis_web.png",
  },
  {
    slug: "horde",
    title: "Horde",
    summary: "Docker-free PHP and database stack manager for the desktop.",
    description:
      "Electron + Vue 3 desktop app for managing multiple local PHP versions and portable MySQL/PostgreSQL/MariaDB servers without Docker — a Docker-free alternative to Laravel Herd and DBngin.",
    status: "WIP",
    github: "https://github.com/Zentaichi/horde",
    technologies: ["Electron", "Vue 3", "TypeScript", "SQLite", "Vitest"],
    image: "/projects/horde_app.png",
  },
  {
    slug: "sleepyhead",
    title: "Sleepyhead CLI",
    summary: "Guided MariaDB/MySQL encryption with rollback at every stage.",
    description:
      "Guided TypeScript CLI for hardening MariaDB/MySQL installations with Transparent Data Encryption. Runs validate → preview → execute → verify with automatic backups and rollback at every stage.",
    status: "WIP",
    github: "https://github.com/Zentaichi/sleepyhead-cli",
    technologies: ["TypeScript", "Node.js", "MariaDB", "MySQL", "Vitest"],
    image: "/projects/sleepyhead_cli.png",
  },
];

export const archive = [
  { title: "The H.O.L.E." },
  { title: "Swiss Army Tools", href: "https://github.com/zentaichi/swiss-army-tools" },
  { title: "React Tic-Tac-Toe", href: "https://github.com/Zentaichi/tic-tac-toe" },
];

export const offTheClock = [
  { key: "playing", title: "Playing Deadlock" },
  { key: "learning", title: "Learning", detail: "Python, Rust and mobile development" },
  { key: "board", title: "Board games", detail: "Lately: Onitama" },
  { key: "stories", title: "Choose-your-own-adventure stories" },
  { key: "pets", title: "Dogs and cats" },
];

export const sections = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "writing", label: "Writing" },
  { id: "contact", label: "Contact" },
];
