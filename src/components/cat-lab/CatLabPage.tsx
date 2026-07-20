"use client";

import { useState, useEffect } from "react";

import dynamic from "next/dynamic";
import { CAT_ASSETS, type CatAsset } from "./CatViewer";

// Dynamic import: no SSR for Three.js
const CatViewer = dynamic(
  () => import("./CatViewer").then((m) => m.CatViewer),
  { ssr: false, loading: () => <CanvasPlaceholder /> }
);

// ─── Canvas loading placeholder ───────────────────────────────────────────────

function CanvasPlaceholder() {
  return (
    <div className="cat-lab-placeholder">
      <div className="cat-lab-spinner" />
      <span>Loading model…</span>
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────

function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "success" | "warn" | "ghost" }) {
  return (
    <span className={`cat-lab-badge cat-lab-badge--${variant}`}>
      {children}
    </span>
  );
}

// ─── Stat Row ─────────────────────────────────────────────────────────────────

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="cat-lab-stat">
      <span className="cat-lab-stat__label">{label}</span>
      <span className="cat-lab-stat__value">{value}</span>
    </div>
  );
}

// ─── Single Cat Card ──────────────────────────────────────────────────────────

function CatCard({ asset, isSelected, onSelect }: {
  asset: CatAsset;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [rotating, setRotating] = useState(true);
  const hasAnim = asset.animationNames.length > 0;

  const sizeLabel =
    asset.fileSizeKB < 1000
      ? `${asset.fileSizeKB} KB`
      : `${(asset.fileSizeKB / 1024).toFixed(1)} MB`;

  const sizeVariant =
    asset.fileSizeKB < 400 ? "success" : asset.fileSizeKB < 4000 ? "warn" : "default";

  return (
    <article className={`cat-lab-card ${isSelected ? "cat-lab-card--selected" : ""}`}>
      {/* Header */}
      <div className="cat-lab-card__header">
        <div className="cat-lab-card__title-row">
          <h2 className="cat-lab-card__title">{asset.label}</h2>
          {asset.recommended && (
            <Badge variant="success">⭐ Recommended</Badge>
          )}
        </div>
        <code className="cat-lab-card__path">{asset.path}</code>
      </div>

      {/* 3D Viewport */}
      <div className="cat-lab-card__viewport">
        <CatViewer
          asset={asset}
          playing={playing}
          wireframe={wireframe}
          rotating={rotating}
        />
        <div className="cat-lab-card__viewport-hint">
          Drag to orbit · Scroll to zoom
        </div>
      </div>

      {/* Controls */}
      <div className="cat-lab-card__controls">
        <button
          className={`cat-lab-btn ${playing ? "cat-lab-btn--active" : ""}`}
          onClick={() => setPlaying((p) => !p)}
          disabled={!hasAnim}
          title={hasAnim ? "Toggle animation" : "No animations in this model"}
        >
          {playing ? "⏸ Pause" : "▶ Play"}
        </button>

        <button
          className={`cat-lab-btn ${rotating ? "cat-lab-btn--active" : ""}`}
          onClick={() => setRotating((r) => !r)}
        >
          {rotating ? "⏹ Stop Spin" : "↻ Spin"}
        </button>

        <button
          className={`cat-lab-btn ${wireframe ? "cat-lab-btn--active" : ""}`}
          onClick={() => setWireframe((w) => !w)}
        >
          {wireframe ? "◼ Fill" : "⬚ Wire"}
        </button>
      </div>

      {/* Stats */}
      <div className="cat-lab-card__stats">
        <Stat label="File size" value={sizeLabel} />
        <Stat label="Meshes" value={String(asset.meshCount)} />
        <Stat
          label="Animations"
          value={hasAnim ? asset.animationNames.join(", ") : "None"}
        />
        <Stat label="Material" value={asset.material} />
      </div>

      {/* Badges row */}
      <div className="cat-lab-card__badges">
        <Badge variant={sizeVariant}>{sizeLabel}</Badge>
        {hasAnim
          ? <Badge variant="success">Animated</Badge>
          : <Badge variant="ghost">Static</Badge>
        }
        <Badge variant="ghost">{asset.meshCount} mesh{asset.meshCount !== 1 ? "es" : ""}</Badge>
      </div>

      {/* Select button */}
      <button
        className={`cat-lab-select ${isSelected ? "cat-lab-select--chosen" : ""}`}
        onClick={onSelect}
      >
        {isSelected ? "✓ Selected for Project" : "Select This Cat"}
      </button>
    </article>
  );
}

// ─── Main Page Component ──────────────────────────────────────────────────────

export default function CatLabPage() {
  const [selected, setSelected] = useState<string | null>("animated");
  const [saved, setSaved] = useState(false);

  // Restore the last saved selection from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("cat-lab:selected");
    if (stored) {
      const match = CAT_ASSETS.find((a) => a.path === stored);
      if (match) {
        setTimeout(() => setSelected(match.id), 0);
      }
    }
  }, []);

  const handleSelect = (asset: CatAsset) => {
    setSelected(asset.id);
    // Persist the GLB path — BottomCat reads this key on every page
    localStorage.setItem("cat-lab:selected", asset.path);
    // Notify BottomCat on the SAME page so it switches GLB immediately
    window.dispatchEvent(
      new CustomEvent("cat-lab:select", { detail: { path: asset.path } })
    );
    // Brief “saved” confirmation
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const selectedAsset = CAT_ASSETS.find((a) => a.id === selected);


  return (
    <div className="cat-lab">
      {/* Page header */}
      <header className="cat-lab__header">
        <div className="cat-lab__header-inner">
          <div className="cat-lab__eyebrow">
            <span className="cat-lab__dot" />
            Internal tooling
          </div>
          <h1 className="cat-lab__title">🐱 Cat Asset Lab</h1>
          <p className="cat-lab__subtitle">
            Inspect every GLB in <code>/public</code> — compare animations, file weight, and
            materials before committing to a mascot asset.
          </p>
          {selectedAsset && (
            <div className={`cat-lab__selection-banner ${saved ? "cat-lab__selection-banner--saved" : ""}`}>
              {saved ? "✓ Saved to localStorage — cat will update on next page load" : (
                <>
                  Currently selected:{" "}
                  <strong>{selectedAsset.label}</strong>
                  <span className="cat-lab__selection-path">{selectedAsset.path}</span>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Cards grid — CatViewer is ssr:false, no hydration risk */}
      <section className="cat-lab__grid">
        {CAT_ASSETS.map((asset) => (
          <CatCard
            key={asset.id}
            asset={asset}
            isSelected={selected === asset.id}
            onSelect={() => handleSelect(asset)}
          />
        ))}
      </section>


    </div>
  );
}
