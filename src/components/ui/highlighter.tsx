"use client"

import { useEffect, useRef } from "react"
import type React from "react"
import type { RoughAnnotation } from "rough-notation/lib/model"

type AnnotationAction =
  | "highlight"
  | "underline"
  | "box"
  | "circle"
  | "strike-through"
  | "crossed-off"
  | "bracket"

interface HighlighterProps {
  children: React.ReactNode
  action?: AnnotationAction
  color?: string
  strokeWidth?: number
  animationDuration?: number
  iterations?: number
  padding?: number
  multiline?: boolean
}

export function Highlighter({
  children,
  action = "highlight",
  color = "#ffd1dc",
  strokeWidth = 1.5,
  animationDuration = 600,
  iterations = 2,
  padding = 2,
  multiline = true,
}: HighlighterProps) {
  const elementRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    let cancelled = false
    let annotation: RoughAnnotation | null = null

    // The drawing library is fetched after hydration: it is decoration, not page content.
    // It redraws itself when the element is resized (its own debounced ResizeObserver and window
    // listener), so nothing here has to hide / show it again.
    void import("rough-notation").then(({ annotate }) => {
      if (cancelled) return
      annotation = annotate(element, {
        type: action,
        color,
        strokeWidth,
        animationDuration,
        iterations,
        padding,
        multiline,
      })
      annotation.show()
    })

    return () => {
      cancelled = true
      if (annotation) annotation.remove()
    }
  }, [action, color, strokeWidth, animationDuration, iterations, padding, multiline])

  return (
    <span ref={elementRef} className="relative inline-block">
      {children}
    </span>
  )
}
