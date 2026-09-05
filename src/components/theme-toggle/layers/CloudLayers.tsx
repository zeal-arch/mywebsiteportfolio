'use client'

import { motion } from 'framer-motion'
import { IDS } from '../theme-toggle.constants'
import { frontCloudVariants } from '../theme-toggle.motion'
import type { LayerProps, AmbientLayerProps } from '../theme-toggle.types'

const AMBIENT_DRIFT = {
  x: [0, 4, 0, -4, 0],
  transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const },
}

// Animate CSS filters to tint the static white PNG clouds into dark blue nighttime clouds
const cloudTintVariants = {
  day: { filter: 'brightness(1) sepia(0) hue-rotate(0deg) saturate(1)', transition: { duration: 0.9 } },
  sunset: { filter: 'brightness(0.8) sepia(0.3) hue-rotate(-10deg) saturate(1.2)', transition: { duration: 0.9 } },
  night: { filter: 'brightness(0.4) sepia(0.4) hue-rotate(180deg) saturate(3)', transition: { duration: 0.9 } },
}

export function FloatingCloudsLayer({ disableAmbientMotion, visualState }: AmbientLayerProps) {
  return (
    <g id={IDS.floatingClouds}>
      <defs>
        <linearGradient id="theme-cloud-grad" x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="100%" stopColor="#D0E5F5" stopOpacity={0.9} />
        </linearGradient>

        <g id="cloud-shape-1" fill="url(#theme-cloud-grad)">
          <rect x="0" y="20" width="80" height="20" rx="10" />
          <circle cx="20" cy="20" r="14" />
          <circle cx="42" cy="12" r="20" />
          <circle cx="64" cy="22" r="12" />
        </g>

        <g id="cloud-shape-2" fill="url(#theme-cloud-grad)">
          <rect x="0" y="15" width="50" height="12" rx="6" />
          <circle cx="12" cy="15" r="9" />
          <circle cx="26" cy="10" r="12" />
          <circle cx="40" cy="16" r="7" />
        </g>
      </defs>
      <motion.g
        variants={cloudTintVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'filter' }}
      >
        <motion.g opacity={0.86} animate={disableAmbientMotion ? {} : AMBIENT_DRIFT}>
          <g id="theme-floating-clouds-inner" opacity={0.95} transform="translate(0, 30) scale(0.59347)">
            {/* Far Left Cloud */}
            <g transform="translate(140, 190) scale(1.0)">
              <use href="#cloud-shape-2" />
            </g>

            {/* Left Cloud */}
            <g transform="translate(240, 130) scale(1.1)">
              <use href="#cloud-shape-2" />
            </g>

            {/* Middle Left Cloud */}
            <g transform="translate(320, 160) scale(1.4)">
              <use href="#cloud-shape-1" />
            </g>

            {/* Center Cloud (Smaller) */}
            <g transform="translate(460, 210) scale(1.2)">
              <use href="#cloud-shape-2" />
            </g>

            {/* Right Cloud */}
            <g transform="translate(560, 150) scale(1.3)">
              <use href="#cloud-shape-1" />
            </g>

            {/* Far Right Cloud */}
            <g transform="translate(680, 170) scale(1.2)">
              <use href="#cloud-shape-2" />
            </g>

            {/* Extreme Far Right Cloud */}
            <g transform="translate(780, 220) scale(0.9)">
              <use href="#cloud-shape-2" />
            </g>
          </g>
        </motion.g>
      </motion.g>
    </g>
  )
}

export function FrontCloudsLayer({ visualState }: LayerProps) {
  return (
    <motion.g
      id={IDS.frontClouds}
      variants={frontCloudVariants}
      initial="idle"
    >
      <motion.g
        variants={cloudTintVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'filter' }}
      >
        <g transform="translate(0, 41.11) scale(0.14245)">
          <image href="/theme-toggle/04-front-clouds.webp" x="0" y="700" width="4212" height="1328" />
        </g>
      </motion.g>
    </motion.g>
  )
}

