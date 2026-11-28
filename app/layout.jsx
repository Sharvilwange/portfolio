import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { profile } from "@/data/portfolio";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const title = `${profile.name} | ${profile.role}`;
const description = `${profile.name}'s portfolio: DevOps projects, cloud and CI/CD skills, and live deployed websites.`;

export const metadata = {
  metadataBase: new URL(site),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  keywords: ["DevOps", "AWS", "Docker", "Kubernetes", "CI/CD", "Next.js", "portfolio", profile.name],
  authors: [{ name: profile.name }],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: site, siteName: title, type: "website" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: "#070b14" };

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: site,
    sameAs: [profile.github, profile.linkedin],
  };
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
