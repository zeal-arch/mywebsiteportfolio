import type { Metadata } from "next";
import HomePage from "@/app/home/HomePage";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Zealous Sebastian",
  description:
    "meow meow",
  openGraph: {
    title: "Zealous Sebastian",
    description:
      "meow meow",
    url: "https://zealoussebastian.me",
  },
};

export default function Home() {
  return <HomePage />;
}
