'use client'

import { m } from 'framer-motion'
import { IDS } from '../theme-toggle.constants'
import { shellDayVariants, shellNightVariants } from '../theme-toggle.motion'
import type { LayerProps } from '../theme-toggle.types'

export function CloudShellBaseLayer({ visualState }: LayerProps) {
  return (
    <g id={`${IDS.cloudShell}-base`}>
      <defs>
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
      <m.g
        variants={shellDayVariants}
        animate={visualState}
        initial={false}
        filter="url(#theme-shell-shadow)"
        style={{ willChange: 'opacity' }}
      >
        <use href={`#${IDS.cloudPath}`} fill="url(#theme-shell-gradient-day)" filter="url(#theme-shell-inner)" />
      </m.g>

      {/* ── Night Shell ── */}
      <m.g
        variants={shellNightVariants}
        animate={visualState}
        initial={false}
        filter="url(#theme-shell-shadow-night)"
        style={{ willChange: 'opacity' }}
      >
        <use href={`#${IDS.cloudPath}`} fill="url(#theme-shell-gradient-night)" filter="url(#theme-shell-inner-night)" />
      </m.g>
    </g>
  )
}

export function CloudShellRimLayer({ visualState }: LayerProps) {
  return (
    <g id={`${IDS.cloudShell}-rim`}>
      {/* ── Day Rim Borders ── */}
      <m.g
        variants={shellDayVariants}
        animate={visualState}
        initial={false}
        style={{ willChange: 'opacity' }}
      >
        {/* Uniform 10px inner border clipped to scene */}
        <use href={`#${IDS.cloudPath}`} fill="none" stroke="url(#theme-shell-gradient-day)" strokeWidth="20" clipPath={`url(#${IDS.cloudClip})`} filter="url(#theme-shell-inner)" />
      </m.g>

      {/* ── Night Rim Borders (Polished Metallic Chrome) ── */}
      <m.g
        variants={shellNightVariants}
        animate={visualState}
        initial={false}
        style={{ willChange: 'opacity' }}
      >
        {/* Uniform 10px inner border clipped to scene */}
        <use href={`#${IDS.cloudPath}`} fill="none" stroke="url(#theme-shell-gradient-night)" strokeWidth="20" clipPath={`url(#${IDS.cloudClip})`} filter="url(#theme-shell-inner-night)" />
      </m.g>
    </g>
  )
}
