// theme-toggle.types.ts
// Prop and state types for the ThemeCloudToggle component system.

export type VisualState = 'day' | 'sunset' | 'night'
export type ToggleSize = 'compact' | 'default' | 'hero'

export interface ThemeCloudToggleProps {
  /** Controls CSS dimensions and detail density. */
  size?: ToggleSize
  /** Allows placement styling from the parent. */
  className?: string
  /** Pauses ambient cloud/particle loops for dense UI contexts. */
  disableAmbientMotion?: boolean
  /** Optional integration hook called after setTheme. */
  onThemeToggle?: (nextTheme: 'light' | 'dark') => void
}

export interface CloudToggleSvgProps {
  visualState: VisualState
  size: ToggleSize
  disableAmbientMotion: boolean
  isReducedMotion: boolean
}

export interface LayerProps {
  visualState: VisualState
}


export interface AmbientLayerProps {
  disableAmbientMotion: boolean
  visualState: VisualState
}
