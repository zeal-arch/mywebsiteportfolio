import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import "./style/globals.css";
import { Inter, IBM_Plex_Sans } from "next/font/google";
import { cn } from "@/lib/utils";
import Navbar from "./layout/navbar";
import Mascot from "@/components/mascot/Mascot";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const ibmPlexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: "Zealous Sebastian",
  description: "Creative developer crafting clean, purposeful web experiences.",
  openGraph: {
    title: "Zealous Sebastian",
    description: "meow meow.",
    type: "website",
  },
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
          <div className={`${ibmPlexSans.className} relative min-h-screen flex flex-col overflow-x-hidden`}>
            <div className="noise-bg" />
            <Navbar />
            {children}
          </div>
          {/* Mascot must live OUTSIDE any overflow-clipping ancestor so
              position:fixed rendering is never accidentally clipped. */}
          {<Mascot />}
        </ThemeProvider>
      </body>
    </html>
  );
}
