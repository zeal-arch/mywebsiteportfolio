// ThemeCloudToggle.tsx
// Public ThemeCloudToggle component - wraps the SVG scene in a native button
// and connects it to next-themes and Framer Motion context.

'use client'

import { useState, useEffect, useRef } from 'react'
import ReactDOM from 'react-dom'
import { useTheme } from 'next-themes'
import { LazyMotion, domAnimation, useReducedMotion } from 'framer-motion'
import { TOGGLE_SIZE } from './theme-toggle.constants'
import { CloudToggleSvg } from './CloudToggleSvg'
import type { ThemeCloudToggleProps, VisualState } from './theme-toggle.types'

export function ThemeCloudToggle({
  className = '',
  disableAmbientMotion = false,
}: ThemeCloudToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const isReducedMotion = useReducedMotion() ?? false

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === 'dark'

  const dimensions = TOGGLE_SIZE

  // Neutral state before mount defaults to 'day' to match static rendering.
  // Once mounted, it correctly aligns with next-themes' resolvedTheme.
  const visualState: VisualState = mounted ? (isDark ? 'night' : 'day') : 'day'

  if (!mounted) {
    return (
      <div
        style={{
          width: dimensions.width,
          height: dimensions.height,
          background: 'transparent',
        }}
        className={className}
      />
    )
  }

  const handleToggle = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  return (
    <LazyMotion features={domAnimation} strict>
    <button
      type="button"
      id="theme-cloud-toggle-btn"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={handleToggle}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        padding: 0,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        outline: 'none',
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        touchAction: 'manipulation',
      }}
      className={`focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 rounded-[60px] select-none ${className}`}
    >
      <ClosedShadowRoot>
        <CloudToggleSvg
          visualState={visualState}
          disableAmbientMotion={disableAmbientMotion}
          isReducedMotion={isReducedMotion}
        />
      </ClosedShadowRoot>
    </button>
    </LazyMotion>
  )
}

// Module-level cache: maps host element → its closed ShadowRoot.
// This survives React Strict Mode's effect cleanup + re-run cycle,
// because the host div element stays the same DOM node between runs.
const shadowRootCache = new WeakMap<HTMLDivElement, ShadowRoot>()

function ClosedShadowRoot({ children }: { children: React.ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null)
  // Use proper state (not a ref) so the portal renders correctly.
  const [portalTarget, setPortalTarget] = useState<ShadowRoot | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    // Reuse cached root (Strict Mode runs the effect twice on the same element).
    let root = shadowRootCache.get(host)
    if (!root) {
      root = host.attachShadow({ mode: 'closed' })
      shadowRootCache.set(host, root)
    }

    // Legitimate setState in effect: subscribing to an external DOM system.
    setPortalTarget(root)
    return () => setPortalTarget(null)
  }, [])

  return (
    <div ref={hostRef} style={{ display: 'contents', pointerEvents: 'none' }}>
      {portalTarget !== null && ReactDOM.createPortal(children, portalTarget as unknown as Element)}
    </div>
  )
}
