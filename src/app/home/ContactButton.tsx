"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";

// The pop-up (and the animation library it uses) is only downloaded when someone goes for the
// button: it is fetched on hover / focus / touch, so it is ready by the time the click lands.
const loadContactModal = () => import("@/components/ui/contact-modal").then((mod) => mod.ContactModal);
const ContactModal = dynamic(loadContactModal, { ssr: false });

export function ContactButton() {
  const [requested, setRequested] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const preload = () => void loadContactModal();

  return (
    <>
      <button
        onClick={() => {
          setRequested(true);
          setIsOpen(true);
        }}
        onPointerEnter={preload}
        onFocus={preload}
        onTouchStart={preload}
        className="btn-secondary whitespace-nowrap cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-(--primary-blue) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg)"
      >
        LET&apos;S TALK <ArrowUpRight size={15} />
      </button>
      {requested && <ContactModal isOpen={isOpen} onClose={() => setIsOpen(false)} />}
    </>
  );
}
