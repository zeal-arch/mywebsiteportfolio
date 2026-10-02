// theme-toggle.types.ts
// Prop and state types for the ThemeCloudToggle component system.

export type VisualState = 'day' | 'night'

export interface ThemeCloudToggleProps {
  /** Allows placement styling from the parent. */
  className?: string
  /** Pauses ambient cloud/particle loops for dense UI contexts. */
  disableAmbientMotion?: boolean
}

export interface CloudToggleSvgProps {
  visualState: VisualState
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
