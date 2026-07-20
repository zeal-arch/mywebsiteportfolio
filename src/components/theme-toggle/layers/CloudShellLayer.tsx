'use client'

import { motion } from 'framer-motion'
import { IDS } from '../theme-toggle.constants'
import { shellDayVariants, shellNightVariants, shellVariants } from '../theme-toggle.motion'
import type { LayerProps } from '../theme-toggle.types'

export function CloudShellBaseLayer({ visualState }: LayerProps) {
  return (
    <motion.g
      id={`${IDS.cloudShell}-base`}
      variants={shellVariants}
      initial="idle"
    >
      <defs>
        <linearGradient id="theme-shell-bevel" x1="300" y1="34" x2="300" y2="302" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity=".72" />
          <stop offset="58%" stopColor="#F7F3ED" stopOpacity=".38" />
          <stop offset="100%" stopColor="#D8C8B3" stopOpacity=".58" />
        </linearGradient>
        <linearGradient id="theme-shell-rim" x1="120" y1="20" x2="470" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".95" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity=".72" />
          <stop offset="65%" stopColor="#FFFFFF" stopOpacity=".18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="theme-shell-edge" x1="96" y1="18" x2="520" y2="314" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="40%" stopColor="#F8F3EA" />
          <stop offset="100%" stopColor="#DCCFBD" />
        </linearGradient>
        <linearGradient id="theme-glass-reflection" x1="164" y1="26" x2="344" y2="178" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".55" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity=".18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="theme-glass-small" x1="252" y1="52" x2="394" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".26" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="theme-shell-shadow" x="-40%" y="-40%" width="180%" height="220%" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="24" stdDeviation="24" floodColor="#6F5A42" floodOpacity=".22" />
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#FFFFFF" floodOpacity=".22" />
        </filter>
        <filter id="theme-shell-inner" x="-20%" y="-20%" width="140%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur" />
          <feOffset dy="5" result="offset" />
          <feComposite in="offset" in2="SourceAlpha" operator="out" result="inner" />
          <feFlood floodColor="#D9CDBE" floodOpacity=".55" result="shadow" />
          <feComposite in="shadow" in2="inner" operator="in" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode />
          </feMerge>
        </filter>
        <filter id="theme-shell-noise" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="8" result="noise" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="table" tableValues="0 .018" /></feComponentTransfer>
          <feBlend in="SourceGraphic" in2="noise" mode="soft-light" result="blend" />
          <feComposite in="blend" in2="SourceAlpha" operator="in" />
        </filter>

        <linearGradient id="theme-shell-gradient-day" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.3" stopColor="#FAF6EE" />
          <stop offset="0.7" stopColor="#E5DDD0" />
          <stop offset="1" stopColor="#EFECE6" />
        </linearGradient>

        <linearGradient id="theme-shell-gradient-night" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4A5C6D" />
          <stop offset="0.25" stopColor="#1D2633" />
          <stop offset="0.7" stopColor="#0B1017" />
          <stop offset="1" stopColor="#1E2836" />
        </linearGradient>

        <filter id="theme-shell-shadow-night" x="-40%" y="-40%" width="180%" height="220%" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="24" stdDeviation="24" floodColor="#000000" floodOpacity=".45" />
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000000" floodOpacity=".22" />
        </filter>

        <filter id="theme-shell-inner-night" x="-20%" y="-20%" width="140%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur" />
          <feOffset dy="5" result="offset" />
          <feComposite in="offset" in2="SourceAlpha" operator="out" result="inner" />
          <feFlood floodColor="#000000" floodOpacity=".45" result="shadow" />
          <feComposite in="shadow" in2="inner" operator="in" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode />
          </feMerge>
        </filter>
      </defs>

      {/* ── Day Shell ── */}
      <motion.g
        variants={shellDayVariants}
        animate={visualState}
        initial="day"
        filter="url(#theme-shell-shadow)"
        style={{ willChange: 'opacity' }}
      >
        <use href={`#${IDS.cloudPath}`} fill="url(#theme-shell-gradient-day)" filter="url(#theme-shell-inner)" />
        <use href={`#${IDS.cloudPath}`} fill="url(#theme-shell-gradient-day)" filter="url(#theme-shell-noise)" opacity=".18" />
      </motion.g>

      {/* ── Night Shell ── */}
      <motion.g
        variants={shellNightVariants}
        animate={visualState}
        initial="day"
        filter="url(#theme-shell-shadow-night)"
        style={{ willChange: 'opacity' }}
      >
        <use href={`#${IDS.cloudPath}`} fill="url(#theme-shell-gradient-night)" filter="url(#theme-shell-inner-night)" />
        <use href={`#${IDS.cloudPath}`} fill="url(#theme-shell-gradient-night)" filter="url(#theme-shell-noise)" opacity=".18" />
      </motion.g>
    </motion.g>
  )
}

export function CloudShellRimLayer({ visualState }: LayerProps) {
  return (
    <motion.g
      id={`${IDS.cloudShell}-rim`}
      variants={shellVariants}
      initial="idle"
    >
      {/* ── Day Rim Borders ── */}
      <motion.g
        variants={shellDayVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        {/* Uniform 10px inner border clipped to scene */}
        <use href={`#${IDS.cloudPath}`} fill="none" stroke="url(#theme-shell-gradient-day)" strokeWidth="20" clipPath={`url(#${IDS.cloudClip})`} filter="url(#theme-shell-inner)" />
      </motion.g>

      {/* ── Night Rim Borders (Polished Metallic Chrome) ── */}
      <motion.g
        variants={shellNightVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        {/* Uniform 10px inner border clipped to scene */}
        <use href={`#${IDS.cloudPath}`} fill="none" stroke="url(#theme-shell-gradient-night)" strokeWidth="20" clipPath={`url(#${IDS.cloudClip})`} filter="url(#theme-shell-inner-night)" />
      </motion.g>
    </motion.g>
  )
}
