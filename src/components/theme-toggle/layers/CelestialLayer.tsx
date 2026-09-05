'use client'

import { motion } from 'framer-motion'
import { IDS } from '../theme-toggle.constants'
import { sunVariants, moonVariants } from '../theme-toggle.motion'
import type { LayerProps } from '../theme-toggle.types'

export function CelestialLayer({ visualState }: LayerProps) {
  return (
    <>
      <defs>
        {/* == Sun Definitions =========================================== */}
        <radialGradient
          id="theme-sun-core-gradient"
          cx="38%"
          cy="32%"
          r="68%"
        >
          <stop offset="0%" stopColor="#FFFCE7" />
          <stop offset="40%" stopColor="#FFE18A" />
          <stop offset="78%" stopColor="#FFD36A" />
          <stop offset="100%" stopColor="#F4B648" />
        </radialGradient>

        <radialGradient
          id="theme-sun-glow-gradient"
          cx="50%"
          cy="50%"
          r="50%"
        >
          <stop offset="0%" stopColor="#FFF6D2" stopOpacity={0.95} />
          <stop offset="45%" stopColor="#FFEAA7" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#FFEAA7" stopOpacity={0} />
        </radialGradient>

        <filter id="theme-sun-glow-filter-celestial" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>

        <filter id="theme-sun-core-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#F3B847" floodOpacity={0.35} />
        </filter>

        {/* == Moon Definitions =========================================== */}
        <radialGradient
          id="theme-moon-gradient-celestial"
          cx="40%"
          cy="30%"
          r="70%"
        >
          <stop offset="0%" stopColor="#FFFDF6" />
          <stop offset="45%" stopColor="#FFF1C9" />
          <stop offset="100%" stopColor="#E9C76A" />
        </radialGradient>

        <radialGradient
          id="theme-moon-glow-gradient-celestial"
          cx="50%"
          cy="50%"
          r="60%"
        >
          <stop offset="0%" stopColor="#FFF5D2" stopOpacity={0.42} />
          <stop offset="45%" stopColor="#FFE8AA" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#FFE8AA" stopOpacity={0} />
        </radialGradient>

        <filter id="theme-moon-glow-filter-celestial" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* ── Sun ── */}
      <motion.g
        id={IDS.sun}
        variants={sunVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'transform, opacity' }}
      >
        <g id="theme-sun-shapes" transform="translate(206, 136)">
          {/* Glow */}
          <circle
            id="theme-sun-glow-shapes"
            r="84"
            fill="url(#theme-sun-glow-gradient)"
            filter="url(#theme-sun-glow-filter-celestial)"
            opacity={0.95}
          />
          {/* Rays */}
          <g
            id="theme-sun-rays-shapes"
            stroke="#FFE08D"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity={0.58}
          >
            <line x1="0" y1="-46" x2="0" y2="-60" />
            <line x1="0" y1="46" x2="0" y2="60" />
            <line x1="-46" y1="0" x2="-60" y2="0" />
            <line x1="46" y1="0" x2="60" y2="0" />
            <line x1="33" y1="33" x2="44" y2="44" />
            <line x1="-33" y1="-33" x2="-44" y2="-44" />
            <line x1="-33" y1="33" x2="-44" y2="44" />
            <line x1="33" y1="-33" x2="44" y2="-44" />
            <line x1="17" y1="-43" x2="22" y2="-54" />
            <line x1="-17" y1="-43" x2="-22" y2="-54" />
            <line x1="17" y1="43" x2="22" y2="54" />
            <line x1="-17" y1="43" x2="-22" y2="54" />
            <line x1="43" y1="17" x2="54" y2="22" />
            <line x1="-43" y1="17" x2="-54" y2="22" />
            <line x1="43" y1="-17" x2="54" y2="-22" />
            <line x1="-43" y1="-17" x2="-54" y2="-22" />
          </g>
          {/* Sun Core */}
          <g id="theme-sun-core-shapes" filter="url(#theme-sun-core-shadow)">
            <circle r="35" fill="url(#theme-sun-core-gradient)" />
            <circle r="35" fill="none" stroke="#FFF5D8" strokeWidth={1} opacity={0.55} />
            <ellipse cx="-10" cy="-12" rx="12" ry="8" fill="#FFFFFF" opacity={0.32} transform="rotate(-25)" />
            <ellipse cx="-16" cy="-18" rx="5" ry="3" fill="#FFFFFF" opacity={0.55} transform="rotate(-25)" />
            <circle r="16" fill="#FFF7CC" opacity={0.20} />
          </g>
        </g>
      </motion.g>

      {/* ── Moon ── */}
      <motion.g
        id={IDS.moon}
        variants={moonVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'transform, opacity' }}
      >
        <g id="theme-moon-shapes" transform="translate(190, 140)">
          {/* Glow */}
          <circle
            cx="0"
            cy="0"
            r="62"
            fill="url(#theme-moon-glow-gradient-celestial)"
            filter="url(#theme-moon-glow-filter-celestial)"
            opacity={0.6}
          />
          {/* External Moon WebP */}
          <g transform="scale(0.13) translate(-600, -500)">
            <image href="/theme-toggle/moon.webp" width="1536" height="1024" />
          </g>
        </g>
      </motion.g>
    </>
  )
}
