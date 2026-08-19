import type { Metadata } from "next";
import { Briefcase, GraduationCap, Code2, Download } from "lucide-react";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Zealous Sebastian — M.Sc. Computer Science graduate and full-stack developer.",
  openGraph: {
    title: "Resume · Zealous Sebastian",
    description:
      "Resume of Zealous Sebastian — M.Sc. Computer Science graduate and full-stack developer.",
    url: "https://zealoussebastian.me/resume",
  },
};


export default function ResumePage() {
  return (
    <>
      <main className="flex-1 flex flex-col px-6 md:px-12 pt-[140px] pb-24 max-w-[900px] mx-auto w-full z-10 relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
            ZEALOUS SEBASTIAN
          </h1>
          <a
            href="/resume.pdf"
            download="Zealous_Sebastian_Resume.pdf"
            className="btn-primary inline-flex items-center gap-2 text-sm self-start md:self-auto"
          >
            <Download size={16} /> DOWNLOAD RESUME
          </a>
        </div>

        <div className="flex flex-col gap-10">
          {/* Professional Summary */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <Briefcase className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Professional Summary</h2>
            </div>
            <p className="text-foreground/80 text-sm leading-relaxed pl-2">
              Full-stack software engineer and M.Sc. Computer Science candidate (Expected 2026) with a track record of designing and shipping production-grade applications. Built and deployed high-performance browser extensions, WebAssembly media tools, real-time CRM platforms, and interactive software. Strong foundation in AI/ML, LLMs, agentic AI, and system architecture, with experience designing scalable APIs, data-driven systems, and cloud-deployed applications. Specializes in TypeScript, Python, Next.js, React, PostgreSQL, and modern backend technologies.
            </p>
          </section>

          {/* Experience Section */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <Briefcase className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Experience</h2>
            </div>

            <div className="flex flex-col gap-6 pl-2">
              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">Freelance Full-Stack Developer</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">2024 – Present</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h4 className="text-sm text-foreground/75 mb-2">Bengaluru, India</h4>
                </div>
                <ul className="text-foreground/70 text-sm leading-relaxed list-disc list-outside ml-4 space-y-2 mt-2">
                  <li>Designed and delivered a real-time CRM platform for an overseas education consultancy, centralizing the entire student lifecycle inquiry → application → loans → accommodation) into a unified Next.js + Supabase dashboard with live counselor collaboration via WebSockets and role-based access control.</li>
                  <li>Architected and shipped three public web products (Vortex, ASCII Studio Editor, Detector) with 13+ GitHub stars and active deployments serving live users.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Projects Section */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <Code2 className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Key Projects</h2>
            </div>

            <div className="flex flex-col gap-6 pl-2">
              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">Vortex</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Next.js, TypeScript, WebAssembly, FFmpeg, OPFS</span>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3"><a href="https://github.com/zeal-arch/vortex" target="_blank" rel="noopener noreferrer" className="hover:underline text-(--primary-blue)">canidownload.vercel.app</a></h4>
                <p className="text-foreground/70 text-sm leading-relaxed mb-2">
                  High-speed YouTube media downloader where stream extraction runs server-side while audio/video multiplexing executes entirely client-side via WebAssembly FFmpeg on an OPFS sandboxed virtual disk, offloading 100% of video processing compute from the server.
                </p>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  Zero native binary requirements; operates friction-free and cross-platform in modern browsers.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/80" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">Detector</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">JavaScript, ChromeExtensionAPI(MV3), HLS/M3U8, Widevine L3</span>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3"><a href="https://github.com/zeal-arch/Detector" target="_blank" rel="noopener noreferrer" className="hover:underline text-(--primary-blue)">github.com/zeal-arch/Detector</a></h4>
                <p className="text-foreground/70 text-sm leading-relaxed mb-2">
                  Universal browser extension supporting media detection and downloads across 170+ websites (YouTube, Instagram, TikTok, Twitter/X, Reddit, etc.) with a generic fallback engine for unlisted domains.
                </p>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  Implements HLS/M3U8 adaptive streaming capture, quality selection, real-time download progress tracking, and partial Widevine L3 DRM support.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/60" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">ASCII Studio Editor</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">React, TypeScript, HTML5 Canvas API, Next.js, Tailwind CSS</span>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3"><a href="https://github.com/zeal-arch/asciistudio" target="_blank" rel="noopener noreferrer" className="hover:underline text-(--primary-blue)">asciistudioedit.vercel.app</a></h4>
                <p className="text-foreground/70 text-sm leading-relaxed mb-2">
                  Real-time creative suite converting video files, images, and live camera feeds into customizable ASCII art using high-performance client-side Canvas pixel manipulation.
                </p>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  Includes live shader presets (CRT Terminal, Matrix Code, Halftone Print) with granular character-set and scale controls.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/40" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">CRM Platform</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Next.js, Supabase, WebSockets, PostgreSQL, Zod, RBAC</span>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3">Private / Client Project</h4>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  Comprehensive student lifecycle system featuring automated lead scoring, multi-user real-time collaboration, and granular RBAC to streamline agency recruitment operations.
                </p>
              </div>
            </div>
          </section>

          {/* Education Section */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <GraduationCap className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Education</h2>
            </div>

            <div className="flex flex-col gap-6 pl-2">
              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">M.Sc. Computer Science</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Aug 2024 – July 2025</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h4 className="text-sm text-foreground/75 mb-2">Kristu Jayanti (Deemed to be University), Bengaluru</h4>
                </div>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/80" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">B.C.A. (Bachelor of Computer Applications)</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Aug 2020 – Apr 2023</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h4 className="text-sm text-foreground/75 mb-2">Sharada Degree College, Mangalore</h4>
                </div>
              </div>
            </div>
          </section>

          {/* Skills Section */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <Code2 className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Technical Skills & Certifications</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pl-2">
              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Core Languages</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "JavaScript (ES2022+)", "TypeScript", "Python", "Java", "SQL", "C", "C++"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Frontend</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "React", "Next.js", "HTML5 Canvas API", "WebAssembly", "Tailwind CSS", "Framer Motion", "GSAP", "Three.js", "Radix UI", "Node.js"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Backend & APIs</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "REST APIs", "WebSockets", "Zod", "SWR", "Zustand", "React Hook Form"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Databases & Cloud</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "PostgreSQL", "MySQL", "MongoDB", "Supabase", "AWS S3", "Microsoft Azure", "Cloudflare"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Developer Tools</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Git", "Vite", "Playwright", "Puppeteer", "FFmpeg", "Chrome Extension API (MV3)", "OPFS"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">AI & ML</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Machine Learning", "NLP", "LLMs", "Generative AI", "Agentic AI", "Prompt Engineering", "Neural Networks", "AI System Design"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-2 lg:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Certifications</h3>
                <ul className="text-foreground/80 text-xs space-y-2">
                  <li>• Agentic Prompt Engineering — August 2026</li>
                  <li>• Microsoft Certified: Azure Fundamentals (AZ-900) — February 2025</li>
                  <li>• MICE (Manipal Institute of Computer Science) — C & C++ — November 2019</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
