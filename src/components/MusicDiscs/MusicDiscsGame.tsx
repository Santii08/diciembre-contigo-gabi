import { motion } from 'framer-motion'
import { Disc3, ExternalLink, Music, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { PERSONAL_CONFIG } from '../../data/config'
import { DAY_8_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface MusicDiscsGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

const DISCS = [
  { id: 0, label: 'Vinilo I · Brisa de Invierno', color: '#E8B9C4' },
  { id: 1, label: 'Vinilo II · Melodía Dorada', color: '#D6B16D' },
  { id: 2, label: 'Vinilo III · Noche de Velas', color: '#762D45' },
]

export function MusicDiscsGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: MusicDiscsGameProps) {
  const winningIdx = PERSONAL_CONFIG.song.winningDiscIndex
  const [checked, setChecked] = useState<number[]>(() => (alreadyCompleted ? [winningIdx] : []))
  const [found, setFound] = useState(alreadyCompleted)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [hasLocalMp3, setHasLocalMp3] = useState<boolean | null>(null)

  const handleSelectDisc = (idx: number) => {
    if (!checked.includes(idx)) {
      setChecked((prev) => [...prev, idx])
    }

    if (idx === winningIdx) {
      setFound(true)
      setFeedback(null)
      soundEngine.playWinSparkle()
      onComplete()
      // Check if optional local mp3 exists
      if (hasLocalMp3 === null && PERSONAL_CONFIG.song.localAudioPath) {
        fetch(PERSONAL_CONFIG.song.localAudioPath, { method: 'HEAD' })
          .then((res) => setHasLocalMp3(res.ok && (res.headers.get('content-type')?.includes('audio') ?? true)))
          .catch(() => setHasLocalMp3(false))
      }
    } else {
      soundEngine.playSoftTap()
      setFeedback('Este vinilo solo guarda suspiros de diciembre... ¡prueba con otro disco! ♡')
    }
  }

  return (
    <div className="space-y-6 text-center">
      <p className="font-letter mx-auto max-w-lg text-xl leading-relaxed text-tinta italic">
        “{DAY_8_CONTENT.intro}”
      </p>

      {/* Three Animated Vinyl Discs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {DISCS.map((disc) => {
          const isWinner = disc.id === winningIdx && found
          const wasWrongTried = checked.includes(disc.id) && disc.id !== winningIdx

          return (
            <motion.button
              key={disc.id}
              type="button"
              onClick={() => handleSelectDisc(disc.id)}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.97 }}
              className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border p-5 transition-all ${
                isWinner
                  ? 'border-dorado bg-gradient-to-b from-rosa-suave/70 to-blanco shadow-lg'
                  : wasWrongTried
                    ? 'border-rosa/50 bg-crema/70 opacity-65'
                    : 'border-rosa bg-blanco shadow-xs hover:border-vino/40'
              }`}
            >
              <div
                className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-tinta shadow-md ${
                  isWinner ? 'animate-spin-record' : ''
                }`}
              >
                {/* Vinyl grooves */}
                <div className="absolute inset-2 rounded-full border border-blanco/15" />
                <div className="absolute inset-4 rounded-full border border-blanco/15" />
                <div className="absolute inset-6 rounded-full border border-blanco/15" />
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-blanco/80"
                  style={{ backgroundColor: disc.color }}
                >
                  <Disc3 className="h-4 w-4 text-tinta" aria-hidden="true" />
                </div>
              </div>
              <span className="font-display text-sm font-semibold text-vino">{disc.label}</span>
              <span className="text-xs text-tinta-suave">
                {isWinner ? '¡Canción encontrada! ♪' : wasWrongTried ? 'No está aquí' : 'Tocar vinilo'}
              </span>
            </motion.button>
          )
        })}
      </div>

      {feedback && (
        <p className="rounded-xl border border-rosa bg-rosa-suave/50 px-4 py-2.5 text-sm text-vino">
          {feedback}
        </p>
      )}

      {found && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="mx-auto max-w-lg rounded-2xl border-2 border-dorado/60 bg-blanco p-6 shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-vino text-blanco">
              <Music className="h-6 w-6 text-dorado-light" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-semibold text-vino">
              {PERSONAL_CONFIG.song.title}
            </h2>
            <p className="text-sm text-tinta-suave">{PERSONAL_CONFIG.song.artist}</p>

            <p className="font-letter mt-4 text-xl leading-relaxed text-tinta italic">
              “{DAY_8_CONTENT.discovery}”
            </p>

            <div className="mt-5 flex flex-col items-center gap-3">
              {PERSONAL_CONFIG.song.externalUrl ? (
                <a
                  href={PERSONAL_CONFIG.song.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vino px-6 py-2.5 text-sm font-semibold text-blanco shadow transition-colors hover:bg-vino-dark"
                >
                  <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>Escuchar nuestra canción</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : hasLocalMp3 ? (
                <audio controls className="w-full max-w-sm" src={PERSONAL_CONFIG.song.localAudioPath}>
                  Tu navegador no soporta audio HTML5.
                </audio>
              ) : (
                <p className="rounded-xl border border-dashed border-dorado/60 bg-crema px-4 py-3 text-xs text-tinta-suave">
                  Daniel puede pegar el enlace real de Spotify o YouTube en{' '}
                  <code className="rounded bg-rosa-suave/60 px-1">src/data/config.ts</code>{' '}
                  (propiedad <code className="rounded bg-rosa-suave/60 px-1">externalUrl</code>).
                </p>
              )}
            </div>
          </div>

          <CelebrationBanner day={8} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
