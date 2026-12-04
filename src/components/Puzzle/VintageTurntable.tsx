import { motion, useReducedMotion } from 'framer-motion'
import { Pause, Play, RotateCcw, SkipForward, Volume2 } from 'lucide-react'
import type { Day6Song } from '../../data/day6Songs'

export type TurntablePhase =
  | 'idle'
  | 'placing'
  | 'lifting'
  | 'moving'
  | 'lowering'
  | 'playing'
  | 'paused'
  | 'returning'

interface VintageTurntableProps {
  currentSong: Day6Song | null
  phase: TurntablePhase
  progressPct: number
  currentSeconds: number
  durationSeconds: number
  musicVolume: number
  onChangeVolume: (vol: number) => void
  onTogglePlayPause: () => void
  onNextSong: () => void
  hasAnyNext: boolean
  playerError: string | null
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function VintageTurntable({
  currentSong,
  phase,
  progressPct,
  currentSeconds,
  durationSeconds,
  musicVolume,
  onChangeVolume,
  onTogglePlayPause,
  onNextSong,
  hasAnyNext,
  playerError,
}: VintageTurntableProps) {
  const prefersReduced = useReducedMotion()

  const discOnPlatter = currentSong !== null && phase !== 'idle'
  const isSpinning = phase === 'playing'
  const isPreparing =
    phase === 'placing' || phase === 'lifting' || phase === 'moving' || phase === 'lowering'

  // Realistic articulated tonearm angle & vertical lift based on turntable phase
  const getArmTransform = () => {
    switch (phase) {
      case 'idle':
      case 'placing':
      case 'returning':
        return { rotate: -34, scale: 1, y: 0 }
      case 'lifting':
        return { rotate: -28, scale: 1.03, y: -4 }
      case 'moving':
        return { rotate: 2, scale: 1.03, y: -4 }
      case 'lowering':
        return { rotate: 3, scale: 1.01, y: -1 }
      case 'playing':
        // Gradually tracks slightly inward across record as song progresses
        return { rotate: 4 + progressPct * 0.14, scale: 1, y: 0 }
      case 'paused':
        return { rotate: 2, scale: 1.03, y: -4 }
    }
  }

  const armTarget = getArmTransform()
  const knobRotation = -135 + (musicVolume / 100) * 270

  return (
    <div className="relative flex flex-col items-center rounded-2xl border-2 border-[#AE874A]/70 bg-[linear-gradient(145deg,#5C3625_0%,#3D2116_52%,#26130C_100%)] p-3.5 shadow-[0_24px_55px_-12px_rgba(0,0,0,0.78),inset_0_2px_6px_rgba(255,222,185,0.18)] sm:p-5">
      {/* Subtle walnut wood grain highlights & antique gold corner screws */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#D9B77E]/25"
      />

      {/* Brass Top Plinth Deck */}
      <div className="relative flex w-full flex-col items-center gap-3.5 rounded-xl border border-[#8D652B]/65 bg-[linear-gradient(180deg,#25130E_0%,#190C08_100%)] px-3.5 py-4 shadow-inner sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-5">
        {/* === LEFT: PLATTER + SPINNING VINYL + ARTICULATED TONEARM === */}
        <div className="relative flex h-44 w-52 shrink-0 items-center justify-center sm:h-48 sm:w-56">
          {/* Brushed Metallic Platter Ring */}
          <div className="relative flex h-40 w-40 items-center justify-center rounded-full border-2 border-[#D9B77E]/65 bg-[radial-gradient(circle,#3D2C26_0%,#221714_78%,#4C3A32_100%)] shadow-[0_10px_25px_rgba(0,0,0,0.65)] sm:h-44 sm:w-44">
            {/* Platter strobe dot rim */}
            <div className="pointer-events-none absolute inset-1 rounded-full border border-dashed border-[#EED5A8]/35" />

            {/* Resting felt mat */}
            <div className="h-32 w-32 rounded-full bg-[#241216] shadow-inner sm:h-36 sm:w-36" />

            {/* Vinyl Disc Placed on Platter */}
            {discOnPlatter && currentSong && (
              <motion.div
                key={currentSong.id}
                initial={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 0, x: -70, y: -28, scale: 0.72, rotate: -30 }
                }
                animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-2 flex items-center justify-center"
              >
                <motion.div
                  animate={
                    isSpinning && !prefersReduced
                      ? { rotate: 360 }
                      : undefined
                  }
                  transition={
                    isSpinning && !prefersReduced
                      ? { repeat: Infinity, duration: 2.6, ease: 'linear' }
                      : undefined
                  }
                  className="relative flex h-full w-full items-center justify-center rounded-full border border-white/10 shadow-[0_8px_22px_rgba(0,0,0,0.7)]"
                  style={{
                    background:
                      'repeating-radial-gradient(circle at center, #111113 0px, #111113 2px, #1D1C21 3px, #111113 4px)',
                  }}
                >
                  {/* Specular groove shimmer reflection */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full opacity-35"
                    style={{
                      background:
                        'conic-gradient(from 40deg, transparent 0deg, rgba(255,244,225,0.45) 35deg, transparent 70deg, transparent 180deg, rgba(255,244,225,0.35) 215deg, transparent 255deg)',
                    }}
                  />

                  {/* Unique Song Center Label */}
                  <div
                    className="relative z-10 flex h-14 w-14 flex-col items-center justify-center rounded-full border border-[#EED5A8]/80 px-1 text-center shadow-inner sm:h-16 sm:w-16"
                    style={{ backgroundColor: currentSong.labelBgHex }}
                  >
                    <span
                      className="line-clamp-1 text-[6.5px] font-bold tracking-wider uppercase sm:text-[7px]"
                      style={{ color: currentSong.vinylAccentHex }}
                    >
                      {currentSong.trackNumber} · VINIL
                    </span>
                    <span className="mt-0.5 line-clamp-1 font-display text-[8px] font-semibold text-white sm:text-[9px]">
                      {currentSong.title}
                    </span>
                    <span className="line-clamp-1 text-[6.5px] text-white/80">
                      {currentSong.artist}
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Brass Center Spindle (always above vinyl hole) */}
            <div className="pointer-events-none absolute z-20 h-2.5 w-2.5 rounded-full border border-[#8E662C] bg-[radial-gradient(circle_at_30%_30%,#FFF2CF,#C89C54)] shadow" />
          </div>

          {/* === ARTICULATED BRUSHED-GOLD TONEARM ASSEMBLY (RIGHT SIDE) === */}
          <div className="pointer-events-none absolute top-3 right-0 z-30 h-36 w-14">
            {/* Gimbal Base & Counterweight */}
            <div className="absolute top-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#AE874A] bg-[radial-gradient(circle_at_35%_30%,#F9ECCB,#B88E4A)] shadow-lg">
              <div className="h-4 w-4 rounded-full border border-[#6E4D1B] bg-[#3A2218]" />
            </div>

            {/* Rest Clip */}
            <div className="absolute top-14 right-0 h-2.5 w-3 rounded-xs border border-[#AE874A]/70 bg-[#5C4120]" />

            {/* Animated Swinging Arm + Headshell */}
            <motion.div
              animate={prefersReduced ? undefined : armTarget}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '26px 20px' }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 56 144" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.6)]" fill="none">
                {/* Counterweight behind gimbal */}
                <rect x="20" y="4" width="12" height="9" rx="2" fill="#AE874A" stroke="#F7E6BC" strokeWidth="0.7" />
                {/* S-curved brass tonearm */}
                <path
                  d="M26 20 L26 68 C26 86, 16 98, 12 118"
                  stroke="#EED5A8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Headshell & Cartridge */}
                <g transform="translate(8, 114) rotate(18)">
                  <rect x="0" y="0" width="8" height="15" rx="1.5" fill="#792D47" stroke="#EED5A8" strokeWidth="1" />
                  <circle cx="4" cy="14" r="1.4" fill="#FFF8EE" />
                </g>
              </svg>
            </motion.div>
          </div>
        </div>

        {/* === RIGHT: VINTAGE CONSOLE CONTROLS, LEDS, ROTARY KNOB & PROGRESS === */}
        <div className="flex w-full min-w-0 flex-1 flex-col justify-between gap-3 text-left">
          {/* Status Header + Warm Indicator LEDs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9B77E]/20 pb-2">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  isSpinning
                    ? 'bg-[#FFC864] shadow-[0_0_10px_#FFC864]'
                    : isPreparing
                      ? 'animate-pulse bg-[#F09BB0] shadow-[0_0_8px_#F09BB0]'
                      : 'bg-[#5E4137]'
                }`}
              />
              <span className="text-[10px] font-semibold tracking-[0.18em] text-[#EED5A8] uppercase">
                {phase === 'idle' && 'Listo para tu selección'}
                {phase === 'placing' && 'Colocando el disco...'}
                {phase === 'lifting' && 'Levantando el brazo...'}
                {phase === 'moving' && 'Alineando con el surco...'}
                {phase === 'lowering' && 'Bajando la aguja...'}
                {phase === 'playing' && 'Sonando en el tocadiscos'}
                {phase === 'paused' && 'En pausa'}
                {phase === 'returning' && 'Guardando el brazo...'}
              </span>
            </div>

            <span className="text-[10px] font-medium tracking-widest text-[#C4A06C]">33⅓ RPM</span>
          </div>

          {/* Current Track Readout */}
          <div>
            {currentSong ? (
              <>
                <p className="font-display truncate text-lg font-semibold text-[#FFF8F0] sm:text-xl">
                  {currentSong.title}
                </p>
                <p className="text-xs font-medium text-[#EFCFD4]/85">{currentSong.artist}</p>
              </>
            ) : (
              <>
                <p className="font-letter text-lg text-[#F7E8D8] italic">
                  Elige uno de tus seis discos...
                </p>
                <p className="text-xs text-[#C7A68F]">
                  Toca cualquier funda para ponerlo sobre el plato
                </p>
              </>
            )}
          </div>

          {/* Progress Indicator */}
          {currentSong && (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#3A1E18]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#AE874A] via-[#EED5A8] to-[#F09BB0] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] tabular-nums text-[#C9A88E]">
                <span>{formatTime(currentSeconds)}</span>
                <span>{durationSeconds > 0 ? formatTime(durationSeconds) : '--:--'}</span>
              </div>
            </div>
          )}

          {/* Error Notice if External Player Blocked */}
          {playerError && (
            <p className="rounded-lg border border-[#F09BB0]/45 bg-[#5A1429]/75 px-3 py-1.5 text-[11px] text-[#FFE8EC]">
              {playerError}
            </p>
          )}

          {/* Hardware Buttons & Brass Volume Knob */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!currentSong || isPreparing}
                onClick={onTogglePlayPause}
                aria-label={isSpinning ? 'Pausar canción' : 'Reproducir o reanudar canción'}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#D9B77E] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-4 py-1.5 text-xs font-semibold text-tinta shadow transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isSpinning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{phase === 'paused' ? 'Reanudar' : 'Reproducir'}</span>
                  </>
                )}
              </button>

              {currentSong && hasAnyNext && (
                <button
                  type="button"
                  onClick={onNextSong}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#D9B77E]/60 bg-[#3B1821] px-3.5 py-1.5 text-xs font-medium text-[#FFF8F0] transition-colors hover:bg-[#52212E]"
                >
                  <SkipForward className="h-3.5 w-3.5 text-[#EED5A8]" aria-hidden="true" />
                  <span>Siguiente</span>
                </button>
              )}

              {currentSong && !hasAnyNext && phase === 'paused' && (
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  aria-label="Volver a reproducir"
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full border border-[#D9B77E]/50 bg-[#3B1821] px-3 py-1.5 text-xs text-[#EED5A8]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Repetir</span>
                </button>
              )}
            </div>

            {/* Rotary Brass Volume Knob + Range Control */}
            <div className="flex items-center gap-2 rounded-full border border-[#D9B77E]/30 bg-[#1B0C08]/80 px-2.5 py-1">
              <div
                aria-hidden="true"
                className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#AE874A] bg-[radial-gradient(circle_at_30%_30%,#F6E3B4,#B88C44)] shadow"
                style={{ transform: `rotate(${knobRotation}deg)` }}
              >
                <span className="absolute top-0.5 h-1.5 w-0.5 rounded-full bg-[#3A1D12]" />
              </div>
              <Volume2 className="h-3.5 w-3.5 text-[#D9B77E]" aria-hidden="true" />
              <input
                type="range"
                min={0}
                max={100}
                value={musicVolume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                aria-label="Volumen de la música"
                className="h-1.5 w-16 cursor-pointer accent-[#D9B77E]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
