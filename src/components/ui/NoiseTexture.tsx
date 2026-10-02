"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

import { GRAIN_TILE, tilePixels, type TileKey } from "@/lib/film-grain";
import type { TileRequest, TileResponse } from "@/lib/grain.worker";

interface NoiseTextureProps {
  className?: string;
  /** Grain strength. 1 = calibrated to the reference prints; 0.5 = half as strong. */
  intensity?: number;
  /** Size of one grain in device pixels. 1 = one grain per physical pixel, so retina screens get
      finer grain than standard ones; 2 = 2x2 device pixels. */
  grainSize?: number;
}

type Theme = "light" | "dark";

/** A generated tile: its blob URL and the edge (in texels) it was generated at. */
interface Tile {
  url: string;
  edge: number;
}

/** The blue mask is a bigger tile than the grain: its soft clumps would show a 512 px repeat. */
const AMOEBA_MASK_TILE = 1024;

/* ── Amoeba layout ─────────────────────────────────────────────────────
   Light theme only. The grain never moves: a static tile is used as a CSS *mask* over a layer of
   soft blue blobs, so the blue shows only through the grains and flows from grain to grain as the
   blobs drift. Each amoeba is a few overlapping lobes (soft ellipses) that crawl, turn and
   stretch on their own paths (`amoeba-crawl-*` in globals.css), so the union keeps merging and
   splitting. Units are vmax so the blobs scale with the screen. `dx`/`dy` offset a lobe from its
   amoeba's centre, `aspect` is height/width. */
interface Lobe {
  dx: number;
  dy: number;
  size: number;
  aspect: number;
  tone: Tone;
  crawl: "a" | "b" | "c";
  time: number;
  delay: number;
  breathe: number;
}

/** How fast the amoebae crawl: 1 = the original pace, 1.3 = 30% faster. */
const CRAWL_SPEED = 1.3;

type Tone = "blue" | "periwinkle" | "teal";

/* Light theme only: a continuous, ungrained wash of the same lobes under the grain, so the blue
   fades into the cream like the sky of a grainy print instead of only speckling it. 0 = no wash
   (just the grain-masked blue), 1 = the wash at full strength. */
const WASH_OPACITY = 0.42;
/* How much bigger the wash lobes are than the grain-masked ones (sizes and offsets both scale), so
   the blue spreads across the whole page instead of sitting in a few blobs. */
const WASH_SCALE = 1.9;
/* Strength of the grain-masked blue on top of the wash (light theme): 1 = full, lower = paler. */
const GRAIN_BLUE_STRENGTH = 0.65;
/* The wash fades out through a cool pale blue, not straight to transparent: blue straight into warm
   cream goes grey in the middle. */
const WASH_FADE_RGB = "206, 228, 240";

/* Light theme: the mid-to-light teal-cerulean of a faded blue-to-white film print (the dark end of
   such a sky would fight the body text). Dark theme: dimmer steel blues, for the same reason (the
   grain there is silver and the text is light). */
const PALETTE: Record<Theme, Record<Tone, string>> = {
  light: { blue: "62, 152, 184", periwinkle: "96, 160, 206", teal: "44, 146, 170" },
  dark: { blue: "66, 118, 168", periwinkle: "84, 104, 176", teal: "56, 128, 150" },
};

const AMOEBAE: ReadonlyArray<{ x: number; y: number; lobes: readonly Lobe[] }> = [
  {
    x: 24,
    y: 28,
    lobes: [
      { dx: 0, dy: 0, size: 38, aspect: 0.8, tone: "blue", crawl: "a", time: 34, delay: 0, breathe: 11 },
      { dx: 10, dy: 5, size: 28, aspect: 1.3, tone: "periwinkle", crawl: "b", time: 27, delay: -9, breathe: 9 },
      { dx: -8, dy: 8, size: 22, aspect: 0.7, tone: "teal", crawl: "c", time: 41, delay: -20, breathe: 13 },
    ],
  },
  {
    x: 74,
    y: 70,
    lobes: [
      { dx: 0, dy: 0, size: 36, aspect: 1.2, tone: "blue", crawl: "c", time: 38, delay: -15, breathe: 12 },
      { dx: -9, dy: -6, size: 27, aspect: 0.75, tone: "teal", crawl: "a", time: 29, delay: -6, breathe: 10 },
      { dx: 8, dy: 7, size: 21, aspect: 1.4, tone: "periwinkle", crawl: "b", time: 44, delay: -27, breathe: 14 },
    ],
  },
];

/* ── One seamless grain tile as a PNG blob URL ─────────────────────────
   The tile is tiled by the browser's compositor as a CSS background: no full-viewport canvas,
   nothing to repaint on resize or scroll. Generating it costs 20-130 ms of JS (several times that
   on a phone), so it runs in a Web Worker and the page's main thread never blocks. Browsers
   without Worker + OffscreenCanvas fall back to generating it here.                            */
let tileWorker: Worker | null = null;
let tileWorkerBroken = false;
let tileRequestId = 0;
let tileWorkerStop: number | undefined;
const tileWaiting = new Map<number, (blob: Blob | null) => void>();

function getTileWorker(): Worker | null {
  if (tileWorkerBroken || typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
  if (!tileWorker) {
    try {
      const worker = new Worker(new URL("../../lib/grain.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }: MessageEvent<TileResponse>) => {
        tileWaiting.get(data.id)?.(data.blob);
        tileWaiting.delete(data.id);
        // Nothing left to build: let the worker go (it is re-created if a theme switch needs a tile).
        if (tileWaiting.size === 0) {
          window.clearTimeout(tileWorkerStop);
          tileWorkerStop = window.setTimeout(() => {
            if (tileWaiting.size === 0) {
              worker.terminate();
              if (tileWorker === worker) tileWorker = null;
            }
          }, 5000);
        }
      };
      worker.onerror = () => {
        // Fail every waiting request so each one falls back to the main thread.
        tileWorkerBroken = true;
        tileWorker = null;
        tileWaiting.forEach((resolve) => resolve(null));
        tileWaiting.clear();
      };
      tileWorker = worker;
    } catch {
      tileWorkerBroken = true;
      return null;
    }
  }
  window.clearTimeout(tileWorkerStop);
  return tileWorker;
}

function renderTileInWorker(key: TileKey, edge: number, intensity: number): Promise<Blob | null> | null {
  const worker = getTileWorker();
  if (!worker) return null;
  const id = ++tileRequestId;
  return new Promise((resolve) => {
    tileWaiting.set(id, resolve);
    const request: TileRequest = { id, key, edge, intensity };
    worker.postMessage(request);
  });
}

function renderTileOnMainThread(key: TileKey, edge: number, intensity: number): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  const image = ctx.createImageData(edge, edge);
  image.data.set(tilePixels(key, edge, intensity));
  ctx.putImageData(image, 0, 0);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

async function renderTile(key: TileKey, edge: number, intensity: number): Promise<string | null> {
  const blob = (await renderTileInWorker(key, edge, intensity)) ?? (await renderTileOnMainThread(key, edge, intensity));
  return blob ? URL.createObjectURL(blob) : null;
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

/* ── Device pixel ratio, kept live ─────────────────────────────────────
   Changes when the window moves to another monitor or the browser zoom changes. A
   `resolution` media query only fires for one specific ratio, so it is re-armed on each change. */
function subscribeDevicePixelRatio(onChange: () => void): () => void {
  let query: MediaQueryList | null = null;
  const arm = () => {
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener("change", handleChange, { once: true });
  };
  const handleChange = () => {
    onChange();
    arm();
  };
  arm();
  return () => query?.removeEventListener("change", handleChange);
}

/* ── Tile edge that lands on whole pixels ──────────────────────────────
   One texel must cover exactly `grainSize` device pixels, and the tile must span a whole number
   of CSS pixels. At fractional ratios (125 %, 150 %, browser zoom) a 512 texel tile would be
   409.6 or 341.33 CSS px: browsers snap or resample that, softening the grain and shifting the
   seams. So pick the even edge nearest `base` (within 25 %) whose CSS size is a whole number;
   if none exists, fall back to `base`.                                                     */
function tileEdge(base: number, dpr: number, grainSize: number): number {
  const span = Math.round(base * 0.125) * 2;
  let best = base;
  let bestGap = Infinity;
  for (let edge = base - span; edge <= base + span; edge += 2) {
    const css = (edge * grainSize) / dpr;
    if (Math.abs(css - Math.round(css)) > 0.002) continue;
    const gap = Math.abs(edge - base);
    if (gap < bestGap) {
      best = edge;
      bestGap = gap;
    }
  }
  return best;
}

const getDevicePixelRatio = () => window.devicePixelRatio || 1;
const getServerDevicePixelRatio = () => 1;

function lobeStyle(lobe: Lobe, theme: Theme, wash = false): CSSProperties {
  const rgb = PALETTE[theme][lobe.tone];
  const scale = wash ? WASH_SCALE : 1;
  const width = lobe.size * scale;
  const height = lobe.size * lobe.aspect * scale;
  return {
    left: `calc(${lobe.dx * scale}vmax - ${width / 2}vmax)`,
    top: `calc(${lobe.dy * scale}vmax - ${height / 2}vmax)`,
    width: `${width}vmax`,
    height: `${height}vmax`,
    backgroundImage: wash
      ? `radial-gradient(closest-side, rgba(${rgb}, 1) 0%, rgba(${rgb}, 0.5) 38%, rgba(${WASH_FADE_RGB}, 0.24) 72%, rgba(${WASH_FADE_RGB}, 0) 100%)`
      : `radial-gradient(closest-side, rgba(${rgb}, 1) 0%, rgba(${rgb}, 0.55) 45%, rgba(${rgb}, 0) 100%)`,
    ["--crawl" as string]: `amoeba-crawl-${lobe.crawl}`,
    // Both scale together, so each lobe keeps its place in its cycle when the speed changes.
    ["--crawl-time" as string]: `${(lobe.time / CRAWL_SPEED).toFixed(2)}s`,
    ["--crawl-delay" as string]: `${(lobe.delay / CRAWL_SPEED).toFixed(2)}s`,
    ["--breathe-time" as string]: `${lobe.breathe}s`,
  };
}

export default function NoiseTexture({ className = "", intensity = 1, grainSize = 1 }: NoiseTextureProps) {
  const [tiles, setTiles] = useState<Partial<Record<TileKey, Tile>>>({});
  const dpr = useSyncExternalStore(subscribeDevicePixelRatio, getDevicePixelRatio, getServerDevicePixelRatio);
  const grainEdge = tileEdge(GRAIN_TILE, dpr, grainSize);
  const maskEdge = tileEdge(AMOEBA_MASK_TILE, dpr, grainSize);
  // Every blob URL currently in use. A tile is only revoked once its replacement is on screen, so a
  // change of intensity or screen density never leaves a layer pointing at a dead URL.
  const urlsRef = useRef<Partial<Record<TileKey, string>>>({});

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      Object.values(urls).forEach((url) => url && URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const root = document.documentElement;
    const started = new Set<TileKey>();
    const cancels: Array<() => void> = [];
    const currentTheme = (): Theme => (root.classList.contains("dark") ? "dark" : "light");

    const build = async (key: TileKey) => {
      if (cancelled || started.has(key)) return;
      started.add(key);
      const edge = key === "amoeba" ? maskEdge : grainEdge;
      const url = await renderTile(key, edge, intensity);
      if (!url) return;
      if (cancelled) {
        URL.revokeObjectURL(url);
        return;
      }
      const previous = urlsRef.current[key];
      urlsRef.current[key] = url;
      setTiles((prev) => ({ ...prev, [key]: { url, edge } }));
      // Other grain-made elements (the cat beacon) reuse this exact mask through CSS variables,
      // so they are made of the same grains as the background.
      if (key === "amoeba") {
        root.style.setProperty("--grain-mask-url", `url(${url})`);
        root.style.setProperty("--grain-mask-size", `${(edge * grainSize) / dpr}px`);
      }
      if (previous) window.setTimeout(() => URL.revokeObjectURL(previous), 2000);
    };

    // 1. The theme on screen, as soon as the page is idle.
    // 2. Then the rest in the background, so switching themes shows its grain instantly.
    //    The amoeba mask follows the first theme's grain: both themes use it.
    const first = currentTheme();
    const queue: TileKey[] = first === "light" ? ["light", "amoeba", "dark"] : ["dark", "amoeba", "light"];
    const runFrom = (i: number) => {
      if (cancelled || i >= queue.length) return;
      cancels.push(
        whenIdle(() => void build(queue[i]).then(() => runFrom(i + 1)), i === 0 ? 300 : 1000),
      );
    };
    runFrom(0);

    // If the theme is switched before the queue has reached it (next-themes toggles the `dark`
    // class on <html>), build its tiles now: waiting for an idle moment showed up as a 2 s delay.
    const observer = new MutationObserver(() => {
      const theme = currentTheme();
      if (theme === first) return; // already scheduled above
      void build(theme);
      void build("amoeba");
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      observer.disconnect();
      cancels.forEach((cancel) => cancel());
    };
  }, [intensity, grainEdge, maskEdge, grainSize, dpr]);

  // A tile's CSS size: its texels at `grainSize` device pixels each (a whole number of CSS pixels
  // by construction, see tileEdge). One texel = one device pixel at grainSize 1.
  const cssSize = (tile: Tile) => `${(tile.edge * grainSize) / dpr}px`;
  const layer = (key: TileKey): CSSProperties => {
    const tile = tiles[key];
    return tile ? { backgroundImage: `url(${tile.url})`, backgroundSize: `${cssSize(tile)} ${cssSize(tile)}` } : {};
  };
  // The static grain mask the blue shows through.
  const amoebaTile = tiles.amoeba;
  const amoebaMask: CSSProperties = amoebaTile
    ? {
        maskImage: `url(${amoebaTile.url})`,
        WebkitMaskImage: `url(${amoebaTile.url})`,
        maskSize: `${cssSize(amoebaTile)} ${cssSize(amoebaTile)}`,
        WebkitMaskSize: `${cssSize(amoebaTile)} ${cssSize(amoebaTile)}`,
        maskRepeat: "repeat",
        WebkitMaskRepeat: "repeat",
      }
    : {};

  const amoebae = (theme: Theme, wash = false) =>
    AMOEBAE.map((amoeba) => (
      <div key={`${amoeba.x}-${amoeba.y}`} className="absolute" style={{ left: `${amoeba.x}%`, top: `${amoeba.y}%` }}>
        {amoeba.lobes.map((lobe) => (
          <div key={`${lobe.dx}-${lobe.dy}`} className="amoeba-lobe absolute" style={lobeStyle(lobe, theme, wash)} />
        ))}
      </div>
    ));

  // The blue (light) / steel-blue (dark) amoebae seen through the static grain mask.
  const amoebaLayer = (theme: Theme, visibility: string, strength = 1) => (
    <div className={`amoeba-layer absolute inset-0 overflow-hidden ${visibility}`}>
      <div
        className="absolute inset-0 transition-opacity duration-[2500ms]"
        style={{ ...amoebaMask, opacity: amoebaTile ? strength : 0 }}
      >
        {amoebae(theme)}
      </div>
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 select-none print:hidden ${className}`}
    >
      {/* Light theme: the continuous blue wash, under the grain so the grain sits on top of it.
          `display: none` on dark, like the amoeba layers. */}
      {WASH_OPACITY > 0 && (
        <div className="absolute inset-0 dark:hidden" style={{ opacity: WASH_OPACITY }}>
          {/* Separate element: the `amoeba-layer` fade-in animation would override this opacity. */}
          <div className="amoeba-layer absolute inset-0 overflow-hidden">{amoebae("light", true)}</div>
        </div>
      )}
      {/* Light theme: warm espresso specks on cream */}
      <div
        className="absolute inset-0 opacity-100 transition-opacity duration-500 dark:opacity-0"
        style={layer("light")}
      />
      {/* Light theme: creamy blue that flows through the (fixed) grains like an amoeba.
          Each amoeba layer is `display: none` on the other theme (not faded): that stops its lobe
          animations and frees their compositor layers. `amoeba-layer` fades it back in. */}
      {amoebaLayer("light", "dark:hidden", GRAIN_BLUE_STRENGTH)}
      {/* Dark theme: cool silver specks on charcoal */}
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100"
        style={layer("dark")}
      />
      {/* Dark theme: dim steel blue flowing through the silver grain */}
      {amoebaLayer("dark", "hidden dark:block")}
    </div>
  );
}
