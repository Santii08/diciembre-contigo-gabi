import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { CountdownBreakdown } from '../../utils/dateUtils'

interface ChristmasClockProps {
  countdown: CountdownBreakdown
}

export function ChristmasClock({ countdown }: ChristmasClockProps) {
  const prefersReduced = useReducedMotion()

  const units = [
    { label: 'Días', value: countdown.days, offsetClass: 'sm:-translate-y-0.5' },
    { label: 'Horas', value: countdown.hours, offsetClass: 'sm:translate-y-0.5' },
    { label: 'Minutos', value: countdown.minutes, offsetClass: 'sm:-translate-y-0.5' },
    { label: 'Segundos', value: countdown.seconds, offsetClass: 'sm:translate-y-0.5' },
  ]

  return (
    <div className="mx-auto w-full max-w-lg">
      {/* Collector's header with fine engraved line */}
      <div className="mb-3 flex items-center justify-center gap-2.5 sm:gap-3">
        <span className="h-px w-5 bg-gradient-to-r from-transparent to-dorado/75 sm:w-12" />
        <p className="text-[10px] font-medium tracking-[0.14em] whitespace-nowrap text-tinta-suave uppercase sm:text-[11px] sm:tracking-[0.2em]">
          {countdown.reached
            ? 'Navidad ha llegado'
            : 'Reloj navideño · Hora de Colombia'}
        </p>
        <span className="h-px w-5 bg-gradient-to-l from-transparent to-dorado/75 sm:w-12" />
      </div>

      {countdown.reached ? (
        <div className="paper-artisan mx-auto max-w-xs rounded-2xl border border-dorado/60 px-6 py-4 shadow-[0_8px_24px_-12px_rgba(121,45,71,0.22)]">
          <p className="font-display text-2xl font-semibold text-vino">
            ¡Feliz Navidad, Gabi! ♡
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-1.5 sm:gap-3">
          {units.map((unit, idx) => {
            const formatted = String(unit.value).padStart(2, '0')
            return (
              <div key={unit.label} className="flex items-center gap-1.5 sm:gap-3">
                <div
                  className={`paper-artisan relative flex w-[74px] flex-col items-center rounded-xl border border-dorado/65 px-1.5 py-2.5 shadow-[0_10px_22px_-14px_rgba(121,45,71,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] sm:w-[92px] sm:px-2 sm:py-3 ${unit.offsetClass}`}
                >
                  {/* Delicate inner brass frame & corner rivets */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-lg border border-dorado/30"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-1.5 h-1 w-1 rounded-full bg-dorado/70"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 h-1 w-1 rounded-full bg-dorado/70"
                  />

                  {/* Smooth numeral crossfade without layout jump */}
                  <div className="relative h-8 w-full overflow-clip text-center sm:h-9">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={formatted}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="font-display inline-block text-2xl leading-8 font-semibold text-vino tabular-nums sm:text-3xl sm:leading-9"
                      >
                        {formatted}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  {/* Thin horizontal hairline & label */}
                  <span className="my-1 h-px w-8 bg-rosa/80" aria-hidden="true" />
                  <span className="text-[9px] font-medium tracking-[0.08em] text-tinta-suave uppercase sm:text-[10.5px] sm:tracking-[0.14em]">
                    {unit.label}
                  </span>
                </div>

                {/* Tiny star separator between plaques */}
                {idx < units.length - 1 && (
                  <svg
                    viewBox="0 0 12 12"
                    className="hidden h-2.5 w-2.5 shrink-0 text-dorado sm:block"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 0.5 L7.3 4.7 L11.5 6 L7.3 7.3 L6 11.5 L4.7 7.3 L0.5 6 L4.7 4.7 Z"
                      fill="currentColor"
                    />
                  </svg>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
