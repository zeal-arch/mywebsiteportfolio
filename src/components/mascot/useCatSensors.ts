"use client";
// useCatSensors.ts — Wires up all browser input events the cat reacts to.
//
// Events handled:
//  - mousemove / touchmove → cursorX / cursorY refs (NDC)
//  - mousedown / touchstart → personality.onScreenClick()
//  - wheel                  → personality.onScroll()
//  - keydown                → personality.onKeyPress() [WASD / M]
//  - mouseleave             → cursor tracking reset
//  - pointerdown/move/up    → personality.onScreenScratch()

import { useRef, useEffect } from "react";
import type { CatPersonality } from "./CatPersonality";

interface CatSensorRefs {
  cursorX:      React.MutableRefObject<number>;
  cursorY:      React.MutableRefObject<number>;
  lastMove:     React.MutableRefObject<number>;
  /** Raw cursor Y as fraction of viewport height: 0.0 = top, 1.0 = bottom.
   *  Stays at 1.0 (bottom/interactive) when cursor is outside the page. */
  mouseScreenY: React.MutableRefObject<number>;
}

export function useCatSensors(
  personality: React.MutableRefObject<CatPersonality>,
): CatSensorRefs {
  const cursorX      = useRef(0);
  const cursorY      = useRef(0);
  const lastMove     = useRef(0);
  // 1.0 = bottom of screen (interactive); 0.0 = top of screen (idle/watch)
  const mouseScreenY = useRef(1.0);

  useEffect(() => {
    lastMove.current = performance.now();
  }, []);

  useEffect(() => {
    const CAT_ZONE_HEIGHT = 180; // px from bottom

    let winW = typeof window !== "undefined" ? window.innerWidth : 1920;
    let winH = typeof window !== "undefined" ? window.innerHeight : 1080;

    let moveRaf: number | null = null;
    let pendingClientX = 0;
    let pendingClientY = 0;
    let hasPendingMove = false;

    const onResize = () => {
      winW = window.innerWidth || 1920;
      winH = window.innerHeight || 1080;
    };

    const flushMove = () => {
      moveRaf = null;
      if (!hasPendingMove) return;
      hasPendingMove = false;

      cursorX.current = Math.max(0, Math.min(1, pendingClientX / winW)) * 2 - 1;
      const rawY = -((pendingClientY / winH) * 2 - 1);
      cursorY.current = Math.min(0.4, rawY);
      mouseScreenY.current = pendingClientY / winH;
      lastMove.current = performance.now();
    };

    const scheduleMove = (clientX: number, clientY: number) => {
      pendingClientX = clientX;
      pendingClientY = clientY;
      hasPendingMove = true;
      if (moveRaf === null) {
        moveRaf = requestAnimationFrame(flushMove);
      }
    };

    const onMouseMove = (e: MouseEvent) => scheduleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) scheduleMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const onWheel = (e: WheelEvent) => {
      personality.current.onScroll(e.deltaY);
    };

    // ── Single click ────────────────────────────────────────────────────
    const onClick = (clientX: number, clientY: number) => {
      if (clientY < winH - CAT_ZONE_HEIGHT) return;
      const ndcX = Math.max(0, Math.min(1, clientX / winW)) * 2 - 1;
      personality.current.onScreenClick(ndcX, personality.current.outputCatXNdc, true);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) onClick(e.clientX, e.clientY);
      if (e.button === 1 && e.clientY >= winH - CAT_ZONE_HEIGHT) {
        personality.current.onScratchRequest();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        scheduleMove(e.touches[0].clientX, e.touches[0].clientY);
        onClick(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    // ── Keyboard (WASD, arrows, M) ────────────────────────────────────────
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      personality.current.onKeyPress(e.key);
    };

    // ── Vertical drag gesture (screen scratch) ───────────────────────────
    const dragState = { active: false, startY: 0, catNdcX: 0 };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (e.clientY < winH - CAT_ZONE_HEIGHT) return;
      dragState.active  = true;
      dragState.startY  = e.clientY;
      dragState.catNdcX = personality.current.outputCatXNdc;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState.active || e.buttons === 0) return;
      const dy = Math.abs(e.clientY - dragState.startY);
      const pressNdcX = Math.max(0, Math.min(1, e.clientX / winW)) * 2 - 1;
      const distToCat = Math.abs(pressNdcX - dragState.catNdcX);
      if (dy > 30 && distToCat < 0.25) {
        personality.current.onScreenScratch(true);
      }
    };

    const onPointerUp = () => {
      if (dragState.active) {
        dragState.active = false;
        personality.current.onScreenScratch(false);
      }
    };

    // ── Mouse leave ──────────────────────────────────────────────────────
    const onMouseLeave = () => {
      cursorY.current = 0;
      mouseScreenY.current = 1.0;
      if (dragState.active) {
        dragState.active = false;
        personality.current.onScreenScratch(false);
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });

    return () => {
      if (moveRaf !== null) cancelAnimationFrame(moveRaf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [personality]);

  return { cursorX, cursorY, lastMove, mouseScreenY };
}
