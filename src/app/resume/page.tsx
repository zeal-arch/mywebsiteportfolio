import type { Metadata } from "next";
import { Briefcase, GraduationCap, Code2, ExternalLink, Download } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Zealous Sebastian — M.Sc. Computer Science graduate and full-stack developer.",
  alternates: { canonical: "/resume" },
  openGraph: {
    type: "website",
    siteName: "Zealous Sebastian",
    locale: "en_US",
    title: "Resume · ZEAL",
    description:
      "Resume of Zealous Sebastian — M.Sc. Computer Science graduate and full-stack developer.",
    url: "/resume",
    images: [
      { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Zealous Sebastian, AI Engineer / Full Stack Development" },
    ],
  },
};


export default function ResumePage() {
  return (
    <>
      <main className="flex-1 flex flex-col px-6 md:px-12 pt-32 pb-24 max-w-4xl mx-auto w-full z-10 relative">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="font-heading font-semibold text-2xl md:text-3xl text-(--primary-blue) tracking-tight uppercase">
              Zealous Sebastian
            </h1>
            <p className="text-foreground/90 dark:text-foreground/70 text-sm font-normal mt-1">
              Full-Stack AI Software Engineer & M.Sc. Computer Science
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <ExternalLink size={14} /> VIEW PDF
            </a>
            <a
              href="/resume.pdf"
              download="Zealous_Sebastian_Resume.pdf"
              className="btn-secondary"
            >
              <Download size={14} /> DOWNLOAD
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-10">
          {/* Narrative Experience Summary */}
          <section className="p-6 sm:p-8 rounded-3xl bg-(--surface) border border-(--primary-blue)/12 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
            <p className="text-foreground text-base sm:text-lg md:text-[18px] font-normal leading-[2.1] sm:leading-[2.3] tracking-tight">
              Full-stack AI software engineer and{" "}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-black/6 dark:bg-white/10 text-foreground border border-black/8 dark:border-white/15 text-xs sm:text-sm font-normal align-middle mx-1 shadow-xs">
                M.Sc. Computer Science graduate
              </span>{" "}
              building{" "}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-black/6 dark:bg-white/10 text-foreground border border-black/8 dark:border-white/15 text-xs sm:text-sm font-normal align-middle mx-1 shadow-xs">
                production-grade applications & AI systems
              </span>{" "}
              with a focus on{" "}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-black/6 dark:bg-white/10 text-foreground border border-black/8 dark:border-white/15 text-xs sm:text-sm font-normal align-middle mx-1 shadow-xs">
                real-world impact.
              </span>{" "}
              Hands-on across{" "}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-black/6 dark:bg-white/10 text-foreground border border-black/8 dark:border-white/15 text-xs sm:text-sm font-normal align-middle mx-1 shadow-xs">
                frontend architecture, scalable backend APIs, and real-time platforms
              </span>
              . Passionate about{" "}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-black/6 dark:bg-white/10 text-foreground border border-black/8 dark:border-white/15 text-xs sm:text-sm font-normal align-middle mx-1 shadow-xs">
                agentic AI and modern web performance
              </span>
              —execution-driven, detail-oriented, and always iterating to{" "}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-black/6 dark:bg-white/10 text-foreground border border-black/8 dark:border-white/15 text-xs sm:text-sm font-normal align-middle mx-1 shadow-xs">
                build better.
              </span>
            </p>
          </section>

          {/* Experience Section */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-(--primary-blue)/15 pb-2">
              <Briefcase className="text-(--primary-blue)" size={18} />
              <h2 className="text-base sm:text-lg font-semibold text-foreground">Experience</h2>
            </div>

            <div className="flex flex-col gap-5 pl-1">
              <div className="relative border-l border-(--primary-blue)/20 pl-5 pb-1">
                <div className="absolute -left-1.25 top-1.5 w-2.5 h-2.5 rounded-full bg-(--primary-blue)" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-0.5">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">Freelance Full-Stack  Developer</h3>
                  <span className="text-xs font-normal text-foreground/85 dark:text-foreground/60">2024 – Present</span>
                </div>
                <h4 className="text-xs text-foreground/85 dark:text-foreground/60 mb-2">Bengaluru, India</h4>
                <ul className="text-foreground/90 dark:text-foreground/75 text-[13px] font-normal leading-relaxed list-disc list-outside ml-4 space-y-1.5">
                  <li>Designed and delivered a real-time CRM platform for an overseas education consultancy, centralizing the entire student lifecycle (inquiry → application → loans → accommodation) into a unified Next.js + Supabase dashboard with live counselor collaboration via WebSockets and role-based access control.</li>
                  <li>Architected and shipped production-grade web tools (ASCII Studio Editor, Detector) with active deployments serving live users.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Key Projects Section (Vortex removed per request) */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-(--primary-blue)/15 pb-2">
              <Code2 className="text-(--primary-blue)" size={18} />
              <h2 className="text-base sm:text-lg font-semibold text-foreground">Key Projects</h2>
            </div>

            <div className="flex flex-col gap-5 pl-1">
              <div className="relative border-l border-(--primary-blue)/20 pl-5 pb-1">
                <div className="absolute -left-1.25 top-1.5 w-2.5 h-2.5 rounded-full bg-(--primary-blue)" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-0.5">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">Detector</h3>
                  <span className="text-xs font-normal text-foreground/85 dark:text-foreground/60">JavaScript, ChromeExtensionAPI (MV3), HLS/M3U8</span>
                </div>
                <h4 className="text-xs mb-2">
                  <a href="https://github.com/zeal-arch/Detector" target="_blank" rel="noopener noreferrer" className="hover:underline text-(--primary-blue)">github.com/zeal-arch/Detector</a>
                </h4>
                <p className="text-foreground/90 dark:text-foreground/75 text-[13px] font-normal leading-relaxed">
                  Universal browser extension supporting media detection and downloads across 170+ websites with adaptive streaming capture (HLS/M3U8), quality selection, and real-time download progress tracking.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-5 pb-1">
                <div className="absolute -left-1.25 top-1.5 w-2.5 h-2.5 rounded-full bg-(--primary-blue)/80" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-0.5">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">ASCII Studio Editor</h3>
                  <span className="text-xs font-normal text-foreground/85 dark:text-foreground/60">React, TypeScript, HTML5 Canvas API, Tailwind CSS</span>
                </div>
                <h4 className="text-xs mb-2">
                  <a href="https://asciistudioedit.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:underline text-(--primary-blue)">asciistudioedit.vercel.app</a>
                </h4>
                <p className="text-foreground/90 dark:text-foreground/75 text-[13px] font-normal leading-relaxed">
                  Real-time creative suite converting video files, images, and live camera feeds into customizable ASCII art using high-performance client-side Canvas pixel manipulation with live shader presets.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-5 pb-1">
                <div className="absolute -left-1.25 top-1.5 w-2.5 h-2.5 rounded-full bg-(--primary-blue)/60" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-0.5">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">CRM Platform</h3>
                  <span className="text-xs font-normal text-foreground/85 dark:text-foreground/60">Next.js, Supabase, WebSockets, PostgreSQL, Zod, RBAC</span>
                </div>
                <h4 className="text-xs text-foreground/85 dark:text-foreground/60 mb-2">Private / Client Project</h4>
                <p className="text-foreground/90 dark:text-foreground/75 text-[13px] font-normal leading-relaxed">
                  Comprehensive student lifecycle system featuring automated lead scoring, multi-user real-time collaboration, and granular RBAC to streamline agency recruitment operations.
                </p>
              </div>
            </div>
          </section>

          {/* Education Section */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-(--primary-blue)/15 pb-2">
              <GraduationCap className="text-(--primary-blue)" size={18} />
              <h2 className="text-base sm:text-lg font-semibold text-foreground">Education</h2>
            </div>

            <div className="flex flex-col gap-5 pl-1">
              <div className="relative border-l border-(--primary-blue)/20 pl-5 pb-1">
                <div className="absolute -left-1.25 top-1.5 w-2.5 h-2.5 rounded-full bg-(--primary-blue)" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-0.5">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">M.Sc. Computer Science</h3>
                  <span className="text-xs font-normal text-foreground/85 dark:text-foreground/60">Aug 2024 – July 2026</span>
                </div>
                <h4 className="text-xs text-foreground/85 dark:text-foreground/60">Kristu Jayanti (Deemed to be University), Bengaluru</h4>
              </div>
            </div>
          </section>

          {/* Skills Section (Matching Image 2) */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-(--primary-blue)/15 pb-2">
              <Code2 className="text-(--primary-blue)" size={18} />
              <h2 className="text-base sm:text-lg font-semibold text-foreground">Skills</h2>
            </div>

            <div className="flex flex-wrap gap-2.5 pl-1 pt-1">
              {[
                "Prompt Engineering",
                "UI Design",
                "Python",
                "AI",
                "Machine Learning",
                "Front-End Development",
                "Leadership",
                "Marketing",
                "Cybersecurity",
                "AI Training",
                "Software Development",
                "UX Research",
                "Data Analysis",
                "TypeScript",
                "JavaScript (ES2022+)",
                "React",
                "Next.js",
                "Tailwind CSS",
                "Node.js",
                "REST APIs",
                "WebSockets",
                "PostgreSQL",
                "Supabase",
                "MySQL",
                "MongoDB",
                "WebAssembly",
                "Canvas API",
                "Three.js",
                "Git",
                "Playwright",
                "FFmpeg",
                "OPFS",
              ].map((skill) => (
                <div
                  key={skill}
                  className="px-4 py-2 rounded-xl bg-(--surface) dark:bg-[#131820]/90 border border-black/8 dark:border-white/10 hover:border-(--primary-blue)/30 dark:hover:border-white/20 text-foreground text-xs sm:text-[13px] font-normal transition-all duration-300 hover:-translate-y-0.5 shadow-xs"
                >
                  {skill}
                </div>
              ))}
            </div>
          </section>

          {/* Certifications Section (Matching Image 2 Pill Styling) */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-(--primary-blue)/15 pb-2">
              <GraduationCap className="text-(--primary-blue)" size={18} />
              <h2 className="text-base sm:text-lg font-semibold text-foreground">Certifications</h2>
            </div>

            <div className="flex flex-wrap gap-2.5 pl-1 pt-1">
              {[
                {
                  title: "Agentic Prompt Engineering",
                  date: "August 2026",
                  url: "/badge323206612753158849130365751.pdf",
                },
                { title: "Microsoft Certified: Azure Fundamentals (AZ-900)", date: "February 2025" },
                { title: "MICE — C & C++ Programming", date: "November 2019" },
              ].map((cert) => {
                if (cert.url) {
                  return (
                    <a
                      key={cert.title}
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-(--surface) dark:bg-[#131820]/90 border border-black/8 dark:border-white/10 hover:border-(--primary-blue)/40 dark:hover:border-white/30 text-foreground text-xs sm:text-[13px] font-normal transition-all duration-300 hover:-translate-y-0.5 shadow-xs"
                      title="View Certificate PDF"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-(--primary-blue)" />
                      <span className="group-hover:text-(--primary-blue) transition-colors">{cert.title}</span>
                      <span className="text-foreground/50 text-[11px] font-normal">· {cert.date}</span>
                      <ExternalLink size={12} className="text-foreground/40 group-hover:text-(--primary-blue) transition-colors ml-0.5" />
                    </a>
                  );
                }
                return (
                  <div
                    key={cert.title}
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-(--surface) dark:bg-[#131820]/90 border border-black/8 dark:border-white/10 hover:border-(--primary-blue)/30 dark:hover:border-white/20 text-foreground text-xs sm:text-[13px] font-normal transition-all duration-300 hover:-translate-y-0.5 shadow-xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-(--primary-blue)" />
                    <span>{cert.title}</span>
                    <span className="text-foreground/50 text-[11px] font-normal">· {cert.date}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
