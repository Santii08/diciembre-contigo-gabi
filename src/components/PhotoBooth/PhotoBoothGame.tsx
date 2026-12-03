import { motion } from 'framer-motion'
import { Camera, Image as ImageIcon, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PERSONAL_CONFIG } from '../../data/config'
import { DAY_19_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface PhotoBoothGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

export function PhotoBoothGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: PhotoBoothGameProps) {
  const [revealedCount, setRevealedCount] = useState(alreadyCompleted ? 3 : 0)
  const [flashing, setFlashing] = useState(false)
  const [photoLoaded, setPhotoLoaded] = useState<Record<number, boolean>>({})

  useEffect(() => {
    PERSONAL_CONFIG.photoboothImages.forEach((src, idx) => {
      const img = new Image()
      img.onload = () => setPhotoLoaded((prev) => ({ ...prev, [idx]: true }))
      img.onerror = () => setPhotoLoaded((prev) => ({ ...prev, [idx]: false }))
      img.src = src
    })
  }, [])

  const handleReveal = () => {
    if (flashing) return
    setFlashing(true)
    setRevealedCount(0)
    soundEngine.playSoftTap()

    window.setTimeout(() => setFlashing(false), 260)
    window.setTimeout(() => {
      setRevealedCount(1)
      soundEngine.playHeartPop()
    }, 400)
    window.setTimeout(() => {
      setRevealedCount(2)
      soundEngine.playHeartPop()
    }, 950)
    window.setTimeout(() => {
      setRevealedCount(3)
      soundEngine.playWinSparkle()
      onComplete()
    }, 1500)
  }

  return (
    <div className="space-y-6 text-center">
      {/* Vintage Romantic Camera */}
      <div className="relative mx-auto flex max-w-sm flex-col items-center rounded-3xl border border-dorado/45 bg-gradient-to-b from-crema to-rosa-suave/35 p-6 shadow-sm">
        {flashing && (
          <div className="pointer-events-none absolute inset-0 z-20 rounded-3xl bg-blanco opacity-90" />
        )}

        <svg viewBox="0 0 180 120" className="mb-4 h-24 w-36 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="20" y="28" width="140" height="78" rx="16" fill="#762D45" stroke="#D6B16D" strokeWidth="2.5" />
          <rect x="34" y="18" width="38" height="14" rx="5" fill="#D6B16D" />
          <circle cx="90" cy="67" r="28" fill="#FFFCF8" stroke="#D6B16D" strokeWidth="3" />
          <circle cx="90" cy="67" r="19" fill="#381823" />
          <circle cx="83" cy="60" r="5" fill="#F5DCE2" fillOpacity="0.65" />
          <circle cx="136" cy="45" r="6" fill="#E8B9C4" />
        </svg>

        <button
          type="button"
          onClick={handleReveal}
          disabled={flashing || (revealedCount > 0 && revealedCount < 3)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-vino px-6 py-2.5 text-sm font-semibold text-blanco shadow transition-colors hover:bg-vino-dark disabled:opacity-60"
        >
          <Camera className="h-4 w-4 text-dorado-light" aria-hidden="true" />
          <span>{revealedCount === 3 ? 'Volver a revelar' : 'Revelar nuestros recuerdos'}</span>
        </button>
      </div>

      {/* Polaroid Strip */}
      {revealedCount > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PERSONAL_CONFIG.photoboothImages.map((src, idx) => {
            if (idx >= revealedCount) return null
            const isReal = photoLoaded[idx] === true
            return (
              <motion.figure
                key={idx}
                initial={{ opacity: 0, y: 18, rotate: idx === 1 ? 0 : idx === 0 ? -2 : 2 }}
                animate={{ opacity: 1, y: 0, rotate: idx === 1 ? 0 : idx === 0 ? -1.5 : 1.5 }}
                transition={{ duration: 0.45 }}
                className="rounded-xl border border-rosa/70 bg-blanco p-3 pb-5 shadow-lg"
              >
                <div className="relative aspect-[4/4.2] w-full overflow-clip rounded-lg bg-gradient-to-br from-rosa-suave via-crema to-dorado/20">
                  {isReal ? (
                    <img
                      src={src}
                      alt={`Recuerdo ${idx + 1} de Daniel y Gabi`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                      <ImageIcon className="mb-2 h-8 w-8 text-vino/55" aria-hidden="true" />
                      <p className="font-display text-sm font-semibold text-vino">
                        Foto #{idx + 1}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-tinta-suave">
                        Espacio reservado en{' '}
                        <code className="rounded bg-blanco/80 px-1">
                          /public/images/recuerdos/foto-{idx + 1}.jpg
                        </code>
                      </p>
                    </div>
                  )}
                </div>
                <figcaption className="font-letter mt-3 text-base leading-snug text-tinta italic">
                  “{DAY_19_CONTENT.captions[idx]}”
                </figcaption>
              </motion.figure>
            )
          })}
        </div>
      )}

      {revealedCount === 3 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="paper-card rounded-2xl border-2 border-dorado p-5">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
            <p className="font-letter whitespace-pre-line text-xl leading-relaxed text-vino italic">
              “{DAY_19_CONTENT.finalMessage}”
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRevealedCount(0)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-tinta-suave underline hover:text-vino"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Limpiar mesa de fotos</span>
          </button>
          <CelebrationBanner day={19} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
