import type { Metadata } from "next";
import HomePage from "@/app/home/HomePage";

export const metadata: Metadata = {
  title: "Zealous Sebastian — Full-Stack Developer",
  description:
    "Portfolio of Zealous Sebastian, a full-stack developer building software that feels as good as it works.",
  openGraph: {
    title: "Zealous Sebastian — Full-Stack Developer",
    description:
      "Portfolio of Zealous Sebastian, a full-stack developer building software that feels as good as it works.",
    url: "https://zealoussebastian.me",
  },
};

export default function Home() {
  return <HomePage />;
}
