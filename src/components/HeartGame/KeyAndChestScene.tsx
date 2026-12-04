import { motion, useReducedMotion } from 'framer-motion'
import { KeyRound, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DAY_4_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'

interface KeyAndChestSceneProps {
  onOpenLetter: () => void
}

const SWIRL_PARTICLES = [
  { startX: -120, startY: -78, color: '#F09BB0', delay: 0 },
  { startX: 120, startY: -74, color: '#EED5A8', delay: 0.2 },
  { startX: -130, startY: 48, color: '#D9B77E', delay: 0.45 },
  { startX: 128, startY: 44, color: '#F09BB0', delay: 0.7 },
  { startX: 0, startY: -108, color: '#FFF4D6', delay: 0.85 },
  { startX: -82, startY: -32, color: '#B84A69', delay: 0.3 },
  { startX: 84, startY: -26, color: '#EED5A8', delay: 0.55 },
  { startX: -62, startY: 78, color: '#F7E4E7', delay: 0.75 },
  { startX: 66, startY: 74, color: '#D9B77E', delay: 1.0 },
  { startX: 0, startY: 94, color: '#F09BB0', delay: 1.2 },
  { startX: -46, startY: -88, color: '#EED5A8', delay: 0.6 },
  { startX: 46, startY: -88, color: '#F09BB0', delay: 0.8 },
]

export function KeyAndChestScene({ onOpenLetter }: KeyAndChestSceneProps) {
  const prefersReduced = useReducedMotion()
  const [phase, setPhase] = useState<'forming-key' | 'key-ready' | 'opening-chest' | 'chest-open'>(
    prefersReduced ? 'key-ready' : 'forming-key',
  )

  // ~5.6s swirling 6-heart coalescence into the antique golden key
  useEffect(() => {
    if (phase !== 'forming-key') return
    if (prefersReduced) {
      setPhase('key-ready')
      return
    }
    const timer = window.setTimeout(() => {
      setPhase('key-ready')
      soundEngine.playHeartPop()
    }, 5600)
    return () => window.clearTimeout(timer)
  }, [phase, prefersReduced])

  // ~4.6s key glides into lock, turns, hinged lid opens smoothly, warm glow + envelope rise
  useEffect(() => {
    if (phase !== 'opening-chest') return
    if (prefersReduced) {
      setPhase('chest-open')
      return
    }
    const timer = window.setTimeout(() => {
      setPhase('chest-open')
      soundEngine.playWinSparkle()
    }, 4600)
    return () => window.clearTimeout(timer)
  }, [phase, prefersReduced])

  const handleOpenChestClick = () => {
    if (phase !== 'key-ready') return
    soundEngine.playSoftTap()
    setPhase('opening-chest')
  }

  const isChestOpened = phase === 'opening-chest' || phase === 'chest-open'

  return (
    <div className="relative flex min-h-[455px] flex-col items-center justify-center overflow-clip rounded-2xl border border-dorado/60 bg-[radial-gradient(ellipse_at_top,#82233F_0%,#581228_54%,#2E0815_100%)] px-5 py-8 text-center text-crema shadow-inner sm:min-h-[495px]">
      {/* Subtle warm stars & candlelight bokeh */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {[
          { top: '12%', left: '14%', size: 2 },
          { top: '17%', left: '84%', size: 2.5 },
          { top: '34%', left: '10%', size: 2 },
          { top: '30%', left: '89%', size: 2 },
          { top: '76%', left: '15%', size: 2 },
          { top: '73%', left: '84%', size: 2.5 },
        ].map((s, i) => (
          <span
            key={i}
            className="animate-twinkle absolute rounded-full bg-dorado-light/85"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: `${i * 0.45}s`,
            }}
          />
        ))}

        {/* Soft ambient crimson-gold candlelight behind the chest */}
        <div
          className="absolute top-1/2 left-1/2 h-64 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-1000"
          style={{
            background:
              phase === 'chest-open' || phase === 'opening-chest'
                ? 'radial-gradient(circle, rgba(246,209,138,0.42) 0%, rgba(184,59,94,0.22) 50%, transparent 76%)'
                : 'radial-gradient(circle, rgba(184,59,94,0.28) 0%, rgba(217,183,126,0.12) 55%, transparent 78%)',
          }}
        />
      </div>

      {/* Central Interactive Stage */}
      <div className="relative flex h-68 w-full max-w-sm items-center justify-center">
        {/* Phase 1: Six glowing rose/gold hearts swirling together */}
        {phase === 'forming-key' &&
          SWIRL_PARTICLES.map((p, idx) => (
            <motion.svg
              key={idx}
              viewBox="0 0 16 16"
              className="absolute h-3.5 w-3.5 drop-shadow-[0_0_6px_rgba(238,213,168,0.65)]"
              initial={{ x: p.startX, y: p.startY, opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{
                x: [p.startX, p.startX * 0.42, -p.startX * 0.18, 0],
                y: [p.startY, p.startY * -0.35, p.startY * 0.14, -22],
                opacity: [0, 1, 1, 0],
                scale: [0.5, 1.15, 0.95, 0.35],
                rotate: [0, 160, 320, 480],
              }}
              transition={{ duration: 4.1, delay: p.delay, ease: 'easeInOut' }}
            >
              <path
                d="M8 14S2 10 2 5.6C2 3.5 3.6 2 5.4 2c1 0 2 .5 2.6 1.3C8.6 2.5 9.6 2 10.6 2 12.4 2 14 3.5 14 5.6 14 10 8 14 8 14z"
                fill={p.color}
              />
            </motion.svg>
          ))}

        {/* Ornate Antique Brass Key with Heart Bow */}
        {phase !== 'chest-open' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.35, y: -32, rotate: -14 }}
            animate={
              phase === 'forming-key'
                ? {
                    opacity: [0, 0, 0.9, 1],
                    scale: [0.35, 0.55, 0.96, 1],
                    y: -30,
                    rotate: [-14, -6, 0],
                  }
                : phase === 'key-ready'
                  ? { opacity: 1, scale: 1, y: -56, rotate: 0 }
                  : {
                      opacity: [1, 1, 1, 0],
                      scale: [1, 0.72, 0.7, 0.66],
                      y: [-56, 38, 38, 38],
                      rotate: [0, 0, 90, 90],
                    }
            }
            transition={{
              duration:
                phase === 'forming-key' ? 5.4 : phase === 'opening-chest' ? 2.4 : 0.7,
              times:
                phase === 'forming-key' || phase === 'opening-chest'
                  ? [0, 0.42, 0.78, 1]
                  : undefined,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-30"
          >
            <svg
              viewBox="0 0 80 124"
              className="h-28 w-20 drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="brass-gold" x1="15%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#F9ECCB" />
                  <stop offset="45%" stopColor="#D9B77E" />
                  <stop offset="100%" stopColor="#8E662C" />
                </linearGradient>
                <linearGradient id="ruby-heart" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor="#9E2D4C" />
                  <stop offset="100%" stopColor="#4A0F20" />
                </linearGradient>
              </defs>

              <path
                d="M40 48 C40 48 18 34 18 20.5 C18 12 24.5 6.5 31.8 6.5 C35.8 6.5 38.5 8.5 40 11.4 C41.5 8.5 44.2 6.5 48.2 6.5 C55.5 6.5 62 12 62 20.5 C62 34 40 48 40 48 Z"
                fill="url(#brass-gold)"
                stroke="#76511F"
                strokeWidth="1.4"
              />
              <path
                d="M40 37 C40 37 28.5 28.5 28.5 21 C28.5 16.8 31.8 14 35 14 C37.2 14 39 15.2 40 17.2 C41 15.2 42.8 14 45 14 C48.2 14 51.5 16.8 51.5 21 C51.5 28.5 40 37 40 37 Z"
                fill="url(#ruby-heart)"
                stroke="#AE874A"
                strokeWidth="0.9"
              />
              <rect
                x="36.2"
                y="46"
                width="7.6"
                height="62"
                rx="3.8"
                fill="url(#brass-gold)"
                stroke="#76511F"
                strokeWidth="1.2"
              />
              {/* Key collar rings */}
              <rect x="33.5" y="50" width="13" height="4" rx="2" fill="#F9ECCB" stroke="#8E662C" strokeWidth="0.9" />
              <rect x="43.5" y="83" width="12" height="5.5" rx="1.8" fill="url(#brass-gold)" stroke="#76511F" strokeWidth="0.9" />
              <rect x="43.5" y="95" width="16" height="6" rx="2" fill="url(#brass-gold)" stroke="#76511F" strokeWidth="0.9" />
            </svg>
          </motion.div>
        )}

        {/* Dimensional Lacquered Vinotinto & Crimson Jewelry Chest */}
        {phase !== 'forming-key' && (
          <motion.div
            initial={{ opacity: 0, y: 42, scale: 0.92 }}
            animate={{ opacity: 1, y: 36, scale: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute flex w-64 flex-col items-center select-none sm:w-72"
            style={{ perspective: '900px' }}
          >
            {/* Soft dark shadow on velvet surface */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 h-7 w-56 rounded-full bg-black/50 blur-md"
            />

            {/* Chest Hinge Assembly + Velvet Interior + Emerging Sealed Letter */}
            <div className="relative h-40 w-56 sm:w-60">
              {/* Warm soft glow radiating upward from inside velvet cavity when open */}
              {isChestOpened && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleY: 0.4 }}
                  animate={{
                    opacity: phase === 'chest-open' ? 0.95 : [0, 0.35, 0.9],
                    scaleY: phase === 'chest-open' ? 1 : [0.4, 0.8, 1],
                  }}
                  transition={{
                    duration: phase === 'opening-chest' ? 2.2 : 0.9,
                    delay: phase === 'opening-chest' ? 2.0 : 0,
                  }}
                  style={{ transformOrigin: 'bottom center' }}
                  className="pointer-events-none absolute -top-12 left-4 right-4 z-0 h-28 rounded-t-full bg-[radial-gradient(ellipse_at_bottom,rgba(255,232,175,0.68)_0%,rgba(232,148,170,0.22)_48%,transparent_78%)] blur-md"
                />
              )}

              {/* Back Interior Wall (Burgundy velvet box back & rim visible behind the letter) */}
              <div
                aria-hidden="true"
                className="absolute inset-x-1.5 top-[42px] z-0 h-10 rounded-t-md border-x border-t border-[#C89F5C]/70 bg-gradient-to-b from-[#2E0713] to-[#4A1022] shadow-inner"
              />

              {/* Sealed Cotton Envelope tucked INSIDE the velvet box, rising gracefully when opened */}
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.84 }}
                animate={
                  phase === 'chest-open'
                    ? { opacity: 1, y: -44, scale: 1 }
                    : phase === 'opening-chest'
                      ? { opacity: [0, 0, 0.9, 1], y: [24, 24, -18, -36], scale: [0.84, 0.84, 0.95, 0.98] }
                      : { opacity: 0, y: 24, scale: 0.84 }
                }
                transition={{
                  duration: phase === 'opening-chest' ? 2.4 : 0.85,
                  delay: phase === 'opening-chest' ? 2.0 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute inset-x-0 top-[26px] z-10 flex justify-center"
              >
                <div className="relative flex h-24 w-38 items-center justify-center overflow-hidden rounded-md border border-[#D4B074] bg-gradient-to-br from-[#FFFDF9] via-[#FDF5EA] to-[#F4E1DC] shadow-[0_12px_28px_-6px_rgba(18,3,8,0.65)]">
                  {/* Inner fine hairline frame */}
                  <div className="pointer-events-none absolute inset-1.5 rounded-sm border border-[#E5C6CB]/75" />
                  {/* Realistic envelope flap with subtle depth */}
                  <svg viewBox="0 0 152 96" className="h-full w-full" fill="none" aria-hidden="true">
                    <path
                      d="M2 2 L76 54 L150 2"
                      fill="#F7E5E7"
                      fillOpacity="0.88"
                      stroke="#D4B074"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M2 94 L58 46 M150 94 L94 46"
                      stroke="#DFC4BC"
                      strokeWidth="1"
                      strokeOpacity="0.7"
                    />
                    {/* Sculpted Crimson Wax Seal */}
                    <circle cx="76" cy="51" r="14" fill="#63162D" />
                    <circle cx="76" cy="51" r="11.5" fill="#82223F" stroke="#AE874A" strokeWidth="1" />
                    <path
                      d="M76 57.5 C76 57.5 69.2 52.8 69.2 48.2 C69.2 45.8 71 44.2 73 44.2 C74.3 44.2 75.3 45 76 46 C76.7 45 77.7 44.2 79 44.2 C81 44.2 82.8 45.8 82.8 48.2 C82.8 52.8 76 57.5 76 57.5 Z"
                      fill="#FFF8F0"
                    />
                  </svg>
                </div>
              </motion.div>

              {/* 3D Hinged Domed Chest Lid (rotates backward smoothly around its back hinge) */}
              <motion.div
                initial={false}
                animate={
                  isChestOpened
                    ? {
                        rotateX: -112,
                        y: -14,
                        scaleY: 0.72,
                        filter: 'brightness(0.84)',
                      }
                    : {
                        rotateX: 0,
                        y: 0,
                        scaleY: 1,
                        filter: 'brightness(1)',
                      }
                }
                transition={{
                  duration: phase === 'opening-chest' ? 2.4 : 0.7,
                  delay: phase === 'opening-chest' ? 1.85 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: '50% 100%', transformStyle: 'preserve-3d' }}
                className="relative z-15 h-[56px] w-full overflow-hidden rounded-t-[26px] border-2 border-[#D4AF6E] bg-[linear-gradient(180deg,#922846_0%,#6D1831_52%,#4C0E21_100%)] shadow-[inset_0_4px_10px_rgba(255,222,228,0.22),0_4px_12px_rgba(0,0,0,0.35)]"
              >
                {/* Wood/Lacquer Gloss Reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-1.5 h-3 rounded-full bg-gradient-to-b from-white/20 to-transparent"
                />
                {/* Antique Brass Lid Straps */}
                <div className="absolute inset-y-0 left-7 w-2.5 border-x border-[#9A7136]/75 bg-[linear-gradient(90deg,#B68A47,#F3DDA9,#B68A47)]" />
                <div className="absolute inset-y-0 right-7 w-2.5 border-x border-[#9A7136]/75 bg-[linear-gradient(90deg,#B68A47,#F3DDA9,#B68A47)]" />
                {/* Lid Bottom Brass Trim */}
                <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#9E7438,#EED5A8,#9E7438)]" />
              </motion.div>

              {/* Lower Velvet & Lacquered Vinotinto Chest Body (Foreground z-20 so envelope rises from inside!) */}
              <div className="relative z-20 -mt-px h-[96px] w-full overflow-hidden rounded-b-xl border-2 border-[#C89F5C] bg-[linear-gradient(180deg,#6E1932_0%,#531024_58%,#360816_100%)] shadow-[inset_0_2px_6px_rgba(255,214,222,0.16),0_18px_32px_-8px_rgba(0,0,0,0.6)]">
                {/* Brass Top Trim Lip */}
                <div className="absolute inset-x-0 top-0 h-2 border-b border-[#8F672D]/70 bg-[linear-gradient(180deg,#F3DDA9,#C49751)]" />

                {/* Vertical Brass Straps with Rivets */}
                <div className="absolute inset-y-0 left-7 flex w-2.5 flex-col items-center justify-between border-x border-[#9A7136]/75 bg-[linear-gradient(90deg,#B68A47,#F3DDA9,#B68A47)] py-3.5">
                  <span className="h-1 w-1 rounded-full bg-[#6E4D1B]" />
                  <span className="h-1 w-1 rounded-full bg-[#6E4D1B]" />
                </div>
                <div className="absolute inset-y-0 right-7 flex w-2.5 flex-col items-center justify-between border-x border-[#9A7136]/75 bg-[linear-gradient(90deg,#B68A47,#F3DDA9,#B68A47)] py-3.5">
                  <span className="h-1 w-1 rounded-full bg-[#6E4D1B]" />
                  <span className="h-1 w-1 rounded-full bg-[#6E4D1B]" />
                </div>

                {/* Brass Corner Brackets */}
                <div className="absolute bottom-0 left-0 h-4 w-4 rounded-tr-md border-t border-r border-[#AE874A] bg-[#DFBE81]" />
                <div className="absolute right-0 bottom-0 h-4 w-4 rounded-tl-md border-t border-l border-[#AE874A] bg-[#DFBE81]" />

                {/* Ornate Antique Gold Heart Lockplate */}
                <div className="relative mx-auto mt-1 flex h-12 w-12 items-center justify-center rounded-b-xl border border-[#8E662C] bg-[radial-gradient(circle_at_35%_25%,#FAF0CD,#D8AE68,#966D31)] shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
                  {/* Heart-shaped Brass Engraving + Keyhole */}
                  <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" aria-hidden="true">
                    <path
                      d="M18 30 C18 30 6 22.5 6 14.2 C6 9.8 9.4 6.8 13.3 6.8 C15.6 6.8 17.2 8 18 9.6 C18.8 8 20.4 6.8 22.7 6.8 C26.6 6.8 30 9.8 30 14.2 C30 22.5 18 30 18 30 Z"
                      fill="#5A1429"
                      stroke="#AE874A"
                      strokeWidth="1"
                    />
                    {/* Keyhole slot */}
                    <circle cx="18" cy="15.5" r="2.3" fill="#1D040B" />
                    <path d="M16.9 16.8 L19.1 16.8 L19.6 22.2 L16.4 22.2 Z" fill="#1D040B" />
                  </svg>
                </div>

                {/* Subtle Bottom Base Molding */}
                <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-[#8D652B] via-[#D9B77E] to-[#8D652B]" />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Natural, Minimal Narrative Copy & Controls */}
      <motion.div
        key={phase}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-20 mt-4 flex max-w-lg flex-col items-center gap-4"
      >
        <p className="font-letter text-xl leading-relaxed text-crema italic sm:text-2xl">
          {phase === 'forming-key'
            ? 'Todos los corazones juntos hacen una llave para tu regalito'
            : phase === 'key-ready'
              ? DAY_4_CONTENT.keyQuote
              : phase === 'opening-chest'
                ? 'perame gabi que la llave no entra'
                : 'Para ti, con todo mi cariño ♡'}
        </p>

        {phase === 'key-ready' && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleOpenChestClick}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-6 py-2.5 text-sm font-semibold text-tinta shadow-[0_12px_26px_-8px_rgba(0,0,0,0.45)] transition-transform"
          >
            <KeyRound className="h-4 w-4 text-vino-dark" aria-hidden="true" />
            <span>Abrir el cofre</span>
          </motion.button>
        )}

        {phase === 'chest-open' && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              soundEngine.playOpenGift()
              onOpenLetter()
            }}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-dorado bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-7 py-3 text-sm font-semibold text-tinta shadow-[0_12px_26px_-8px_rgba(0,0,0,0.45)] transition-transform"
          >
            <Sparkles className="h-4 w-4 text-vino-dark" aria-hidden="true" />
            <span>Abrir mi carta ❤️</span>
          </motion.button>
        )}
      </motion.div>
    </div>
  )
}
