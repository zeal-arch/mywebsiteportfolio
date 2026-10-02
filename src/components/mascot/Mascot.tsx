"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const BottomCat = dynamic(() => import("./WalkingCat"), {
  ssr: false,
  loading: () => null,
});

/** True when the browser can create a WebGL context (it cannot with hardware acceleration off, on a
 *  blocklisted GPU, or when the GPU driver fails). The cat is purely decorative, so without WebGL it
 *  is simply not shown, rather than letting three.js throw. The probe context is released at once. */
function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** If the cat's canvas fails later (context lost, driver reset), drop the cat quietly. */
class CatErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[Mascot] The 3D cat was turned off:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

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

    if (!canUseWebGL()) return;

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

  return (
    <CatErrorBoundary>
      <BottomCat />
    </CatErrorBoundary>
  );
}
