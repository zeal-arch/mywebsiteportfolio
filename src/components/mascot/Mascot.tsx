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
    // Defer the heavy 3D Mascot until the browser is genuinely idle,
    // so the main thread is free to paint FCP/LCP first.
    // Falls back to setTimeout for browsers without requestIdleCallback (e.g. Safari).
    const schedule = window.requestIdleCallback
      ? (cb: () => void) => window.requestIdleCallback(cb, { timeout: 3000 })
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
