"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Highlighter } from "@/components/ui/highlighter";
import { ContactModal } from "@/components/ui/contact-modal";
import { ArrowUpRight } from "lucide-react";
import { SOCIAL_LINKS } from "@/app/contact/contact";

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col w-full min-h-dvh md:h-dvh overflow-y-auto md:overflow-hidden select-none">
      <main className="flex-1 flex items-center px-5 sm:px-8 md:px-12 lg:px-24 max-w-7xl mx-auto w-full pt-28 sm:pt-32 md:pt-0 pb-10 md:pb-0">
        <div className="flex flex-col items-start text-left">
          <h1
            className="font-heading font-normal text-[clamp(32px,7.5vw,56px)] leading-[1.1] tracking-[-0.03em] text-(--primary-blue) mb-6 sm:mb-8 md:mb-10"
            style={{ textShadow: "0px 4px 16px rgba(62, 115, 155, 0.15)" }}
          >
            Building software<br />
            that feels as good<br />
            as it works.
          </h1>

          <div className="flex flex-col lg:flex-row lg:items-end gap-8 sm:gap-10 lg:gap-16">
            <p className="text-base sm:text-base md:text-[17px] leading-[1.8] text-foreground max-w-162.5 m-0">
              Hi, I&apos;m{" "}
              <span className="text-[17px] md:text-[19px] leading-[1.8] text-(--primary-blue) font-medium">
                Zealous Sebastian
              </span>
              {" "}a full-stack developer who believes great software isn&apos;t just functional it&apos;s memorable.
              <br /><br />
              <Highlighter action="underline" color="#FF9800"><span>Software should feel effortless.</span></Highlighter>
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pb-1">
              <Link href="/projects" className="btn-primary whitespace-nowrap">
                VIEW PROJECTS
              </Link>
              <button onClick={() => setIsModalOpen(true)} className="btn-secondary whitespace-nowrap cursor-pointer outline-none">
                LET&apos;S TALK <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full pb-8 sm:pb-12 md:pb-32 px-5 sm:px-8 md:px-12 lg:px-24 max-w-7xl mx-auto flex flex-wrap justify-start gap-x-6 gap-y-3 relative z-20 shrink-0">
        <a
          href={SOCIAL_LINKS.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-foreground/60 hover:text-(--primary-blue) text-sm tracking-[0.08em] uppercase transition-colors duration-400 flex items-center gap-2`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
          </svg>
          GITHUB
        </a>
        <a
          href={SOCIAL_LINKS.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-foreground/60 hover:text-(--primary-blue) text-sm tracking-[0.08em] uppercase transition-colors duration-400 flex items-center gap-2`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 20v-10" />
            <circle cx="4" cy="5" r="1.5" fill="currentColor" stroke="none" />
            <path d="M12 20v-10" />
            <path d="M20 20v-6a4 4 0 0 0 -8 0" />
          </svg>
          LINKEDIN
        </a>
        <a
          href={SOCIAL_LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-foreground/60 hover:text-(--primary-blue) text-sm tracking-[0.08em] uppercase transition-colors duration-400 flex items-center gap-2`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
          INSTAGRAM
        </a>
      </footer>
      <ContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
