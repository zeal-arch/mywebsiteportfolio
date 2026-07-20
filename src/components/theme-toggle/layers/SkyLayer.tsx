'use client'

import { motion } from 'framer-motion'
import { IDS } from '../theme-toggle.constants'
import { skyDayVariants, skyNightVariants } from '../theme-toggle.motion'
import type { LayerProps } from '../theme-toggle.types'

export function SkyLayer({ visualState }: LayerProps) {
  return (
    <g id={IDS.sky} clipPath={`url(#${IDS.cloudClip})`}>
      <defs>
        <linearGradient id="theme-sky-day" x1="300" y1="24" x2="300" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4C7295"/>
          <stop offset="22%" stopColor="#5F8EB6"/>
          <stop offset="48%" stopColor="#84B8D9"/>
          <stop offset="74%" stopColor="#B9DBED"/>
          <stop offset="100%" stopColor="#EDF7FC"/>
        </linearGradient>
        <linearGradient id="theme-sky-night" x1="300" y1="20" x2="300" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D1624"/>
          <stop offset="34%" stopColor="#15273D"/>
          <stop offset="72%" stopColor="#223A57"/>
          <stop offset="100%" stopColor="#35506D"/>
        </linearGradient>
        <radialGradient id="theme-morning-haze" cx="300" cy="330" r="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7DD" stopOpacity=".48"/>
          <stop offset="48%" stopColor="#FFF5DD" stopOpacity=".12"/>
          <stop offset="100%" stopColor="#FFF5DD" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="theme-atmosphere" cx="170" cy="112" r="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5D5" stopOpacity=".22"/>
          <stop offset="55%" stopColor="#FFF5D5" stopOpacity=".06"/>
          <stop offset="100%" stopColor="#FFF5D5" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="theme-horizon" x1="300" y1="236" x2="300" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0"/>
          <stop offset="100%" stopColor="#FFF8E8" stopOpacity=".28"/>
        </linearGradient>
        <linearGradient id="theme-haze-line" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0"/>
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity=".12"/>
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0"/>
        </linearGradient>
        <filter id="theme-sky-soften" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6"/>
        </filter>
      </defs>

      {/* ── Day Sky ── */}
      <motion.g
        id="theme-sky-day-group"
        variants={skyDayVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        <rect width="600" height="360" fill="url(#theme-sky-day)" />
        <rect width="600" height="360" fill="url(#theme-atmosphere)" opacity={0.9} />
        <rect width="600" height="360" fill="url(#theme-morning-haze)" opacity={0.75} />
        <rect y="214" width="600" height="146" fill="url(#theme-horizon)" />
        <rect x="86" y="126" width="418" height="5" rx="3" fill="url(#theme-haze-line)" opacity={0.35} filter="url(#theme-sky-soften)" />
        <rect x="142" y="168" width="324" height="4" rx="3" fill="url(#theme-haze-line)" opacity={0.24} filter="url(#theme-sky-soften)" />
        <rect x="108" y="204" width="388" height="5" rx="3" fill="url(#theme-haze-line)" opacity={0.18} filter="url(#theme-sky-soften)" />
      </motion.g>

      {/* ── Night Sky ── */}
      <motion.g
        id="theme-sky-night-group"
        variants={skyNightVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        <rect width="600" height="360" fill="url(#theme-sky-night)" />
        <rect width="600" height="360" fill="url(#theme-lunar-glow)" />
      </motion.g>
    </g>
  )
}
