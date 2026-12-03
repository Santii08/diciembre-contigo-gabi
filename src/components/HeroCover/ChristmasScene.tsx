import { motion, useReducedMotion } from 'framer-motion'

interface ChristmasSceneProps {
  isOpening: boolean
}

const OPENING_SPARKLES = [
  { cx: 238, cy: 132, delay: 0, dx: -18, dy: -46, size: 6 },
  { cx: 255, cy: 126, delay: 0.08, dx: 6, dy: -58, size: 7 },
  { cx: 274, cy: 134, delay: 0.14, dx: 24, dy: -44, size: 5.5 },
  { cx: 248, cy: 140, delay: 0.18, dx: -8, dy: -34, size: 4.5 },
  { cx: 266, cy: 138, delay: 0.22, dx: 16, dy: -52, size: 5 },
]

export function ChristmasScene({ isOpening }: ChristmasSceneProps) {
  const prefersReduced = useReducedMotion()

  return (
    <div className="relative mx-auto w-full max-w-[300px] select-none sm:max-w-[345px]">
      {/* Warm ambient glow behind the scene, intensifying when opening */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isOpening ? 0.95 : 0.55,
          scale: isOpening ? 1.15 : 1,
        }}
        transition={{ duration: 0.7 }}
        className="pointer-events-none absolute inset-x-8 top-4 bottom-2 rounded-full bg-[radial-gradient(circle,rgba(217,183,126,0.34)_0%,rgba(239,207,212,0.22)_48%,transparent_75%)] blur-xl"
      />

      <svg
        viewBox="0 0 380 232"
        className="relative z-10 h-auto w-full overflow-visible drop-shadow-[0_12px_20px_rgba(121,45,71,0.12)]"
        role="img"
        aria-label="Escena navideña ilustrada con árbol de Navidad iluminado y caja de regalo para Gabi"
      >
        <defs>
          {/* Tree pine gradients */}
          <linearGradient id="pine-deep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3D5E4E" />
            <stop offset="100%" stopColor="#263D32" />
          </linearGradient>
          <linearGradient id="pine-wine" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#6D2840" />
            <stop offset="100%" stopColor="#4B192A" />
          </linearGradient>

          {/* Gift box lighting gradients for realistic volume */}
          <linearGradient id="box-front" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFCF8" />
            <stop offset="60%" stopColor="#F9E9EC" />
            <stop offset="100%" stopColor="#E9C7CE" />
          </linearGradient>
          <linearGradient id="box-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E5BCC4" />
            <stop offset="100%" stopColor="#D3A2AC" />
          </linearGradient>
          <linearGradient id="box-lid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFCF8" />
            <stop offset="100%" stopColor="#F2D7DC" />
          </linearGradient>
          <linearGradient id="ribbon-wine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#943B59" />
            <stop offset="55%" stopColor="#792D47" />
            <stop offset="100%" stopColor="#581D31" />
          </linearGradient>
          <radialGradient id="gift-inner-glow" cx="50%" cy="20%" r="65%">
            <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.98" />
            <stop offset="55%" stopColor="#D9B77E" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#D9B77E" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground soft snow & shadow */}
        <ellipse cx="188" cy="206" rx="146" ry="13" fill="#EFCFD4" fillOpacity="0.38" />
        <ellipse cx="132" cy="204" rx="56" ry="7" fill="#792D47" fillOpacity="0.11" />
        <ellipse cx="256" cy="208" rx="52" ry="7" fill="#792D47" fillOpacity="0.14" />

        {/* Surrounding little stars & crescent */}
        <path
          d="M66 56 A 10 10 0 1 0 78 70 A 8 8 0 1 1 66 56 Z"
          fill="#D9B77E"
          fillOpacity="0.7"
        />
        <path
          d="M214 48 L216.2 53.8 L222 56 L216.2 58.2 L214 64 L211.8 58.2 L206 56 L211.8 53.8 Z"
          fill="#D9B77E"
          className="animate-star-glint"
        />
        <circle cx="88" cy="96" r="2.2" fill="#D9B77E" opacity="0.75" />
        <circle cx="318" cy="112" r="2.5" fill="#D9B77E" opacity="0.65" />

        {/* === ILLUSTRATED CHRISTMAS TREE (left-center) === */}
        <g className="animate-sway-gentle">
          {/* Tree Trunk & Base */}
          <path d="M124 176 L140 176 L143 202 C136 204 128 204 121 202 Z" fill="#855A44" />
          <path d="M124 178 L140 178" stroke="#5E3C2B" strokeWidth="2" />

          {/* Bottom Tier - organic pine + wine shadow boughs */}
          <path
            d="M132 104 C112 126, 86 150, 62 174 C76 179, 92 175, 104 180 C118 176, 132 183, 146 179 C162 182, 180 179, 198 174 C174 148, 150 124, 132 104 Z"
            fill="url(#pine-deep)"
            stroke="#24382E"
            strokeWidth="1.2"
          />
          {/* Wine-tinted accent boughs */}
          <path
            d="M84 166 C98 164, 112 167, 120 173 C106 175, 92 174, 84 166 Z"
            fill="url(#pine-wine)"
            fillOpacity="0.55"
          />

          {/* Middle Tier */}
          <path
            d="M132 68 C114 88, 94 112, 74 134 C90 138, 102 135, 116 139 C130 135, 144 140, 158 137 C170 138, 180 136, 188 133 C168 110, 148 88, 132 68 Z"
            fill="url(#pine-deep)"
            stroke="#24382E"
            strokeWidth="1.2"
          />
          <path
            d="M148 124 C162 123, 174 127, 182 131 C168 135, 154 133, 148 124 Z"
            fill="url(#pine-wine)"
            fillOpacity="0.62"
          />

          {/* Top Tier */}
          <path
            d="M132 34 C118 54, 103 74, 88 94 C102 97, 114 94, 128 98 C142 95, 156 97, 172 93 C158 74, 144 54, 132 34 Z"
            fill="url(#pine-deep)"
            stroke="#24382E"
            strokeWidth="1.2"
          />

          {/* Delicate Golden Garlands */}
          <path
            d="M104 82 Q132 95 160 83"
            stroke="#EED5A8"
            strokeWidth="1.5"
            strokeDasharray="2.5 3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M88 120 Q132 137 175 121"
            stroke="#D9B77E"
            strokeWidth="1.6"
            strokeDasharray="3 3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M75 160 Q132 180 186 161"
            stroke="#EED5A8"
            strokeWidth="1.6"
            strokeDasharray="3 4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Ornaments & Warm Fairy Lights */}
          {[
            { cx: 122, cy: 68, r: 3.4, fill: '#FFF4D6', glow: true, delay: '0s' },
            { cx: 144, cy: 76, r: 3.8, fill: '#EFCFD4', glow: false, delay: '0.7s' },
            { cx: 108, cy: 108, r: 4, fill: '#792D47', glow: false, delay: '0.3s' },
            { cx: 136, cy: 114, r: 3.4, fill: '#FFF4D6', glow: true, delay: '1.1s' },
            { cx: 162, cy: 118, r: 3.6, fill: '#D9B77E', glow: true, delay: '0.5s' },
            { cx: 92, cy: 150, r: 3.6, fill: '#FFF4D6', glow: true, delay: '1.4s' },
            { cx: 122, cy: 158, r: 4.2, fill: '#EFCFD4', glow: false, delay: '0.8s' },
            { cx: 148, cy: 148, r: 4.2, fill: '#792D47', glow: false, delay: '0.2s' },
            { cx: 174, cy: 155, r: 3.4, fill: '#FFF4D6', glow: true, delay: '1.6s' },
          ].map((b, i) => (
            <g key={i}>
              {b.glow && (
                <circle
                  cx={b.cx}
                  cy={b.cy}
                  r={b.r * 2.2}
                  fill="#FFF4D6"
                  fillOpacity="0.28"
                  className="animate-twinkle"
                  style={{ animationDelay: b.delay }}
                />
              )}
              <circle
                cx={b.cx}
                cy={b.cy}
                r={b.r}
                fill={b.fill}
                stroke={b.fill === '#792D47' ? '#D9B77E' : 'none'}
                strokeWidth="0.9"
                className={b.glow ? 'animate-twinkle' : ''}
                style={{ animationDelay: b.delay }}
              />
            </g>
          ))}

          {/* Top Golden Star */}
          <g className="animate-twinkle" style={{ transformOrigin: '132px 26px' }}>
            <circle cx="132" cy="26" r="14" fill="#FFF4D6" fillOpacity="0.32" />
            <path
              d="M132 11 L135.6 20.6 L146 21.4 L138 28 L140.4 38 L132 32.5 L123.6 38 L126 28 L118 21.4 L128.4 20.6 Z"
              fill="#D9B77E"
              stroke="#AE874A"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Small tulip sprig nestled near the tree base */}
        <g>
          <path d="M180 202 C182 188, 186 178, 191 168" stroke="#456556" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M191 168 C184 170, 181 162, 185 155 C189 158, 190 162, 191 168 Z"
            fill="#EFCFD4"
            stroke="#792D47"
            strokeWidth="0.8"
          />
          <path
            d="M191 168 C198 169, 201 162, 197 155 C194 158, 192 162, 191 168 Z"
            fill="#792D47"
            fillOpacity="0.72"
          />
        </g>

        {/* === DIMENSIONAL GIFT BOX (right foreground, animated during narrative open) === */}
        <motion.g
          animate={
            isOpening
              ? { y: -3, scale: 1.03 }
              : prefersReduced
                ? {}
                : { y: [0, -2.5, 0] }
          }
          transition={
            isOpening
              ? { duration: 0.45 }
              : { repeat: Infinity, duration: 4.8, ease: 'easeInOut' }
          }
          style={{ transformOrigin: '256px 175px' }}
        >
          {/* Radiant golden light emerging from inside when lid lifts */}
          {isOpening && (
            <motion.ellipse
              cx="255"
              cy="142"
              rx="48"
              ry="28"
              fill="url(#gift-inner-glow)"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1.25 }}
              transition={{ duration: 0.55 }}
            />
          )}

          {/* Box Front Face */}
          <rect
            x="212"
            y="142"
            width="76"
            height="62"
            rx="4"
            fill="url(#box-front)"
            stroke="#D9B77E"
            strokeWidth="1.4"
          />
          {/* Box Right Side Face (3D depth) */}
          <path
            d="M288 142 L302 134 L302 194 L288 204 Z"
            fill="url(#box-side)"
            stroke="#D9B77E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Subtle vertical paper stripe texture on front */}
          <path
            d="M225 144 V202 M275 144 V202"
            stroke="#EFCFD4"
            strokeWidth="1"
            strokeOpacity="0.65"
          />

          {/* Wine Satin Ribbon on Box Body */}
          <rect x="243" y="142" width="14" height="62" fill="url(#ribbon-wine)" />
          <path d="M243 142 V204 M257 142 V204" stroke="#D9B77E" strokeWidth="0.9" />
          {/* Horizontal ribbon wrap across front & side */}
          <rect x="212" y="168" width="76" height="11" fill="url(#ribbon-wine)" fillOpacity="0.92" />
          <path d="M288 168 L302 160 V171 L288 179 Z" fill="#581D31" />
          <path d="M212 168 H288 M212 179 H288" stroke="#D9B77E" strokeWidth="0.85" />

          {/* Small hanging parchment tag: "Para Gabi" */}
          <g transform="translate(270, 174) rotate(8)">
            <line x1="0" y1="0" x2="6" y2="8" stroke="#AE874A" strokeWidth="1" />
            <rect
              x="-8"
              y="8"
              width="34"
              height="16"
              rx="2.5"
              fill="#FFF8F0"
              stroke="#D9B77E"
              strokeWidth="1"
            />
            <text
              x="9"
              y="18.5"
              textAnchor="middle"
              fill="#792D47"
              fontSize="6.8"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
              fontWeight="700"
            >
              Para Gabi
            </text>
          </g>

          {/* === ANIMATED GIFT LID + WINE BOW === */}
          <motion.g
            animate={
              isOpening
                ? {
                    y: prefersReduced ? -8 : -28,
                    x: prefersReduced ? 0 : -6,
                    rotate: prefersReduced ? 0 : -11,
                    opacity: prefersReduced ? 0.9 : 1,
                  }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '214px 142px' }}
          >
            {/* Lid Front */}
            <rect
              x="208"
              y="130"
              width="84"
              height="15"
              rx="3"
              fill="url(#box-lid)"
              stroke="#D9B77E"
              strokeWidth="1.4"
            />
            {/* Lid Top Perspective */}
            <path
              d="M208 130 L224 121 L306 121 L292 130 Z"
              fill="#FFFCF8"
              stroke="#D9B77E"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Lid Right Side */}
            <path
              d="M292 130 L306 121 L306 136 L292 145 Z"
              fill="#E5BCC4"
              stroke="#D9B77E"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Ribbon over lid */}
            <rect x="243" y="130" width="14" height="15" fill="url(#ribbon-wine)" />
            <path d="M243 130 L258 121 H272 L257 130 Z" fill="#8B3552" />

            {/* Sculpted Layered Wine Ribbon Bow */}
            <motion.g
              animate={isOpening ? { scale: 1.12, y: -3 } : { scale: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              style={{ transformOrigin: '256px 122px' }}
            >
              {/* Left bow loop */}
              <path
                d="M254 122 C240 105, 221 112, 228 123 C234 130, 246 126, 254 122 Z"
                fill="url(#ribbon-wine)"
                stroke="#D9B77E"
                strokeWidth="1"
              />
              {/* Right bow loop */}
              <path
                d="M258 122 C272 105, 291 112, 284 123 C278 130, 266 126, 258 122 Z"
                fill="url(#ribbon-wine)"
                stroke="#D9B77E"
                strokeWidth="1"
              />
              {/* Bow tails */}
              <path
                d="M252 124 C244 132, 238 138, 232 141"
                stroke="#792D47"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M260 124 C268 132, 274 138, 280 141"
                stroke="#792D47"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* Center knot */}
              <ellipse
                cx="256"
                cy="122"
                rx="5.5"
                ry="4.5"
                fill="#5B1E33"
                stroke="#D9B77E"
                strokeWidth="1"
              />
            </motion.g>
          </motion.g>

          {/* Warm sparkles bursting out when gift opens */}
          {isOpening &&
            !prefersReduced &&
            OPENING_SPARKLES.map((s, idx) => (
              <motion.path
                key={idx}
                d={`M ${s.cx} ${s.cy - s.size} L ${s.cx + s.size * 0.3} ${s.cy - s.size * 0.3} L ${s.cx + s.size} ${s.cy} L ${s.cx + s.size * 0.3} ${s.cy + s.size * 0.3} L ${s.cx} ${s.cy + s.size} L ${s.cx - s.size * 0.3} ${s.cy + s.size * 0.3} L ${s.cx - s.size} ${s.cy} L ${s.cx - s.size * 0.3} ${s.cy - s.size * 0.3} Z`}
                fill="#D9B77E"
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                animate={{
                  opacity: [0, 1, 0],
                  x: s.dx,
                  y: s.dy,
                  scale: [0.5, 1.15, 0.7],
                }}
                transition={{ duration: 0.85, delay: s.delay, ease: 'easeOut' }}
              />
            ))}
        </motion.g>
      </svg>
    </div>
  )
}
