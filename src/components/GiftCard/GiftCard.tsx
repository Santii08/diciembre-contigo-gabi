import { motion } from 'framer-motion'
import { Check, Lock, Sparkles } from 'lucide-react'
import type { CalendarDayMeta, CardMotif } from '../../data/calendarDays'

interface GiftCardProps {
  meta: CalendarDayMeta
  unlocked: boolean
  completed: boolean
  isToday: boolean
  onSelect: (meta: CalendarDayMeta) => void
}

function MotifArtwork({ motif, unlocked }: { motif: CardMotif; unlocked: boolean }) {
  const stroke = unlocked ? '#762D45' : '#9B7C87'
  const accent = unlocked ? '#D6B16D' : '#C9B3A5'
  const fillSoft = unlocked ? '#F5DCE2' : '#EFE7E3'

  switch (motif) {
    case 'box':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <rect x="12" y="24" width="40" height="28" rx="4" fill={fillSoft} stroke={stroke} strokeWidth="2" />
          <rect x="9" y="18" width="46" height="8" rx="3" fill={accent} fillOpacity="0.45" stroke={stroke} strokeWidth="2" />
          <path d="M32 18V52" stroke={stroke} strokeWidth="2.2" />
          <path d="M32 18C27 10 20 12 22 17C24 20 30 18 32 18Z" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <path d="M32 18C37 10 44 12 42 17C40 20 34 18 32 18Z" fill={accent} stroke={stroke} strokeWidth="1.6" />
        </svg>
      )
    case 'envelope':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <rect x="10" y="18" width="44" height="30" rx="5" fill={fillSoft} stroke={stroke} strokeWidth="2" />
          <path d="M11 20L32 36L53 20" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="35" r="5.5" fill={accent} stroke={stroke} strokeWidth="1.5" />
        </svg>
      )
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <path
            d="M32 52S12 39.5 12 24.8C12 17.6 17.5 13 23.5 13C27.5 13 30.4 15.1 32 17.8C33.6 15.1 36.5 13 40.5 13C46.5 13 52 17.6 52 24.8C52 39.5 32 52 32 52Z"
            fill={fillSoft}
            stroke={stroke}
            strokeWidth="2"
          />
          <path d="M23 22C24.5 19.5 27 18.5 29 19" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <path
            d="M32 10L38.2 22.8L52 24.8L42 34.5L44.4 48.2L32 41.6L19.6 48.2L22 34.5L12 24.8L25.8 22.8L32 10Z"
            fill={fillSoft}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="4" fill={accent} />
        </svg>
      )
    case 'flower':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <path d="M32 32V54" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 45C25 43 22 39 22 35C26 36 30 39 32 45Z" fill={accent} fillOpacity="0.5" stroke={stroke} strokeWidth="1.5" />
          <path
            d="M32 34C24 34 19 28 20 18C24 20 26 22 27 24C28.5 17 32 12 32 12C32 12 35.5 17 37 24C38 22 40 20 44 18C45 28 40 34 32 34Z"
            fill={fillSoft}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'bell':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <path
            d="M32 13C23 13 18 20 18 29C18 37 14 41 12 43H52C50 41 46 37 46 29C46 20 41 13 32 13Z"
            fill={fillSoft}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M27 43C27.5 46.5 29.5 48.5 32 48.5C34.5 48.5 36.5 46.5 37 43" stroke={stroke} strokeWidth="2" />
          <circle cx="32" cy="11" r="2.5" fill={accent} stroke={stroke} strokeWidth="1.4" />
        </svg>
      )
  }
}

export function GiftCard({ meta, unlocked, completed, isToday, onSelect }: GiftCardProps) {
  const accentStyles = {
    vino: unlocked
      ? 'from-blanco via-rosa-suave/40 to-rosa/30 border-vino/30'
      : 'from-blanco/80 to-crema border-rosa/50',
    rosa: unlocked
      ? 'from-rosa-suave/70 via-blanco to-rosa/25 border-rosa'
      : 'from-blanco/80 to-crema border-rosa/50',
    dorado: unlocked
      ? 'from-blanco via-dorado-light/20 to-rosa-suave/40 border-dorado/65'
      : 'from-blanco/80 to-crema border-rosa/50',
    crema: unlocked
      ? 'from-crema via-blanco to-rosa-suave/45 border-dorado/45'
      : 'from-blanco/80 to-crema border-rosa/50',
  }[meta.accentVariant]

  return (
    <motion.button
      type="button"
      whileHover={unlocked ? { y: -4, scale: 1.02 } : { scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(meta)}
      aria-label={
        unlocked
          ? `Día ${meta.day} de diciembre: ${meta.title}${completed ? ' (Completado)' : ' (Disponible)'}`
          : `Día ${meta.day} de diciembre: Bloqueado`
      }
      className={`group relative flex min-h-[168px] w-full cursor-pointer flex-col justify-between overflow-clip rounded-2xl border bg-gradient-to-br p-4 text-left transition-shadow duration-200 ${accentStyles} ${
        unlocked
          ? 'shadow-[0_10px_28px_-12px_rgba(118,45,69,0.28)] hover:shadow-[0_18px_36px_-12px_rgba(118,45,69,0.38)]'
          : 'opacity-80 shadow-xs hover:opacity-95'
      }`}
    >
      {/* Top row: Day number & status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-display text-3xl leading-none font-bold ${
              unlocked ? 'text-vino' : 'text-tinta-suave/70'
            }`}
          >
            {meta.day}
          </span>
          <span className="text-[11px] font-medium tracking-wider text-tinta-suave uppercase">
            dic
          </span>
        </div>

        {completed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-vino px-2.5 py-1 text-[11px] font-medium text-blanco shadow-xs">
            <Check className="h-3 w-3 text-dorado-light" aria-hidden="true" />
            <span>Descubierto</span>
          </span>
        ) : unlocked ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-dorado/60 bg-blanco px-2.5 py-1 text-[11px] font-medium text-vino">
            <Sparkles className="h-3 w-3 text-dorado-dark" aria-hidden="true" />
            <span>{isToday ? '¡Hoy!' : 'Disponible'}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-rosa-suave/80 px-2.5 py-1 text-[11px] font-medium text-tinta-suave">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Cerrado</span>
          </span>
        )}
      </div>

      {/* Center artwork */}
      <div className="my-2 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
        <MotifArtwork motif={meta.motif} unlocked={unlocked} />
      </div>

      {/* Bottom title */}
      <div>
        <p className="text-[11px] font-medium tracking-wider text-dorado-dark uppercase">
          {unlocked ? meta.category : 'Sorpresa reservada'}
        </p>
        <p
          className={`font-display mt-0.5 line-clamp-2 text-sm leading-snug font-semibold ${
            unlocked ? 'text-tinta' : 'text-tinta-suave'
          }`}
        >
          {unlocked ? meta.title : `Regalito del ${meta.day} de diciembre`}
        </p>
      </div>
    </motion.button>
  )
}
