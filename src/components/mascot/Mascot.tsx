"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const BottomCat = dynamic(() => import("./WalkingCat"), {
  ssr: false,
  loading: () => null,
});

export default function Mascot() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Skip heavy 3D WebGL mascot on mobile phones / touch-primary screens (< 768px) or low-data mode
    const isMobileOrTouch = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    if (isMobileOrTouch) return;

    const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn && (conn.saveData === true || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")) {
      return;
    }

    // Defer 3D canvas until AFTER the page is completely loaded & idle
    // This ensures FCP, LCP, and interactive hydration finish with 0 main-thread blocking (eliminating high INP)
    let idleId: number | null = null;
    let timerId: NodeJS.Timeout | null = null;

    const mountMascot = () => {
      if (window.requestIdleCallback) {
        idleId = window.requestIdleCallback(() => setMounted(true), { timeout: 4000 });
      } else {
        timerId = setTimeout(() => setMounted(true), 1500);
      }
    };

    if (document.readyState === "complete") {
      mountMascot();
    } else {
      window.addEventListener("load", mountMascot, { once: true });
    }

    return () => {
      window.removeEventListener("load", mountMascot);
      if (idleId !== null && window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, []);

  // Hide the cat on the resume page or before it's mounted
  if (!mounted || pathname?.startsWith("/resume")) {
    return null;
  }

  return <BottomCat />;
}
