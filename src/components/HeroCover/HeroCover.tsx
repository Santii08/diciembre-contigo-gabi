import { motion } from 'framer-motion'
import { CalendarHeart, Gift, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HERO_CONTENT } from '../../data/messages'
import { getCountdownToChristmas, TOTAL_DAYS } from '../../utils/dateUtils'

interface HeroCoverProps {
  completedCount: number
  onDiscover: () => void
}

export function HeroCover({ completedCount, onDiscover }: HeroCoverProps) {
  const [countdown, setCountdown] = useState(() => getCountdownToChristmas())

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToChristmas())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="paper-card relative w-full max-w-3xl overflow-clip rounded-[2rem] border border-dorado/40 px-6 py-10 text-center shadow-[0_24px_70px_-20px_rgba(118,45,69,0.24)] sm:px-12 sm:py-14">
        {/* Delicate gold inner border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-dorado/25"
        />

        {/* Delicate Christmas Tree with Lights */}
        <div className="relative mx-auto mb-5 flex items-center justify-center gap-6">
          <svg
            className="h-36 w-32 drop-shadow-sm sm:h-44 sm:w-36"
            viewBox="0 0 160 190"
            fill="none"
            role="img"
            aria-label="Árbol de Navidad delicado con luces doradas"
          >
            {/* Star on top */}
            <path
              d="M80 10 L84.5 21 L96 22 L87 29.5 L89.5 41 L80 35 L70.5 41 L73 29.5 L64 22 L75.5 21 Z"
              fill="#D6B16D"
              className="animate-twinkle origin-center"
            />
            {/* Tree tiers */}
            <path
              d="M80 34 L46 82 L114 82 Z"
              fill="#762D45"
              fillOpacity="0.92"
              stroke="#D6B16D"
              strokeWidth="1.2"
            />
            <path
              d="M80 62 L34 120 L126 120 Z"
              fill="#762D45"
              fillOpacity="0.86"
              stroke="#D6B16D"
              strokeWidth="1.2"
            />
            <path
              d="M80 94 L24 156 L136 156 Z"
              fill="#762D45"
              fillOpacity="0.82"
              stroke="#D6B16D"
              strokeWidth="1.2"
            />
            {/* Trunk */}
            <rect x="70" y="156" width="20" height="20" rx="3" fill="#B18A44" />
            {/* Garlands */}
            <path
              d="M54 74 Q80 86 106 74"
              stroke="#EBD19E"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              fill="none"
            />
            <path
              d="M42 110 Q80 126 118 110"
              stroke="#EBD19E"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              fill="none"
            />
            <path
              d="M32 145 Q80 162 128 145"
              stroke="#EBD19E"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              fill="none"
            />
            {/* Lights & Hearts */}
            {[
              { cx: 78, cy: 62, c: '#F5DCE2', d: '0s' },
              { cx: 64, cy: 96, c: '#D6B16D', d: '0.5s' },
              { cx: 95, cy: 102, c: '#E8B9C4', d: '1s' },
              { cx: 52, cy: 136, c: '#D6B16D', d: '0.3s' },
              { cx: 82, cy: 130, c: '#FFFCF8', d: '0.9s' },
              { cx: 108, cy: 140, c: '#E8B9C4', d: '1.3s' },
            ].map((light, idx) => (
              <circle
                key={idx}
                cx={light.cx}
                cy={light.cy}
                r="4"
                fill={light.c}
                className="animate-twinkle"
                style={{ animationDelay: light.d }}
              />
            ))}
          </svg>

          {/* Central Gift Box */}
          <motion.div
            whileHover={{ y: -4, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="animate-float-slow relative flex h-28 w-28 flex-col items-center justify-center rounded-2xl border border-dorado/50 bg-gradient-to-br from-rosa-suave via-blanco to-rosa/40 shadow-lg sm:h-32 sm:w-32"
          >
            <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-vino/85" />
            <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-vino/85" />
            <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-dorado bg-blanco shadow-md">
              <Gift className="h-6 w-6 text-vino" aria-hidden="true" />
            </div>
            <span className="relative z-10 mt-1 rounded-full bg-vino px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-crema uppercase">
              Para Gabi
            </span>
          </motion.div>
        </div>

        {/* Eyebrow */}
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-dorado/40 bg-rosa-suave/60 px-3.5 py-1 text-xs font-medium tracking-[0.16em] text-vino uppercase">
          <Sparkles className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
          Edición Especial · 3 al 24 de diciembre
        </p>

        {/* Main Title */}
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-vino sm:text-5xl">
          {HERO_CONTENT.title}
        </h1>

        {/* Romantic Subtitle */}
        <p className="font-letter mx-auto mt-5 max-w-xl text-xl leading-relaxed text-tinta/90 italic sm:text-2xl">
          “{HERO_CONTENT.subtitle}”
        </p>

        {/* Countdown to Christmas */}
        <div className="mx-auto mt-7 max-w-md rounded-2xl border border-rosa/70 bg-blanco/80 px-4 py-4 shadow-inner">
          <p className="mb-2.5 text-xs font-medium tracking-[0.15em] text-tinta-suave uppercase">
            {countdown.reached ? '¡Llegó la Navidad!' : 'Cuenta regresiva para Navidad (Hora Colombia)'}
          </p>
          {countdown.reached ? (
            <p className="font-display text-xl font-semibold text-vino">
              ¡Feliz Navidad, Gabi! ♡
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Días', value: countdown.days },
                { label: 'Horas', value: countdown.hours },
                { label: 'Min', value: countdown.minutes },
                { label: 'Seg', value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-dorado/30 bg-crema px-2 py-2"
                >
                  <div className="font-display text-xl font-bold text-vino tabular-nums sm:text-2xl">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-[11px] font-medium text-tinta-suave">{item.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="mx-auto mt-6 max-w-sm">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-tinta-suave">
            <span>Tu progreso</span>
            <span className="font-semibold text-vino">
              {completedCount} de {TOTAL_DAYS} regalos descubiertos
            </span>
          </div>
          <div className="h-2.5 w-full overflow-clip rounded-full bg-rosa-suave">
            <div
              className="h-full rounded-full bg-gradient-to-r from-vino to-dorado transition-all duration-500"
              style={{ width: `${Math.round((completedCount / TOTAL_DAYS) * 100)}%` }}
            />
          </div>
        </div>

        {/* CTA Button */}
        <div className="mt-8 flex justify-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={onDiscover}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full bg-vino px-8 py-3.5 text-base font-medium text-blanco shadow-[0_12px_30px_-8px_rgba(118,45,69,0.55)] transition-colors hover:bg-vino-dark"
          >
            <CalendarHeart className="h-5 w-5 text-dorado-light" aria-hidden="true" />
            <span>{HERO_CONTENT.cta}</span>
          </motion.button>
        </div>
      </div>
    </section>
  )
}
