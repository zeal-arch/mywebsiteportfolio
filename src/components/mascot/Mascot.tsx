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
    // Check for Save-Data or very slow network connection (2g / slow-2g)
    if (typeof navigator !== "undefined") {
      const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      if (conn && (conn.saveData === true || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")) {
        // Skip heavy 3D mascot on data-saver or ultra-slow 2G connections
        return;
      }
    }

    // Defer the 3D Mascot until the main thread has finished painting FCP/LCP
    // and the browser is genuinely idle.
    const schedule = window.requestIdleCallback
      ? (cb: () => void) => window.requestIdleCallback(cb, { timeout: 4000 })
      : (cb: () => void) => setTimeout(cb, 2000);

    const id = schedule(() => setMounted(true));

    return () => {
      if (window.cancelIdleCallback) {
        window.cancelIdleCallback(id as number);
      } else {
        clearTimeout(id as number);
      }
    };
  }, []);

  // Hide the cat entirely on the resume page or before it's mounted
  if (!mounted || pathname?.startsWith("/resume")) {
    return null;
  }

  return <BottomCat />;
}
