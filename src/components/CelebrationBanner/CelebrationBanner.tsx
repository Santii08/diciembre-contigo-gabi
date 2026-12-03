import { motion } from 'framer-motion'
import { ArrowLeft, Sparkles } from 'lucide-react'

interface CelebrationBannerProps {
  day: number
  message?: string
  onReturn: () => void
}

export function CelebrationBanner({ day, message, onReturn }: CelebrationBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mt-6 rounded-2xl border border-dorado/55 bg-gradient-to-br from-rosa-suave/70 via-blanco to-dorado/15 p-5 text-center shadow-sm"
    >
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-vino text-blanco shadow">
        <Sparkles className="h-5 w-5 text-dorado-light" aria-hidden="true" />
      </div>
      <p className="font-display text-lg font-semibold text-vino">
        ¡Regalito del {day} de diciembre descubierto! ♡
      </p>
      {message && <p className="mt-1 text-sm text-tinta-suave">{message}</p>}
      <button
        type="button"
        onClick={onReturn}
        className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-vino px-5 py-2 text-sm font-medium text-blanco transition-colors hover:bg-vino-dark"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Volver al calendario</span>
      </button>
    </motion.div>
  )
}
