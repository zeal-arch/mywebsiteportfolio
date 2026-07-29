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
          {/* Objective */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <Briefcase className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Objective</h2>
            </div>
            <p className="text-foreground/80 text-sm leading-relaxed pl-2">
              M.Sc. Computer Science graduate with hands-on experience in full-stack development, backend systems, database management, and AI-powered applications. Proficient in Python, JavaScript, Java, SQL, MySQL, MongoDB, and Git, with a passion for building scalable software, intelligent automation, and user-focused web applications. Eager to contribute to innovative engineering teams while continuously expanding my expertise in modern software development and artificial intelligence.
            </p>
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
                  <h3 className="text-lg font-medium text-foreground">ASCII STUDIO EDIT</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Next.js, React, Tailwind CSS</span>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3"><a href="#" className="hover:underline text-(--primary-blue)">asciistudio</a></h4>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  ASCII Studio is a highly interactive, real-time creative suite that transforms your camera feed, video files, and images into stunning, customizable ASCII art and retro-styled graphics. It leverages HTML5 Canvas to perform lightning-fast, client-side pixel manipulation and rendering.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/80" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">DETECTOR</h3>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3"><a href="#" className="hover:underline text-(--primary-blue)">detecor</a></h4>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  A Chrome extension that detects and downloads videos, audio, and other media from websites. It works on 170+ sites including YouTube, Instagram, Twitter/X, TikTok, and many more. It also has a generic mode that tries to grab media from any site not on the list.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/60" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">Vortex</h3>
                </div>
                <h4 className="text-sm text-foreground/75 mb-3"><a href="#" className="hover:underline text-(--primary-blue)">Vortex</a></h4>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  Vortex is a web based downloader where the user pastes the video and it downloads the videos, audio, and other media from websites.
                </p>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/40" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">CRM</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Next.js, Supabase, WebSockets</span>
                </div>
                <p className="text-foreground/70 text-sm leading-relaxed mt-3">
                  CRM is a specialized, real-time lead management platform custom-built to streamline the complex daily workflows of overseas education consultancies. It centralizes the entire student journey—from initial inquiry and university applications to education loans and accommodation bookings—into a single, unified dashboard. Built with Next.js and Supabase, the system features automated lead scoring, real-time counselor collaboration via WebSockets, and strict role-based access control to prevent missed deadlines and optimize recruitment operations.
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
                  <span className="text-sm font-medium text-(--primary-blue)/80">Aug 2024 - July 2026</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h4 className="text-sm text-foreground/75 mb-2">Kristu Jayanti (Deemed to be University), Bengaluru</h4>
                </div>
              </div>

              <div className="relative border-l border-(--primary-blue)/20 pl-6 pb-2">
                <div className="absolute -left-[6px] top-1.5 w-3 h-3 rounded-full bg-(--primary-blue)/80" />
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-medium text-foreground">B C A (Bachelor of Computer Application)</h3>
                  <span className="text-sm font-medium text-(--primary-blue)/80">Aug 2020 - Apr 2022</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h4 className="text-sm text-foreground/75 mb-2">Sharada Degree College, mangalore</h4>
                </div>
              </div>
            </div>
          </section>

          {/* Skills Section */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-(--primary-blue)/15 pb-2">
              <Code2 className="text-(--primary-blue)" size={22} />
              <h2 className="text-xl font-semibold text-foreground">Skills</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pl-2">
              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10 md:col-span-3">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Technical</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "JavaScript", "TypeScript", "React TSX/JSX", "Next.js", "Node.js",
                    "HTML", "CSS", "Tailwind CSS", "Material UI (MUI)", "Radix UI", "Framer Motion", "GSAP", 
                    "three.js", "React Three Fiber", "Python", "Java", "C", "C++", 
                    "Shell Scripting", "SQL", "MySQL", "PostgreSQL", "MongoDB", 
                    "Supabase", "AWS (S3)", "Cloudflare", "Cloudinary", "WebSockets", "REST APIs", 
                    "Zod", "React Hook Form", "SWR", "Zustand", "Vite", "Playwright", "Puppeteer", "FFmpeg", "Git", "Azure"
                  ].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Soft Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {["Communication", "Leadership", "Team collaborative", "Problem-Solving", "Time Management"].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Certifications</h3>
                <ul className="text-foreground/80 text-xs space-y-2">
                  <li>• Microsoft Certified: Azure Fundamentals (AZ-900) – Feb 2025</li>
                  <li>• MICE (Manipal Institute of Computer Science) C, C++ – Nov 2019</li>
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-(--surface) border border-(--primary-blue)/10">
                <h3 className="font-semibold text-foreground mb-3 text-sm tracking-wide uppercase">Languages</h3>
                <div className="flex flex-wrap gap-2">
                  {["English", "Kannada", "Hindi"].map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
