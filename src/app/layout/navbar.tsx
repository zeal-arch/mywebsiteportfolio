"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DynaPuff, IBM_Plex_Mono } from "next/font/google";
import { NAV_LINKS } from "./links";
import { ThemeCloudToggle } from "@/components/theme-toggle/ThemeCloudToggle";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const dynaPuff = DynaPuff({ subsets: ["latin"], weight: ["600"], display: "swap" });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], display: "swap" });

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const navLinkClasses = "text-foreground text-sm tracking-[0.08em] uppercase py-1 transition-colors duration-[400ms] ease-out hover:text-(--primary-blue)";

    return (
        <>
            <nav className="fixed top-6 md:top-8 left-1/2 -translate-x-1/2 w-[calc(100%-40px)] md:w-[90%] max-w-[820px] h-[52px] bg-[#FCFAF7]/75 dark:bg-[#2c2c2e]/80 backdrop-blur-md border border-[#4C7295]/15 dark:border-white/10 rounded-full flex items-center justify-between px-6 md:px-0 md:pl-6 z-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                <Link href="/" className="flex items-center gap-2.5 text-foreground hover:opacity-80 transition-opacity" onClick={() => setIsOpen(false)}>
                    <span className={`text-[20px] leading-none text-foreground ${dynaPuff.className}`}>Zeal</span>
                </Link>

                <div className="flex items-center gap-4 md:gap-8">
                    {/* Desktop Links */}
                    <div className={`hidden md:flex items-center gap-9 ${ibmPlexMono.className}`}>
                        {NAV_LINKS.map((link) => (
                            <Link key={link.name} href={link.href} className={navLinkClasses}>
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    <div className="flex items-center mr-[-4px] md:mr-[-8px] gap-1 md:gap-0">
                        <div className="z-10 origin-right scale-[0.85]">
                            <ThemeCloudToggle size="compact" disableAmbientMotion={true} />
                        </div>

                        {/* Mobile Menu Toggle */}
                        <button
                            className="md:hidden p-1.5 text-foreground focus:outline-none hover:text-(--primary-blue) rounded-full transition-colors mr-2"
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label="Toggle menu"
                        >
                            {isOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className={`fixed top-[88px] left-1/2 -translate-x-1/2 w-[calc(100%-40px)] bg-(--surface) backdrop-blur-xl border border-(--primary-blue)/10 rounded-3xl p-6 shadow-xl z-90 flex flex-col gap-4 md:hidden ${ibmPlexMono.className}`}
                    >
                        {NAV_LINKS.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="text-foreground text-sm tracking-[0.08em] uppercase py-3 hover:text-(--primary-blue) transition-colors border-b border-black/5 dark:border-white/5 last:border-0"
                                onClick={() => setIsOpen(false)}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
