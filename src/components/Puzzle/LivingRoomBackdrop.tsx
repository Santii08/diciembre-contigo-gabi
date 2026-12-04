import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'

interface LivingRoomBackdropProps {
  mode: 'intro' | 'table' | 'finale'
  isPlayingMusic: boolean
}

export function LivingRoomBackdrop({ mode, isPlayingMusic }: LivingRoomBackdropProps) {
  const prefersReduced = useReducedMotion()

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 5) % 94}%`,
        delay: `${(i % 7) * 0.65}s`,
        duration: 4.5 + (i % 4) * 1.1,
        size: i % 3 === 0 ? 3.5 : 2.2,
      })),
    [],
  )

  const roomScale = mode === 'table' ? 1.09 : 1
  const roomY = mode === 'table' ? -14 : 0

  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReduced ? undefined : { scale: roomScale, y: roomY }}
      transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: '50% 42%' }}
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Back Room Wall: Deep Nocturnal Wine & Warm Wainscoting Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#4B1826_0%,#2E0D17_56%,#17050A_100%)]" />

      {/* Subtle architectural wood wainscoting lower wall */}
      <div
        className="absolute inset-x-0 bottom-0 h-[36%] border-t border-[#8B6239]/30 bg-[linear-gradient(180deg,#2C1514_0%,#1C0B0C_100%)]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(217,183,126,0.03) 0px, rgba(217,183,126,0.03) 2px, transparent 2px, transparent 68px)',
        }}
      />

      {/* Ambient warm fireplace bounce light across room */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                opacity: isPlayingMusic ? [0.55, 0.72, 0.58] : [0.45, 0.58, 0.46],
              }
        }
        transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
        className="absolute top-[18%] left-1/2 h-80 w-[75%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,175,92,0.28)_0%,rgba(165,45,65,0.12)_55%,transparent_80%)] blur-3xl"
      />

      {/* === PLANE 1 (LEFT): LARGE WINTER WINDOW WITH SNOWFALL === */}
      <div className="absolute top-[7%] left-[4%] h-[44%] w-[26%] min-w-[115px] max-w-[230px] overflow-hidden rounded-t-full border-[5px] border-[#3F231B] bg-[linear-gradient(180deg,#0C172B_0%,#172844_68%,#20324D_100%)] shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_12px_30px_rgba(0,0,0,0.45)] sm:left-[6%]">
        {/* Soft distant winter moon glow */}
        <div className="absolute top-5 right-5 h-10 w-10 rounded-full bg-[#F8ECCB]/85 shadow-[0_0_24px_rgba(248,236,203,0.45)]" />
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#DDE7F3]/25 to-transparent" />

        {/* Animated Snowflakes behind window glass */}
        {snowflakes.map((f) => (
          <motion.span
            key={f.id}
            initial={{ y: -10, opacity: 0 }}
            animate={
              prefersReduced
                ? { y: 40, opacity: 0.45 }
                : {
                    y: [-10, 210],
                    x: [0, f.id % 2 === 0 ? 10 : -10, 0],
                    opacity: [0, 0.85, 0.85, 0],
                  }
            }
            transition={{
              repeat: Infinity,
              duration: f.duration,
              delay: Number.parseFloat(f.delay),
              ease: 'linear',
            }}
            style={{ left: f.left, width: `${f.size}px`, height: `${f.size}px` }}
            className="absolute top-0 rounded-full bg-white/85 blur-[0.3px]"
          />
        ))}

        {/* Wooden Window Mullions */}
        <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#3F231B]" />
        <div className="absolute inset-x-0 top-1/2 h-[3px] bg-[#3F231B]" />
        <div className="absolute inset-x-0 bottom-0 h-2 bg-[#4E2B21]" />
      </div>

      {/* === PLANE 1 (CENTER): STONE & WALNUT FIREPLACE HEARTH === */}
      <div className="absolute top-[11%] left-1/2 flex w-[36%] min-w-[165px] max-w-[310px] -translate-x-1/2 flex-col items-center">
        {/* Warm fairy light garland draped along the mantel */}
        <svg viewBox="0 0 260 28" className="-mb-1.5 w-[96%]" fill="none">
          <path d="M12 6 Q70 24 130 9 Q190 24 248 6" stroke="#2D4B3B" strokeWidth="3.5" strokeLinecap="round" />
          {[32, 65, 98, 130, 162, 195, 228].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i % 2 === 0 ? 15 : 13}
              r="3.2"
              fill="#FFE4A3"
              opacity={i % 2 === 0 ? 0.95 : 0.78}
            />
          ))}
        </svg>

        {/* Mantel Shelf + Candles */}
        <div className="relative flex w-full items-end justify-between px-4">
          {/* Left brass candlestick */}
          <div className="flex flex-col items-center">
            <motion.span
              animate={prefersReduced ? undefined : { scale: [1, 1.16, 0.95, 1], opacity: [0.85, 1, 0.85] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="mb-0.5 h-2.5 w-1.5 rounded-full bg-[#FFD27D] shadow-[0_0_10px_#FFB84D]"
            />
            <div className="h-5 w-1.5 rounded-t-xs bg-[#FBF2E4]" />
            <div className="h-2 w-3.5 rounded-xs bg-[#C89E54]" />
          </div>

          {/* Framed miniature botanical art on mantel */}
          <div className="mb-0.5 hidden h-9 w-12 items-center justify-center rounded-xs border-2 border-[#AE874A]/80 bg-[#2C1018] shadow-md sm:flex">
            <span className="text-[10px] text-[#EED5A8]">♡</span>
          </div>

          {/* Right brass candlestick */}
          <div className="flex flex-col items-center">
            <motion.span
              animate={prefersReduced ? undefined : { scale: [1, 1.14, 0.96, 1], opacity: [0.88, 1, 0.86] }}
              transition={{ repeat: Infinity, duration: 1.8, delay: 0.3 }}
              className="mb-0.5 h-2.5 w-1.5 rounded-full bg-[#FFD27D] shadow-[0_0_10px_#FFB84D]"
            />
            <div className="h-6 w-1.5 rounded-t-xs bg-[#FBF2E4]" />
            <div className="h-2 w-3.5 rounded-xs bg-[#C89E54]" />
          </div>
        </div>

        {/* Carved Walnut Mantel Beam */}
        <div className="h-3.5 w-[106%] rounded-xs border-y border-[#9E7438]/60 bg-[linear-gradient(180deg,#5C3625_0%,#3C2016_100%)] shadow-lg" />

        {/* Stone Fireplace Body & Hearth Fire */}
        <div className="relative flex h-32 w-[92%] items-end justify-center border-x-8 border-t-8 border-[#3B2118] bg-[linear-gradient(180deg,#1F0C0D_0%,#140708_100%)] px-3 pb-2 shadow-[inset_0_10px_24px_rgba(0,0,0,0.85)] sm:h-40">
          {/* Brick / stone interior subtle texture */}
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, transparent 0px, transparent 14px, rgba(255,214,170,0.12) 15px)',
            }}
          />

          {/* Glowing warm fire bounce */}
          <motion.div
            animate={prefersReduced ? undefined : { opacity: [0.65, 0.9, 0.7] }}
            transition={{ repeat: Infinity, duration: 1.7 }}
            className="absolute bottom-1 h-24 w-28 rounded-full bg-[radial-gradient(circle,rgba(255,148,54,0.68)_0%,rgba(196,42,30,0.28)_55%,transparent_80%)] blur-lg"
          />

          {/* Animated Multi-Layer Fireplace Flames */}
          <div className="relative z-10 flex items-end justify-center gap-1">
            {/* Charred logs */}
            <div className="absolute -bottom-0.5 h-3.5 w-24 rounded-full bg-[#2F150E] shadow-inner" />
            <motion.svg viewBox="0 0 110 80" className="relative h-20 w-28" fill="none">
              {/* Outer crimson-orange flame */}
              <motion.path
                d="M55 8 C55 8, 82 32, 82 54 C82 68, 70 76, 55 76 C40 76, 28 68, 28 54 C28 32, 55 8, 55 8 Z"
                fill="#E05324"
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        d: [
                          'M55 8 C55 8, 82 32, 82 54 C82 68, 70 76, 55 76 C40 76, 28 68, 28 54 C28 32, 55 8, 55 8 Z',
                          'M58 5 C58 5, 85 30, 80 55 C78 69, 69 76, 55 76 C41 76, 30 67, 30 52 C30 33, 52 10, 58 5 Z',
                          'M52 10 C52 10, 79 34, 83 54 C83 68, 71 76, 55 76 C39 76, 27 68, 29 53 C31 32, 56 12, 52 10 Z',
                        ],
                      }
                }
                transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
              />
              {/* Side tongues */}
              <motion.path
                d="M35 28 C35 28, 49 44, 46 60 C44 69, 36 74, 29 72 C22 70, 20 60, 24 47 C27 37, 35 28, 35 28 Z"
                fill="#FF8C3A"
                animate={prefersReduced ? undefined : { scaleY: [1, 1.12, 0.95, 1] }}
                transition={{ repeat: Infinity, duration: 1.1 }}
                style={{ transformOrigin: '34px 72px' }}
              />
              <motion.path
                d="M76 26 C76 26, 89 44, 86 60 C84 70, 76 74, 69 72 C62 69, 62 58, 66 45 C70 34, 76 26, 76 26 Z"
                fill="#FF8C3A"
                animate={prefersReduced ? undefined : { scaleY: [0.96, 1.14, 1, 0.96] }}
                transition={{ repeat: Infinity, duration: 1.25, delay: 0.25 }}
                style={{ transformOrigin: '75px 72px' }}
              />
              {/* Inner golden core */}
              <motion.path
                d="M55 24 C55 24, 70 42, 70 57 C70 67, 63 74, 55 74 C47 74, 40 67, 40 57 C40 42, 55 24, 55 24 Z"
                fill="#FFE08C"
                animate={prefersReduced ? undefined : { scale: [1, 1.08, 0.94, 1] }}
                transition={{ repeat: Infinity, duration: 0.9 }}
                style={{ transformOrigin: '55px 70px' }}
              />
            </motion.svg>
          </div>
        </div>
      </div>

      {/* === PLANE 1 (RIGHT): DECORATED CHRISTMAS TREE === */}
      <div className="absolute top-[8%] right-[3%] w-[24%] min-w-[110px] max-w-[205px] sm:right-[6%]">
        <svg viewBox="0 0 180 240" className="w-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]" fill="none">
          <defs>
            <linearGradient id="day6-tree-green" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#2F5944" />
              <stop offset="65%" stopColor="#1E3C2E" />
              <stop offset="100%" stopColor="#12271D" />
            </linearGradient>
          </defs>
          {/* Tree stand & cast floor shadow */}
          <ellipse cx="90" cy="226" rx="64" ry="8" fill="#0B0305" fillOpacity="0.6" />
          <rect x="78" y="198" width="24" height="26" rx="2" fill="#46281D" />

          {/* Pine tiers */}
          <path d="M90 105 L20 202 H160 Z" fill="url(#day6-tree-green)" />
          <path d="M90 66 L34 148 H146 Z" fill="url(#day6-tree-green)" />
          <path d="M90 32 L52 96 H128 Z" fill="url(#day6-tree-green)" />

          {/* Golden tinsel arcs */}
          <path d="M55 90 Q90 106 125 90" stroke="#D9B77E" strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="3 3" />
          <path d="M38 140 Q90 160 142 140" stroke="#D9B77E" strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="3 3" />
          <path d="M25 190 Q90 212 155 190" stroke="#D9B77E" strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="3 3" />

          {/* Wine & antique gold ornaments */}
          <circle cx="74" cy="76" r="4.5" fill="#9E2546" />
          <circle cx="104" cy="84" r="4.2" fill="#EED5A8" />
          <circle cx="62" cy="128" r="5" fill="#EED5A8" />
          <circle cx="116" cy="134" r="5.2" fill="#8D2341" />
          <circle cx="88" cy="122" r="4.5" fill="#9E2546" />
          <circle cx="48" cy="180" r="5.5" fill="#9E2546" />
          <circle cx="96" cy="176" r="5.2" fill="#EED5A8" />
          <circle cx="132" cy="182" r="5.5" fill="#9E2546" />

          {/* Warm twinkling fairy lights */}
          {[
            { cx: 88, cy: 62 },
            { cx: 70, cy: 102 },
            { cx: 110, cy: 108 },
            { cx: 52, cy: 152 },
            { cx: 92, cy: 154 },
            { cx: 128, cy: 156 },
            { cx: 38, cy: 192 },
            { cx: 76, cy: 194 },
            { cx: 118, cy: 192 },
          ].map((b, i) => (
            <motion.circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r="2.8"
              fill="#FFE49E"
              animate={prefersReduced ? undefined : { opacity: [0.4, 1, 0.45] }}
              transition={{ repeat: Infinity, duration: 2 + (i % 3) * 0.6, delay: i * 0.25 }}
            />
          ))}

          {/* Top Golden Star */}
          <path
            d="M90 12 L94.2 21.5 L104.5 22.4 L96.8 29.2 L99 39.2 L90 34 L81 39.2 L83.2 29.2 L75.5 22.4 L85.8 21.5 Z"
            fill="#F5DA92"
            stroke="#AE874A"
            strokeWidth="1.1"
          />
        </svg>
      </div>

      {/* === PLANE 2 (MIDGROUND): BURGUNDY VELVET SOFA WITH CREAM PILLOWS & THROW BLANKET === */}
      <div className="absolute bottom-[25%] left-[6%] hidden w-[34%] max-w-[300px] sm:block">
        <div className="relative h-28 w-full">
          {/* Sofa back & plush burgundy velvet cushions */}
          <div className="absolute inset-x-3 top-0 h-16 rounded-t-2xl border border-[#8E3C55]/55 bg-[linear-gradient(180deg,#6E1D34_0%,#4A1021_100%)] shadow-xl" />
          {/* Cream pillows & burgundy accent cushion */}
          <div className="absolute top-3 left-7 h-10 w-12 -rotate-6 rounded-lg border border-[#E6D3B8]/80 bg-[#F9F0E2] shadow-md" />
          <div className="absolute top-4 left-16 h-9 w-11 rotate-6 rounded-lg border border-[#D9B77E]/65 bg-[#842640] shadow-md" />
          {/* Draped warm cream blanket over sofa arm */}
          <div className="absolute top-7 right-6 z-10 h-16 w-12 rounded-md border border-[#E5D3B8]/85 bg-[linear-gradient(180deg,#FDF6EA_0%,#EADAC3_100%)] shadow-md" />
          {/* Sofa seat & armrests */}
          <div className="absolute inset-x-0 bottom-2 h-12 rounded-xl border border-[#8E3C55]/50 bg-[linear-gradient(180deg,#5C152B_0%,#390B19_100%)] shadow-2xl" />
          <div className="absolute bottom-0 left-4 h-3 w-3 rounded-b bg-[#3D2218]" />
          <div className="absolute right-4 bottom-0 h-3 w-3 rounded-b bg-[#3D2218]" />
        </div>
      </div>

      {/* === PLANE 3 (FOREGROUND): DARK WALNUT WOOD TABLE SURFACE === */}
      <div
        className="absolute inset-x-0 bottom-0 h-[28%] border-t-2 border-[#9B6D43]/45 bg-[linear-gradient(180deg,#3C2117_0%,#29140E_55%,#1A0B07_100%)] shadow-[0_-18px_40px_rgba(0,0,0,0.6)]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,220,180,0.025) 0px, rgba(255,220,180,0.025) 3px, transparent 3px, transparent 42px)',
        }}
      />
    </motion.div>
  )
}
