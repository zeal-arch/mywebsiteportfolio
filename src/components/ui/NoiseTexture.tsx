"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

interface NoiseTextureProps {
  opacity?: number;
  lightOpacity?: number;
  darkOpacity?: number;
  className?: string;
  type?: "uniform" | "vignette";
  lightColor?: [number, number, number]; // [R, G, B]
  darkColor?: [number, number, number];  // [R, G, B]
}

export default function NoiseTexture({
  opacity,
  lightOpacity = 0.055,
  darkOpacity = 0.06,
  className = "",
  type = "uniform",
  lightColor = [54, 42, 30], // Warm umber paper grain tailored for #faf4e9
  darkColor = [255, 255, 255], // Pure crisp white for dark mode (#101010)
}: NoiseTextureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted
    ? resolvedTheme === "dark"
    : typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  const activeOpacity = opacity !== undefined ? opacity : (isDark ? darkOpacity : lightOpacity);
  const activeColor = isDark ? darkColor : lightColor;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Generate a 256x256 tile of themed noise
    const TILE_SIZE = 256;
    const tileCanvas = document.createElement("canvas");
    tileCanvas.width = TILE_SIZE;
    tileCanvas.height = TILE_SIZE;
    const tileCtx = tileCanvas.getContext("2d");

    if (tileCtx) {
      const image = tileCtx.createImageData(TILE_SIZE, TILE_SIZE);
      const data = image.data;
      const [r, g, b] = activeColor;

      for (let i = 0; i < data.length; i += 4) {
        // Lower density to 15% to prevent pixel clumping/blobs
        const isOn = Math.random() > 0.85;

        if (isOn) {
          data[i] = r;     // R
          data[i + 1] = g; // G
          data[i + 2] = b; // B
          data[i + 3] = 255; // Alpha
        } else {
          data[i] = 0;
          data[i + 1] = 0;
          data[i + 2] = 0;
          data[i + 3] = 0;
        }
      }
      tileCtx.putImageData(image, 0, 0);
    }

    const pattern = tileCtx ? ctx.createPattern(tileCanvas, "repeat") : null;

    const render = (force = false) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = window.devicePixelRatio || 1;
      const newWidth = Math.floor(rect.width * dpr);
      const newHeight = Math.floor(rect.height * dpr);

      // ONLY re-render if dimensions changed or forced
      if (force || canvas.width !== newWidth || canvas.height !== newHeight) {
        canvas.width = newWidth;
        canvas.height = newHeight;
      }

      if (pattern) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => render(false));
    });

    resizeObserver.observe(canvas);
    render(true);

    return () => {
      resizeObserver.disconnect();
    };
  }, [activeColor, isDark]);

  const maskStyle =
    type === "vignette"
      ? {
          WebkitMaskImage: "radial-gradient(ellipse at center, black 20%, transparent 100%)",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 100%)",
        }
      : {};

  return (
    <canvas
      ref={canvasRef}
      suppressHydrationWarning
      className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${className}`}
      style={{
        opacity: activeOpacity,
        ...maskStyle,
      }}
    />
  );
}
