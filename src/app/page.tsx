import type { Metadata } from "next";
import HomePage from "@/app/home/HomePage";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "ZEAL",
  description:
    "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern design.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Zealous Sebastian",
    locale: "en_US",
    title: "ZEAL",
    description:
      "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern design.",
    url: "/",
  },
};

export default function Home() {
  return <HomePage />;
}
