// theme-toggle.constants.ts
// All stable constants: path data, IDs, color tokens, timing, and sizes.
// Nothing in here should depend on React state or theme hooks.

// --- Geometry ----------------------------------------------------------------

export const VIEWBOX = '0 0 600 360'

/** Canonical cloud outline path -- shared by clip, mask, shell fill, and stroke. */
export const CLOUD_PATH =
  'M126 302C72 302 32 262 32 208C32 159 66 120 114 110C118 67 154 34 198 34C225 34 250 44 269 62C293 26 337 12 381 22C431 34 468 72 480 120C529 122 566 159 566 208C566 262 524 302 470 302H126Z'


// --- Stable IDs --------------------------------------------------------------

export const IDS = {
  svg: 'theme-cloud-toggle-svg',
  cloudPath: 'theme-cloud-path',
  cloudClip: 'theme-cloud-clip',
  scene: 'theme-scene',
  // Sky
  sky: 'theme-sky',
  // Celestial
  sun: 'theme-sun',
  moon: 'theme-moon',
  // Clouds
  floatingClouds: 'theme-floating-clouds',
  frontClouds: 'theme-front-clouds',
  // Glass + Shell
  cloudShell: 'theme-cloud-shell',
  // Atmosphere actors
  birds: 'theme-birds',
  particles: 'theme-particles',
  stars: 'theme-stars',
  shootingStar: 'theme-shooting-star',
  // Gradients -- shell
  shellGradientDay: 'theme-shell-gradient-day',
  shellGradientNight: 'theme-shell-gradient-night',
  // Gradients -- celestial
  sunCoreGradient: 'theme-sun-core-gradient',
  sunGlowGradient: 'theme-sun-glow-gradient',
} as const

// --- Size --------------------------------------------------------------------

export const TOGGLE_SIZE = { width: 140, height: 84 }
