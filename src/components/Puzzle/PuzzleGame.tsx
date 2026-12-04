import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Disc3,
  ExternalLink,
  Flame,
  Lock,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { DAY_6_EXPERIENCE_TEXT, DAY_6_SONGS, type Day6Song } from '../../data/day6Songs'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { fireplaceAudio } from './fireplaceAudio'
import { LivingRoomBackdrop } from './LivingRoomBackdrop'
import type { TurntablePhase } from './VintageTurntable'
import { VinylSleeveRack } from './VinylSleeveRack'

const Room3DCanvas = lazy(() =>
  import('./Room3DCanvas').then((mod) => ({ default: mod.Room3DCanvas })),
)

interface PuzzleGameProps {
  alreadyCompleted: boolean
  heardIds?: number[]
  onMarkSongHeard?: (songId: number) => void
  onComplete: () => void
  onReturn: () => void
}

const MIN_LISTEN_SECONDS_FOR_ADVANCE = 2.5

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

function getPhaseLabel(phase: TurntablePhase): string {
  switch (phase) {
    case 'placing':
      return 'Colocando vinilo en el plato...'
    case 'lifting':
      return 'Levantando el brazo dorado...'
    case 'moving':
      return 'Acercando la aguja al surco...'
    case 'lowering':
      return 'Bajando la aguja suavemente...'
    case 'playing':
      return 'Sonando ahora en el tocadiscos'
    case 'paused':
      return 'En pausa · Disco listo'
    case 'returning':
      return 'Regresando brazo a su descanso...'
    default:
      return 'Elige un disco para empezar'
  }
}

/**
 * Resolves a fresh, official 30s preview MP3 URL via Deezer JSONP (for songs without a static iTunes preview
 * or as a resilient official fallback if a static CDN URL fails).
 */
function fetchDeezerPreviewJsonp(query: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(null)
      return
    }
    const cbName = `__dzPreview_${Date.now()}_${Math.floor(Math.random() * 10000)}`
    const script = document.createElement('script')
    let settled = false

    const cleanup = () => {
      try {
        delete (window as unknown as Record<string, unknown>)[cbName]
      } catch {
        // Ignore cleanup issues
      }
      script.remove()
    }

    const timeout = window.setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      resolve(null)
    }, 6000)

    ;(window as unknown as Record<string, (res: { data?: Array<{ preview?: string }> }) => void>)[
      cbName
    ] = (res) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      cleanup()
      const url = res?.data?.[0]?.preview
      resolve(typeof url === 'string' && url.startsWith('http') ? url : null)
    }

    script.src = `https://api.deezer.com/search?q=${encodeURIComponent(
      query,
    )}&limit=1&output=jsonp&callback=${cbName}`
    script.async = true
    script.onerror = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      cleanup()
      resolve(null)
    }
    document.head.appendChild(script)
  })
}

export function PuzzleGame({
  alreadyCompleted,
  heardIds = [],
  onMarkSongHeard,
  onComplete,
  onReturn,
}: PuzzleGameProps) {
  const prefersReduced = useReducedMotion()

  const [stage, setStage] = useState<'intro' | 'journey' | 'finale' | 'room'>('intro')
  const [journeyIndex, setJourneyIndex] = useState(0)
  const [journeyCanAdvance, setJourneyCanAdvance] = useState(false)
  const [placingMiniSong, setPlacingMiniSong] = useState<Day6Song | null>(null)

  const [currentSong, setCurrentSong] = useState<Day6Song | null>(null)
  const [turntablePhase, setTurntablePhase] = useState<TurntablePhase>('idle')
  const [localHeardIds, setLocalHeardIds] = useState<number[]>(heardIds)
  const [betweenPromptVisible, setBetweenPromptVisible] = useState(false)

  // Resolved preview audio URLs (static iTunes + live Deezer JSONP for track 01 KOKO / fallback)
  const [resolvedUrls, setResolvedUrls] = useState<Record<number, string>>(() => {
    const initial: Record<number, string> = {}
    for (const s of DAY_6_SONGS) {
      if (s.previewUrl) initial[s.id] = s.previewUrl
    }
    return initial
  })

  // Audio playback state & progress
  const [playerError, setPlayerError] = useState<string | null>(null)
  const [musicVolume, setMusicVolume] = useState(72)
  const [currentSeconds, setCurrentSeconds] = useState(0)
  const [durationSeconds, setDurationSeconds] = useState(0)

  // Independent optional fireplace sound controls
  const [fireplaceOn, setFireplaceOn] = useState(false)
  const [fireplaceVolume, setFireplaceVolume] = useState(35)

  const audioRef = useRef<HTMLAudioElement>(null)
  const stageTopRef = useRef<HTMLDivElement>(null)
  const dedicationCardRef = useRef<HTMLElement>(null)
  const sequenceTimersRef = useRef<number[]>([])
  const miniBannerTimerRef = useRef<number | null>(null)
  const currentSongRef = useRef<Day6Song | null>(null)
  const phaseRef = useRef<TurntablePhase>('idle')
  const heardReportedForCurrentRef = useRef(false)
  const fallbackAttemptedIdsRef = useRef<Set<number>>(new Set())
  const musicVolumeRef = useRef(musicVolume)

  useEffect(() => {
    currentSongRef.current = currentSong
  }, [currentSong])

  useEffect(() => {
    phaseRef.current = turntablePhase
  }, [turntablePhase])

  useEffect(() => {
    musicVolumeRef.current = musicVolume
    if (audioRef.current && turntablePhase === 'playing') {
      audioRef.current.volume = musicVolume / 100
    }
  }, [musicVolume, turntablePhase])

  useEffect(() => {
    if (heardIds.length > 0) {
      setLocalHeardIds((prev) => Array.from(new Set([...prev, ...heardIds])).sort((a, b) => a - b))
    }
  }, [heardIds])

  const effectiveHeardCount = localHeardIds.length
  const allSixHeard = effectiveHeardCount >= DAY_6_SONGS.length

  const markSongHeardIfReal = useCallback(
    (songId: number) => {
      setLocalHeardIds((prev) => {
        if (prev.includes(songId)) return prev
        return [...prev, songId].sort((a, b) => a - b)
      })
      onMarkSongHeard?.(songId)
    },
    [onMarkSongHeard],
  )

  const clearSequenceTimers = useCallback(() => {
    while (sequenceTimersRef.current.length > 0) {
      const id = sequenceTimersRef.current.pop()
      if (id !== undefined) window.clearTimeout(id)
    }
  }, [])

  // Pre-fetch dynamic official preview URLs (like Omar Courtz - KOKO) when entering journey or room
  useEffect(() => {
    if (stage !== 'journey' && stage !== 'room') return
    for (const song of DAY_6_SONGS) {
      if (!song.previewUrl && song.deezerQuery && !resolvedUrls[song.id]) {
        void fetchDeezerPreviewJsonp(song.deezerQuery).then((url) => {
          if (url) {
            setResolvedUrls((prev) => ({ ...prev, [song.id]: url }))
          }
        })
      }
    }
  }, [stage, resolvedUrls])

  // Clean unmount teardown
  useEffect(() => {
    const audioEl = audioRef.current
    return () => {
      clearSequenceTimers()
      if (miniBannerTimerRef.current !== null) {
        window.clearTimeout(miniBannerTimerRef.current)
      }
      fireplaceAudio.stop()
      if (audioEl) {
        audioEl.pause()
        audioEl.removeAttribute('src')
      }
    }
  }, [clearSequenceTimers])

  // Realistic needle drop choreography + real official preview playback + mini-message banner animation
  const handleSelectSong = async (song: Day6Song) => {
    clearSequenceTimers()
    if (miniBannerTimerRef.current !== null) {
      window.clearTimeout(miniBannerTimerRef.current)
      miniBannerTimerRef.current = null
    }
    soundEngine.playSoftTap()
    setBetweenPromptVisible(false)
    setPlayerError(null)
    setCurrentSong(song)
    setCurrentSeconds(0)
    setDurationSeconds(0)
    heardReportedForCurrentRef.current = false

    // Show each song's animated mini-message right on the 3D scene while placing the vinyl
    if (!prefersReduced) {
      setPlacingMiniSong(song)
      miniBannerTimerRef.current = window.setTimeout(() => {
        setPlacingMiniSong(null)
        miniBannerTimerRef.current = null
      }, 2600)
    }

    const audio = audioRef.current
    if (audio) {
      audio.pause()
    }

    let audioUrl = resolvedUrls[song.id] ?? song.previewUrl
    if (!audioUrl && song.deezerQuery) {
      setTurntablePhase('placing')
      const fresh = await fetchDeezerPreviewJsonp(song.deezerQuery)
      if (fresh) {
        audioUrl = fresh
        setResolvedUrls((prev) => ({ ...prev, [song.id]: fresh }))
      }
    }

    if (!audioUrl) {
      setTurntablePhase('paused')
      setJourneyCanAdvance(true)
      setPlayerError(
        `No se pudo cargar el fragmento de "${song.title}". Puedes escucharla completa desde el enlace oficial abajo.`,
      )
      return
    }

    // Prime native <audio> synchronously inside click gesture with minimal volume until needle lowers
    if (audio) {
      audio.src = audioUrl
      audio.currentTime = 0
      audio.volume = 0.001
      void audio.play().catch(() => {
        // Retry cleanly at needle-drop or prompt user
      })
    }

    if (prefersReduced) {
      if (audio) {
        audio.volume = musicVolumeRef.current / 100
        void audio.play().catch(() => {
          setPlayerError('Pulsa «Reproducir» para iniciar el audio de esta canción.')
        })
      }
      setTurntablePhase('playing')
      return
    }

    setTurntablePhase('placing')

    sequenceTimersRef.current.push(
      window.setTimeout(() => setTurntablePhase('lifting'), 520),
      window.setTimeout(() => setTurntablePhase('moving'), 880),
      window.setTimeout(() => setTurntablePhase('lowering'), 1400),
      window.setTimeout(() => {
        if (!audioRef.current) return
        audioRef.current.volume = musicVolumeRef.current / 100
        if (audioRef.current.paused) {
          void audioRef.current
            .play()
            .then(() => {
              setTurntablePhase('playing')
            })
            .catch(() => {
              setTurntablePhase('paused')
              setPlayerError('Pulsa «Reproducir» para activar el sonido en tu navegador.')
            })
        } else {
          setTurntablePhase('playing')
        }
      }, 1780),
    )
  }

  const handleTogglePlayPause = () => {
    if (!currentSong) return
    const audio = audioRef.current
    if (!audio) return

    if (turntablePhase === 'playing') {
      audio.pause()
      setTurntablePhase('paused')
      return
    }

    const audioUrl = resolvedUrls[currentSong.id] ?? currentSong.previewUrl
    if (!audioUrl || !audio.src || turntablePhase === 'idle') {
      void handleSelectSong(currentSong)
      return
    }

    audio.volume = musicVolume / 100
    void audio
      .play()
      .then(() => {
        setPlayerError(null)
        setTurntablePhase('playing')
      })
      .catch(() => {
        setTurntablePhase('paused')
        setJourneyCanAdvance(true)
        setPlayerError(
          `No se pudo reproducir el fragmento aquí. Puedes abrir "${currentSong.title}" en su fuente oficial.`,
        )
      })
  }

  const handlePrevSong = () => {
    const prevIdx = currentSong
      ? (currentSong.id - 1 + DAY_6_SONGS.length) % DAY_6_SONGS.length
      : DAY_6_SONGS.length - 1
    void handleSelectSong(DAY_6_SONGS[prevIdx])
  }

  const handleNextSong = () => {
    const nextIdx = currentSong ? (currentSong.id + 1) % DAY_6_SONGS.length : 0
    void handleSelectSong(DAY_6_SONGS[nextIdx])
  }

  // Mandatory 01 -> 02 -> 03 -> 04 -> 05 -> 06 journey handlers
  const handleStartJourney = () => {
    soundEngine.playOpenGift()
    if (miniBannerTimerRef.current !== null) {
      window.clearTimeout(miniBannerTimerRef.current)
      miniBannerTimerRef.current = null
    }
    setPlacingMiniSong(null)
    setJourneyIndex(0)
    setJourneyCanAdvance(false)
    setStage('journey')
    window.setTimeout(() => {
      stageTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
    void handleSelectSong(DAY_6_SONGS[0])
  }

  const handleAdvanceJourney = () => {
    const nextIndex = journeyIndex + 1

    if (nextIndex >= DAY_6_SONGS.length) {
      handleEnterFinale()
      return
    }

    const nextSong = DAY_6_SONGS[nextIndex]
    setJourneyIndex(nextIndex)
    setJourneyCanAdvance(false)
    stageTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    void handleSelectSong(nextSong)
  }

  const handleToggleFireplace = () => {
    if (fireplaceOn) {
      fireplaceAudio.stop()
      setFireplaceOn(false)
    } else {
      fireplaceAudio.start(fireplaceVolume / 100)
      setFireplaceOn(true)
    }
  }

  const handleFireplaceVolumeChange = (vol: number) => {
    setFireplaceVolume(vol)
    if (fireplaceOn) {
      fireplaceAudio.setVolume(vol / 100)
    }
  }

  const handleEnterFinale = () => {
    clearSequenceTimers()
    if (miniBannerTimerRef.current !== null) {
      window.clearTimeout(miniBannerTimerRef.current)
      miniBannerTimerRef.current = null
    }
    setPlacingMiniSong(null)
    audioRef.current?.pause()
    setTurntablePhase('returning')
    window.setTimeout(() => setTurntablePhase('idle'), 500)
    soundEngine.playWinSparkle()
    onComplete()
    setStage('finale')
  }

  const progressPct =
    durationSeconds > 0 ? Math.min(100, (currentSeconds / durationSeconds) * 100) : 0

  const journeyListenGatePct = Math.min(100, (currentSeconds / MIN_LISTEN_SECONDS_FOR_ADVANCE) * 100)

  const isBusyTransition =
    turntablePhase === 'placing' ||
    turntablePhase === 'lifting' ||
    turntablePhase === 'moving' ||
    turntablePhase === 'lowering'

  const isSongLoaded = currentSong !== null
  const isJourneyMode = stage === 'journey'
  const nextJourneySong =
    isJourneyMode && journeyIndex + 1 < DAY_6_SONGS.length ? DAY_6_SONGS[journeyIndex + 1] : null

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#D9B77E]/65 bg-[#16050B] text-crema shadow-2xl">
      {/* Hidden native official audio element driven strictly by turntable interaction */}
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration
          if (Number.isFinite(d) && d > 0) setDurationSeconds(d)
        }}
        onTimeUpdate={(e) => {
          const cur = e.currentTarget.currentTime
          const dur = e.currentTarget.duration
          setCurrentSeconds(cur)
          if (Number.isFinite(dur) && dur > 0) setDurationSeconds(dur)

          // Mark listened + unlock mandatory guided step advance after >= 2.5s real audible playback
          if (
            phaseRef.current === 'playing' &&
            cur >= MIN_LISTEN_SECONDS_FOR_ADVANCE &&
            e.currentTarget.volume > 0.01 &&
            currentSongRef.current
          ) {
            setJourneyCanAdvance(true)
            if (!heardReportedForCurrentRef.current) {
              heardReportedForCurrentRef.current = true
              markSongHeardIfReal(currentSongRef.current.id)
            }
          }
        }}
        onEnded={() => {
          setJourneyCanAdvance(true)
          if (currentSongRef.current && !heardReportedForCurrentRef.current) {
            heardReportedForCurrentRef.current = true
            markSongHeardIfReal(currentSongRef.current.id)
          }
          setTurntablePhase('returning')
          setBetweenPromptVisible(true)
          const t = window.setTimeout(() => setTurntablePhase('idle'), 650)
          sequenceTimersRef.current.push(t)
        }}
        onError={() => {
          const song = currentSongRef.current
          if (!song) return
          if (!fallbackAttemptedIdsRef.current.has(song.id) && song.deezerQuery) {
            fallbackAttemptedIdsRef.current.add(song.id)
            void fetchDeezerPreviewJsonp(song.deezerQuery).then((fallbackUrl) => {
              if (fallbackUrl && audioRef.current && currentSongRef.current?.id === song.id) {
                setResolvedUrls((prev) => ({ ...prev, [song.id]: fallbackUrl }))
                audioRef.current.src = fallbackUrl
                audioRef.current.volume = musicVolumeRef.current / 100
                void audioRef.current
                  .play()
                  .then(() => {
                    setPlayerError(null)
                    setTurntablePhase('playing')
                  })
                  .catch(() => {
                    setTurntablePhase('paused')
                    setJourneyCanAdvance(true)
                  })
                return
              }
              clearSequenceTimers()
              setTurntablePhase('paused')
              setJourneyCanAdvance(true)
              setPlayerError(
                `No se pudo cargar el audio de "${song.title}" en este momento. Puedes abrirla en su enlace oficial.`,
              )
            })
            return
          }
          clearSequenceTimers()
          setTurntablePhase('paused')
          setJourneyCanAdvance(true)
          setPlayerError(
            `No se pudo cargar el audio de "${song.title}" en este momento. Puedes abrirla en su enlace oficial.`,
          )
        }}
      />

      {/* === STAGE 1: CINEMATIC 3D INTRO ROOM === */}
      {stage === 'intro' && (
        <div className="relative flex min-h-[470px] flex-col items-center justify-center overflow-hidden px-4 py-6 text-center sm:min-h-[520px] sm:px-8 sm:py-8">
          <div className="absolute inset-0">
            <Suspense fallback={<LivingRoomBackdrop mode="intro" isPlayingMusic={false} />}>
              <Room3DCanvas
                songs={DAY_6_SONGS}
                mode="intro"
                currentSongId={null}
                heardIds={localHeardIds}
                turntablePhase="idle"
                progressPct={0}
              />
            </Suspense>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(26,6,12,0.58)_0%,rgba(14,3,7,0.42)_58%,rgba(10,2,5,0.72)_100%)]"
          />

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-2xl space-y-3.5 rounded-2xl border border-[#D9B77E]/50 bg-[#200810]/76 px-5 py-6 shadow-[0_24px_60px_rgba(0,0,0,0.68)] backdrop-blur-sm sm:px-9 sm:py-7"
          >
            <p className="inline-flex items-center gap-2 border-y border-[#D9B77E]/55 px-4 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#EED5A8] uppercase">
              <Music className="h-3 w-3" aria-hidden="true" />
              <span>6 de diciembre · Sala navideña</span>
            </p>

            <h2 className="font-display text-2xl font-semibold text-[#FFF8F0] sm:text-3xl">
              {DAY_6_EXPERIENCE_TEXT.introTitle}
            </h2>

            <p className="font-letter text-base leading-relaxed text-[#F8E9EA] sm:text-[1.15rem]">
              {DAY_6_EXPERIENCE_TEXT.introBody}
            </p>

            <div className="flex flex-col items-center gap-2.5 pt-1">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleStartJourney}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#EED5A8] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-8 py-3 text-sm font-semibold text-tinta shadow-[0_14px_30px_-8px_rgba(0,0,0,0.65)]"
              >
                <Sparkles className="h-4 w-4 text-vino-dark" aria-hidden="true" />
                <span>{DAY_6_EXPERIENCE_TEXT.introButton}</span>
              </motion.button>

              {alreadyCompleted && (
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setStage('room')}
                    className="cursor-pointer text-xs text-[#EED5A8]/90 underline underline-offset-4 hover:text-white"
                  >
                    Explorar la sala libremente
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage('finale')}
                    className="cursor-pointer text-xs text-[#EED5A8]/80 underline underline-offset-4 hover:text-white"
                  >
                    Ver la carta final guardada
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* === STAGE 2A (MANDATORY SEQUENTIAL JOURNEY) & 2B (FREE ROOM EXPLORATION) === */}
      {(stage === 'journey' || stage === 'room') && (
        <motion.div
          ref={stageTopRef}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65 }}
          className="relative p-3 sm:p-5"
        >
          {/* Ambient warm glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#38111D_0%,#19060C_68%,#110307_100%)]"
          />

          <div className="relative z-10 flex flex-col gap-4">
            {/* Top Atmospheric Control Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9B77E]/35 bg-[#1B070D]/80 px-3.5 py-2 backdrop-blur-xs">
              {isJourneyMode ? (
                /* Sequential Mandatory 01 -> 06 Stepper */
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#EED5A8]/65 bg-[#3A1420] px-2.5 py-0.5 text-[11px] font-bold tracking-widest text-[#F7DC91]">
                    {DAY_6_SONGS[journeyIndex].trackNumber} / 06
                  </span>

                  <div
                    role="progressbar"
                    aria-label="Progreso del recorrido musical"
                    aria-valuemin={1}
                    aria-valuemax={6}
                    aria-valuenow={journeyIndex + 1}
                    className="flex items-center gap-1"
                  >
                    {DAY_6_SONGS.map((song, idx) => {
                      const isDone = idx < journeyIndex
                      const isCurrentStep = idx === journeyIndex
                      return (
                        <span
                          key={song.id}
                          title={`${song.trackNumber} · ${song.title}`}
                          className={`inline-flex h-6 items-center justify-center rounded-full border px-2 text-[10px] font-semibold transition-all ${
                            isCurrentStep
                              ? 'border-[#F7DC91] bg-[#EED5A8] text-[#2B0C16] shadow'
                              : isDone
                                ? 'border-[#EED5A8]/60 bg-[#234234]/90 text-[#FFF8F0]'
                                : 'border-white/15 bg-black/35 text-white/45'
                          }`}
                        >
                          {isDone ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : isCurrentStep ? (
                            song.trackNumber
                          ) : (
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                          )}
                        </span>
                      )
                    })}
                  </div>
                </div>
              ) : (
                /* Free Open Exploration Header */
                <div className="flex flex-wrap items-center gap-2">
                  {currentSong && (
                    <span className="rounded-full border border-[#EED5A8]/65 bg-[#3A1420] px-2.5 py-0.5 text-[11px] font-bold tracking-widest text-[#F7DC91]">
                      {currentSong.trackNumber} / 06
                    </span>
                  )}
                  <span className="text-[11px] font-semibold tracking-wider text-[#EED5A8]">
                    {effectiveHeardCount} de {DAY_6_SONGS.length} canciones escuchadas
                  </span>
                  {allSixHeard && (
                    <button
                      type="button"
                      onClick={handleEnterFinale}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#EED5A8] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-3 py-1 text-[11px] font-semibold text-tinta shadow transition-transform hover:-translate-y-0.5"
                    >
                      <Sparkles className="h-3 w-3 text-vino-dark" aria-hidden="true" />
                      <span>Ver carta final ♡</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleStartJourney}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9B77E]/35 bg-[#2A0E17]/75 px-2.5 py-1 text-[10.5px] font-medium text-[#EED5A8]/90 transition-colors hover:border-[#EED5A8] hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Repetir recorrido 01→06</span>
                  </button>
                </div>
              )}

              {/* Independent Fireplace Crackle Sound Control */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleFireplace}
                  aria-pressed={fireplaceOn}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    fireplaceOn
                      ? 'border-[#FFB84D]/70 bg-[#5A2413]/85 text-[#FFE6B0]'
                      : 'border-[#D9B77E]/35 bg-[#2A0E17]/75 text-[#EFCFD4]/85 hover:border-[#D9B77E]/65'
                  }`}
                >
                  <Flame
                    className={`h-3.5 w-3.5 ${fireplaceOn ? 'text-[#FFB84D]' : 'text-[#C9A88E]'}`}
                    aria-hidden="true"
                  />
                  <span>Chimenea: {fireplaceOn ? 'Encendida' : 'Silenciada'}</span>
                </button>

                {fireplaceOn && (
                  <div className="hidden items-center gap-1 sm:flex">
                    {fireplaceVolume === 0 ? (
                      <VolumeX className="h-3 w-3 text-[#C9A88E]" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3 w-3 text-[#FFB84D]" aria-hidden="true" />
                    )}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={fireplaceVolume}
                      onChange={(e) => handleFireplaceVolumeChange(Number(e.target.value))}
                      aria-label="Volumen de la chimenea"
                      className="h-1 w-14 cursor-pointer accent-[#FFB84D]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Main Panoramic Grid: Left = 3D Scene + Walnut Turntable Console · Right = Dedication Parchment */}
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                {/* Interactive 3D Christmas Room + Turntable Stage */}
                <div className="relative h-[215px] w-full overflow-hidden rounded-2xl border border-[#D9B77E]/50 bg-[#120408] shadow-[inset_0_0_40px_rgba(0,0,0,0.65),0_18px_40px_rgba(0,0,0,0.65)] sm:h-[315px] lg:h-[370px]">
                  <Suspense fallback={<LivingRoomBackdrop mode="table" isPlayingMusic={turntablePhase === 'playing'} />}>
                    <Room3DCanvas
                      songs={DAY_6_SONGS}
                      mode="room"
                      currentSongId={currentSong?.id ?? null}
                      heardIds={localHeardIds}
                      turntablePhase={turntablePhase}
                      progressPct={progressPct}
                      onSelectSong={isJourneyMode ? undefined : (s) => void handleSelectSong(s)}
                    />
                  </Suspense>

                  {/* Animated Song Mini-Message Overlay right while placing & lowering the needle */}
                  <AnimatePresence>
                    {placingMiniSong && (
                      <motion.div
                        key={`mini-${placingMiniSong.id}`}
                        initial={{ opacity: 0, y: 14, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.97 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute inset-x-3 top-1/2 z-20 -translate-y-1/2 rounded-xl border border-[#F7DC91]/75 bg-[#230A13]/92 px-4 py-3 text-center shadow-[0_18px_45px_rgba(0,0,0,0.8)] backdrop-blur-sm sm:inset-x-6"
                      >
                        <p className="text-[10px] font-bold tracking-[0.2em] text-[#EED5A8] uppercase">
                          Disco {placingMiniSong.trackNumber} · {placingMiniSong.title}
                        </p>
                        {placingMiniSong.transitionAfter && (
                          <p className="font-letter mt-1 text-[1.02rem] leading-snug text-[#FFF8F0] italic sm:text-lg">
                            «{placingMiniSong.transitionAfter}»
                          </p>
                        )}
                        <p className="mt-1 text-[10px] text-[#F5DCE2]/80">
                          Colocando vinilo y abriendo tu dedicatoria...
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Top Overlay Strip (flex row so status & dedication guide never overlap on mobile) */}
                  <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-[#D9B77E]/45 bg-[#1A070D]/85 px-2.5 py-1 backdrop-blur-xs">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          turntablePhase === 'playing'
                            ? 'animate-pulse bg-[#FFB84D] shadow-[0_0_8px_#FFB84D]'
                            : isBusyTransition
                              ? 'animate-ping bg-[#EED5A8]'
                              : 'bg-[#A67F61]'
                        }`}
                      />
                      <span className="truncate text-[10px] font-medium text-[#F7E8D8] sm:text-[10.5px]">
                        {getPhaseLabel(turntablePhase)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        dedicationCardRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        })
                      }
                      className="pointer-events-auto shrink-0 cursor-pointer rounded-full border border-[#EED5A8]/55 bg-[#2A0E17]/90 px-2.5 py-1 text-[10px] font-medium text-[#F7DC91] shadow backdrop-blur-xs transition-colors hover:bg-[#3F1624]"
                    >
                      <span className="hidden lg:inline">Dedicatoria →</span>
                      <span className="lg:hidden">Ver carta ↓</span>
                    </button>
                  </div>

                  {/* Bottom-Left Miniature Album Art Preview Chip */}
                  {currentSong && (
                    <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2.5 rounded-xl border border-[#D9B77E]/45 bg-[#1B080D]/85 p-1.5 pr-3 shadow-lg backdrop-blur-xs">
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EED5A8]/55">
                        <img
                          src={currentSong.coverImage}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="text-left">
                        <p className="font-display line-clamp-1 text-xs font-semibold text-[#FFF8F0]">
                          {currentSong.title}
                        </p>
                        <p className="line-clamp-1 text-[10px] text-[#EED5A8]/85">
                          {currentSong.artist}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Walnut & Brass Turntable Transport Console */}
                <div className="rounded-xl border border-[#D9B77E]/45 bg-[linear-gradient(145deg,#3B1D14_0%,#25110B_52%,#1B0A07_100%)] px-3 py-3 shadow-xl sm:px-4">
                  {/* Track Scrubber / Elapsed Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#EED5A8]">
                      <span className="truncate">
                        {currentSong
                          ? `${currentSong.trackNumber} / 06 · ${currentSong.title} — ${currentSong.artist}`
                          : 'Ningún disco colocado en el tocadiscos'}
                      </span>
                      <span className="shrink-0 tabular-nums text-[#C9A88E]">
                        {formatTime(currentSeconds)} / {formatTime(durationSeconds || 30)}
                      </span>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D9B77E] via-[#F7DC91] to-[#EED5A8] transition-[width] duration-200"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Playback Buttons & Music Volume */}
                  <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    {isJourneyMode ? (
                      /* In mandatory tour mode, user focuses on playing/pausing current disc */
                      <div className="flex items-center justify-between gap-2 sm:justify-start">
                        <button
                          type="button"
                          onClick={handleTogglePlayPause}
                          disabled={!isSongLoaded || isBusyTransition}
                          className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold shadow transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                            turntablePhase === 'playing'
                              ? 'border-[#F7DC91] bg-[#5E1A2D] text-[#FFF8F0]'
                              : 'border-[#EED5A8] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] text-[#2B0C16]'
                          }`}
                        >
                          {isBusyTransition ? (
                            <>
                              <Disc3 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                              <span>Preparando...</span>
                            </>
                          ) : turntablePhase === 'playing' ? (
                            <>
                              <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                              <span>Reproducir</span>
                            </>
                          )}
                        </button>

                        <span className="text-[11px] text-[#EED5A8]/85">
                          Paso {journeyIndex + 1} de {DAY_6_SONGS.length}
                        </span>
                      </div>
                    ) : (
                      /* In free room mode, full Anterior / Play / Siguiente controls */
                      <div className="flex items-center justify-between gap-1 sm:justify-start sm:gap-2">
                        <button
                          type="button"
                          onClick={handlePrevSong}
                          aria-label="Canción anterior"
                          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-[#D9B77E]/45 bg-[#2A0E17]/80 px-2 py-1.5 text-[10.5px] font-medium text-[#F5DCE2] transition-colors hover:border-[#EED5A8] hover:text-white sm:gap-1 sm:px-3 sm:text-xs"
                        >
                          <ChevronLeft className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                          <span>Anterior</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleTogglePlayPause}
                          disabled={!isSongLoaded || isBusyTransition}
                          className={`inline-flex min-h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border px-2 py-1.5 text-[10.5px] font-semibold shadow transition-all disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial sm:gap-1.5 sm:px-4 sm:text-xs ${
                            turntablePhase === 'playing'
                              ? 'border-[#F7DC91] bg-[#5E1A2D] text-[#FFF8F0]'
                              : 'border-[#EED5A8] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] text-[#2B0C16]'
                          }`}
                        >
                          {isBusyTransition ? (
                            <>
                              <Disc3 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                              <span>Preparando</span>
                            </>
                          ) : turntablePhase === 'playing' ? (
                            <>
                              <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                              <span>Reproducir</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleNextSong}
                          aria-label="Siguiente canción"
                          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-[#D9B77E]/45 bg-[#2A0E17]/80 px-2 py-1.5 text-[10.5px] font-medium text-[#F5DCE2] transition-colors hover:border-[#EED5A8] hover:text-white sm:gap-1 sm:px-3 sm:text-xs"
                        >
                          <span>Siguiente</span>
                          <ChevronRight className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    {/* Music Volume */}
                    <div className="flex items-center justify-between gap-2 rounded-full border border-[#D9B77E]/25 bg-black/30 px-3 py-1.5 sm:justify-start sm:px-2.5 sm:py-1">
                      <span className="text-[10.5px] text-[#EED5A8]/85 sm:hidden">Volumen</span>
                      <div className="flex items-center gap-2">
                        <Volume2 className="h-3.5 w-3.5 text-[#EED5A8]" aria-hidden="true" />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={musicVolume}
                          onChange={(e) => setMusicVolume(Number(e.target.value))}
                          aria-label="Volumen de la música"
                          className="h-1.5 w-24 cursor-pointer accent-[#EED5A8] sm:w-20"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Authorized Preview Info + Official Spotify Link */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D9B77E]/20 pt-2">
                    <span className="text-[10.5px] text-[#EFCFD4]/80">
                      Fragmento oficial autorizado (30s) · Puedes escucharla completa
                    </span>
                    {currentSong && (
                      <a
                        href={currentSong.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#D9B77E]/50 px-3 py-1 text-[10.5px] font-medium text-[#EED5A8] transition-colors hover:bg-[#3A1420]"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>{currentSong.externalLabel}</span>
                      </a>
                    )}
                  </div>

                  {playerError && (
                    <p
                      role="status"
                      className="mt-2.5 rounded-lg border border-[#F7DC91]/40 bg-[#4E1626]/90 px-3 py-2 text-xs text-[#FFF8F0]"
                    >
                      {playerError}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column: Readable Scrollable Handwritten Dedication + Journey / Free Actions */}
              <div className="space-y-3 lg:col-span-5">
                <AnimatePresence mode="wait">
                  {currentSong ? (
                    <motion.article
                      ref={dedicationCardRef}
                      key={currentSong.id}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 24, y: 6 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="relative flex flex-col overflow-hidden rounded-[8px] border border-[#EED5A8] bg-[#FCF7EC] text-left text-[#2D141C] ring-2 ring-[#EED5A8]/65 shadow-[0_0_32px_rgba(238,213,168,0.22),0_20px_45px_-12px_rgba(0,0,0,0.75)]"
                      style={{
                        backgroundImage:
                          'radial-gradient(rgba(121,45,71,0.03) 1px, transparent 0)',
                        backgroundSize: '20px 20px',
                      }}
                    >
                      {/* Unmistakable Ribbon Header so Gabi knows immediately what this card is */}
                      <div className="flex items-center justify-between gap-2 bg-[linear-gradient(90deg,#5E1A2D_0%,#792D47_60%,#5E1A2D_100%)] px-4 py-2 text-[#FFF8F0] sm:px-5">
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase">
                          <Sparkles className="h-3 w-3 text-[#F7DC91]" aria-hidden="true" />
                          <span>Dedicatoria · Canción {currentSong.trackNumber} de 06</span>
                        </span>
                        <span className="text-[10.5px] text-[#F7DC91]">Para ti, Gabi ♡</span>
                      </div>

                      <div className="flex flex-col p-4 sm:p-5">
                        {/* Song Title + Artist + Pinned Mini-Message Strip */}
                        <div className="border-b border-[#E6D4BA] pb-2.5">
                          <h3 className="font-display text-lg font-semibold text-[#310D1B]">
                            {currentSong.title}{' '}
                            <span className="font-normal text-[#7A5862]">— {currentSong.artist}</span>
                          </h3>
                          {currentSong.transitionAfter && (
                            <p className="mt-1.5 rounded-md border border-[#E6D4BA] bg-[#F6EBD8] px-3 py-1.5 font-letter text-sm leading-snug text-[#5A2D38] italic">
                              «{currentSong.transitionAfter}»
                            </p>
                          )}
                        </div>

                        {/* Multi-paragraph verbatim dedication (comfortable internal scroll) */}
                        <div className="font-letter mt-3 max-h-[290px] space-y-3.5 overflow-y-auto pr-2 text-[1.13rem] leading-[1.72] text-[#2D141C] sm:max-h-[330px] sm:text-[1.18rem]">
                          {currentSong.dedication.split('\n\n').map((paragraph, idx) => (
                            <p key={idx} className="whitespace-pre-line">
                              {paragraph}
                            </p>
                          ))}
                        </div>

                      {/* Footer: Sequential Guided CTA in Journey mode OR Anterior/Siguiente in Free Room mode */}
                      {isJourneyMode ? (
                        <div className="mt-4 border-t border-[#E6D4BA] pt-3.5">
                          {!journeyCanAdvance ? (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px] font-medium text-[#7A5862]">
                                <span>Escucha un momento la canción mientras lees...</span>
                                <span className="tabular-nums">
                                  {Math.round(journeyListenGatePct)}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8DAC1]">
                                <div
                                  className="h-full rounded-full bg-[#8E662C] transition-[width] duration-200"
                                  style={{ width: `${journeyListenGatePct}%` }}
                                />
                              </div>
                            </div>
                          ) : (
                            <motion.div
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="space-y-2.5"
                            >
                              <button
                                type="button"
                                onClick={handleAdvanceJourney}
                                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#8E662C] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-4 py-2 text-xs font-semibold text-[#2B0C16] shadow transition-transform hover:-translate-y-0.5"
                              >
                                {nextJourneySong ? (
                                  <>
                                    <span>
                                      Continuar a {nextJourneySong.trackNumber} · {nextJourneySong.title}
                                    </span>
                                    <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="h-4 w-4 shrink-0 text-vino-dark" aria-hidden="true" />
                                    <span>Leer mi carta final ♡</span>
                                  </>
                                )}
                              </button>
                            </motion.div>
                          )}
                        </div>
                      ) : (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6D4BA] pt-3">
                          <span className="font-letter text-xs text-[#7A5862] italic">
                            Con cariño, para ti
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handlePrevSong}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D6BE99] bg-[#F5EAD6] px-2.5 py-1 text-[11px] font-medium text-[#5A2D38] transition-colors hover:bg-[#EAD8B7]"
                            >
                              <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                              <span>Anterior</span>
                            </button>

                            {currentSong.id === DAY_6_SONGS.length - 1 && allSixHeard ? (
                              <button
                                type="button"
                                onClick={handleEnterFinale}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#8E662C] bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-3 py-1 text-[11px] font-semibold text-[#2B0C16] shadow-xs"
                              >
                                <Sparkles className="h-3 w-3" aria-hidden="true" />
                                <span>Carta final ♡</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={handleNextSong}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#8E662C]/50 bg-[#5E1A2D] px-3 py-1 text-[11px] font-semibold text-[#FFF8F0] transition-colors hover:bg-[#742239]"
                              >
                                <span>Siguiente</span>
                                <ChevronRight className="h-3 w-3" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                      </div>
                    </motion.article>
                  ) : (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D9B77E]/45 bg-[#1B070D]/65 p-6 text-center">
                      <Sparkles className="h-5 w-5 text-[#EED5A8]/85" aria-hidden="true" />
                      <p className="font-letter mt-3 text-lg text-[#F7E8D8] italic">
                        Cada disco guarda lo que pensé para ti mientras escuchaba su letra.
                      </p>
                      <p className="mt-1.5 text-xs text-[#C9A88E]">
                        Toca cualquier disco en la mesa 3D o abajo para escucharlo ↓
                      </p>
                    </div>
                  )}
                </AnimatePresence>

                {/* Prompt shown when audio fragment finishes in Free Room mode */}
                <AnimatePresence>
                  {!isJourneyMode && betweenPromptVisible && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EED5A8]/45 bg-[#310E1B]/90 px-4 py-2.5 shadow-md"
                    >
                      <p className="font-letter text-[1.02rem] leading-snug text-[#FFF8F0] italic">
                        {DAY_6_EXPERIENCE_TEXT.betweenSongsPrompt}
                      </p>
                      {!allSixHeard ? (
                        <button
                          type="button"
                          onClick={handleNextSong}
                          className="shrink-0 cursor-pointer rounded-full border border-[#D9B77E] bg-[#EED5A8] px-3 py-1 text-[11px] font-semibold text-tinta"
                        >
                          Poner siguiente
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleEnterFinale}
                          className="shrink-0 cursor-pointer rounded-full border border-[#D9B77E] bg-[#EED5A8] px-3 py-1 text-[11px] font-semibold text-tinta"
                        >
                          Leer carta final ♡
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Collection: Available for Free Exploration after finishing the guided 01 -> 06 journey */}
            {!isJourneyMode && (
              <div className="border-t border-[#D9B77E]/25 pt-3">
                <VinylSleeveRack
                  songs={DAY_6_SONGS}
                  currentSongId={currentSong?.id ?? null}
                  heardIds={localHeardIds}
                  isPlaying={turntablePhase === 'playing'}
                  onSelectSong={(s) => void handleSelectSong(s)}
                />
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* === STAGE 3: FULLSCREEN ANIMATED FINALE LETTER OVER 3D HEART & FLOATING VINYLS === */}
      {stage === 'finale' && (
        <div className="space-y-4 p-3.5 sm:p-5">
          <div className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#D9B77E]/65 px-4 py-7 shadow-2xl sm:min-h-[600px] sm:px-8 sm:py-10">
            {/* Full-screen 3D Christmas Room Finale Backdrop with Floating 6-Disc Crown & Golden Heart */}
            <div className="absolute inset-0">
              <Suspense fallback={<LivingRoomBackdrop mode="finale" isPlayingMusic={false} />}>
                <Room3DCanvas
                  songs={DAY_6_SONGS}
                  mode="finale"
                  currentSongId={currentSong?.id ?? null}
                  heardIds={localHeardIds}
                  turntablePhase="idle"
                  progressPct={100}
                />
              </Suspense>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,6,11,0.38)_0%,rgba(12,3,6,0.72)_100%)]"
            />

            {/* Full-stage animated letter unfolding smoothly over the 3D scene */}
            <motion.article
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 32 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto w-full max-w-3xl rounded-[8px] border border-[#E4D1B4] bg-[#FCF7EC]/95 px-6 py-7 text-left shadow-[inset_0_0_32px_rgba(217,183,126,0.2),0_28px_70px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xs sm:px-12 sm:py-9"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(121,45,71,0.03) 1px, transparent 0), linear-gradient(180deg, rgba(255,253,248,0.92) 0%, rgba(250,241,226,0.88) 100%)',
                backgroundSize: '24px 24px, 100% 100%',
              }}
            >
              <div className="flex items-center justify-between border-b border-[#E6D4BA]/75 pb-3 text-[11px] font-medium tracking-wide text-[#8A5A66]">
                <span>6 de diciembre · Noche de seis canciones</span>
                <span aria-hidden="true" className="text-base text-vino">
                  ♡
                </span>
              </div>

              <div className="font-letter mt-5 max-h-[370px] space-y-4 overflow-y-auto pr-2 text-[1.16rem] leading-[1.78] text-[#2D141C] sm:max-h-none sm:overflow-visible sm:pr-0 sm:text-[1.24rem]">
                {DAY_6_EXPERIENCE_TEXT.finalLetterBody.split('\n\n').map((p, idx) => (
                  <motion.p
                    key={idx}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: prefersReduced ? 0 : 0.22 + idx * 0.14,
                      duration: 0.65,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="whitespace-pre-line"
                  >
                    {p}
                  </motion.p>
                ))}
              </div>

              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReduced ? 0 : 1.05, duration: 0.55 }}
                className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-[#E6D4BA]/75 pt-5"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setStage('room')
                  }}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#D9B77E] px-7 py-2.5 text-sm font-semibold text-blanco shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  <RotateCcw className="h-4 w-4 text-[#EED5A8]" aria-hidden="true" />
                  <span>{DAY_6_EXPERIENCE_TEXT.finalReturnButton}</span>
                </button>
              </motion.div>
            </motion.article>
          </div>

          <CelebrationBanner day={6} onReturn={onReturn} />
        </div>
      )}
    </div>
  )
}
