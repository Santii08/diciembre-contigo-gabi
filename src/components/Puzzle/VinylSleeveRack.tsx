import { motion, useReducedMotion } from 'framer-motion'
import { Check, Disc3 } from 'lucide-react'
import type { Day6Song } from '../../data/day6Songs'

interface VinylSleeveRackProps {
  songs: Day6Song[]
  currentSongId: number | null
  heardIds: number[]
  isPlaying: boolean
  onSelectSong: (song: Day6Song) => void
}

export function VinylSleeveRack({
  songs,
  currentSongId,
  heardIds,
  isPlaying,
  onSelectSong,
}: VinylSleeveRackProps) {
  const prefersReduced = useReducedMotion()

  return (
    <div className="w-full">
      {/* Desktop: clean 6-column physical vinyl crate · Mobile: horizontal snap rail */}
      <div
        role="list"
        aria-label="Colección de seis discos de vinilo"
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pt-3 pb-2 lg:grid lg:grid-cols-6 lg:gap-3 lg:overflow-visible lg:px-0 lg:pt-2 lg:pb-0"
      >
        {songs.map((song) => {
          const isCurrent = currentSongId === song.id
          const isHeard = heardIds.includes(song.id)

          return (
            <motion.button
              key={song.id}
              type="button"
              role="listitem"
              onClick={() => onSelectSong(song)}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              aria-label={`${isCurrent ? 'Sonando o seleccionado: ' : 'Poner disco '}${song.title} de ${song.artist}${isHeard ? ' (Escuchado)' : ''}`}
              aria-pressed={isCurrent}
              className="group relative flex w-36 shrink-0 snap-start cursor-pointer flex-col overflow-visible rounded-xl text-left transition-all focus-visible:outline-dorado-light lg:w-full"
            >
              {/* Circular grooved vinyl peeking out cleanly from behind top-right edge */}
              <div
                aria-hidden="true"
                className={`absolute -top-2.5 right-1 z-0 h-16 w-16 rounded-full border border-white/15 bg-[radial-gradient(circle_at_center,#141418_0%,#0b0b0e_46%,#1f1f25_62%,#0b0b0e_78%,#19191f_100%)] shadow-lg transition-transform duration-300 ${
                  isCurrent
                    ? '-translate-y-2 translate-x-1 scale-105'
                    : 'group-hover:-translate-y-1.5 group-hover:translate-x-0.5'
                } ${isCurrent && isPlaying && !prefersReduced ? 'animate-[spin_6s_linear_infinite]' : ''}`}
              >
                {/* Thin concentric vinyl groove highlight */}
                <div className="absolute inset-1.5 rounded-full border border-white/10" />
                <div className="absolute inset-3 rounded-full border border-white/10" />
                {/* Circular center label matching the song's real cover artwork */}
                <div
                  className="absolute inset-[18px] overflow-hidden rounded-full border border-[#EED5A8]/85 shadow-inner"
                  style={{ backgroundColor: song.labelBgHex }}
                >
                  <img
                    src={song.coverImage}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90"
                  />
                  <span className="absolute inset-[42%] rounded-full border border-[#EED5A8]/80 bg-[#1B090D]" />
                </div>
              </div>

              {/* Physical Square Record Sleeve */}
              <div
                className={`relative z-10 flex h-full flex-col overflow-hidden rounded-xl border bg-[#19090F] shadow-xl transition-all ${
                  isCurrent
                    ? 'border-[#F7DC91] ring-2 ring-[#EED5A8]/80 shadow-[0_14px_30px_-6px_rgba(238,213,168,0.48)]'
                    : isHeard
                      ? 'border-[#D9B77E]/75'
                      : 'border-[#D9B77E]/40 group-hover:border-[#EED5A8]/85'
                }`}
              >
                {/* Square Cover Artwork */}
                <div className="relative aspect-square w-full overflow-hidden bg-[#12060A]">
                  <img
                    src={song.coverImage}
                    alt={`Portada de ${song.title} de ${song.artist}`}
                    loading="eager"
                    className={`h-full w-full object-cover transition-transform duration-500 ${
                      isCurrent ? 'scale-[1.04]' : 'group-hover:scale-[1.05]'
                    }`}
                  />

                  {/* Subtle vignette for top pills contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/70"
                  />

                  {/* Top Track Badge & Playback Status */}
                  <div className="absolute inset-x-1.5 top-1.5 flex items-center justify-between gap-1">
                    <span className="rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-[#EED5A8] backdrop-blur-xs">
                      {song.trackNumber}
                    </span>

                    {isCurrent && isPlaying ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EED5A8] px-1.5 py-0.5 text-[8.5px] font-bold text-[#310D1B] shadow">
                        <Disc3 className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
                        <span>Sonando</span>
                      </span>
                    ) : isHeard ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full border border-[#EED5A8]/70 bg-[#234234]/92 px-1.5 py-0.5 text-[8.5px] font-semibold text-[#FFF8F0] shadow">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>Escuchado</span>
                      </span>
                    ) : (
                      <span className="rounded-full bg-black/55 px-1.5 py-0.5 text-[8.5px] font-medium text-white/85 backdrop-blur-xs">
                        Por oír
                      </span>
                    )}
                  </div>
                </div>

                {/* Sleeve Footer Label */}
                <div
                  className="border-t border-[#D9B77E]/25 px-2.5 py-2"
                  style={{
                    background: `linear-gradient(135deg, ${song.labelBgHex}EE 0%, #1B080EE8 100%)`,
                  }}
                >
                  <p className="font-display line-clamp-1 text-xs font-semibold text-[#FFF8F0]">
                    {song.title}
                  </p>
                  <p className="line-clamp-1 text-[10px] text-[#F5DCE2]/85">{song.artist}</p>
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
