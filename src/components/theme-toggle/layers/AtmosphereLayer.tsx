'use client'

import { motion } from 'framer-motion'
import { IDS } from '../theme-toggle.constants'
import {
  birdsVariants,
  particlesDayVariants,
  particlesNightVariants,
  starsVariants,
  shootingStarVariants,
} from '../theme-toggle.motion'
import type { LayerProps } from '../theme-toggle.types'

function PremiumStar({ x, y, scale = 0.04 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale}) translate(-256, -256)`} fill="#FFE8AE">
      <path d="M398.573,222.336c-2.052-6.331-7.422-10.858-14.009-11.814l-78.084-11.347l-34.919-70.749 c-2.94-5.972-8.903-9.681-15.561-9.681c-6.657,0-12.621,3.709-15.56,9.675l-34.922,70.755l-78.084,11.347 c-6.583,0.956-11.951,5.48-14.01,11.812c-2.052,6.322-0.371,13.136,4.392,17.786l56.505,55.075l-13.339,77.767 c-1.127,6.557,1.516,13.061,6.9,16.974c3.042,2.212,6.602,3.336,10.185,3.335c2.758,0,5.53-0.666,8.091-2.012L256,354.541 l69.837,36.719c2.479,1.302,5.271,1.991,8.072,1.991c3.692,0,7.219-1.146,10.204-3.315c5.375-3.909,8.021-10.41,6.9-16.97 l-5.276-30.767c-0.756-4.401-4.939-7.357-9.335-6.602c-4.401,0.755-7.356,4.935-6.601,9.335l5.276,30.762 c0.075,0.444-0.111,0.902-0.472,1.164c-0.536,0.391-0.925,0.259-1.248,0.089l-73.6-38.694c-2.354-1.237-5.166-1.238-7.524,0 l-73.607,38.696c-0.393,0.207-0.882,0.171-1.243-0.091c-0.367-0.267-0.548-0.709-0.471-1.159l14.058-81.959 c0.451-2.624-0.418-5.299-2.324-7.156l-59.545-58.038c-0.322-0.315-0.442-0.793-0.305-1.215c0.139-0.427,0.515-0.745,0.958-0.809 l82.291-11.958c2.634-0.383,4.91-2.036,6.088-4.423l36.805-74.571c0.4-0.811,1.715-0.818,2.119,0.004l36.804,74.567 c1.177,2.386,3.454,4.04,6.087,4.423l82.292,11.958c0.442,0.065,0.816,0.379,0.956,0.812c0.138,0.423,0.019,0.898-0.301,1.209 l-59.546,58.041c-1.905,1.857-2.775,4.534-2.324,7.156l4.442,25.895c0.753,4.4,4.935,7.356,9.333,6.601 c4.401-0.755,7.357-4.935,6.601-9.335l-3.723-21.706l56.505-55.078C398.949,235.469,400.63,228.653,398.573,222.336z" />
      <path d="M46.482,247.916H8.084C3.619,247.916,0,251.535,0,256c0,4.465,3.619,8.084,8.084,8.084h38.398 c4.466,0,8.084-3.62,8.084-8.084C54.566,251.535,50.947,247.916,46.482,247.916z" />
      <path d="M503.916,247.916h-38.398c-4.466,0-8.084,3.62-8.084,8.084c0,4.465,3.619,8.084,8.084,8.084h38.398 c4.466,0,8.084-3.62,8.084-8.084C512,251.535,508.382,247.916,503.916,247.916z" />
      <path d="M102.133,398.436l-27.151,27.15c-3.158,3.156-3.158,8.275-0.001,11.432c1.579,1.579,3.648,2.368,5.717,2.368 c2.068,0,4.138-0.789,5.715-2.367l27.151-27.151c3.158-3.156,3.158-8.275,0.001-11.432 C110.408,395.279,105.289,395.279,102.133,398.436z" />
      <path d="M425.585,74.981l-27.152,27.15c-3.158,3.157-3.158,8.276-0.001,11.433c1.579,1.579,3.648,2.368,5.717,2.368 c2.069,0,4.138-0.789,5.715-2.369l27.152-27.15c3.158-3.156,3.158-8.275,0.001-11.432 C433.86,71.823,428.741,71.822,425.585,74.981z" />
      <path d="M256,457.434c-4.466,0-8.084,3.62-8.084,8.084v38.397c0,4.465,3.619,8.084,8.084,8.084c4.466,0,8.084-3.62,8.084-8.084 v-38.397C264.084,461.053,260.466,457.434,256,457.434z" />
      <path d="M256,54.567c4.466,0,8.084-3.62,8.084-8.084V8.085c0-4.465-3.619-8.084-8.084-8.084c-4.466,0-8.084,3.62-8.084,8.084v38.398C247.916,50.948,251.534,54.567,256,54.567z" />
      <path d="M409.864,398.435c-3.155-3.157-8.274-3.157-11.432,0c-3.157,3.156-3.157,8.275,0.001,11.432l27.152,27.151 c1.578,1.579,3.648,2.368,5.716,2.368s4.138-0.789,5.716-2.369c3.157-3.156,3.157-8.275-0.001-11.432L409.864,398.435z" />
      <path d="M102.133,113.566c1.579,1.579,3.648,2.368,5.717,2.368c2.068,0,4.138-0.789,5.716-2.366 c3.157-3.157,3.157-8.276,0-11.433L86.415,74.983c-3.156-3.157-8.274-3.157-11.433,0c-3.157,3.156-3.157,8.275,0,11.432 L102.133,113.566z" />
    </g>
  )
}

export function AtmosphereLayer({ visualState }: LayerProps) {
  return (
    <>
      {/* ── Birds (Day only) ── */}
      <motion.g
        id={IDS.birds}
        variants={birdsVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'transform, opacity' }}
      >
        <g fill="none" stroke="#EEF6FB" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.72">
          {/* Main Bird */}
          <path id="theme-bird-1" d="M286 103 Q294 96 302 103 Q310 96 318 103" />
          {/* Right Bird */}
          <path id="theme-bird-2" d="M332 84 Q338 79 344 84 Q350 79 356 84" opacity={0.85} />
          {/* Left Bird */}
          <path id="theme-bird-3" d="M236 118 Q241 114 246 118 Q251 114 256 118" opacity={0.65} />
        </g>
      </motion.g>

      {/* ── Day Particles ── */}
      <motion.g
        id={`${IDS.particles}-day`}
        variants={particlesDayVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        <g id="theme-particles-day" fill="#FFFFFF" opacity={0.42} transform="translate(0, 30)">
          {/* left */}
          <circle cx="88" cy="74" r="0.45" />
          <circle cx="106" cy="92" r="0.55" />
          <circle cx="126" cy="116" r="0.40" />
          <circle cx="148" cy="66" r="0.60" />
          <circle cx="164" cy="96" r="0.45" />

          {/* around sun */}
          <circle cx="176" cy="82" r="0.35" />
          <circle cx="184" cy="118" r="0.45" />
          <circle cx="194" cy="66" r="0.50" />
          <circle cx="208" cy="92" r="0.45" />
          <circle cx="218" cy="134" r="0.40" />

          {/* center */}
          <circle cx="248" cy="60" r="0.55" />
          <circle cx="262" cy="102" r="0.40" />
          <circle cx="278" cy="84" r="0.55" />
          <circle cx="294" cy="122" r="0.45" />
          <circle cx="312" cy="70" r="0.40" />
          <circle cx="326" cy="98" r="0.50" />
          <circle cx="346" cy="58" r="0.45" />
          <circle cx="364" cy="110" r="0.60" />

          {/* right */}
          <circle cx="388" cy="72" r="0.45" />
          <circle cx="406" cy="92" r="0.55" />
          <circle cx="426" cy="62" r="0.40" />
          <circle cx="444" cy="116" r="0.60" />
          <circle cx="462" cy="82" r="0.45" />
          <circle cx="482" cy="64" r="0.55" />
          <circle cx="504" cy="102" r="0.45" />
          <circle cx="526" cy="84" r="0.40" />

          {/* horizon haze */}
          <circle cx="148" cy="162" r="0.60" />
          <circle cx="214" cy="170" r="0.50" />
          <circle cx="286" cy="176" r="0.55" />
          <circle cx="366" cy="166" r="0.45" />
          <circle cx="442" cy="174" r="0.60" />
        </g>
      </motion.g>

      {/* ── Night Particles ── */}
      <motion.g
        id={`${IDS.particles}-night`}
        variants={particlesNightVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        <g id="theme-particles-night" fill="#faf2e0" opacity={0.95} transform="translate(0, 30)">
          <circle cx="82" cy="56" r="0.55" />
          <circle cx="102" cy="94" r="0.45" />
          <circle cx="126" cy="70" r="0.60" />
          <circle cx="146" cy="118" r="0.45" />
          <circle cx="168" cy="82" r="0.55" />

          <circle cx="194" cy="54" r="0.40" />
          <circle cx="212" cy="104" r="0.55" />
          <circle cx="234" cy="74" r="0.45" />
          <circle cx="254" cy="126" r="0.60" />

          <circle cx="282" cy="58" r="0.55" />
          <circle cx="302" cy="96" r="0.45" />
          <circle cx="322" cy="74" r="0.60" />
          <circle cx="346" cy="122" r="0.45" />

          <circle cx="372" cy="64" r="0.55" />
          <circle cx="394" cy="98" r="0.45" />
          <circle cx="416" cy="76" r="0.60" />
          <circle cx="438" cy="114" r="0.45" />

          <circle cx="462" cy="62" r="0.55" />
          <circle cx="486" cy="92" r="0.45" />
          <circle cx="506" cy="68" r="0.60" />
          <circle cx="528" cy="106" r="0.45" />

          <circle cx="552" cy="82" r="0.55" />

          {/* Denser field all over the place */}
          <circle cx="60" cy="80" r="0.4" />
          <circle cx="75" cy="120" r="0.6" />
          <circle cx="90" cy="60" r="0.5" />
          <circle cx="110" cy="140" r="0.3" />
          <circle cx="130" cy="90" r="0.8" />
          <circle cx="150" cy="130" r="0.5" />
          <circle cx="170" cy="70" r="0.6" />
          <circle cx="180" cy="110" r="0.4" />
          <circle cx="200" cy="50" r="0.5" />
          <circle cx="220" cy="90" r="0.3" />
          <circle cx="230" cy="150" r="0.7" />
          <circle cx="250" cy="70" r="0.4" />
          <circle cx="270" cy="120" r="0.6" />
          <circle cx="290" cy="60" r="0.8" />
          <circle cx="310" cy="140" r="0.4" />
          <circle cx="330" cy="80" r="0.5" />
          <circle cx="350" cy="110" r="0.3" />
          <circle cx="370" cy="50" r="0.6" />
          <circle cx="390" cy="130" r="0.5" />
          <circle cx="410" cy="70" r="0.4" />
          <circle cx="430" cy="100" r="0.7" />
          <circle cx="450" cy="60" r="0.3" />
          <circle cx="470" cy="120" r="0.5" />
          <circle cx="490" cy="80" r="0.8" />
          <circle cx="510" cy="140" r="0.4" />
          <circle cx="520" cy="60" r="0.6" />
          <circle cx="540" cy="110" r="0.5" />
          <circle cx="560" cy="90" r="0.3" />
          <circle cx="570" cy="130" r="0.7" />
          <circle cx="580" cy="70" r="0.4" />
          <circle cx="590" cy="120" r="0.5" />
          <circle cx="100" cy="30" r="0.5" />
          <circle cx="160" cy="40" r="0.4" />
          <circle cx="220" cy="25" r="0.6" />
          <circle cx="280" cy="35" r="0.3" />
          <circle cx="340" cy="20" r="0.7" />
          <circle cx="400" cy="30" r="0.4" />
          <circle cx="460" cy="25" r="0.5" />
          <circle cx="520" cy="35" r="0.6" />
          <circle cx="80" cy="160" r="0.3" />
          <circle cx="120" cy="180" r="0.5" />
          <circle cx="260" cy="170" r="0.4" />
          <circle cx="320" cy="190" r="0.6" />
          <circle cx="420" cy="160" r="0.3" />
          <circle cx="480" cy="185" r="0.5" />
          <circle cx="540" cy="175" r="0.4" />
        </g>
      </motion.g>

      {/* ── Stars (Night only) ── */}
      <motion.g
        id={IDS.stars}
        variants={starsVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'opacity' }}
      >
        {/* Small Stars */}
        <g id="theme-stars-small" fill="#FFF5D8" opacity={0.88}>
          <circle cx="118" cy="46" r="0.45" />
          <circle cx="136" cy="62" r="0.40" />
          <circle cx="152" cy="84" r="0.50" />
          <circle cx="168" cy="58" r="0.35" />
          <circle cx="182" cy="98" r="0.45" />

          <circle cx="208" cy="44" r="0.40" />
          <circle cx="224" cy="68" r="0.55" />
          <circle cx="238" cy="86" r="0.45" />
          <circle cx="254" cy="56" r="0.40" />
          <circle cx="272" cy="102" r="0.50" />

          <circle cx="294" cy="72" r="0.40" />
          <circle cx="312" cy="46" r="0.50" />
          <circle cx="330" cy="82" r="0.45" />
          <circle cx="344" cy="60" r="0.35" />
          <circle cx="362" cy="108" r="0.50" />

          <circle cx="382" cy="52" r="0.45" />
          <circle cx="398" cy="74" r="0.40" />
          <circle cx="416" cy="96" r="0.50" />
          <circle cx="432" cy="62" r="0.35" />
          <circle cx="448" cy="42" r="0.45" />

          <circle cx="462" cy="78" r="0.40" />
          <circle cx="478" cy="98" r="0.50" />
          <circle cx="494" cy="58" r="0.35" />
          <circle cx="512" cy="44" r="0.45" />
          <circle cx="528" cy="72" r="0.40" />

          <circle cx="544" cy="94" r="0.50" />
          <circle cx="560" cy="60" r="0.35" />
          <circle cx="576" cy="84" r="0.45" />
        </g>

        {/* Medium Stars */}
        <g id="theme-stars-medium" fill="#FFF8EA">
          <circle cx="146" cy="116" r="0.9" />
          <circle cx="236" cy="124" r="1.0" />
          <circle cx="324" cy="118" r="0.9" />
          <circle cx="414" cy="112" r="1.0" />
          <circle cx="504" cy="124" r="0.9" />
        </g>

        {/* Hero Sparkles (Premium Star Shape) */}
        <g id="theme-stars-sparkles">
          <PremiumStar x={130} y={80} scale={0.035} />
          <PremiumStar x={320} y={60} scale={0.040} />
          <PremiumStar x={450} y={75} scale={0.045} />
          <PremiumStar x={510} y={110} scale={0.030} />
        </g>
      </motion.g>

      {/* ── Shooting Star ── */}
      <motion.g
        id={IDS.shootingStar}
        variants={shootingStarVariants}
        animate={visualState}
        initial="day"
        style={{ willChange: 'transform, opacity' }}
      >
        <defs>
          <linearGradient id="theme-shooting-star-tail-local" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FFF3C8" stopOpacity={0} />
            <stop offset="55%" stopColor="#FFF3C8" stopOpacity={0.28} />
            <stop offset="82%" stopColor="#FFF8E6" stopOpacity={0.78} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
          </linearGradient>

          <filter id="theme-shooting-star-glow-local" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g id="theme-shooting-star-inner" transform="translate(438, 108)">
          {/* Long soft trail */}
          <line x1="-88" y1="46" x2="0" y2="0" stroke="url(#theme-shooting-star-tail-local)" strokeWidth="2.2" strokeLinecap="round" />
          {/* Secondary glow */}
          <line x1="-76" y1="40" x2="-6" y2="4" stroke="#FFF8D8" strokeWidth={0.9} opacity={0.25} strokeLinecap="round" />
          {/* Head */}
          <g filter="url(#theme-shooting-star-glow-local)">
            <circle cx="0" cy="0" r="3.4" fill="#FFFDF8" />
            <circle cx="0" cy="0" r="1.5" fill="#FFFFFF" />
          </g>
        </g>
      </motion.g>
    </>
  )
}
