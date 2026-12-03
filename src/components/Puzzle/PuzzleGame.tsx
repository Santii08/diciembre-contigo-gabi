import { motion } from 'framer-motion'
import { Eye, EyeOff, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { PERSONAL_CONFIG } from '../../data/config'
import { DAY_6_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface PuzzleGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

function createShuffledBoard(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  if (arr.every((v, idx) => v === idx)) {
    ;[arr[0], arr[1]] = [arr[1], arr[0]]
  }
  return arr
}

/**
 * Generates an elegant illustrated placeholder artwork (tulips, stars, crescent moon)
 * as a data URL when Daniel hasn't placed a real photo yet, never faking a couple photo.
 */
function buildPlaceholderArtworkDataUrl(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#762D45"/>
        <stop offset="55%" stop-color="#96415D"/>
        <stop offset="100%" stop-color="#E8B9C4"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#bg)"/>
    <circle cx="470" cy="120" r="52" fill="#FFF8F0" opacity="0.92"/>
    <circle cx="492" cy="110" r="46" fill="#893852"/>
    <g fill="#D6B16D">
      <circle cx="110" cy="110" r="4"/>
      <circle cx="180" cy="70" r="3"/>
      <circle cx="290" cy="95" r="5"/>
      <circle cx="370" cy="160" r="3"/>
      <circle cx="130" cy="240" r="4"/>
      <circle cx="510" cy="250" r="4"/>
    </g>
    <path d="M300 470 C300 470 150 370 150 265 C150 212 192 178 238 178 C268 178 289 196 300 216 C311 196 332 178 362 178 C408 178 450 212 450 265 C450 370 300 470 300 470 Z" fill="#FFF8F0" fill-opacity="0.22" stroke="#D6B16D" stroke-width="4"/>
    <text x="300" y="315" text-anchor="middle" fill="#FFFCF8" font-family="Georgia, serif" font-size="34" font-style="italic">Nuestro Recuerdo ♡</text>
    <text x="300" y="356" text-anchor="middle" fill="#F5DCE2" font-family="sans-serif" font-size="16">Espacio preparado para tu foto real</text>
    <text x="300" y="545" text-anchor="middle" fill="#FFF8F0" font-family="Georgia, serif" font-size="22">Daniel &amp; Gabi · Diciembre 2026</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function PuzzleGame({ alreadyCompleted, onComplete, onReturn }: PuzzleGameProps) {
  const [board, setBoard] = useState<number[]>(() =>
    alreadyCompleted ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : createShuffledBoard(),
  )
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [moves, setMoves] = useState(0)
  const [showGuide, setShowGuide] = useState(false)
  const [hasRealPhoto, setHasRealPhoto] = useState<boolean | null>(null)
  const [solved, setSolved] = useState(alreadyCompleted)

  const fallbackUrl = useMemo(() => buildPlaceholderArtworkDataUrl(), [])
  const imageUrl = hasRealPhoto ? PERSONAL_CONFIG.puzzleImage : fallbackUrl

  useEffect(() => {
    let active = true
    const img = new Image()
    img.onload = () => {
      if (active) setHasRealPhoto(true)
    }
    img.onerror = () => {
      if (active) setHasRealPhoto(false)
    }
    img.src = PERSONAL_CONFIG.puzzleImage
    return () => {
      active = false
    }
  }, [])

  const swapPieces = (idxA: number, idxB: number) => {
    if (idxA === idxB || solved) return
    const next = [...board]
    ;[next[idxA], next[idxB]] = [next[idxB], next[idxA]]
    setBoard(next)
    setMoves((m) => m + 1)
    setSelectedIdx(null)
    soundEngine.playSoftTap()

    if (next.every((piece, pos) => piece === pos)) {
      setSolved(true)
      soundEngine.playWinSparkle()
      onComplete()
    }
  }

  const handlePieceTap = (idx: number) => {
    if (solved) return
    if (selectedIdx === null) {
      setSelectedIdx(idx)
    } else {
      swapPieces(selectedIdx, idx)
    }
  }

  const handleReset = () => {
    setBoard(createShuffledBoard())
    setSelectedIdx(null)
    setMoves(0)
    setSolved(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-tinta-suave">
        <span>Movimientos: <strong className="text-vino">{moves}</strong></span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowGuide((s) => !s)}
            className="inline-flex cursor-pointer items-center gap-1 text-vino underline"
          >
            {showGuide ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showGuide ? 'Ocultar guía' : 'Ver guía'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 text-vino underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mezclar de nuevo</span>
          </button>
        </div>
      </div>

      {hasRealPhoto === false && (
        <p className="rounded-xl border border-dorado/45 bg-crema px-3.5 py-2 text-center text-xs text-tinta-suave">
          Aquí aparecerá tu fotografía real cuando Daniel la agregue en{' '}
          <code className="rounded bg-rosa-suave/60 px-1">/public/images/recuerdos/foto-1.jpg</code>.
        </p>
      )}

      {showGuide && (
        <div className="mx-auto w-36 overflow-clip rounded-xl border border-dorado/50 shadow-sm">
          <img src={imageUrl} alt="Guía del rompecabezas" className="aspect-square w-full object-cover" />
        </div>
      )}

      {/* 3x3 Puzzle Grid */}
      <div className="mx-auto grid max-w-[340px] grid-cols-3 gap-1.5 rounded-2xl border-2 border-dorado/50 bg-rosa-suave/40 p-2 shadow-inner sm:max-w-[380px]">
        {board.map((pieceId, slotIdx) => {
          const row = Math.floor(pieceId / 3)
          const col = pieceId % 3
          const isSelected = selectedIdx === slotIdx
          const isCorrectSpot = pieceId === slotIdx

          return (
            <motion.button
              key={`${slotIdx}-${pieceId}`}
              type="button"
              draggable={!solved}
              onDragStart={(e) => {
                const ev = e as unknown as React.DragEvent
                ev.dataTransfer?.setData('text/plain', String(slotIdx))
                setSelectedIdx(slotIdx)
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const from = Number(e.dataTransfer.getData('text/plain'))
                if (!Number.isNaN(from)) swapPieces(from, slotIdx)
              }}
              onClick={() => handlePieceTap(slotIdx)}
              aria-label={`Pieza ${pieceId + 1} en posición ${slotIdx + 1}`}
              whileTap={{ scale: 0.96 }}
              className={`relative aspect-square w-full cursor-pointer overflow-clip rounded-lg transition-all ${
                isSelected
                  ? 'ring-3 ring-vino ring-offset-2'
                  : isCorrectSpot && !solved
                    ? 'ring-1 ring-dorado'
                    : ''
              }`}
              style={{
                backgroundImage: `url("${imageUrl}")`,
                backgroundSize: '300% 300%',
                backgroundPosition: `${col * 50}% ${row * 50}%`,
              }}
            >
              {!solved && (
                <span className="absolute right-1 bottom-1 rounded bg-blanco/80 px-1.5 py-0.5 text-[10px] font-bold text-vino shadow-xs">
                  {pieceId + 1}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>

      {solved && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 text-center"
        >
          <p className="font-letter mx-auto max-w-lg rounded-2xl border border-dorado/40 bg-blanco p-5 text-xl leading-relaxed text-vino italic shadow-xs">
            “{DAY_6_CONTENT.completionMessage}”
          </p>
          <CelebrationBanner day={6} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
