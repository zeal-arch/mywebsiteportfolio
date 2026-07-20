"use client";

/**
 * CatSpeechBubble.tsx
 * Renders a lightweight CSS speech bubble above the cat.
 * Positioned in a fixed overlay that matches the cat canvas.
 */

import React, { useState } from "react";

interface Props {
  /** 0-1 (left=0, right=1) normalised screen position of the cat. */
  catScreenX: number;
  /** Text to show. Empty string = hide. */
  text: string;
}

export function CatSpeechBubble({ catScreenX, text }: Props) {
  const [prevText, setPrevText] = useState(text);
  
  // Store the last non-empty text (safe during render if conditional)
  if (text && text !== prevText) {
    setPrevText(text);
  }

  const visible    = !!text;
  const displayText = text || prevText;


  // Clamp so bubble doesn't overflow screen edges
  const clampedX = Math.max(6, Math.min(94, catScreenX * 100));

  return (
    <div
      style={{
        position: "fixed",
        bottom: "155px",
        left: `${clampedX}%`,
        transform: "translateX(-50%)",
        pointerEvents: "none",
        zIndex: 60,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s ease",
      }}
    >
      {/* Bubble body */}
      <div
        style={{
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(6px)",
          border: "1.5px solid rgba(0,0,0,0.10)",
          borderRadius: "12px",
          padding: "5px 10px",
          fontSize: "12px",
          fontFamily: "'Inter', system-ui, sans-serif",
          fontWeight: 500,
          color: "#2a2a2a",
          whiteSpace: "nowrap",
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          userSelect: "none",
        }}
      >
        {displayText}
      </div>
      {/* Tail */}
      <div
        style={{
          position: "absolute",
          bottom: "-7px",
          left: "50%",
          transform: "translateX(-50%)",
          width: 0,
          height: 0,
          borderLeft: "6px solid transparent",
          borderRight: "6px solid transparent",
          borderTop: "7px solid rgba(255,255,255,0.92)",
          filter: "drop-shadow(0 1px 0 rgba(0,0,0,0.08))",
        }}
      />
    </div>
  );
}
