import { Gift, RotateCw } from 'lucide-react'
import { useState } from 'react'
import { DAY_7_WHEEL_PRIZES } from '../../data/gifts'
import { DAY_7_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface PrizeWheelGameProps {
  savedPrize: string | null
  onWinPrize: (prizeText: string) => void
  onReturn: () => void
}

const SLICE_COLORS = ['#762D45', '#E8B9C4', '#D6B16D', '#96415D', '#F5DCE2', '#B18A44']
const SLICE_TEXT_COLORS = ['#FFFCF8', '#381823', '#381823', '#FFFCF8', '#381823', '#FFFCF8']

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function createSlicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1'
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`
}

export function PrizeWheelGame({ savedPrize, onWinPrize, onReturn }: PrizeWheelGameProps) {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [currentSpinResult, setCurrentSpinResult] = useState<string | null>(savedPrize)

  const handleSpin = () => {
    if (spinning) return
    setSpinning(true)
    soundEngine.playSoftTap()

    const chosenIndex = Math.floor(Math.random() * DAY_7_WHEEL_PRIZES.length)
    const sliceDeg = 360 / DAY_7_WHEEL_PRIZES.length
    const centerAngle = chosenIndex * sliceDeg + sliceDeg / 2
    // Pointer is at top (0 deg), so rotate clockwise to bring chosen slice center to top
    const targetMod = (360 - centerAngle) % 360
    const currentMod = rotation % 360
    const delta = (targetMod - currentMod + 360) % 360
    const nextRotation = rotation + 360 * 5 + delta

    setRotation(nextRotation)

    window.setTimeout(() => {
      const won = DAY_7_WHEEL_PRIZES[chosenIndex]
      setCurrentSpinResult(won)
      setSpinning(false)
      soundEngine.playWinSparkle()
      onWinPrize(won)
    }, 4200)
  }

  return (
    <div className="space-y-6 text-center">
      {/* Wheel Stage */}
      <div className="relative mx-auto flex w-full max-w-[320px] flex-col items-center">
        {/* Pointer triangle at top */}
        <div
          aria-hidden="true"
          className="z-20 -mb-3 h-0 w-0 border-x-[12px] border-t-[22px] border-x-transparent border-t-vino drop-shadow"
        />

        <div className="relative aspect-square w-full rounded-full border-4 border-dorado bg-blanco p-1.5 shadow-xl">
          <svg
            viewBox="0 0 300 300"
            className="h-full w-full"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 4.2s cubic-bezier(0.16, 1, 0.22, 1)' : 'none',
            }}
            role="img"
            aria-label="Ruleta de seis premios románticos"
          >
            {DAY_7_WHEEL_PRIZES.map((_, idx) => {
              const start = idx * 60
              const end = start + 60
              const mid = start + 30
              const labelPos = polarToCartesian(150, 150, 96, mid)
              return (
                <g key={idx}>
                  <path
                    d={createSlicePath(150, 150, 146, start, end)}
                    fill={SLICE_COLORS[idx]}
                    stroke="#FFF8F0"
                    strokeWidth="2"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={SLICE_TEXT_COLORS[idx]}
                    fontSize="16"
                    fontWeight="700"
                    fontFamily="Playfair Display, Georgia, serif"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    #{idx + 1}
                  </text>
                </g>
              )
            })}
            <circle cx="150" cy="150" r="26" fill="#FFFCF8" stroke="#D6B16D" strokeWidth="3" />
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
      </div>

      {/* Spin Button */}
      <button
        type="button"
        onClick={handleSpin}
        disabled={spinning}
        className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-vino px-7 py-3 text-sm font-semibold text-blanco shadow-md transition-colors hover:bg-vino-dark disabled:cursor-wait disabled:opacity-70"
      >
        <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span>
          {spinning
            ? 'Girando tu suerte...'
            : savedPrize
              ? 'Girar otra vez (tu premio original sigue guardado)'
              : 'Girar ruleta'}
        </span>
      </button>

      {/* Legend of 6 possible prizes */}
      <div className="mx-auto max-w-lg rounded-2xl border border-rosa/70 bg-blanco/80 p-4 text-left">
        <p className="mb-2 text-xs font-semibold tracking-wider text-vino uppercase">
          Los 6 mimos de esta ruleta:
        </p>
        <ol className="space-y-1 text-xs text-tinta-suave sm:text-sm">
          {DAY_7_WHEEL_PRIZES.map((p, i) => (
            <li key={i}>
              <strong className="text-vino">#{i + 1}:</strong> {p}
            </li>
          ))}
        </ol>
      </div>

      {/* Result Banner */}
      {(currentSpinResult || savedPrize) && !spinning && (
        <div className="space-y-4">
          <div className="mx-auto max-w-lg rounded-2xl border-2 border-dorado bg-gradient-to-br from-rosa-suave/50 via-blanco to-dorado/15 p-5 shadow-sm">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-vino text-blanco">
              <Gift className="h-5 w-5 text-dorado-light" aria-hidden="true" />
            </div>
            <p className="text-xs font-semibold tracking-wider text-dorado-dark uppercase">
              {savedPrize && currentSpinResult && savedPrize !== currentSpinResult
                ? 'Resultado de este giro (tu premio oficial guardado abajo)'
                : 'Tu premio oficial guardado'}
            </p>
            <p className="font-display mt-1 text-xl font-semibold text-vino">
              {currentSpinResult ?? savedPrize}
            </p>
            {savedPrize && currentSpinResult !== savedPrize && (
              <p className="mt-2 text-xs text-tinta-suave">
                Premio original guardado en tu baúl: <strong>{savedPrize}</strong>
              </p>
            )}
            <p className="font-letter mt-3 text-lg leading-relaxed text-tinta italic">
              “{DAY_7_CONTENT.completionMessage}”
            </p>
          </div>
          <CelebrationBanner
            day={7}
            message="Puedes marcarlo como reclamado en «Mis premios y recuerdos»."
            onReturn={onReturn}
          />
        </div>
      )}
    </div>
  )
}
