import { BookmarkCheck, RotateCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DAY_20_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface QuestionWheelGameProps {
  savedAnswers: Record<number, string>
  alreadyCompleted: boolean
  onSaveAnswer: (questionIdx: number, answer: string) => void
  onComplete: () => void
  onReturn: () => void
}

const SLICE_COLORS = ['#762D45', '#E8B9C4', '#D6B16D', '#96415D', '#F5DCE2', '#B18A44']
const TEXT_COLORS = ['#FFFCF8', '#381823', '#381823', '#FFFCF8', '#381823', '#FFFCF8']

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function slicePath(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polar(cx, cy, r, end)
  const e = polar(cx, cy, r, start)
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 0 0 ${e.x} ${e.y} Z`
}

export function QuestionWheelGame({
  savedAnswers,
  alreadyCompleted,
  onSaveAnswer,
  onComplete,
  onReturn,
}: QuestionWheelGameProps) {
  const answeredIndices = Object.keys(savedAnswers)
    .map(Number)
    .filter((idx) => (savedAnswers[idx] ?? '').trim().length > 0)

  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(
    answeredIndices.length > 0 ? answeredIndices[0] : null,
  )
  const [draft, setDraft] = useState<string>(
    answeredIndices.length > 0 ? savedAnswers[answeredIndices[0]] ?? '' : '',
  )
  const [justSaved, setJustSaved] = useState(false)

  const handleSpin = () => {
    if (spinning) return
    setSpinning(true)
    setJustSaved(false)
    soundEngine.playSoftTap()

    const chosen = Math.floor(Math.random() * DAY_20_CONTENT.questions.length)
    const centerAngle = chosen * 60 + 30
    const targetMod = (360 - centerAngle) % 360
    const delta = (targetMod - (rotation % 360) + 360) % 360
    setRotation(rotation + 360 * 4 + delta)

    window.setTimeout(() => {
      setSpinning(false)
      setSelectedIdx(chosen)
      setDraft(savedAnswers[chosen] ?? '')
      soundEngine.playHeartPop()
    }, 3600)
  }

  const handleSelectQuestion = (idx: number) => {
    if (spinning) return
    setSelectedIdx(idx)
    setDraft(savedAnswers[idx] ?? '')
    setJustSaved(false)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedIdx === null || !draft.trim()) return
    onSaveAnswer(selectedIdx, draft.trim())
    onComplete()
    setJustSaved(true)
    soundEngine.playWinSparkle()
  }

  const hasAtLeastOneAnswer = answeredIndices.length > 0 || alreadyCompleted

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-4">
        <div
          aria-hidden="true"
          className="z-10 -mb-5 h-0 w-0 border-x-[11px] border-t-[20px] border-x-transparent border-t-vino drop-shadow"
        />
        <div className="relative h-64 w-64 rounded-full border-4 border-dorado bg-blanco p-1.5 shadow-lg sm:h-72 sm:w-72">
          <svg
            viewBox="0 0 300 300"
            className="h-full w-full"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 3.6s cubic-bezier(0.16, 1, 0.22, 1)' : 'none',
            }}
            role="img"
            aria-label="Ruleta de preguntas románticas"
          >
            {DAY_20_CONTENT.questions.map((_, idx) => {
              const start = idx * 60
              const pos = polar(150, 150, 96, start + 30)
              return (
                <g key={idx}>
                  <path
                    d={slicePath(150, 150, 146, start, start + 60)}
                    fill={SLICE_COLORS[idx]}
                    stroke="#FFF8F0"
                    strokeWidth="2"
                  />
                  <text
                    x={pos.x}
                    y={pos.y}
                    fill={TEXT_COLORS[idx]}
                    fontSize="16"
                    fontWeight="700"
                    fontFamily="Playfair Display, Georgia, serif"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    ?{idx + 1}
                  </text>
                </g>
              )
            })}
            <circle cx="150" cy="150" r="24" fill="#FFFCF8" stroke="#D6B16D" strokeWidth="3" />
            <text
              x="150"
              y="153"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#762D45"
              fontSize="14"
            >
              ♡
            </text>
          </svg>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-vino px-6 py-2.5 text-sm font-semibold text-blanco shadow transition-colors hover:bg-vino-dark disabled:opacity-65"
        >
          <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{spinning ? 'Eligiendo pregunta...' : 'Girar ruleta de preguntas'}</span>
        </button>
      </div>

      {/* Quick selector pills for all 6 questions */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {DAY_20_CONTENT.questions.map((_, idx) => {
          const hasAns = (savedAnswers[idx] ?? '').trim().length > 0
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectQuestion(idx)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                selectedIdx === idx
                  ? 'border-vino bg-vino text-blanco'
                  : hasAns
                    ? 'border-dorado bg-rosa-suave/60 text-vino'
                    : 'border-rosa bg-blanco text-tinta-suave hover:bg-crema'
              }`}
            >
              Pregunta {idx + 1} {hasAns ? '✓' : ''}
            </button>
          )
        })}
      </div>

      {/* Answer Form */}
      {selectedIdx !== null && (
        <form
          onSubmit={handleSave}
          className="mx-auto max-w-lg space-y-3 rounded-2xl border border-dorado/55 bg-blanco p-5 shadow-xs"
        >
          <p className="text-xs font-semibold tracking-wider text-dorado-dark uppercase">
            Pregunta #{selectedIdx + 1}
          </p>
          <label
            htmlFor="day20-answer"
            className="font-display block text-lg font-semibold text-vino"
          >
            {DAY_20_CONTENT.questions[selectedIdx]}
          </label>
          <textarea
            id="day20-answer"
            rows={4}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setJustSaved(false)
            }}
            placeholder="Escribe aquí lo que sientes o piensas, Gabi..."
            className="w-full rounded-xl border border-rosa bg-crema p-3.5 text-sm text-tinta focus:border-vino"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-vino px-5 py-2 text-xs font-semibold text-blanco transition-colors hover:bg-vino-dark disabled:opacity-50"
            >
              <BookmarkCheck className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>Guardar mi respuesta</span>
            </button>
            {justSaved && (
              <span className="text-xs font-semibold text-vino">
                ¡Respuesta guardada con cariño! ♡
              </span>
            )}
          </div>
        </form>
      )}

      {hasAtLeastOneAnswer && (
        <div className="space-y-4 text-center">
          <div className="paper-card rounded-2xl border-2 border-dorado p-5">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
            <p className="font-letter text-xl leading-relaxed text-vino italic">
              “{DAY_20_CONTENT.finalMessage}”
            </p>
          </div>
          <CelebrationBanner
            day={20}
            message="Puedes girar de nuevo para responder más preguntas si quieres."
            onReturn={onReturn}
          />
        </div>
      )}
    </div>
  )
}
