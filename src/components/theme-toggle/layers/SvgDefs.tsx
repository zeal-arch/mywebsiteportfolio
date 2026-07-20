// layers/SvgDefs.tsx
// Consolidated <defs>: clip, mask, all gradients, all filters.
// Covers both light (day) and dark (night) theme specs v2.0.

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

      <mask id={IDS.cloudMask} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="360">
        <rect x="0" y="0" width="600" height="360" fill="black" />
        <use href={`#${IDS.cloudPath}`} fill="white" />
      </mask>

      {/* ================================================================== */}
      {/*  SKY GRADIENTS                                                     */}
      {/* ================================================================== */}

      {/* Sky day -- 4-stop atmospheric (spec: #4C7295 -> #74A5CC -> #C9E5F4 -> #EDF7FC) */}
      <linearGradient id={IDS.skyGradient + '-day'} x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#4C7295" />
        <stop offset="0.35" stopColor="#74A5CC" />
        <stop offset="0.72" stopColor="#C9E5F4" />
        <stop offset="1" stopColor="#EDF7FC" />
      </linearGradient>

      {/* Sky night -- 4-stop midnight (spec: #0C1624 -> #13263A -> #20364F -> #304A67) */}
      <linearGradient id={IDS.skyGradient + '-night'} x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#0C1624" />
        <stop offset="0.35" stopColor="#13263A" />
        <stop offset="0.68" stopColor="#20364F" />
        <stop offset="1" stopColor="#304A67" />
      </linearGradient>

      {/* ================================================================== */}
      {/*  LIGHT / ATMOSPHERE GRADIENTS                                      */}
      {/* ================================================================== */}

      {/* Atmospheric light -- day: soft sunlight bloom 10-20% opacity */}
      <linearGradient id={IDS.atmosphereLightGradient} x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" />
        <stop offset="0.38" stopColor="#FFF8EE" stopOpacity="0.07" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>

      {/* Ambient light -- day: warm unifying glow from upper-left */}
      <radialGradient id={IDS.ambientLightGradient} cx="30%" cy="35%" r="65%" gradientUnits="objectBoundingBox">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.22" />
        <stop offset="0.55" stopColor="#FFD36A" stopOpacity="0.08" />
        <stop offset="1" stopColor="#FFD36A" stopOpacity="0" />
      </radialGradient>

      {/* Ambient moonlight -- night: large cool radial from moon position, 12-18% opacity */}
      <radialGradient id={IDS.ambientMoonlightGradient} cx="33%" cy="31%" r="72%" gradientUnits="objectBoundingBox">
        <stop offset="0" stopColor="#FFF7D6" stopOpacity="0.18" />
        <stop offset="0.35" stopColor="#E8D9A8" stopOpacity="0.10" />
        <stop offset="0.68" stopColor="#B8C8D8" stopOpacity="0.05" />
        <stop offset="1" stopColor="#B8C8D8" stopOpacity="0" />
      </radialGradient>

      {/* Atmospheric fog -- night: subtle bottom haze */}
      <linearGradient id={IDS.atmosphericFogGradient} x1="0" y1="360" x2="0" y2="240" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.03" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>

      {/* Lunar glow -- night: ambient moon halo centered at moon x=190, y=140 */}
      <radialGradient id="theme-lunar-glow" cx="190" cy="140" r="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFEBA8" stopOpacity="0.25" />
        <stop offset="45%" stopColor="#5B7E9C" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0" />
      </radialGradient>

      {/* ================================================================== */}
      {/*  SHELL GRADIENTS                                                   */}
      {/* ================================================================== */}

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

      {/* Shell rim highlight -- top-lit, fades to corners */}
      <linearGradient id={IDS.shellRimHighlight} x1="112" y1="34" x2="484" y2="292" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="0.44" stopColor="#FFFFFF" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.06" />
      </linearGradient>

      {/* ================================================================== */}
      {/*  CELESTIAL GRADIENTS                                               */}
      {/* ================================================================== */}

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

      {/* Moon core -- spec: #FFE4A6 core, #FFF6DB highlight, #DDBA73 shadow */}
      <radialGradient id={IDS.moonGradient} cx="38%" cy="30%" r="64%">
        <stop offset="0" stopColor="#FFF6DB" />
        <stop offset="0.38" stopColor="#FFE4A6" />
        <stop offset="0.78" stopColor="#DFC07A" />
        <stop offset="1" stopColor="#DDBA73" />
      </radialGradient>

      {/* Moon glow -- spec: cool white, not yellow. rgba(255,247,214,.45) center */}
      <radialGradient id={IDS.moonGlowGradient} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#FFF7D6" stopOpacity="0.45" />
        <stop offset="0.42" stopColor="#EDE8D0" stopOpacity="0.20" />
        <stop offset="0.78" stopColor="#C8D4E0" stopOpacity="0.06" />
        <stop offset="1" stopColor="#C8D4E0" stopOpacity="0" />
      </radialGradient>

      {/* Moonlight highlight on cloud facing edges */}
      <linearGradient id={IDS.moonlightHighlightGradient} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#C8D8E8" stopOpacity="0.18" />
        <stop offset="1" stopColor="#C8D8E8" stopOpacity="0" />
      </linearGradient>

      {/* ================================================================== */}
      {/*  CLOUD GRADIENTS                                                   */}
      {/* ================================================================== */}

      {/* Back clouds day -- blue-tinted, 35-40% opacity */}
      <linearGradient id={IDS.backCloudGradientDay} x1="0" y1="118" x2="0" y2="260" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#E7F3F6" stopOpacity="0.72" />
        <stop offset="1" stopColor="#D8ECF3" stopOpacity="0.55" />
      </linearGradient>

      {/* Back clouds night -- spec: #2B3B4D, 40% opacity */}
      <linearGradient id={IDS.backCloudGradientNight} x1="0" y1="118" x2="0" y2="284" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#2B3B4D" stopOpacity="0.70" />
        <stop offset="1" stopColor="#1E2D3F" stopOpacity="0.55" />
      </linearGradient>

      {/* Mid clouds day -- #F3F8FB, 60-70% opacity */}
      <linearGradient id={IDS.midCloudGradientDay} x1="0" y1="140" x2="0" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#F3F8FB" />
        <stop offset="1" stopColor="#E8F2F6" />
      </linearGradient>

      {/* Mid clouds night -- spec: #394C61, 65% opacity */}
      <linearGradient id={IDS.midCloudGradientNight} x1="0" y1="140" x2="0" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#425568" />
        <stop offset="1" stopColor="#394C61" />
      </linearGradient>

      {/* Front clouds day -- white top to cool bottom */}
      <linearGradient id={IDS.frontCloudGradientDay} x1="0" y1="200" x2="0" y2="340" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.62" stopColor="#F4F9FB" />
        <stop offset="1" stopColor="#EEF5F8" />
      </linearGradient>

      {/* Front clouds night -- spec: top #5D7185, bottom #465A70 */}
      <linearGradient id={IDS.frontCloudGradientNight} x1="0" y1="220" x2="0" y2="340" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#5D7185" />
        <stop offset="0.55" stopColor="#516475" />
        <stop offset="1" stopColor="#465A70" />
      </linearGradient>

      {/* Floating clouds day */}
      <linearGradient id={IDS.smallCloudGradient} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="1" stopColor="#E7F3F6" stopOpacity="0.82" />
      </linearGradient>

      {/* Night cloud moon-facing edge highlight (left side, from moon upper-left) */}
      <linearGradient id={IDS.nightCloudMoonHighlight} x1="0" y1="0" x2="0.4" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0" stopColor="#8BAEC8" stopOpacity="0.14" />
        <stop offset="0.6" stopColor="#8BAEC8" stopOpacity="0.04" />
        <stop offset="1" stopColor="#8BAEC8" stopOpacity="0" />
      </linearGradient>

      {/* ================================================================== */}
      {/*  GLASS GRADIENTS                                                   */}
      {/* ================================================================== */}

      {/* Glass day -- 6-8% VisionOS top reflection */}
      <linearGradient id={IDS.glassGradientDay} x1="120" y1="30" x2="440" y2="200" gradientUnits="userSpaceOnUse">
        <stop id={IDS.glassStopHighlight} offset="0" stopColor="#FFFFFF" stopOpacity="0.38" />
        <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.14" />
        <stop offset="0.68" stopColor="#FFFFFF" stopOpacity="0.05" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>

      {/* Glass night -- spec: rgba(255,255,255,.05), 4-6% opacity */}
      <linearGradient id={IDS.glassGradientNight} x1="120" y1="30" x2="440" y2="200" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.10" />
        <stop offset="0.32" stopColor="#C8D8E8" stopOpacity="0.05" />
        <stop offset="0.65" stopColor="#FFFFFF" stopOpacity="0.02" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>

      {/* Night inner shadow gradient -- top to bottom, 12% per spec */}
      <linearGradient id={IDS.nightInnerShadowGradient} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000000" stopOpacity="0.12" />
        <stop offset="0.5" stopColor="#000000" stopOpacity="0.04" />
        <stop offset="1" stopColor="#000000" stopOpacity="0" />
      </linearGradient>

      {/* ================================================================== */}
      {/*  STAR / SHOOTING STAR GRADIENTS                                    */}
      {/* ================================================================== */}

      {/* Shooting star tail */}
      <linearGradient id={IDS.shootingStarTailGradient} x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#FFF8DE" stopOpacity="0" />
        <stop offset="55%" stopColor="#FFF1C8" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
      </linearGradient>

      {/* Star accent radial glow */}
      <radialGradient id={IDS.starAccentGradient} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF9E8" />
        <stop offset="55%" stopColor="#FFE9B5" />
        <stop offset="100%" stopColor="#FFE9B5" stopOpacity="0" />
      </radialGradient>

      {/* ================================================================== */}
      {/*  MASKS                                                             */}
      {/* ================================================================== */}

      {/* Moon crescent mask */}
      <mask id={IDS.moonCrescentMask} maskUnits="userSpaceOnUse">
        <circle cx="196" cy="110" r="58" fill="white" />
        <circle cx="222" cy="102" r="50" fill="black" />
      </mask>

      {/* ================================================================== */}
      {/*  FILTERS                                                           */}
      {/* ================================================================== */}

      {/* Shell drop shadow -- day (warm bottom shadow) */}
      <filter id={IDS.shellDropShadow} x="-10%" y="-10%" width="120%" height="130%" colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#402D18" floodOpacity="0.20" />
        <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#FFFFFF" floodOpacity="0.30" />
      </filter>

      {/* Shell drop shadow -- night (darker, deeper per spec rgba(0,0,0,.35)) */}
      <filter id={IDS.nightShellDropShadow} x="-12%" y="-10%" width="124%" height="135%" colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="16" stdDeviation="20" floodColor="#000000" floodOpacity="0.40" />
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#1A2940" floodOpacity="0.60" />
      </filter>

      {/* Shell inner softness -- day: 8px blur, 8% */}
      <filter id={IDS.shellInnerSoftness} x="-5%" y="-5%" width="110%" height="120%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="soft-edge" />
        <feOffset in="soft-edge" dx="0" dy="8" result="offset-edge" />
        <feComposite in="offset-edge" in2="SourceAlpha" operator="out" result="inner-edge" />
        <feFlood floodColor="#000000" floodOpacity="0.08" result="inner-color" />
        <feComposite in="inner-color" in2="inner-edge" operator="in" result="inner-shadow" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="inner-shadow" />
        </feMerge>
      </filter>

      {/* Night inner shadow -- spec: 10px blur, 12% opacity */}
      <filter id={IDS.nightInnerShadowFilter} x="-5%" y="-5%" width="110%" height="120%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="soft-edge" />
        <feOffset in="soft-edge" dx="0" dy="10" result="offset-edge" />
        <feComposite in="offset-edge" in2="SourceAlpha" operator="out" result="inner-edge" />
        <feFlood floodColor="#000000" floodOpacity="0.12" result="inner-color" />
        <feComposite in="inner-color" in2="inner-edge" operator="in" result="inner-shadow" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="inner-shadow" />
        </feMerge>
      </filter>

      {/* Sun core glow */}
      <filter id={IDS.sunCoreGlow} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Sun glow filter -- wide, soft (optimized) */}
      <filter id="theme-sun-glow-filter" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Moon core glow (optimized) */}
      <filter id={IDS.moonGlowFilter} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="7" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Moonlight scene glow -- very soft (optimized) */}
      <filter id={IDS.moonlightGlowFilter} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="15" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Shooting star head glow (optimized) */}
      <filter id={IDS.shootingStarHeadGlow} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Back cloud distance blur -- 2-4px */}
      <filter id={IDS.distantCloudBlur} x="-5%" y="-10%" width="110%" height="130%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>

      {/* Mid cloud soft blur -- 1-2px */}
      <filter id={IDS.midCloudBlur} x="-5%" y="-10%" width="110%" height="130%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="1.2" />
      </filter>

      {/* Front cloud soft shadow */}
      <filter id={IDS.cloudSoftShadow} x="-5%" y="-10%" width="110%" height="130%" colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#4C7295" floodOpacity="0.15" />
      </filter>

      {/* Floating cloud softness */}
      <filter id={IDS.floatingCloudSoftness} x="-10%" y="-20%" width="120%" height="140%" colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#4C7295" floodOpacity="0.10" />
      </filter>

      {/* Glass edge blur */}
      <filter id={IDS.glassEdgeBlur} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="3" />
      </filter>

      {/* Cloud goo-merge -- blurs overlapping puff ellipses then sharpens the */}
      {/* alpha channel back up, so seams between circles melt into one smooth */}
      {/* blob silhouette instead of reading as stacked clip-art bubbles. */}
      <filter id={IDS.cloudGooMerge} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
        <feColorMatrix
          in="blur"
          type="matrix"
          values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 19 -9"
          result="goo"
        />
        <feComposite in="goo" in2="goo" operator="atop" />
      </filter>

    </defs>
  )
}
