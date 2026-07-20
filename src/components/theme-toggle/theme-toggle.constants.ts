// theme-toggle.constants.ts
// All stable constants: path data, IDs, color tokens, timing, and sizes.
// Nothing in here should depend on React state or theme hooks.

import type { VisualState, ToggleSize } from './theme-toggle.types'

// --- Geometry ----------------------------------------------------------------

export const VIEWBOX = '0 0 600 360'

/** Canonical cloud outline path -- shared by clip, mask, shell fill, and stroke. */
export const CLOUD_PATH =
  'M126 302C72 302 32 262 32 208C32 159 66 120 114 110C118 67 154 34 198 34C225 34 250 44 269 62C293 26 337 12 381 22C431 34 468 72 480 120C529 122 566 159 566 208C566 262 524 302 470 302H126Z'


/**
 * The shell (frame) and the inner scene (glass) BOTH use CLOUD_PATH, but the
 * inner scene must be drawn slightly smaller so the shell fill shows through
 * as a visible border -- otherwise the glass completely covers the frame and
 * the toggle looks flat (no dimensional rim, unlike a real glossy/ceramic
 * cloud dish). This transform insets the clip/mask ~10% toward the path's
 * approximate centroid (314, 158).
 */
export const CLOUD_INNER_TRANSFORM = 'translate(314 158) scale(0.9) translate(-314 -158)'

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

// --- Color Tokens ------------------------------------------------------------

export const COLORS: Record<VisualState, {
  skyTop: string; skyMid: string; skyBottom: string
  shellFill: string; shellStroke: string
}> = {
  day: {
    skyTop:      '#4C7295',
    skyMid:      '#74A5CC',
    skyBottom:   '#EDF7FC',
    shellFill:   '#FCFAF7',
    shellStroke: '#EFE4D2',
  },
  sunset: {
    skyTop:      '#8B6F95',
    skyMid:      '#D49A7A',
    skyBottom:   '#F4C78D',
    shellFill:   '#F7E9D1',
    shellStroke: '#F1C98C',
  },
  night: {
    skyTop:      '#0C1624',
    skyMid:      '#13263A',
    skyBottom:   '#304A67',
    shellFill:   '#1A222C',
    shellStroke: '#2A3342',
  },
}

// --- Transition Timing -------------------------------------------------------

export const TIMING = {
  // Light to Night
  skyWarms:        0.04,
  sunBegins:       0.12,
  cloudsTint:      0.22,
  midCloudsTint:   0.26,  // just after cloudsTint -- mid-depth follows back/front
  moonRise:        0.36,
  ambientMoonlight:0.36,  // moonlight glow arrives together with the moon
  skyDeepens:      0.48,
  atmosphericFog:  0.42,  // settles in after moonrise, before sky fully deepens
  starsAppear:     0.62,
  shootingPass:    0.76,
  // Night to Light
  starsFade:       0.08,
  moonDescends:    0.18,
  dawnWarmth:      0.28,
  sunRises:        0.46,
  birdsReturn:     0.65,
} as const

// --- Sizes -------------------------------------------------------------------

export const SIZES: Record<ToggleSize, { width: number; height: number }> = {
  compact: { width: 140, height: 84  },
  default: { width: 220, height: 132 },
  hero:    { width: 400, height: 240 },
}

// --- Particle positions (deterministic) --------------------------------------

export const DAY_PARTICLES = [
  { cx:  88, cy:  68, r: 1.2 },
  { cx: 116, cy:  48, r: 1.8 },
  { cx: 142, cy:  88, r: 1.0 },
  { cx: 168, cy:  58, r: 1.5 },
  { cx: 194, cy:  82, r: 2.0 },
  { cx: 216, cy:  44, r: 1.2 },
  { cx: 248, cy:  96, r: 1.6 },
  { cx: 274, cy:  62, r: 1.0 },
  { cx: 302, cy:  78, r: 1.8 },
  { cx: 328, cy:  52, r: 1.3 },
  { cx: 356, cy:  90, r: 1.5 },
  { cx: 382, cy:  66, r: 2.0 },
  { cx: 408, cy:  46, r: 1.1 },
  { cx: 434, cy:  84, r: 1.7 },
  { cx: 458, cy:  58, r: 1.3 },
  { cx: 484, cy:  72, r: 1.9 },
  { cx: 510, cy:  44, r: 1.0 },
  { cx: 128, cy: 112, r: 1.4 },
  { cx: 232, cy: 118, r: 1.6 },
  { cx: 316, cy: 108, r: 1.2 },
  { cx: 396, cy: 116, r: 1.8 },
  { cx: 474, cy: 104, r: 1.4 },
  { cx:  96, cy: 130, r: 1.0 },
  { cx: 280, cy: 126, r: 1.5 },
  { cx: 448, cy: 128, r: 1.2 },
]

export const NIGHT_PARTICLES = [
  { cx: 128, cy:  64, r: 1.0 },
  { cx: 168, cy:  92, r: 0.8 },
  { cx: 214, cy:  48, r: 1.2 },
  { cx: 256, cy:  78, r: 0.9 },
  { cx: 306, cy:  58, r: 1.0 },
  { cx: 348, cy:  98, r: 0.8 },
  { cx: 388, cy:  66, r: 1.1 },
  { cx: 432, cy:  88, r: 0.9 },
  { cx: 466, cy:  54, r: 1.0 },
  { cx: 514, cy:  80, r: 0.8 },
  { cx:  96, cy:  52, r: 0.7 },
  { cx: 340, cy:  44, r: 0.9 },
  { cx: 492, cy: 110, r: 0.8 },
]

// 30 stars in 3 tiers: tiny (1px), medium (1.5px), accent (2.5px)
export const STAR_DOTS = [
  // Tiny stars
  { cx:  78, cy:  42, r: 1.0 },
  { cx: 136, cy:  58, r: 1.0 },
  { cx: 172, cy:  34, r: 1.0 },
  { cx: 218, cy:  64, r: 1.0 },
  { cx: 258, cy:  44, r: 1.0 },
  { cx: 298, cy:  72, r: 1.0 },
  { cx: 340, cy:  36, r: 1.0 },
  { cx: 384, cy:  58, r: 1.0 },
  { cx: 424, cy:  80, r: 1.0 },
  { cx: 468, cy:  42, r: 1.0 },
  { cx: 512, cy:  68, r: 1.0 },
  { cx: 548, cy:  30, r: 1.0 },
  // Medium stars
  { cx:  92, cy:  76, r: 1.5 },
  { cx: 154, cy:  94, r: 1.5 },
  { cx: 208, cy:  38, r: 1.5 },
  { cx: 254, cy:  88, r: 1.5 },
  { cx: 322, cy:  56, r: 1.5 },
  { cx: 366, cy:  78, r: 1.5 },
  { cx: 418, cy:  52, r: 1.5 },
  { cx: 486, cy:  96, r: 1.5 },
  { cx: 536, cy:  62, r: 1.5 },
  // Accent stars
  { cx: 116, cy:  50, r: 2.0 },
  { cx: 234, cy:  68, r: 2.0 },
  { cx: 352, cy:  46, r: 2.0 },
  { cx: 452, cy:  74, r: 2.0 },
  { cx: 558, cy:  88, r: 2.0 },
  // Bright accents with glow (used for sparkle nodes)
  { cx: 184, cy: 118, r: 1.8 },
  { cx: 402, cy:  64, r: 1.8 },
  { cx: 512, cy: 118, r: 1.8 },
  { cx: 286, cy:  54, r: 1.6 },
]
