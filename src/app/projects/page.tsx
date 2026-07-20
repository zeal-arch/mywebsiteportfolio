"use client";

import React from "react";
import { DynaPuff } from "next/font/google";

const dynaPuff = DynaPuff({ subsets: ["latin"], weight: ["600"], display: "swap" });

// This data can be moved to a separate file like we did with the other links!
const PROJECTS = [
  {
    id: 1,
    title: "Vortex",
    description: "Download high-quality YouTube videos directly in your browser. Extraction is powered by server-side code, while audio & video stream merging runs purely client-side using WebAssembly FFmpeg (Libav.js) on a sandboxed virtual disk (OPFS).",
    tags: ["Next.js", "TypeScript", "WebAssembly", "FFmpeg"],
    link: "https://canidownload.vercel.app/",
    image: "/projects/vortex.png"
  },
  {
    id: 2,
    title: "ASCII Studio Editor",
    description: "A powerful web-based tool to convert images and live camera feeds into highly customizable ASCII art. Includes live presets like CRT Terminal, Matrix Code, and Halftone Print with granular density and scale controls.",
    tags: ["React", "TypeScript", "Canvas API", "TailwindCSS"],
    link: "https://asciistudioedit.vercel.app/",
    image: "/projects/ascii.png"
  },
  {
    id: 3,
    title: "Video Downloader Extension",
    description: "A robust Chrome Extension for multi-site video extraction. Detects streams and allows downloading of formats up to 4K (VP9/H.264) with built-in audio merging.",
    tags: ["JavaScript", "Chrome Extension API", "HTML/CSS"],
    link: "https://github.com/zeal-arch/Detector",
    image: "/projects/detector.png"
  }
];

export default function ProjectsPage() {
  return (
    <>
      <main className="flex-1 flex flex-col px-6 md:px-12 pt-[140px] pb-24 max-w-[1200px] mx-auto w-full z-10 relative">
        <h1 className={`${dynaPuff.className} text-4xl md:text-5xl text-(--primary-blue) mb-12 tracking-tight`}>
          Selected Projects
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {PROJECTS.map((project) => (
            <a 
              key={project.id} 
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col rounded-[32px] bg-(--surface) border border-(--primary-blue)/10 outline-none focus-visible:ring-2 focus-visible:ring-(--primary-blue) overflow-hidden"
            >
              {project.image && (
                <div className="w-full aspect-[16/9] bg-black/5 dark:bg-white/5 relative border-b border-(--primary-blue)/10">
                  <img 
                    src={project.image} 
                    alt={project.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback if image is missing
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).parentElement!.classList.add('flex', 'items-center', 'justify-center');
                      (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-sm text-foreground/40 font-medium tracking-wide">IMAGE NOT FOUND</span>';
                    }}
                  />
                </div>
              )}
              
              <div className="flex flex-col flex-1 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold text-foreground mb-3">
                  {project.title}
                </h2>
                <p className="text-foreground/70 text-[15px] leading-relaxed mb-8 flex-1">
                  {project.description}
                </p>
                
                <div className="flex flex-wrap gap-2 mt-auto">
                  {project.tags.map(tag => (
                    <span 
                      key={tag}
                      className="px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 text-foreground/80 text-xs font-semibold tracking-wide uppercase"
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
