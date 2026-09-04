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

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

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
    <html lang="en" suppressHydrationWarning className={cn(inter.variable, "font-sans")}>
      <body suppressHydrationWarning className="antialiased font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative isolate min-h-screen flex flex-col overflow-x-hidden">
            <NoiseTexture className="fixed inset-0 z-[-1] w-full h-full" />
            <Navbar />
            {children}
          </div>
          {/* Mascot must live OUTSIDE any overflow-clipping ancestor so
              position:fixed rendering is never accidentally clipped. */}
          <Mascot />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
