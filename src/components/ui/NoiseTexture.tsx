"use client";

import { useEffect, useState } from "react";

import { GRAIN_DARK, GRAIN_LIGHT, GRAIN_TILE, grainPixels, type GrainSpec } from "@/lib/film-grain";

interface NoiseTextureProps {
  className?: string;
  /** Grain strength. 1 = calibrated to the reference prints; 0.5 = half as strong. */
  intensity?: number;
  /** Size of one grain in CSS pixels. 1 looks the same on every screen density. */
  grainSize?: number;
}

type Theme = "light" | "dark";

const SPECS: Record<Theme, GrainSpec> = { light: GRAIN_LIGHT, dark: GRAIN_DARK };

/* ── One seamless grain tile as a PNG blob URL ─────────────────────────
   The tile is generated once (~15-40 ms) and tiled by the browser's
   compositor as a CSS background: no full-viewport canvas, nothing to
   repaint on resize or scroll.                                        */
function renderTile(theme: Theme, intensity: number): Promise<string | null> {
  const canvas = document.createElement("canvas");
  canvas.width = GRAIN_TILE;
  canvas.height = GRAIN_TILE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  const image = ctx.createImageData(GRAIN_TILE, GRAIN_TILE);
  image.data.set(grainPixels(GRAIN_TILE, SPECS[theme], intensity));
  ctx.putImageData(image, 0, 0);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), "image/png");
  });
}

/* Run when the main thread is idle (or after `timeout` ms at the latest), so tile generation
   never competes with hydration or input. */
function whenIdle(task: () => void, timeout: number): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(task, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, Math.min(timeout, 200));
  return () => window.clearTimeout(id);
}

export default function NoiseTexture({ className = "", intensity = 1, grainSize = 1 }: NoiseTextureProps) {
  const [tiles, setTiles] = useState<Partial<Record<Theme, string>>>({});

  useEffect(() => {
    let cancelled = false;
    const root = document.documentElement;
    const started = new Set<Theme>();
    const cancels: Array<() => void> = [];
    const urls: string[] = [];
    const currentTheme = (): Theme => (root.classList.contains("dark") ? "dark" : "light");

    const build = async (theme: Theme) => {
      if (cancelled || started.has(theme)) return;
      started.add(theme);
      const url = await renderTile(theme, intensity);
      if (!url) return;
      if (cancelled) {
        URL.revokeObjectURL(url);
        return;
      }
      urls.push(url);
      setTiles((prev) => ({ ...prev, [theme]: url }));
    };

    // 1. The theme on screen, as soon as the page is idle.
    // 2. Then the other theme in the background, so switching themes shows its grain instantly.
    const first = currentTheme();
    const second: Theme = first === "dark" ? "light" : "dark";
    cancels.push(
      whenIdle(() => {
        void build(first).then(() => {
          if (!cancelled) cancels.push(whenIdle(() => void build(second), 4000));
        });
      }, 1500),
    );

    // If the theme is switched before step 2 has run (next-themes toggles the `dark` class on
    // <html>), build the tile now: waiting for an idle moment showed up as a 2 s delay.
    const observer = new MutationObserver(() => {
      const theme = currentTheme();
      if (theme !== first) void build(theme); // `first` is already scheduled above
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      observer.disconnect();
      cancels.forEach((cancel) => cancel());
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [intensity]);

  const size = `${GRAIN_TILE * grainSize}px`;
  const layer = (theme: Theme) => ({
    backgroundImage: tiles[theme] ? `url(${tiles[theme]})` : undefined,
    backgroundSize: `${size} ${size}`,
  });

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 select-none print:hidden ${className}`}
    >
      {/* Light theme: warm espresso specks on cream */}
      <div
        className="absolute inset-0 opacity-100 transition-opacity duration-500 dark:opacity-0"
        style={layer("light")}
      />
      {/* Dark theme: cool silver specks on charcoal */}
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100"
        style={layer("dark")}
      />
    </div>
  );
}
