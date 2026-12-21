import React from "react";
import type { Metadata } from "next";
import { Onest } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { UmamiAnalytics } from "@/components/shared/umami-analytics";
import { BalatroBackdrop } from "@/components/portfolio/balatro-backdrop";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteRuntime } from "@/components/play/site-runtime";
import { ogImage } from "@/lib/seo";
import "./globals.css";

const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--face",
});

const siteUrl = "https://zentaichi.me";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ernest Endrino | Full-Stack Developer",
    template: "%s | Ernest Endrino",
  },
  description:
    "Full-stack developer in Quezon City, Philippines, with 2+ years building Laravel and Vue.js information systems for government and enterprise clients, plus open-source developer tools.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Ernest Endrino",
    "Zentaichi",
    "full-stack developer",
    "Laravel developer",
    "Vue.js developer",
    "web developer portfolio",
    "Next.js developer",
    "Quezon City developer",
    "Philippines developer",
  ],
  authors: [{ name: "Ernest Endrino" }],
  creator: "Ernest Endrino",
  publisher: "Ernest Endrino",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Ernest Endrino Portfolio",
    title: "Ernest Endrino | Full-Stack Developer",
    description:
      "Full-stack developer in Quezon City, Philippines, with 2+ years building Laravel and Vue.js information systems for government and enterprise clients, plus open-source developer tools.",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ernest Endrino | Full-Stack Developer",
    description:
      "Full-stack developer in Quezon City, Philippines, with 2+ years building Laravel and Vue.js information systems for government and enterprise clients, plus open-source developer tools.",
    images: [ogImage.url],
  },
  icons: {
    icon: [{ url: "/zentaichi.ico" }],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Ernest Endrino Portfolio",
  url: siteUrl,
  inLanguage: "en",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className={`${onest.variable} antialiased`}>
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <BalatroBackdrop />
          {children}
          <SiteRuntime />
        </ThemeProvider>
        <Analytics />
        <UmamiAnalytics />
      </body>
    </html>
  );
}
