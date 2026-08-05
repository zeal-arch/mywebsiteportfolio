"use client";
// useCatSensors.ts — Wires up all browser input events the cat reacts to,
// and polls the CatPersonality output to feed React speech-bubble state.
//
// Events handled:
//  - mousemove / touchmove → cursorX / cursorY refs (NDC)
//  - mousedown / touchstart → personality.onScreenClick()
//  - dblclick               → personality.onDoubleClick()
//  - contextmenu            → personality.onRightClick() [right-click]
//  - wheel                  → personality.onScroll()
//  - keydown                → personality.onKeyPress() [WASD / M]
//  - mouseleave             → mouse-held tracking reset
//  - setInterval poll       → speech bubble React state (120ms cadence)

import { useRef, useEffect, useState, useCallback } from "react";
import type { CatPersonality } from "./CatPersonality";

export interface CatSensorRefs {
  cursorX:      React.MutableRefObject<number>;
  cursorY:      React.MutableRefObject<number>;
  lastMove:     React.MutableRefObject<number>;
  /** Raw cursor Y as fraction of viewport height: 0.0 = top, 1.0 = bottom.
   *  Stays at 1.0 (bottom/interactive) when cursor is outside the page. */
  mouseScreenY: React.MutableRefObject<number>;
}

export interface CatSensorOutput extends CatSensorRefs {
  bubbleText: string;
  bubbleX: number;
}

export function useCatSensors(
  personality: React.MutableRefObject<CatPersonality>,
): CatSensorOutput {
  const cursorX      = useRef(0);
  const cursorY      = useRef(0);
  const lastMove     = useRef(0);
  // 1.0 = bottom of screen (interactive); 0.0 = top of screen (idle/watch)
  const mouseScreenY = useRef(1.0);



  // Speech bubble
  const [bubbleText, setBubbleText] = useState("");
  const [bubbleX,    setBubbleX]    = useState(0.5);
  const lastBubbleTextRef = useRef("");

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



  useEffect(() => {
    const CAT_ZONE_HEIGHT = 220; // px from bottom

    const onMove = (clientX: number, clientY: number) => {
      cursorX.current  = Math.max(0, Math.min(1, clientX / window.innerWidth)) * 2 - 1;
      // Clamp cursorY to max +0.4 upward so the cat never cranes its neck/spine
      // to extremes when the cursor is near the browser chrome (tab bar, address bar).
      const rawY = -((clientY / window.innerHeight) * 2 - 1);
      cursorY.current      = Math.min(0.4, rawY);
      // Track raw screen Y fraction (0=top, 1=bottom) for interactive/idle threshold
      mouseScreenY.current = clientY / window.innerHeight;
      lastMove.current     = performance.now();
    };

    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const onWheel = (e: WheelEvent) => {
      personality.current.onScroll(e.deltaY);
    };

    // ── Single click ────────────────────────────────────────────────────
    const onClick = (clientX: number, clientY: number) => {
      if (clientY < window.innerHeight - CAT_ZONE_HEIGHT) return;
      const ndcX = Math.max(0, Math.min(1, clientX / window.innerWidth)) * 2 - 1;
      // Pass true for any click inside the cat zone — personality decides whether to startle
      // based on how close the click X is to the cat's X position.
      const isCatZoneClick = true;
      personality.current.onScreenClick(ndcX, personality.current.outputCatXNdc, isCatZoneClick);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) onClick(e.clientX, e.clientY);
      if (e.button === 1 && e.clientY >= window.innerHeight - CAT_ZONE_HEIGHT) {
        personality.current.onScratchRequest();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
        onClick(e.touches[0].clientX, e.touches[0].clientY);
      }
    };



    // ── Keyboard (WASD, arrows, M) ────────────────────────────────────────
    const onKeyDown = (e: KeyboardEvent) => {
      // Don't fire when user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      personality.current.onKeyPress(e.key);
    };

    // ── Vertical drag gesture (screen scratch) ───────────────────────────
    // Track pointer press: record start Y + cat X so we can measure drag delta.
    const dragState = { active: false, startY: 0, catNdcX: 0 };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return; // left button only
      // Only arm inside the cat zone
      if (e.clientY < window.innerHeight - CAT_ZONE_HEIGHT) return;
      dragState.active  = true;
      dragState.startY  = e.clientY;
      dragState.catNdcX = personality.current.outputCatXNdc;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState.active || e.buttons === 0) return;
      const dy = Math.abs(e.clientY - dragState.startY);
      const pressNdcX = Math.max(0, Math.min(1, e.clientX / window.innerWidth)) * 2 - 1;
      const distToCat = Math.abs(pressNdcX - dragState.catNdcX);
      // Activate when: vertical drag > 30px AND press was within 0.25 NDC of the cat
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

    // ── Mouse leave (reset look direction) ───────────────────
    const onMouseLeave = () => {
      cursorY.current = 0;
      // Reset to bottom (1.0) so cat stays interactive when cursor leaves the page
      mouseScreenY.current = 1.0;
      // Cancel any active drag on mouse leave
      if (dragState.active) {
        dragState.active = false;
        personality.current.onScreenScratch(false);
      }
    };

    window.addEventListener("mousemove",    onMouseMove,   { passive: true });
    window.addEventListener("touchmove",    onTouchMove,   { passive: true });
    window.addEventListener("wheel",        onWheel,       { passive: true });
    window.addEventListener("mousedown",    onMouseDown,   { passive: true });
    window.addEventListener("touchstart",   onTouchStart,  { passive: true });
    window.addEventListener("keydown",      onKeyDown,     { passive: true });
    window.addEventListener("mouseleave",   onMouseLeave,  { passive: true });
    // Also listen on document — more reliable for detecting cursor moving into browser chrome
    document.addEventListener("mouseleave",  onMouseLeave,  { passive: true });
    // Vertical drag (screen scratch)
    window.addEventListener("pointerdown",  onPointerDown, { passive: true });
    window.addEventListener("pointermove",  onPointerMove, { passive: true });
    window.addEventListener("pointerup",    onPointerUp,   { passive: true });
    window.addEventListener("pointercancel",onPointerUp,   { passive: true });

    return () => {
      window.removeEventListener("mousemove",    onMouseMove);
      window.removeEventListener("touchmove",    onTouchMove);
      window.removeEventListener("wheel",        onWheel);
      window.removeEventListener("mousedown",    onMouseDown);
      window.removeEventListener("touchstart",   onTouchStart);
      window.removeEventListener("keydown",      onKeyDown);
      window.removeEventListener("mouseleave",   onMouseLeave);
      document.removeEventListener("mouseleave",  onMouseLeave);
      window.removeEventListener("pointerdown",  onPointerDown);
      window.removeEventListener("pointermove",  onPointerMove);
      window.removeEventListener("pointerup",    onPointerUp);
      window.removeEventListener("pointercancel",onPointerUp);
    };
  }, [personality]);

  return { cursorX, cursorY, lastMove, mouseScreenY, bubbleText, bubbleX };
}
