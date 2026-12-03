import { motion, useReducedMotion } from 'framer-motion'
import { Heart, Lock, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { CalendarDayMeta, MosaicColorTheme } from '../../data/calendarDays'
import { MosaicArtwork } from './MosaicArtwork'

interface MosaicTileProps {
  meta: CalendarDayMeta
  unlocked: boolean
  completed: boolean
  isToday: boolean
  onSelect: (meta: CalendarDayMeta) => void
}

const THEME_STYLES: Record<
  MosaicColorTheme,
  { bg: string; border: string; numColor: string; innerBorder: string; badgeBg: string }
> = {
  vino: {
    bg: 'from-[#88334F] via-[#792D47] to-[#5E1F34]',
    border: 'border-[#D9B77E]/60',
    numColor: 'text-[#FFF8F0]',
    innerBorder: 'border-[#EED5A8]/25',
    badgeBg: 'bg-[#5B1E33]/75 text-[#EED5A8]',
  },
  cereza: {
    bg: 'from-[#C44257] via-[#B4374C] to-[#8F283A]',
    border: 'border-[#F7E4E7]/55',
    numColor: 'text-[#FFF8F0]',
    innerBorder: 'border-[#FFF8F0]/25',
    badgeBg: 'bg-[#7A2030]/75 text-[#FFF8F0]',
  },
  rosa: {
    bg: 'from-[#F6DCE0] via-[#EFCFD4] to-[#E2B7BF]',
    border: 'border-[#792D47]/35',
    numColor: 'text-[#792D47]',
    innerBorder: 'border-[#FFF8F0]/55',
    badgeBg: 'bg-[#FFF8F0]/80 text-[#792D47]',
  },
  pastel: {
    bg: 'from-[#FFF4F6] via-[#F8E2E6] to-[#EFCFD4]',
    border: 'border-[#D9B77E]/55',
    numColor: 'text-[#792D47]',
    innerBorder: 'border-[#792D47]/15',
    badgeBg: 'bg-[#792D47]/10 text-[#792D47]',
  },
  crema: {
    bg: 'from-[#FFFCF8] via-[#FFF8F0] to-[#F7E8D8]',
    border: 'border-[#D9B77E]/65',
    numColor: 'text-[#792D47]',
    innerBorder: 'border-[#D9B77E]/30',
    badgeBg: 'bg-[#792D47]/10 text-[#792D47]',
  },
  marron: {
    bg: 'from-[#9E6852] via-[#8E5A46] to-[#714332]',
    border: 'border-[#D9B77E]/55',
    numColor: 'text-[#FFF8F0]',
    innerBorder: 'border-[#EED5A8]/25',
    badgeBg: 'bg-[#593325]/75 text-[#EED5A8]',
  },
  dorado: {
    bg: 'from-[#EBD2A4] via-[#D9B77E] to-[#C29B5C]',
    border: 'border-[#792D47]/35',
    numColor: 'text-[#4D1B2C]',
    innerBorder: 'border-[#FFF8F0]/40',
    badgeBg: 'bg-[#FFF8F0]/75 text-[#792D47]',
  },
  pino: {
    bg: 'from-[#37594B] via-[#2C4A3E] to-[#1F352C]',
    border: 'border-[#D9B77E]/55',
    numColor: 'text-[#FFF8F0]',
    innerBorder: 'border-[#D9B77E]/30',
    badgeBg: 'bg-[#1A2D25]/80 text-[#EED5A8]',
  },
}

export function MosaicTile({
  meta,
  unlocked,
  completed,
  isToday,
  onSelect,
}: MosaicTileProps) {
  const [opening, setOpening] = useState(false)
  const prefersReduced = useReducedMotion()
  const { colStart, colSpan, rowStart, rowSpan, theme, illustration } = meta.mosaic
  const style = THEME_STYLES[theme]
  const isLarge = colSpan >= 3 && rowSpan >= 3
  const isCompact = colSpan === 2 && rowSpan === 2

  const handleClick = () => {
    if (!unlocked) {
      onSelect(meta)
      return
    }
    if (opening) return
    setOpening(true)
    const delay = prefersReduced ? 60 : 340
    window.setTimeout(() => {
      setOpening(false)
      onSelect(meta)
    }, delay)
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      style={{
        gridColumn: `${colStart} / span ${colSpan}`,
        gridRow: `${rowStart} / span ${rowSpan}`,
      }}
      whileHover={unlocked ? { y: -2, scale: 1.018 } : { scale: 1.008 }}
      whileTap={{ scale: 0.975 }}
      animate={
        opening
          ? { scale: [1, 1.05, 1.02], filter: 'brightness(1.12)' }
          : { scale: 1, filter: 'brightness(1)' }
      }
      transition={{ duration: 0.25 }}
      aria-label={
        unlocked
          ? `Día ${meta.day} de diciembre: ${meta.title}${completed ? ' (Descubierto)' : ' (Disponible)'}`
          : `Día ${meta.day} de diciembre (Bloqueado)`
      }
      className={`group relative flex h-full w-full cursor-pointer flex-col overflow-clip rounded-lg border bg-gradient-to-br p-1.5 text-left transition-shadow duration-200 sm:rounded-xl sm:p-2.5 ${style.bg} ${style.border} ${
        unlocked
          ? 'shadow-[0_6px_16px_-6px_rgba(58,29,39,0.28)] hover:z-10 hover:shadow-[0_14px_26px_-8px_rgba(121,45,71,0.45)]'
          : 'opacity-[0.86] saturate-[0.85] hover:opacity-95'
      }`}
    >
      {/* Subtle paper-dot texture overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 248, 240, 0.6) 0.75px, transparent 0)',
          backgroundSize: '10px 10px',
        }}
      />

      {/* Delicate inner frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-1 rounded-[5px] border sm:inset-1.5 sm:rounded-[8px] ${style.innerBorder}`}
      />

      {/* Available glow shimmer */}
      {unlocked && !completed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,248,240,0.22),transparent_65%)] opacity-75 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Top Bar: Day Number + Subtle State Mark */}
      <div className="relative z-10 flex items-start justify-between gap-1">
        <span
          className={`font-display leading-none font-bold tracking-tight drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)] ${style.numColor} ${
            isLarge
              ? 'text-xl sm:text-3xl'
              : isCompact
                ? 'text-sm sm:text-xl'
                : 'text-base sm:text-2xl'
          }`}
        >
          {meta.day}
        </span>

        {completed ? (
          <span
            title="Descubierto"
            className={`inline-flex items-center justify-center rounded-full p-0.5 sm:px-1.5 sm:py-0.5 ${style.badgeBg}`}
          >
            <Heart className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" aria-hidden="true" />
          </span>
        ) : unlocked ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[8px] font-semibold tracking-wider uppercase sm:px-1.5 sm:text-[9px] ${style.badgeBg}`}
          >
            <Sparkles className="h-2.5 w-2.5 animate-twinkle" aria-hidden="true" />
            {isToday && <span className="hidden sm:inline">Hoy</span>}
          </span>
        ) : (
          <span
            title="Bloqueado"
            className={`inline-flex items-center justify-center rounded-full p-0.5 opacity-80 sm:p-1 ${style.badgeBg}`}
          >
            <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
          </span>
        )}
      </div>

      {/* Central Storybook Illustration */}
      <div
        className={`relative z-10 flex min-h-0 flex-1 items-center justify-center transition-transform duration-300 ${
          unlocked ? 'group-hover:scale-105 group-hover:-rotate-1' : ''
        } ${isCompact ? 'p-0.5 sm:p-1' : 'p-1 sm:p-2'}`}
      >
        <MosaicArtwork illustration={illustration} />
      </div>

      {/* Subtle caption on large featured tiles */}
      {isLarge && (
        <div className="relative z-10 mt-auto hidden sm:block">
          <p
            className={`font-letter truncate text-xs font-semibold italic opacity-90 ${style.numColor}`}
          >
            {meta.day === 2 ? 'Carta de bienvenida' : meta.title}
          </p>
        </div>
      )}

      {/* Golden flash overlay during click-open transition */}
      {opening && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0] }}
          transition={{ duration: 0.34 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle,rgba(255,248,240,0.9)_0%,rgba(217,183,126,0.55)_65%,transparent_100%)]"
        />
      )}
    </motion.button>
  )
}
