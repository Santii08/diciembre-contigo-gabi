import { FileAudio, Pause, Play, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { PERSONAL_CONFIG } from '../../data/config'
import { DAY_10_CONTENT } from '../../data/messages'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface VoiceMessageGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function VoiceMessageGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: VoiceMessageGameProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [audioAvailable, setAudioAvailable] = useState<boolean | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(24) // fallback 24s simulated duration
  const [completed, setCompleted] = useState(alreadyCompleted)

  useEffect(() => {
    let active = true
    fetch(PERSONAL_CONFIG.voiceMessagePath, { method: 'HEAD' })
      .then((res) => {
        if (!active) return
        const ct = res.headers.get('content-type') ?? ''
        // Vite returns index.html (text/html) for missing files in /public
        setAudioAvailable(res.ok && !ct.includes('text/html'))
      })
      .catch(() => {
        if (active) setAudioAvailable(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Simulated timer when real MP3 is not uploaded yet
  useEffect(() => {
    if (audioAvailable !== false || !playing) return
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.25 >= duration) {
          setPlaying(false)
          setCompleted(true)
          onComplete()
          return duration
        }
        return prev + 0.25
      })
    }, 250)
    return () => window.clearInterval(id)
  }, [audioAvailable, playing, duration, onComplete])

  const togglePlay = () => {
    if (audioAvailable && audioRef.current) {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
      } else {
        void audioRef.current.play()
        setPlaying(true)
      }
      return
    }
    setPlaying((p) => !p)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value)
    setCurrentTime(val)
    if (audioAvailable && audioRef.current) {
      audioRef.current.currentTime = val
    }
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="space-y-6">
      {audioAvailable && (
        <audio
          ref={audioRef}
          src={PERSONAL_CONFIG.voiceMessagePath}
          onLoadedMetadata={() => {
            if (audioRef.current?.duration) setDuration(audioRef.current.duration)
          }}
          onTimeUpdate={() => {
            if (audioRef.current) setCurrentTime(audioRef.current.currentTime)
          }}
          onEnded={() => {
            setPlaying(false)
            setCompleted(true)
            onComplete()
          }}
          onError={() => setAudioAvailable(false)}
        />
      )}

      {/* Romantic Audio Player Card */}
      <div className="mx-auto max-w-md rounded-3xl border-2 border-dorado/50 bg-gradient-to-br from-vino via-vino-dark to-[#461627] p-6 text-blanco shadow-xl">
        <div className="flex items-center justify-between text-xs text-rosa-suave">
          <span className="inline-flex items-center gap-1.5">
            <Volume2 className="h-4 w-4 text-dorado-light" aria-hidden="true" />
            Nota de voz de Daniel
          </span>
          <span>10 de diciembre ♡</span>
        </div>

        {/* Waveform visualization */}
        <div className="my-6 flex h-14 items-center justify-center gap-1.5" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => {
            const base = 24 + ((i * 17) % 60)
            return (
              <span
                key={i}
                className="w-1.5 rounded-full bg-gradient-to-t from-rosa to-dorado-light transition-all duration-300"
                style={{
                  height: playing ? `${25 + ((i * 29 + Math.floor(currentTime * 10)) % 75)}%` : `${base}%`,
                  opacity: playing ? 0.95 : 0.5,
                }}
              />
            )
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pausar mensaje de voz' : 'Reproducir mensaje de voz'}
            className="flex h-13 w-13 shrink-0 cursor-pointer items-center justify-center rounded-full bg-dorado text-tinta shadow-lg transition-transform hover:scale-105"
          >
            {playing ? (
              <Pause className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />
            )}
          </button>

          <div className="flex-1 space-y-1.5">
            <label htmlFor="voice-progress" className="sr-only">
              Progreso del mensaje de voz
            </label>
            <input
              id="voice-progress"
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="h-2 w-full cursor-pointer accent-dorado"
            />
            <div className="flex justify-between text-xs text-rosa-suave tabular-nums">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 h-1 w-full overflow-clip rounded-full bg-blanco/15">
          <div className="h-full bg-dorado-light transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {audioAvailable === false && (
        <div className="mx-auto flex max-w-md items-start gap-2.5 rounded-2xl border border-dorado/45 bg-crema p-3.5 text-xs text-tinta-suave">
          <FileAudio className="mt-0.5 h-4 w-4 shrink-0 text-vino" aria-hidden="true" />
          <p>
            Daniel aún puede subir su grabación real en{' '}
            <code className="rounded bg-rosa-suave/60 px-1">/public/audio/mensaje-gabi.mp3</code>.
            Mientras tanto, puedes darle play para ver la simulación y leer el mensaje completo abajo.
          </p>
        </div>
      )}

      {/* Transcript / Message Card */}
      <div className="paper-card mx-auto max-w-lg rounded-2xl border border-rosa/70 p-6 shadow-xs">
        <p className="mb-2 text-xs font-semibold tracking-wider text-vino uppercase">
          Mensaje escrito ♡
        </p>
        <p className="font-letter text-xl leading-relaxed text-tinta italic">
          “{DAY_10_CONTENT.transcript}”
        </p>
        {!completed && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setCompleted(true)
                onComplete()
              }}
              className="cursor-pointer rounded-full border border-vino/30 bg-rosa-suave/60 px-4 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave"
            >
              Ya lo escuché / leí ♡
            </button>
          </div>
        )}
      </div>

      {completed && <CelebrationBanner day={10} onReturn={onReturn} />}
    </div>
  )
}
