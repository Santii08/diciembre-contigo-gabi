import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import type { EditorialTemplate } from './EditorialModal'

interface NarrativeRevealProps {
  day: number
  template: EditorialTemplate
  skipInitially: boolean
  children: ReactNode
}

export function NarrativeReveal({
  day,
  template,
  skipInitially,
  children,
}: NarrativeRevealProps) {
  const prefersReduced = useReducedMotion()
  const [revealed, setRevealed] = useState(skipInitially || Boolean(prefersReduced))

  useEffect(() => {
    if (skipInitially || prefersReduced) {
      setRevealed(true)
      return
    }
    setRevealed(false)
    const id = window.setTimeout(() => {
      setRevealed(true)
    }, 950)
    return () => window.clearTimeout(id)
  }, [day, skipInitially, prefersReduced])

  const isEnvelopeStyle =
    template === 'letter' || template === 'poem' || template === 'photos'

  if (revealed) {
    return (
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center py-8 text-center">
      {isEnvelopeStyle ? (
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="relative flex flex-col items-center"
        >
          <svg viewBox="0 0 220 150" className="h-36 w-52 drop-shadow-md" fill="none" aria-hidden="true">
            <rect x="16" y="28" width="188" height="106" rx="8" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="2" />
            <path d="M18 131 L110 74 L202 131" fill="#F8E2E6" stroke="#EFCFD4" strokeWidth="1.2" />
            {/* Animated Flap opening */}
            <motion.path
              d="M18 30 L110 88 L202 30 Z"
              fill="#F7E4E7"
              stroke="#D9B77E"
              strokeWidth="1.8"
              initial={{ scaleY: 1 }}
              animate={{ scaleY: -0.55, opacity: 0.55 }}
              transition={{ duration: 0.65, delay: 0.2 }}
              style={{ transformOrigin: '110px 30px' }}
            />
            {/* Breaking Wax Seal */}
            <motion.g
              initial={{ scale: 1, opacity: 1 }}
              animate={{ scale: 1.25, opacity: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              style={{ transformOrigin: '110px 84px' }}
            >
              <circle cx="110" cy="84" r="15" fill="#792D47" stroke="#D9B77E" strokeWidth="1.5" />
              <text x="110" y="88" textAnchor="middle" fill="#FFF8F0" fontSize="10" fontFamily="serif">
                ♡
              </text>
            </motion.g>
          </svg>
          <p className="font-letter mt-2 text-lg text-vino italic">
            Desatando tu sobre del {day} de diciembre...
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="relative flex flex-col items-center"
        >
          <svg viewBox="0 0 200 160" className="h-36 w-48 drop-shadow-md" fill="none" aria-hidden="true">
            {/* Warm golden light */}
            <motion.ellipse
              cx="100"
              cy="68"
              rx="52"
              ry="26"
              fill="#D9B77E"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 0.45, scale: 1.1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            />
            {/* Gift base */}
            <rect x="48" y="66" width="104" height="72" rx="6" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="2" />
            <rect x="92" y="66" width="16" height="72" fill="#792D47" />
            <rect x="48" y="96" width="104" height="12" fill="#792D47" />
            {/* Lifting Lid + Bow */}
            <motion.g
              initial={{ y: 0, rotate: 0 }}
              animate={{ y: -26, rotate: -10, opacity: 0.85 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '52px 66px' }}
            >
              <rect x="42" y="50" width="116" height="18" rx="4" fill="#F8E2E6" stroke="#D9B77E" strokeWidth="2" />
              <rect x="92" y="50" width="16" height="18" fill="#792D47" />
              <path d="M98 50 C82 32, 66 38, 72 48 C78 54, 90 50, 98 50 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
              <path d="M102 50 C118 32, 134 38, 128 48 C122 54, 110 50, 102 50 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
            </motion.g>
          </svg>
          <p className="font-letter mt-2 text-lg text-vino italic">
            Desenvuelvo tu regalito del {day} de diciembre...
          </p>
        </motion.div>
      )}
    </div>
  )
}
