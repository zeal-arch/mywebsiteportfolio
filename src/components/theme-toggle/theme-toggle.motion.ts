// theme-toggle.motion.ts
// All Framer Motion variant objects and easing curves.
// Define variants OUTSIDE render for stable references (no re-creation per frame).

import type { Variants, Transition } from 'framer-motion'

// ─── Easing Curves ────────────────────────────────────────────────────────────

const EASING = {
  premium: [0.22, 1, 0.36, 1] as const,
  soft:    [0.33, 1, 0.68, 1] as const,
  press:   [0.2,  0, 0,    1] as const,
  twinkle: [0.45, 0, 0.55, 1] as const,
}

// ─── Shared transitions ───────────────────────────────────────────────────────


const tapTransition:   Transition = { ease: EASING.press, duration: 0.1 }
const themeTransition: Transition = { ease: EASING.premium, duration: 0.9 }

// ─── Button / Wrapper ─────────────────────────────────────────────────────────

export const buttonVariants: Variants = {
  idle:  { scale: 1 },
  tap:   { scale: 0.98, transition: tapTransition },
}

// ─── Cloud Shell ─────────────────────────────────────────────────────────────

export const shellVariants: Variants = {
  idle:  { y: 0 },
  tap:   { y: 1,  transition: tapTransition },
}



// ─── Sky ─────────────────────────────────────────────────────────────────────
// The sky rect opacity stays at 1; colors are handled by swapping two
// overlapping rects (day-rect / night-rect) with opacity cross-fade.

export const skyDayVariants: Variants = {
  day:    { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
  sunset: { opacity: 0.5 },
  night:  { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
}

export const skyNightVariants: Variants = {
  day:    { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
  sunset: { opacity: 0.5 },
  night:  { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
}

// ─── Sun ─────────────────────────────────────────────────────────────────────

export const sunVariants: Variants = {
  day:    { x: 0,  y: 0,  opacity: 1,    scale: 1,    transition: { ...themeTransition, delay: 0.46 } },
  sunset: { x: 24, y: 34, opacity: 0.85, scale: 1.04, transition: themeTransition },
  night:  { x: 70, y: 86, opacity: 0,    scale: 0.92, transition: { ...themeTransition, delay: 0.12 } },
}

// ─── Moon ────────────────────────────────────────────────────────────────────

export const moonVariants: Variants = {
  day:    { y: 70, opacity: 0,    scale: 0.92, transition: { ...themeTransition, delay: 0.18 } },
  sunset: { y: 34, opacity: 0.35, scale: 0.96, transition: themeTransition },
  night:  { y: 0,  opacity: 1,    scale: 1,    transition: { ...themeTransition, delay: 0.36 } },
}

// ─── Stars ───────────────────────────────────────────────────────────────────

export const starsVariants: Variants = {
  day:   { opacity: 0, transition: { ...themeTransition, delay: 0.08 } },
  sunset:{ opacity: 0 },
  night: { opacity: 1, transition: { ...themeTransition, delay: 0.62 } },
}

// ─── Birds ───────────────────────────────────────────────────────────────────

export const birdsVariants: Variants = {
  day:   { opacity: 0.75, x: 0, transition: { ...themeTransition, delay: 0.65 } },
  sunset:{ opacity: 0.3,  x: 4 },
  night: { opacity: 0,    x: 8, transition: { ...themeTransition, delay: 0.08 } },
}

// ─── Particles ───────────────────────────────────────────────────────────────

export const particlesDayVariants: Variants = {
  day:   { opacity: 1, transition: themeTransition },
  sunset:{ opacity: 0.5 },
  night: { opacity: 0, transition: themeTransition },
}

export const particlesNightVariants: Variants = {
  day:   { opacity: 0, transition: themeTransition },
  sunset:{ opacity: 0.3 },
  night: { opacity: 1, transition: { ...themeTransition, delay: 0.62 } },
}

// ─── Shooting Star ───────────────────────────────────────────────────────────

export const shootingStarVariants: Variants = {
  idle: { opacity: 0, x: 0,   y: 0 },
  pass: {
    opacity: [0, 1, 1, 0],
    x: [-40, 0,  80],
    y: [ 20, 0, -18],
    transition: {
      duration: 0.55,
      ease: EASING.premium,
      times: [0, 0.2, 0.7, 1],
      delay: 0.76,
    },
  },
}

// ─── Front Clouds ────────────────────────────────────────────────────────────

export const frontCloudVariants: Variants = {
  idle:  { x: 0 },
}

// ─── Shell fill cross-fade ────────────────────────────────────────────────────

export const shellDayVariants: Variants = {
  day:    { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
  sunset: { opacity: 0.5 },
  night:  { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
}

export const shellNightVariants: Variants = {
  day:    { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
  sunset: { opacity: 0.5 },
  night:  { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
}
