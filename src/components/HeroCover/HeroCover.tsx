import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { HERO_CONTENT } from '../../data/messages'
import { getCountdownToChristmas, TOTAL_DAYS } from '../../utils/dateUtils'
import { soundEngine } from '../../utils/sound'
import { ChristmasClock } from './ChristmasClock'
import { ChristmasScene } from './ChristmasScene'

interface HeroCoverProps {
  completedCount: number
  onStartMusic?: () => void
  onDiscover: () => void
}

export function HeroCover({ completedCount, onStartMusic, onDiscover }: HeroCoverProps) {
  const [countdown, setCountdown] = useState(() => getCountdownToChristmas())
  const [isOpening, setIsOpening] = useState(false)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToChristmas())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const handleDiscoverClick = () => {
    if (isOpening) return
    setIsOpening(true)
    onStartMusic?.()
    soundEngine.playOpenGift()
    const delay = prefersReduced ? 200 : 980
    window.setTimeout(() => {
      onDiscover()
    }, delay)
  }

  const progressPct = Math.round((completedCount / TOTAL_DAYS) * 100)

  return (
    <motion.section
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
      animate={
        isOpening
          ? { opacity: 0, scale: prefersReduced ? 1 : 1.02 }
          : { opacity: 1, scale: 1 }
      }
      transition={{
        duration: isOpening ? (prefersReduced ? 0.2 : 0.45) : 0.55,
        delay: isOpening ? (prefersReduced ? 0 : 0.52) : 0,
        ease: 'easeOut',
      }}
      className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-6 sm:px-8 sm:py-8"
    >
      {/* Subtle outer editorial double-hairline frame around the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-3 hidden rounded-[1.5rem] border border-dorado/25 sm:inset-5 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-5 hidden rounded-[1.15rem] border border-rosa/45 md:inset-7 md:block"
      />

      <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* 1. Upper Illustrated Christmas Scene */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="w-full"
        >
          <ChristmasScene isOpening={isOpening} />
        </motion.div>

        {/* 2. Printed Editorial Special Edition Stamp */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mt-1 inline-flex items-center gap-2 border-y border-dorado/55 bg-blanco/65 px-3.5 py-1 sm:gap-2.5 sm:px-4 sm:py-1.5"
        >
          <svg viewBox="0 0 12 12" className="h-2 w-2 shrink-0 text-dorado-dark sm:h-2.5 sm:w-2.5" aria-hidden="true">
            <path d="M6 0.5 L7.4 4.6 L11.5 6 L7.4 7.4 L6 11.5 L4.6 7.4 L0.5 6 L4.6 4.6 Z" fill="currentColor" />
          </svg>
          <span className="text-[9.5px] font-semibold tracking-[0.15em] whitespace-nowrap text-vino uppercase sm:text-[11px] sm:tracking-[0.22em]">
            Edición especial · 3 al 24 de diciembre
          </span>
          <svg viewBox="0 0 12 12" className="h-2 w-2 shrink-0 text-dorado-dark sm:h-2.5 sm:w-2.5" aria-hidden="true">
            <path d="M6 0.5 L7.4 4.6 L11.5 6 L7.4 7.4 L6 11.5 L4.6 7.4 L0.5 6 L4.6 4.6 Z" fill="currentColor" />
          </svg>
        </motion.div>

        {/* 3. Hero Editorial Title */}
        <motion.h1
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22 }}
          className="font-display mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[2.15rem] leading-[1.12] font-semibold tracking-tight text-vino sm:text-5xl md:text-[3.2rem]"
        >
          <span>Diciembre</span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="font-letter text-[1.08em] font-semibold italic text-vino-dark">
              contigo, Gabi
            </span>
            <span className="inline-flex items-center" aria-label="corazón">
              <svg
                viewBox="0 0 32 30"
                className="h-6 w-6 text-vino sm:h-8 sm:w-8"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M16 27.5 C16 27.5 3.5 19.2 3.5 10.6 C3.5 6 7 2.8 11.2 2.8 C13.6 2.8 15.2 4.1 16 5.6 C16.8 4.1 18.4 2.8 20.8 2.8 C25 2.8 28.5 6 28.5 10.6 C28.5 19.2 16 27.5 16 27.5 Z"
                  fill="#EFCFD4"
                  fillOpacity="0.65"
                  stroke="#792D47"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 8.5 C10.3 7.2 11.8 6.6 13 6.8"
                  stroke="#D9B77E"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </motion.h1>

        {/* Subtle ornamental divider */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scaleX: 0.7 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          aria-hidden="true"
          className="mt-2.5 flex items-center justify-center gap-3 text-dorado-dark"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-dorado" />
          <span className="h-1.5 w-1.5 rotate-45 bg-dorado" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-dorado" />
        </motion.div>

        {/* 4. Dedication Letter Note Card (slightly asymmetric crafted feel) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.32 }}
          className="paper-artisan relative mt-4 w-full max-w-[34rem] rounded-xl border border-dorado/50 px-6 py-5 shadow-[0_18px_38px_-22px_rgba(121,45,71,0.32),0_3px_10px_-4px_rgba(121,45,71,0.08)] sm:px-9 sm:py-6 md:-rotate-[0.45deg]"
        >
          {/* Blind-debossed inner stationery border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-lg border border-rosa/60"
          />

          {/* Pressed-tulip corner ornament on top right of the note */}
          <svg
            viewBox="0 0 48 48"
            className="pointer-events-none absolute top-1.5 right-1.5 h-7 w-7 opacity-80 sm:top-2.5 sm:right-2.5 sm:h-9 sm:w-9"
            fill="none"
            aria-hidden="true"
          >
            <path d="M12 38 C18 28, 23 21, 29 14" stroke="#456556" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M18 32 C12 29, 10 24, 13 21 C16 23, 17 27, 18 32 Z" fill="#456556" fillOpacity="0.4" />
            <path d="M29 14 C22 17, 20 11, 24 7 C27 9, 28 11, 29 14 Z" fill="#EFCFD4" stroke="#792D47" strokeWidth="1" />
            <path d="M29 14 C36 16, 37 10, 33 6 C30 8, 29 11, 29 14 Z" fill="#792D47" fillOpacity="0.65" />
            <circle cx="38" cy="20" r="1.4" fill="#D9B77E" />
          </svg>

          <p className="font-letter relative z-10 mx-auto max-w-[44ch] px-3 pt-1 text-[1.16rem] leading-[1.68] text-tinta italic sm:px-4 sm:text-[1.3rem]">
            “{HERO_CONTENT.subtitle}”
          </p>

          <div className="relative z-10 mt-2.5 flex items-center justify-center gap-2 text-xs tracking-[0.16em] text-tinta-suave uppercase">
            <span className="h-px w-5 bg-dorado/70" />
            <span className="font-letter text-sm font-semibold tracking-normal text-vino normal-case italic">
              Con todo mi cariño, Daniel
            </span>
            <span className="h-px w-5 bg-dorado/70" />
          </div>
        </motion.div>

        {/* 5. Collector's Christmas Countdown */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.42 }}
          className="mt-6 w-full"
        >
          <ChristmasClock countdown={countdown} />
        </motion.div>

        {/* 6. Embroidered Silk-Ribbon Progress Indicator */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mx-auto mt-5 w-full max-w-sm"
        >
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="font-medium tracking-[0.12em] text-tinta-suave uppercase">
              Tu progreso
            </span>
            <span className="font-letter text-base font-semibold text-vino">
              {completedCount} de {TOTAL_DAYS} regalos descubiertos
            </span>
          </div>

          <div className="ribbon-track relative h-3 w-full rounded-full p-[2px]">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-vino-dark via-vino to-vino-light transition-all duration-700 ease-out"
              style={{ width: `${Math.max(progressPct, completedCount > 0 ? 6 : 0)}%` }}
            >
              {/* Small gold-rimmed heart charm at the tip of progress */}
              <span
                aria-hidden="true"
                className="absolute top-1/2 -right-2 flex h-4.5 w-4.5 -translate-y-1/2 items-center justify-center rounded-full border border-dorado bg-blanco shadow-xs"
              >
                <svg viewBox="0 0 14 14" className="h-2.5 w-2.5 text-vino" fill="currentColor">
                  <path d="M7 12.2S1.5 8.5 1.5 4.8C1.5 2.9 3 1.6 4.7 1.6c1 0 1.8.5 2.3 1.2.5-.7 1.3-1.2 2.3-1.2 1.7 0 3.2 1.3 3.2 3.2C12.5 8.5 7 12.2 7 12.2z" />
                </svg>
              </span>
            </div>
          </div>
        </motion.div>

        {/* 7. Crafted Wine Primary Action Button */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.58 }}
          className="mt-6"
        >
          <motion.button
            type="button"
            disabled={isOpening}
            onClick={handleDiscoverClick}
            whileHover={isOpening ? undefined : { y: -2 }}
            whileTap={isOpening ? undefined : { scale: 0.98 }}
            className="btn-artisan-wine group inline-flex min-h-13 cursor-pointer items-center gap-3 rounded-full border border-dorado/60 px-8 py-3.5 text-base font-medium tracking-wide text-blanco disabled:cursor-wait"
          >
            {/* Custom Illustrated Calendar-Heart Icon */}
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-dorado-light transition-transform duration-300 group-hover:scale-110"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="5"
                width="18"
                height="16"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path d="M3 9.5 H21" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 3 V6.5 M16 3 V6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path
                d="M12 18.2 C12 18.2 8.6 16 8.6 13.8 C8.6 12.6 9.5 11.8 10.6 11.8 C11.3 11.8 11.8 12.2 12 12.6 C12.2 12.2 12.7 11.8 13.4 11.8 C14.5 11.8 15.4 12.6 15.4 13.8 C15.4 16 12 18.2 12 18.2 Z"
                fill="currentColor"
              />
            </svg>
            <span>{isOpening ? 'Abriendo tu calendario...' : HERO_CONTENT.cta}</span>
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  )
}
