import type { Metadata } from "next";
import Image from "next/image";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected projects by Zealous Sebastian — Vortex, ASCII Studio Editor, and more.",
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    siteName: "Zealous Sebastian",
    locale: "en_US",
    title: "Projects · ZEAL",
    description:
      "Selected projects by Zealous Sebastian — Vortex, ASCII Studio Editor, and more.",
    url: "/projects",
    images: [
      { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Zealous Sebastian, AI Engineer / Full Stack Development" },
    ],
  },
};

const PROJECTS = [
  {
    id: 1,
    title: "Vortex",
    description:
      "Download high-quality YouTube videos directly in your browser. Extraction is powered by server-side code, while audio & video stream merging runs purely client-side using WebAssembly FFmpeg (Libav.js) on a sandboxed virtual disk (OPFS).",
    tags: ["Next.js", "TypeScript", "WebAssembly", "FFmpeg"],
    link: "https://canidownload.vercel.app/",
    image: "/projects/vortex.webp",
  },
  {
    id: 2,
    title: "ASCII Studio Editor",
    description:
      "A powerful web-based tool to convert images and live camera feeds into highly customizable ASCII art. Includes live presets like CRT Terminal, Matrix Code, and Halftone Print with granular density and scale controls.",
    tags: ["React", "TypeScript", "Canvas API", "TailwindCSS"],
    link: "https://asciistudioedit.vercel.app/",
    image: "/projects/ascii.webp",
  },
  {
    id: 3,
    title: "Video Downloader Extension",
    description:
      "A robust Chrome Extension for multi-site video extraction. Detects streams and allows downloading of formats up to 4K (VP9/H.264) with built-in audio merging.",
    tags: ["JavaScript", "Chrome Extension API", "HTML/CSS"],
    link: "https://github.com/zeal-arch/Detector",
    image: "/projects/detector.webp",
  },
];

export default function ProjectsPage() {
  return (
    <>
      <main className="flex-1 flex flex-col px-6 md:px-12 pt-32 pb-24 max-w-6xl mx-auto w-full z-10 relative">
        <div className="mb-8">
          <h1 className="font-heading font-semibold text-3xl md:text-4xl text-(--primary-blue) tracking-tight">
            Selected Projects
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS.map((project) => (
            <a
              key={project.id}
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col rounded-2xl md:rounded-3xl bg-(--surface) border border-(--primary-blue)/12 hover:border-(--primary-blue)/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.3)] outline-none focus-visible:ring-2 focus-visible:ring-(--primary-blue) overflow-hidden"
            >
              {project.image && (
                <div className="w-full aspect-16/10 bg-black/5 dark:bg-white/5 relative border-b border-(--primary-blue)/10 overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    priority={project.id === 1}
                  />
                </div>
              )}

              <div className="flex flex-col flex-1 p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="text-base sm:text-lg font-semibold text-foreground group-hover:text-(--primary-blue) transition-colors">
                    {project.title}
                  </h2>
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 text-foreground/40 group-hover:text-(--primary-blue) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 17L17 7M17 7H9M17 7V15"
                    />
                  </svg>
                </div>

                <p className="text-foreground/70 text-[13px] font-normal leading-relaxed mb-5 flex-1">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-auto">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-black/4 dark:bg-white/6 border border-black/5 dark:border-white/5 text-foreground/75 text-[11px] font-normal tracking-tight"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </a>
          ))}
        </div>
      </main>
    </>
  );
}
