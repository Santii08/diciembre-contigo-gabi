import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Gift, Heart, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { FLOATING_VOUCHERS, type FloatingVoucher } from '../../data/floatingVouchers'
import { soundEngine } from '../../utils/sound'

interface FloatingVoucherHeartsProps {
  collectedVoucherIds: string[]
  onCollectVoucher: (voucher: FloatingVoucher) => void
}

const HEART_ANCHORS: Array<{ left: string; top: string; size: number; dur: number; dx: number; dy: number }> = [
  { left: '4%', top: '12%', size: 34, dur: 5.2, dx: 10, dy: -16 },
  { left: '91%', top: '15%', size: 36, dur: 5.8, dx: -12, dy: -14 },
  { left: '3%', top: '36%', size: 32, dur: 6.1, dx: 8, dy: 18 },
  { left: '93%', top: '42%', size: 34, dur: 5.4, dx: -10, dy: 15 },
  { left: '5%', top: '64%', size: 36, dur: 5.7, dx: 12, dy: -14 },
  { left: '92%', top: '68%', size: 32, dur: 6.3, dx: -9, dy: -18 },
  { left: '8%', top: '86%', size: 34, dur: 5.5, dx: 10, dy: 12 },
  { left: '88%', top: '86%', size: 35, dur: 5.9, dx: -11, dy: 14 },
]

export function FloatingVoucherHearts({
  collectedVoucherIds,
  onCollectVoucher,
}: FloatingVoucherHeartsProps) {
  const prefersReduced = useReducedMotion()
  const [revealedVoucher, setRevealedVoucher] = useState<FloatingVoucher | null>(null)
  const [poppedBurst, setPoppedBurst] = useState<{ left: string; top: string } | null>(null)

  const collectedSet = new Set(collectedVoucherIds)
  const uncollected = FLOATING_VOUCHERS.filter((v) => !collectedSet.has(v.id))
  const visibleBatch = uncollected.slice(0, HEART_ANCHORS.length)

  const handlePopHeart = (voucher: FloatingVoucher, anchor: (typeof HEART_ANCHORS)[number]) => {
    soundEngine.playHeartPop()
    setPoppedBurst({ left: anchor.left, top: anchor.top })
    window.setTimeout(() => setPoppedBurst(null), 700)
    onCollectVoucher(voucher)
    setRevealedVoucher(voucher)
    if (uncollected.length <= 1) {
      soundEngine.playWinSparkle()
    }
  }

  return (
    <>
      {/* Status Pill over Calendar indicating floating voucher hearts */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco/90 px-3.5 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
          <Heart className="h-3.5 w-3.5 fill-[#d6456c] text-[#d6456c]" aria-hidden="true" />
          <span>
            {collectedVoucherIds.length} de {FLOATING_VOUCHERS.length} vales sorpresa recolectados
          </span>
          {uncollected.length > 0 && (
            <span className="hidden text-tinta-suave sm:inline">
              · ¡Explota los corazones que vuelan alrededor!
            </span>
          )}
        </span>
      </div>

      {/* Floating Heart Layer around outer calendar margins */}
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        <AnimatePresence>
          {visibleBatch.map((voucher, idx) => {
            const anchor = HEART_ANCHORS[idx]
            const isGold = idx % 3 === 1
            return (
              <motion.button
                key={voucher.id}
                type="button"
                aria-label={`Abrir corazón sorpresa: ${voucher.tag}`}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={
                  prefersReduced
                    ? { opacity: 0.94, scale: 1 }
                    : {
                        opacity: 0.95,
                        scale: [1, 1.08, 1],
                        x: [0, anchor.dx, 0],
                        y: [0, anchor.dy, 0],
                      }
                }
                exit={{ opacity: 0, scale: 1.55 }}
                transition={{
                  duration: anchor.dur,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
                onClick={() => handlePopHeart(voucher, anchor)}
                style={{ left: anchor.left, top: anchor.top }}
                className="pointer-events-auto fixed -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 transition-transform hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-dorado"
              >
                <span className="relative flex items-center justify-center drop-shadow-[0_6px_14px_rgba(121,45,71,0.38)]">
                  <svg
                    width={anchor.size}
                    height={anchor.size}
                    viewBox="0 0 36 36"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 31.5S4.5 22.8 4.5 13.2C4.5 8.6 8.1 5 12.6 5c2.6 0 4.6 1.3 5.4 2.8C18.8 6.3 20.8 5 23.4 5c4.5 0 8.1 3.6 8.1 8.2C31.5 22.8 18 31.5 18 31.5z"
                      fill={isGold ? '#E5BC74' : '#C94269'}
                      stroke="#FFF6EB"
                      strokeWidth="2"
                    />
                    <path
                      d="M11 11.2c.9-1.6 2.5-2.4 4.1-2.2"
                      stroke="#FFF9F0"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      opacity="0.75"
                    />
                  </svg>
                  <Sparkles
                    className="absolute -top-1 -right-1 h-3 w-3 text-dorado-light"
                    aria-hidden="true"
                  />
                </span>
              </motion.button>
            )
          })}
        </AnimatePresence>

        {/* Quick burst halo on tap */}
        <AnimatePresence>
          {poppedBurst && (
            <motion.div
              initial={{ opacity: 0.9, scale: 0.4 }}
              animate={{ opacity: 0, scale: 2.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              style={{ left: poppedBurst.left, top: poppedBurst.top }}
              className="pointer-events-none fixed h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dorado bg-rosa-suave/60"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Voucher Discovery Pop-up Modal */}
      <AnimatePresence>
        {revealedVoucher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#28121b]/45 p-4 backdrop-blur-[2px]"
            onClick={() => setRevealedVoucher(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-artisan relative w-full max-w-md rounded-2xl border-2 border-dorado/85 p-6 text-center shadow-2xl sm:p-7"
            >
              <button
                type="button"
                aria-label="Cerrar vale sorpresa"
                onClick={() => setRevealedVoucher(null)}
                className="absolute top-3 right-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-dorado/45 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-dorado/75 bg-rosa-suave/70 text-vino shadow-xs">
                <Gift className="h-5 w-5" aria-hidden="true" />
              </div>

              <span className="mt-3 inline-block border-y border-dorado/60 px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] text-vino uppercase">
                Sorpresa atrapada · {revealedVoucher.tag}
              </span>

              <h3 className="font-display mt-3 text-2xl font-semibold text-vino">
                {revealedVoucher.title}
              </h3>

              <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta-suave">
                {revealedVoucher.description}
              </p>

              <p className="mt-3 text-xs font-medium text-vino">
                Guardado automáticamente en Premios y recuerdos ({collectedVoucherIds.length}/
                {FLOATING_VOUCHERS.length})
              </p>

              <button
                type="button"
                onClick={() => setRevealedVoucher(null)}
                className="btn-artisan-wine mt-5 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2 text-xs font-semibold text-blanco shadow-md"
              >
                <Heart className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                <span>Guardar vale y seguir ♡</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
