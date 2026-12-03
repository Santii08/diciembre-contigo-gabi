import { CheckCircle2, Circle, Gift, Heart, MessageCircleHeart } from 'lucide-react'
import type { SavedPrize } from '../../data/gifts'
import { DAY_20_CONTENT } from '../../data/messages'
import { Modal } from '../Modal/Modal'

interface PrizesVaultModalProps {
  open: boolean
  onClose: () => void
  prizes: SavedPrize[]
  day20Answers: Record<number, string>
  onToggleClaimed: (prizeId: string) => void
}

export function PrizesVaultModal({
  open,
  onClose,
  prizes,
  day20Answers,
  onToggleClaimed,
}: PrizesVaultModalProps) {
  const answeredEntries = Object.entries(day20Answers).filter(([, val]) => val.trim().length > 0)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mis premios y recuerdos"
      subtitle="Tu baúl personal de diciembre"
    >
      <div className="space-y-8">
        {/* Saved Coupons & Prizes */}
        <section>
          <h2 className="font-display mb-3 flex items-center gap-2 text-lg font-semibold text-vino">
            <Gift className="h-5 w-5 text-dorado-dark" aria-hidden="true" />
            <span>Cupones y premios ganados ({prizes.length})</span>
          </h2>

          {prizes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-rosa bg-blanco/70 p-6 text-center text-sm text-tinta-suave">
              Aún no tienes cupones guardados. A medida que completes los minijuegos, tus premios
              aparecerán aquí listos para reclamarlos con Daniel. ♡
            </div>
          ) : (
            <div className="space-y-3">
              {prizes.map((prize) => (
                <div
                  key={prize.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    prize.claimed
                      ? 'border-dorado/40 bg-rosa-suave/30'
                      : 'border-dorado/60 bg-blanco shadow-xs'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <span className="inline-block rounded-full bg-rosa-suave px-2.5 py-0.5 text-[11px] font-semibold text-vino">
                        Día {prize.day} de diciembre
                      </span>
                      <h3 className="font-display mt-1.5 text-lg font-semibold text-vino">
                        {prize.title}
                      </h3>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-tinta-suave">
                        {prize.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleClaimed(prize.id)}
                      className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                        prize.claimed
                          ? 'border border-vino/30 bg-blanco text-vino'
                          : 'bg-vino text-blanco hover:bg-vino-dark'
                      }`}
                    >
                      {prize.claimed ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-dorado-dark" aria-hidden="true" />
                          <span>Entregado ✓</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-4 w-4" aria-hidden="true" />
                          <span>Marcar como reclamado</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Day 20 Answers */}
        <section>
          <h2 className="font-display mb-3 flex items-center gap-2 text-lg font-semibold text-vino">
            <MessageCircleHeart className="h-5 w-5 text-dorado-dark" aria-hidden="true" />
            <span>Tus respuestas del Día 20</span>
          </h2>

          {answeredEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-rosa bg-blanco/70 p-6 text-center text-sm text-tinta-suave">
              Cuando llegues al Día 20 y respondas la ruleta de preguntas, tus respuestas quedarán
              guardadas aquí.
            </div>
          ) : (
            <div className="space-y-3">
              {answeredEntries.map(([idxStr, answer]) => {
                const idx = Number(idxStr)
                const question = DAY_20_CONTENT.questions[idx] ?? 'Pregunta especial'
                return (
                  <div
                    key={idxStr}
                    className="rounded-2xl border border-rosa/70 bg-blanco p-4 shadow-xs"
                  >
                    <p className="flex items-start gap-2 text-sm font-semibold text-vino">
                      <Heart className="mt-0.5 h-4 w-4 shrink-0 text-rosa" aria-hidden="true" />
                      <span>{question}</span>
                    </p>
                    <p className="font-letter mt-2 rounded-xl bg-crema px-3.5 py-2.5 text-lg text-tinta italic">
                      “{answer}”
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </Modal>
  )
}
