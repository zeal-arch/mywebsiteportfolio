import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./style/globals.css";
import { Inter, IBM_Plex_Sans } from "next/font/google";
import { cn } from "@/lib/utils";
import Navbar from "./layout/navbar";
import Mascot from "@/components/mascot/Mascot";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const ibmPlexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Zealous Sebastian",
    template: "%s · Zealous Sebastian",
  },
  description: "Full-stack developer crafting clean, purposeful web experiences.",
  openGraph: {
    title: "Zealous Sebastian",
    description: "Full-stack developer crafting clean, purposeful web experiences.",
    type: "website",
    url: "https://zealoussebastian.me",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zealous Sebastian",
    description: "Full-stack developer crafting clean, purposeful web experiences.",
  },
  robots: {
    index: true,
    follow: true,
  },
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
    <html lang="en" suppressHydrationWarning className={cn("font-sans", inter.variable)}>
      <body suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className={`${ibmPlexSans.className} relative isolate min-h-screen flex flex-col overflow-x-hidden`}>
            <div className="noise-bg" />
            <Navbar />
            {children}
          </div>
          {/* Mascot must live OUTSIDE any overflow-clipping ancestor so
              position:fixed rendering is never accidentally clipped. */}
          {<Mascot />}
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
