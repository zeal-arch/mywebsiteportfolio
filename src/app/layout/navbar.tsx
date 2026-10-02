"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { NAV_LINKS } from "./links";
import { ZealIcon } from "@/components/icon";
import { Menu, X } from "lucide-react";

// The cloud toggle (SVG scene + animation library) renders nothing until it has mounted, so it is
// loaded as its own chunk after hydration instead of sitting in the JavaScript every page needs
// before it becomes interactive. The placeholder is the toggle's own "compact" size: no layout shift.
const ThemeCloudToggle = dynamic(
    () => import("@/components/theme-toggle/ThemeCloudToggle").then((mod) => mod.ThemeCloudToggle),
    { ssr: false, loading: () => <div style={{ width: 140, height: 84 }} /> },
);

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const navLinkClasses = "select-none text-foreground text-sm tracking-[0.08em] uppercase py-1 transition-colors duration-[400ms] ease-out hover:text-(--primary-blue)";

    return (
        <>
            <nav className="select-none fixed top-4 md:top-8 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] md:w-[90%] max-w-205 h-11 md:h-13 bg-[#FCFAF7]/75 dark:bg-[#2c2c2e]/80 backdrop-blur-md border border-[#4C7295]/15 dark:border-white/10 rounded-full flex items-center justify-between px-4 md:px-6 z-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                <Link href="/" className="flex items-center gap-2.5 text-foreground hover:opacity-80 transition-opacity" onClick={() => setIsOpen(false)} aria-label="Home">
                    <ZealIcon className="w-6 h-6 md:w-7 md:h-7" />
                </Link>

                <div className="flex items-center gap-6 md:gap-8">
                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-8">
                        {NAV_LINKS.map((link) => (
                            <Link key={link.name} href={link.href} className={navLinkClasses} draggable={false}>
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="w-[72px] h-11 md:w-24 md:h-13 flex items-center justify-center shrink-0">
                            <div className="scale-[0.56] md:scale-[0.77] translate-x-1.5 md:translate-x-2.5 translate-y-0.5 md:translate-y-1 origin-center">
                                <ThemeCloudToggle disableAmbientMotion={true} />
                            </div>
                        </div>

                        {/* Mobile Menu Toggle */}
                        <button
                            className="md:hidden p-1 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-(--primary-blue) hover:text-(--primary-blue) rounded-full transition-colors"
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label="Toggle menu"
                            aria-expanded={isOpen}
                            aria-controls="mobile-menu"
                        >
                            {isOpen ? <X size={18} /> : <Menu size={18} />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Dropdown Menu: a plain CSS fade/slide (same 0.2 s motion as before) */}
            <div
                id="mobile-menu"
                inert={!isOpen}
                className={`fixed top-18 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] bg-(--surface) backdrop-blur-xl border border-(--primary-blue)/10 rounded-3xl p-6 shadow-xl z-90 flex flex-col gap-4 md:hidden transition-[opacity,translate,visibility] duration-200 ${
                    isOpen ? "visible opacity-100 translate-y-0" : "invisible opacity-0 -translate-y-2.5 pointer-events-none"
                }`}
            >
                {NAV_LINKS.map((link) => (
                    <Link
                        key={link.name}
                        href={link.href}
                        className="select-none text-foreground text-sm tracking-[0.08em] uppercase py-3 hover:text-(--primary-blue) transition-colors border-b border-black/5 dark:border-white/5 last:border-0"
                        onClick={() => setIsOpen(false)}
                        draggable={false}
                    >
                        {link.name}
                    </Link>
                ))}
            </div>
        </>
    );
}
