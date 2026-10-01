import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./style/globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import Navbar from "./layout/navbar";
import Mascot from "@/components/mascot/Mascot";
import NoiseTexture from "@/components/ui/NoiseTexture";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// The site is served from www (the bare domain redirects there), so every absolute URL in the
// metadata points at www: links shared from here never pay for that redirect.
const SITE_URL = "https://www.zealoussebastian.me";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zealous Sebastian · Full-Stack Developer",
    template: "%s · Zealous Sebastian",
  },
  description: "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern UI.",
  keywords: [
    "Zealous Sebastian",
    "Full-Stack Developer",
    "Software Engineer",
    "Frontend Developer",
    "Next.js",
    "React",
    "TypeScript",
    "Web Development",
    "Portfolio",
  ],
  authors: [{ name: "Zealous Sebastian", url: SITE_URL }],
  creator: "Zealous Sebastian",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Zealous Sebastian · Full-Stack Developer",
    description: "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern UI.",
    type: "website",
    url: SITE_URL,
    siteName: "Zealous Sebastian",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zealous Sebastian · Full-Stack Developer",
    description: "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern UI.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "fKnosV5BPGjDcXrqH_eaTRilrZ_qPnQZlYBH3Fx4Jzg",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Zealous Sebastian",
      url: SITE_URL,
      jobTitle: "Full-Stack Software Engineer",
      sameAs: [
        "https://github.com/zeal-arch",
        "https://www.linkedin.com/in/zealous-sebastian/",
        "https://instagram.com/hey.zeal",
      ],
      knowsAbout: [
        "Full-Stack Development",
        "Next.js",
        "React",
        "TypeScript",
        "JavaScript",
        "WebAssembly",
        "AI Engineering",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Zealous Sebastian",
      description: "Full-stack developer crafting clean, purposeful web experiences.",
      publisher: {
        "@id": `${SITE_URL}/#person`,
      },
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fef6e8" },
    { media: "(prefers-color-scheme: dark)",  color: "#1d1d1f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn(inter.variable, "font-sans")}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className="antialiased font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative isolate min-h-screen flex flex-col overflow-x-hidden">
            <NoiseTexture className="z-[-1]" />
            <Navbar />
            {children}
          </div>
          {/* Mascot must live OUTSIDE any overflow-clipping ancestor so
              position:fixed rendering is never accidentally clipped. */}
          <Mascot />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        <Script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="d7499fba-8d45-4c01-9ef1-534a01abe35a"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
