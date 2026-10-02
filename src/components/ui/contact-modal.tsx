"use client";

import { useEffect } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { X, Mail, Phone } from "lucide-react";
import { CONTACT_LINKS } from "@/app/contact/contact";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const renderIcon = (icon: string) => {
  if (icon === "mail") return <Mail size={18} />;
  if (icon === "phone") return <Phone size={18} />;
  if (icon === "instagram") return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
  );
  return null;
};

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <LazyMotion features={domAnimation} strict>
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-999 flex items-center justify-center p-4">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-(--bg)/70 backdrop-blur-md"
          />

          <m.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            className="relative w-full max-w-md overflow-y-auto max-h-[calc(100dvh-2rem)] rounded-4xl bg-(--surface) p-6 sm:p-8 shadow-[0_24px_64px_rgba(62,115,155,0.15)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.4)] border border-(--primary-blue)/10"
          >
            <button
              onClick={onClose}
              autoFocus
              className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--primary-blue)"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col gap-4 sm:gap-6 mt-2 sm:mt-0">
              <div>
                <h2 id="contact-modal-title" className="font-heading font-semibold text-2xl sm:text-3xl text-(--primary-blue) mb-2 tracking-tight">
                  Let&apos;s talk!
                </h2>
                <p className="text-foreground/80 text-sm sm:text-[15px] leading-relaxed">
                  Have a project in mind or just want to say hi? I&apos;d love to hear from you. Reach out through any of the channels below.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:gap-3">
                {CONTACT_LINKS.map((link) => (
                  <a 
                    key={link.label}
                    href={link.href} 
                    target={link.isExternal ? "_blank" : undefined}
                    rel={link.isExternal ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-(--primary-blue)/10 dark:hover:bg-(--primary-blue)/20 transition-colors text-foreground group"
                  >
                    <div className="p-2 rounded-full bg-white dark:bg-black/20 shadow-sm group-hover:text-(--primary-blue) group-hover:shadow-md transition-all flex items-center justify-center shrink-0">
                      {renderIcon(link.icon)}
                    </div>
                    <span className="text-sm sm:text-[15px] font-medium break-all select-text">{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
    </LazyMotion>
  );
}
