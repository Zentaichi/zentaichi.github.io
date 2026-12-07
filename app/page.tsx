import type { Metadata } from "next";
import { getSortedPostsData } from "@/lib/blog";
import { HomeScreen } from "@/components/portfolio/home-screen";

const siteUrl = "https://zentaichi.me";

export const metadata: Metadata = {
  title: "Ernest Endrino | Full-Stack Developer",
  description:
    "Full-stack developer in Quezon City, Philippines, with 2+ years building Laravel and Vue.js information systems for government and enterprise clients, plus open-source developer tools.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Ernest Endrino | Full-Stack Developer",
    description:
      "Full-stack developer in Quezon City, Philippines, with 2+ years building Laravel and Vue.js information systems for government and enterprise clients, plus open-source developer tools.",
    url: siteUrl,
    type: "website",
    images: [
      {
        url: "/placeholder.png",
        width: 1200,
        height: 630,
        alt: "Ernest Endrino portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ernest Endrino | Full-Stack Developer",
    description:
      "Full-stack developer in Quezon City, Philippines, with 2+ years building Laravel and Vue.js information systems for government and enterprise clients, plus open-source developer tools.",
    images: ["/placeholder.png"],
  },
};

export default function Home() {
  const posts = getSortedPostsData();
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Ernest Endrino",
    alternateName: "Zentaichi",
    url: siteUrl,
    jobTitle: "Full-Stack Developer",
    knowsAbout: [
      "Full-stack web development",
      "Laravel",
      "PHP",
      "Vue.js",
      "Nuxt.js",
      "TypeScript",
      "React",
      "REST APIs",
      "MySQL",
      "PostgreSQL",
      "Role-based access control",
      "WebAuthn",
      "Docker",
      "CI/CD",
    ],
    sameAs: [
      "https://github.com/zentaichi",
      "https://www.linkedin.com/in/ernest-endrino/",
    ],
  };

  const projectsJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Vitalis",
      applicationCategory: "HealthApplication",
      operatingSystem: "Web",
      description:
        "Open-source healthcare management system for small independent clinics, with an append-only SHA-256 hash-chained audit log and PHI redaction.",
      url: "https://github.com/Zentaichi/vitalis",
      author: {
        "@type": "Person",
        name: "Ernest Endrino",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Sleepyhead CLI",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows",
      description:
        "Guided TypeScript CLI for hardening MariaDB/MySQL installations with Transparent Data Encryption.",
      url: "https://github.com/Zentaichi/sleepyhead-cli",
      author: {
        "@type": "Person",
        name: "Ernest Endrino",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Horde",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows",
      description:
        "Electron + Vue 3 desktop app for managing multiple PHP versions and portable database servers without Docker.",
      url: "https://github.com/Zentaichi/horde",
      author: {
        "@type": "Person",
        name: "Ernest Endrino",
      },
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsJsonLd) }}
      />
      <HomeScreen posts={posts} />
    </>
  );
}
