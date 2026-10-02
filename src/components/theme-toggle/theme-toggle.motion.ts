// theme-toggle.motion.ts
// All Framer Motion variant objects and easing curves.
// Define variants OUTSIDE render for stable references (no re-creation per frame).

import type { Variants, Transition } from 'framer-motion'

// ─── Easing Curves ────────────────────────────────────────────────────────────

const EASING = {
  premium: [0.22, 1, 0.36, 1] as const,
}

// ─── Shared transitions ───────────────────────────────────────────────────────


const themeTransition: Transition = { ease: EASING.premium, duration: 0.9 }

// ─── Sky ─────────────────────────────────────────────────────────────────────
// The sky rect opacity stays at 1; colors are handled by swapping two
// overlapping rects (day-rect / night-rect) with opacity cross-fade.

export const skyDayVariants: Variants = {
  day:    { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
  night:  { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
}

export const skyNightVariants: Variants = {
  day:    { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
  night:  { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
}

// ─── Sun ─────────────────────────────────────────────────────────────────────

export const sunVariants: Variants = {
  day:    { x: 0,  y: 0,  opacity: 1,    scale: 1,    transition: { ...themeTransition, delay: 0.46 } },
  night:  { x: 70, y: 86, opacity: 0,    scale: 0.92, transition: { ...themeTransition, delay: 0.12 } },
}

// ─── Moon ────────────────────────────────────────────────────────────────────

export const moonVariants: Variants = {
  day:    { y: 70, opacity: 0,    scale: 0.92, transition: { ...themeTransition, delay: 0.18 } },
  night:  { y: 0,  opacity: 1,    scale: 1,    transition: { ...themeTransition, delay: 0.36 } },
}

// ─── Stars ───────────────────────────────────────────────────────────────────

export const starsVariants: Variants = {
  day:   { opacity: 0, transition: { ...themeTransition, delay: 0.08 } },
  night: { opacity: 1, transition: { ...themeTransition, delay: 0.62 } },
}

// ─── Birds ───────────────────────────────────────────────────────────────────

export const birdsVariants: Variants = {
  day:   { opacity: 0.75, x: 0, transition: { ...themeTransition, delay: 0.65 } },
  night: { opacity: 0,    x: 8, transition: { ...themeTransition, delay: 0.08 } },
}

// ─── Particles ───────────────────────────────────────────────────────────────

export const particlesDayVariants: Variants = {
  day:   { opacity: 1, transition: themeTransition },
  night: { opacity: 0, transition: themeTransition },
}

export const particlesNightVariants: Variants = {
  day:   { opacity: 0, transition: themeTransition },
  night: { opacity: 1, transition: { ...themeTransition, delay: 0.62 } },
}

// ─── Shooting Star ───────────────────────────────────────────────────────────
// Keyed by the visual state: hidden by day, one streak across the sky when the theme turns to night.
// (Keyed by names the element is never animated to, the streak used to sit on the sky permanently.)

export const shootingStarVariants: Variants = {
  day: { opacity: 0, x: 0, y: 0 },
  night: {
    opacity: [0, 1, 1, 0],
    x: [-40, 0, 40, 80],
    y: [20, 0, -9, -18],
    transition: {
      duration: 0.55,
      ease: EASING.premium,
      times: [0, 0.2, 0.7, 1],
      delay: 0.76,
    },
  },
}

// ─── Shell fill cross-fade ────────────────────────────────────────────────────

export const shellDayVariants: Variants = {
  day:    { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
  night:  { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
}

export const shellNightVariants: Variants = {
  day:    { opacity: 0, transition: { ...themeTransition, delay: 0.04 } },
  night:  { opacity: 1, transition: { ...themeTransition, delay: 0.04 } },
}
