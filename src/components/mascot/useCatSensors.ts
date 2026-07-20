"use client";
// useCatSensors.ts — Wires up all browser input events the cat reacts to,
// and polls the CatPersonality output to feed React speech-bubble state.
//
// Returns stable refs (never trigger re-renders) for the Three.js frame loop,
// plus React state for the speech bubble which renders outside the Canvas.

import { useRef, useEffect, useState, useCallback } from "react";
import type { CatPersonality } from "./CatPersonality";

/** The raw input refs that CatModel reads every frame via useFrame. */
export interface CatSensorRefs {
  cursorX:  React.MutableRefObject<number>;
  cursorY:  React.MutableRefObject<number>;
  lastMove: React.MutableRefObject<number>;
}

export interface CatSensorOutput extends CatSensorRefs {
  /** React state for the speech bubble — only changes when the cat has something to say. */
  bubbleText: string;
  /** Normalised 0–1 screen X position of the speech bubble anchor. */
  bubbleX: number;
}

/**
 * useCatSensors
 *
 * Responsibilities:
 *  - mousemove → cursorX / cursorY refs (NDC, damped externally in CatModel)
 *  - mousedown → personality.onScreenClick (only inside the cat zone)
 *  - wheel     → personality.onScroll
 *  - setInterval poll → speech bubble React state (120 ms cadence keeps it snappy
 *    without flooding React with renders)
 */
export function useCatSensors(
  personality: React.MutableRefObject<CatPersonality>,
): CatSensorOutput {
  // Stable refs — mutations here never trigger React re-renders.
  const cursorX  = useRef(0);
  const cursorY  = useRef(0);
  const lastMove = useRef(0);

  // Speech bubble — actual React state, polled from the personality object.
  const [bubbleText, setBubbleText] = useState("");
  const [bubbleX,    setBubbleX]    = useState(0.5);
  const lastBubbleTextRef = useRef("");

  // ── Speech bubble poll ────────────────────────────────────────────────────
  const poll = useCallback(() => {
    const t = personality.current.outputSpeechText;
    if (t !== lastBubbleTextRef.current) {
      lastBubbleTextRef.current = t;
      setBubbleText(t);
    }
    setBubbleX((personality.current.outputCatXNdc + 1) / 2);
  }, [personality]);

  useEffect(() => {
    lastMove.current = performance.now();
    const id = setInterval(poll, 120);
    return () => clearInterval(id);
  }, [poll]);

  // ── Browser input events ──────────────────────────────────────────────────
  useEffect(() => {
    const onMove = (clientX: number, clientY: number) => {
      cursorX.current  = Math.max(0, Math.min(1, clientX / window.innerWidth)) * 2 - 1;
      cursorY.current  = -((clientY / window.innerHeight) * 2 - 1);
      lastMove.current = performance.now();
    };

    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const onWheel = (e: WheelEvent) => {
      personality.current.onScroll(e.deltaY);
    };

    const onClick = (clientX: number, clientY: number) => {
      // Only spook the cat for clicks inside the bottom strip where it lives.
      // Clicking nav links, buttons, or page content should NOT trigger a startle.
      const CAT_ZONE_HEIGHT = 220; // px from bottom of viewport
      if (clientY < window.innerHeight - CAT_ZONE_HEIGHT) return;

      const ndcX = Math.max(0, Math.min(1, clientX / window.innerWidth)) * 2 - 1;
      personality.current.onScreenClick(ndcX, personality.current.outputCatXNdc);
    };

    const onMouseDown = (e: MouseEvent) => onClick(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
        onClick(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener("mousemove",  onMouseMove,  { passive: true });
    window.addEventListener("touchmove",  onTouchMove,  { passive: true });
    window.addEventListener("wheel",      onWheel,      { passive: true });
    window.addEventListener("mousedown",  onMouseDown,  { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });

    return () => {
      window.removeEventListener("mousemove",  onMouseMove);
      window.removeEventListener("touchmove",  onTouchMove);
      window.removeEventListener("wheel",      onWheel);
      window.removeEventListener("mousedown",  onMouseDown);
      window.removeEventListener("touchstart", onTouchStart);
    };
  }, [personality]);

  return { cursorX, cursorY, lastMove, bubbleText, bubbleX };
}
