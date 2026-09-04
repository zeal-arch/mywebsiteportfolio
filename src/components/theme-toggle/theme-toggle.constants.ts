// theme-toggle.constants.ts
// All stable constants: path data, IDs, color tokens, timing, and sizes.
// Nothing in here should depend on React state or theme hooks.

import type { VisualState, ToggleSize } from './theme-toggle.types'

// --- Geometry ----------------------------------------------------------------

export const VIEWBOX = '0 0 600 360'

/** Canonical cloud outline path -- shared by clip, mask, shell fill, and stroke. */
export const CLOUD_PATH =
  'M126 302C72 302 32 262 32 208C32 159 66 120 114 110C118 67 154 34 198 34C225 34 250 44 269 62C293 26 337 12 381 22C431 34 468 72 480 120C529 122 566 159 566 208C566 262 524 302 470 302H126Z'


// --- Stable IDs --------------------------------------------------------------

export const IDS = {
  svg:                        'theme-cloud-toggle-svg',
  cloudPath:                  'theme-cloud-path',
  cloudClip:                  'theme-cloud-clip',
  cloudMask:                  'theme-cloud-mask',
  scene:                      'theme-scene',
  // Sky
  sky:                        'theme-sky',
  skyRect:                    'theme-sky-rect',
  skyGradient:                'theme-sky-gradient',
  skyStopTop:                 'theme-sky-stop-top',
  skyStopMid:                 'theme-sky-stop-mid',
  skyStopBottom:              'theme-sky-stop-bottom',
  // Celestial
  sun:                        'theme-sun',
  sunGlow:                    'theme-sun-glow',
  sunCore:                    'theme-sun-core',
  sunRays:                    'theme-sun-rays',
  moon:                       'theme-moon',
  moonGlow:                   'theme-moon-glow',
  moonCore:                   'theme-moon-core',
  moonDetail:                 'theme-moon-detail',
  // Clouds
  backClouds:                 'theme-back-clouds',
  midClouds:                  'theme-cloud-mid',
  floatingClouds:             'theme-floating-clouds',
  frontClouds:                'theme-front-clouds',
  // Atmosphere / light layers
  atmosphereLight:            'theme-atmosphere-light',
  ambientLight:               'theme-ambient-light',
  ambientMoonlight:           'theme-ambient-moonlight',
  atmosphericFog:             'theme-atmospheric-fog',
  // Glass + Shell
  innerShadow:                'theme-inner-shadow',
  edgeHighlight:              'theme-edge-highlight',
  glassOverlay:               'theme-glass-overlay',
  glassHighlightMain:         'theme-glass-highlight-main',
  glassHighlightEdge:         'theme-glass-highlight-edge',
  cloudShell:                 'theme-cloud-shell',
  cloudShellShadow:           'theme-cloud-shell-shadow',
  cloudShellFill:             'theme-cloud-shell-fill',
  cloudShellInnerRim:         'theme-cloud-shell-inner-rim',
  cloudShellStroke:           'theme-cloud-shell-stroke',
  // Atmosphere actors
  birds:                      'theme-birds',
  bird1:                      'theme-bird-1',
  bird2:                      'theme-bird-2',
  bird3:                      'theme-bird-3',
  particles:                  'theme-particles',
  particlesDay:               'theme-particles-day',
  particlesNight:             'theme-particles-night',
  stars:                      'theme-stars',
  starDots:                   'theme-star-dots',
  starSparkles:               'theme-star-sparkles',
  starAccents:                'theme-star-accents',
  shootingStar:               'theme-shooting-star',
  shootingStarTail:           'theme-shooting-star-tail',
  shootingStarHead:           'theme-shooting-star-head',
  // Gradients -- sky
  skyGradientDay:             'theme-sky-gradient-day',
  skyGradientNight:           'theme-sky-gradient-night',
  atmosphereLightGradient:    'theme-atmosphere-light-gradient',
  ambientLightGradient:       'theme-ambient-light-gradient',
  ambientMoonlightGradient:   'theme-ambient-moonlight-gradient',
  atmosphericFogGradient:     'theme-atmospheric-fog-gradient',
  // Gradients -- shell
  shellGradientDay:           'theme-shell-gradient-day',
  shellGradientNight:         'theme-shell-gradient-night',
  shellRimHighlight:          'theme-shell-rim-highlight',
  // Gradients -- celestial
  sunCoreGradient:            'theme-sun-core-gradient',
  sunGlowGradient:            'theme-sun-glow-gradient',
  moonGradient:               'theme-moon-gradient',
  moonGlowGradient:           'theme-moon-glow-gradient',
  moonlightHighlightGradient: 'theme-moonlight-highlight-gradient',
  // Gradients -- clouds
  midCloudGradientDay:        'theme-mid-cloud-gradient-day',
  midCloudGradientNight:      'theme-mid-cloud-gradient-night',
  frontCloudGradientDay:      'theme-front-cloud-gradient-day',
  frontCloudGradientNight:    'theme-front-cloud-gradient-night',
  backCloudGradientDay:       'theme-back-cloud-gradient-day',
  backCloudGradientNight:     'theme-back-cloud-gradient-night',
  smallCloudGradient:         'theme-small-cloud-gradient',
  nightCloudMoonHighlight:    'theme-night-cloud-moon-highlight',
  // Gradients -- glass / inner shadow
  glassGradientDay:           'theme-glass-gradient-day',
  glassGradientNight:         'theme-glass-gradient-night',
  glassStopHighlight:         'theme-glass-stop-highlight',
  nightInnerShadowGradient:   'theme-night-inner-shadow-gradient',
  // Gradients -- stars / shooting star
  shootingStarTailGradient:   'theme-shooting-star-tail-gradient',
  starAccentGradient:         'theme-star-accent-gradient',
  // Masks
  moonCrescentMask:           'theme-moon-crescent-mask',
  // Filters
  shellDropShadow:            'theme-shell-drop-shadow',
  nightShellDropShadow:       'theme-night-shell-drop-shadow',
  shellInnerSoftness:         'theme-shell-inner-softness',
  nightInnerShadowFilter:     'theme-night-inner-shadow-filter',
  sunCoreGlow:                'theme-sun-core-glow',
  moonGlowFilter:             'theme-moon-glow-filter',
  moonlightGlowFilter:        'theme-moonlight-glow-filter',
  shootingStarHeadGlow:       'theme-shooting-star-head-glow',
  distantCloudBlur:           'theme-distant-cloud-blur',
  midCloudBlur:               'theme-mid-cloud-blur',
  cloudSoftShadow:            'theme-cloud-soft-shadow',
  floatingCloudSoftness:      'theme-floating-cloud-softness',
  glassEdgeBlur:              'theme-glass-edge-blur',
  cloudGooMerge:              'theme-cloud-goo-merge',
} as const

// --- Sizes -------------------------------------------------------------------

export const SIZES: Record<ToggleSize, { width: number; height: number }> = {
  compact: { width: 140, height: 84  },
  default: { width: 220, height: 132 },
  hero:    { width: 400, height: 240 },
}
