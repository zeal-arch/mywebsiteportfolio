// CloudToggleSvg.tsx
// Inline SVG composition — assembles all layers in documented z-order.
// Receives visualState and options from ThemeCloudToggle.

'use client'

import { IDS, VIEWBOX } from './theme-toggle.constants'
import { SvgDefs } from './layers/SvgDefs'
import { SkyLayer } from './layers/SkyLayer'
import {
  FloatingCloudsLayer,
  FrontCloudsLayer,
} from './layers/CloudLayers'
import { CelestialLayer } from './layers/CelestialLayer'
import { AtmosphereLayer } from './layers/AtmosphereLayer'
import {
  CloudShellBaseLayer,
  CloudShellRimLayer,
} from './layers/CloudShellLayer'
import type { CloudToggleSvgProps } from './theme-toggle.types'

export function CloudToggleSvg({
  visualState,
  disableAmbientMotion,
  isReducedMotion,
}: CloudToggleSvgProps) {
  return (
    <svg
      id={IDS.svg}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={VIEWBOX}
      aria-hidden="true"
      focusable="false"
      width="100%"
      height="100%"
      style={{ display: 'block', overflow: 'visible', userSelect: 'none', WebkitUserSelect: 'none', pointerEvents: 'none' }}
    >
      {/* ── Defs: clip, mask, gradients, filters ─────────────────── */}
      <SvgDefs />

      {/* ── Cloud Shell Base (solid fills + drop shadows) ────────────── */}
      <CloudShellBaseLayer visualState={visualState} />

      {/* ── Inner scene — clipped to cloud silhouette ─────────────── */}
      <g id={IDS.scene} clipPath={`url(#${IDS.cloudClip})`}>

        {/* z=0  Sky (incl. ambient light / ambient moonlight / fog) */}
        <SkyLayer visualState={visualState} />

        {/* z=40 Floating clouds */}
        <FloatingCloudsLayer
          visualState={visualState}
          disableAmbientMotion={disableAmbientMotion || isReducedMotion}
        />

        {/* z=20/30 Celestial (sun + moon) */}
        <CelestialLayer
          visualState={visualState}
        />

        {/* z=50/60 Atmosphere (birds, particles, stars, shooting star) */}
        <AtmosphereLayer
          visualState={visualState}
        />

        {/* z=70 Front clouds */}
        <FrontCloudsLayer visualState={visualState} />

      </g>

      {/* ── Cloud shell rim — topmost visual layer (stroke + reflections only) ── */}
      <CloudShellRimLayer visualState={visualState} />

    </svg>
  )
}
