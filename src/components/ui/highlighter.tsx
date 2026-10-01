"use client"

import { useEffect, useRef, useState } from "react"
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
  isView?: boolean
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
  isView = false,
}: HighlighterProps) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const [isInView, setIsInView] = useState(false)

  // Only watch the viewport when asked to (isView): a native IntersectionObserver, fired once.
  useEffect(() => {
    const element = elementRef.current
    if (!isView || !element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: "-10%" },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [isView])

  // If isView is false, always show. If isView is true, wait for inView
  const shouldShow = !isView || isInView

  useEffect(() => {
    const element = elementRef.current
    if (!shouldShow || !element) return

    let cancelled = false
    let annotation: RoughAnnotation | null = null
    let resizeObserver: ResizeObserver | null = null
    let rafId: number | null = null

    const handleResize = () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        if (annotation) {
          annotation.hide()
          annotation.show()
        }
      })
    }

    // The drawing library is fetched after hydration: it is decoration, not page content.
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

      resizeObserver = new ResizeObserver(handleResize)
      resizeObserver.observe(element)
      window.addEventListener("resize", handleResize, { passive: true })
    })

    return () => {
      cancelled = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      if (annotation) annotation.remove()
      if (resizeObserver) resizeObserver.disconnect()
      window.removeEventListener("resize", handleResize)
    }
  }, [
    shouldShow,
    action,
    color,
    strokeWidth,
    animationDuration,
    iterations,
    padding,
    multiline,
  ])

  return (
    <span ref={elementRef} className="relative inline-block bg-transparent">
      {children}
    </span>
  )
}
