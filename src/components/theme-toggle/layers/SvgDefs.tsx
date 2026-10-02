// layers/SvgDefs.tsx
// Shared <defs>: the cloud outline, the clip that confines the scene to it, and the few gradients
// that more than one layer needs. Every other gradient / filter lives next to the layer that uses it.
// Order matters: SvgDefs is rendered first, so if an id were ever defined twice this one would win.

import { IDS, CLOUD_PATH } from '../theme-toggle.constants'

export function SvgDefs() {
  return (
    <defs>

      {/* == Canonical cloud path =========================================== */}
      <path id={IDS.cloudPath} d={CLOUD_PATH} />

      {/* == Clip path -- clips inner scene to the cloud silhouette ============ */}
      <clipPath id={IDS.cloudClip}>
        <use href={`#${IDS.cloudPath}`} />
      </clipPath>

      {/* Lunar glow -- night: ambient moon halo centered at moon x=190, y=140 */}
      <radialGradient id="theme-lunar-glow" cx="190" cy="140" r="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFEBA8" stopOpacity="0.25" />
        <stop offset="45%" stopColor="#5B7E9C" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0" />
      </radialGradient>

      {/* Shell day -- warm ivory, top-down */}
      <linearGradient id={IDS.shellGradientDay} x1="300" y1="30" x2="300" y2="310" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.35" stopColor="#FCFAF7" />
        <stop offset="1" stopColor="#EDE6D8" />
      </linearGradient>

      {/* Shell night -- spec: #1A222C fill, top rgba(255,255,255,.10), bottom rgba(0,0,0,.35) */}
      <linearGradient id={IDS.shellGradientNight} x1="300" y1="20" x2="300" y2="320" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#2A3545" />
        <stop offset="0.25" stopColor="#1E2B38" />
        <stop offset="0.72" stopColor="#16202C" />
        <stop offset="1" stopColor="#0E151E" />
      </linearGradient>

      {/* Sun core -- highlight top-left */}
      <radialGradient id={IDS.sunCoreGradient} cx="38%" cy="32%" r="62%">
        <stop offset="0" stopColor="#FFF4C9" />
        <stop offset="0.42" stopColor="#FFD36A" />
        <stop offset="0.78" stopColor="#F3B847" />
        <stop offset="1" stopColor="#E8A030" />
      </radialGradient>

      {/* Sun glow -- soft, fades naturally */}
      <radialGradient id={IDS.sunGlowGradient} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#FFF7DD" stopOpacity="0.82" />
        <stop offset="0.45" stopColor="#FFE9A8" stopOpacity="0.38" />
        <stop offset="0.78" stopColor="#FFC477" stopOpacity="0.14" />
        <stop offset="1" stopColor="#FFC477" stopOpacity="0" />
      </radialGradient>

    </defs>
  )
}
