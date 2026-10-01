import type { Metadata } from "next";
import HomePage from "@/app/home/HomePage";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Zealous Sebastian · Full-Stack Developer",
  description:
    "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern design.",
  openGraph: {
    title: "Zealous Sebastian · Full-Stack Developer",
    description:
      "Full-stack developer crafting clean, purposeful web experiences with Next.js, TypeScript, and modern design.",
    url: "/",
  },
};

export default function Home() {
  return <HomePage />;
}
