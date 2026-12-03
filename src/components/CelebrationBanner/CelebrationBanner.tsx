import { motion } from 'framer-motion'
import { ArrowLeft, MessageCircleHeart } from 'lucide-react'
import { buildWhatsAppReplyLink } from '../../utils/notifyDaniel'

interface CelebrationBannerProps {
  day: number
  message?: string
  onReturn: () => void
}

export function CelebrationBanner({ day, message, onReturn }: CelebrationBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mt-6 flex flex-col items-center border-t border-dorado/45 pt-5 text-center"
    >
      {/* Embossed keepsake wax ribbon stamp */}
      <div className="inline-flex items-center gap-2 border-y border-dorado/60 bg-rosa-suave/40 px-4 py-1 text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
        <svg viewBox="0 0 14 14" className="h-3 w-3 text-vino" fill="currentColor" aria-hidden="true">
          <path d="M7 12.2S1.5 8.5 1.5 4.8C1.5 2.9 3 1.6 4.7 1.6c1 0 1.8.5 2.3 1.2.5-.7 1.3-1.2 2.3-1.2 1.7 0 3.2 1.3 3.2 3.2C12.5 8.5 7 12.2 7 12.2z" />
        </svg>
        <span>Recuerdo del {day} de diciembre guardado</span>
      </div>

      {message && (
        <p className="font-letter mt-2 max-w-md text-lg text-tinta-suave italic">{message}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onReturn}
          className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/60 px-6 py-2 text-xs font-medium tracking-wide text-blanco"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
          <span>Volver al mosaico</span>
        </button>

        <a
          href={buildWhatsAppReplyLink(day, `Día ${day}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave/60"
        >
          <MessageCircleHeart className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
          <span>Contarle a Daniel ♡</span>
        </a>
      </div>
    </motion.div>
  )
}
