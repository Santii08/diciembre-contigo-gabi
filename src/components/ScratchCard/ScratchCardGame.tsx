import { motion } from 'framer-motion'
import { BookmarkCheck, Sparkles, Wand2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DAY_18_CONTENT, DAY_3_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface ScratchCardGameProps {
  day: 3 | 18
  alreadyCompleted: boolean
  onSaveCoupon: () => void
  onComplete: () => void
  onReturn: () => void
}

export function ScratchCardGame({
  day,
  alreadyCompleted,
  onSaveCoupon,
  onComplete,
  onReturn,
}: ScratchCardGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isDrawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const [scratchPercent, setScratchPercent] = useState(0)
  const [revealed, setRevealed] = useState(alreadyCompleted)
  const [couponSaved, setCouponSaved] = useState(alreadyCompleted)

  const isDay3 = day === 3

  const drawFoil = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const rect = container.getBoundingClientRect()
    const width = Math.max(260, Math.round(rect.width))
    const height = Math.max(230, Math.round(rect.height))

    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Metallic foil gradient (Gold for Day 3, Champagne-Rose-Gold for Day 18)
    const grad = ctx.createLinearGradient(0, 0, width, height)
    if (isDay3) {
      grad.addColorStop(0, '#B88D44')
      grad.addColorStop(0.35, '#EBD19E')
      grad.addColorStop(0.65, '#D6B16D')
      grad.addColorStop(1, '#A67C37')
    } else {
      grad.addColorStop(0, '#762D45')
      grad.addColorStop(0.4, '#C58A9B')
      grad.addColorStop(0.75, '#D6B16D')
      grad.addColorStop(1, '#571E31')
    }

    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)

    // Subtle shimmer dots
    ctx.fillStyle = 'rgba(255, 252, 248, 0.25)'
    for (let x = 14; x < width; x += 26) {
      for (let y = 14; y < height; y += 26) {
        ctx.beginPath()
        ctx.arc(x + ((y % 2) * 8), y, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Label on foil
    ctx.fillStyle = isDay3 ? '#381823' : '#FFFCF8'
    ctx.font = '600 18px "Playfair Display", Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText(isDay3 ? 'Raspa aquí con tu dedito ♡' : 'Raspa tu sorpresa de princesa ♡', width / 2, height / 2 - 6)
    ctx.font = '500 13px "DM Sans", sans-serif'
    ctx.fillText('Desliza hasta descubrir todo el premio', width / 2, height / 2 + 20)
  }, [isDay3])

  useEffect(() => {
    if (!revealed) {
      drawFoil()
    }
  }, [drawFoil, revealed])

  const measureScratched = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width, height } = canvas
    const data = ctx.getImageData(0, 0, width, height).data
    let cleared = 0
    const step = 16 // sample every 16th pixel for fast calculation
    let total = 0
    for (let i = 3; i < data.length; i += 4 * step) {
      total++
      if (data[i] < 40) cleared++
    }
    const pct = total > 0 ? Math.round((cleared / total) * 100) : 0
    setScratchPercent(pct)
    if (pct >= 52 && !revealed) {
      setRevealed(true)
      soundEngine.playWinSparkle()
    }
  }, [revealed])

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * canvas.width
    const y = ((clientY - rect.top) / rect.height) * canvas.height

    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 44

    ctx.beginPath()
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y)
      ctx.lineTo(x, y)
    } else {
      ctx.arc(x, y, 22, 0, Math.PI * 2)
    }
    ctx.stroke()
    if (!lastPointRef.current) ctx.fill()

    lastPointRef.current = { x, y }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return
    isDrawingRef.current = true
    lastPointRef.current = null
    e.currentTarget.setPointerCapture(e.pointerId)
    scratchAt(e.clientX, e.clientY)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || revealed) return
    scratchAt(e.clientX, e.clientY)
  }

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    lastPointRef.current = null
    measureScratched()
  }

  // Accessible keyboard scratching (reveals progressive chunks)
  const handleKeyboardScratch = () => {
    if (revealed) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.globalCompositeOperation = 'destination-out'
    const rx = Math.random() * canvas.width
    const ry = Math.random() * canvas.height
    ctx.beginPath()
    ctx.arc(rx, ry, 58, 0, Math.PI * 2)
    ctx.fill()
    soundEngine.playSoftTap()
    measureScratched()
  }

  const handleSave = () => {
    setCouponSaved(true)
    onSaveCoupon()
    onComplete()
    soundEngine.playOpenGift()
  }

  const handleReplay = () => {
    setRevealed(false)
    setScratchPercent(0)
    window.setTimeout(() => drawFoil(), 30)
  }

  return (
    <div className="space-y-5 text-center">
      {isDay3 ? (
        <>
          <h2 className="font-display text-2xl font-semibold text-vino">{DAY_3_CONTENT.title}</h2>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-tinta-suave">
            {DAY_3_CONTENT.intro}
          </p>
        </>
      ) : (
        <>
          <h2 className="font-display text-2xl font-semibold text-vino">
            Segundo Raspa y Gana ♡
          </h2>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-tinta-suave">
            Esta tarjeta es especial y diferente. Raspa suavemente para descubrir qué tarde nos
            espera.
          </p>
        </>
      )}

      {/* Scratch Card Area */}
      <div
        ref={containerRef}
        className={`relative mx-auto min-h-[250px] max-w-md overflow-clip rounded-2xl border-2 p-6 shadow-md ${
          isDay3
            ? 'border-dorado bg-gradient-to-br from-blanco via-crema to-rosa-suave/50'
            : 'border-vino/40 bg-gradient-to-br from-rosa-suave/55 via-blanco to-dorado/20'
        }`}
      >
        {/* Prize underneath */}
        <div className="flex min-h-[205px] flex-col items-center justify-center">
          <Sparkles className="mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
          <p className="font-letter whitespace-pre-line text-lg leading-relaxed text-tinta sm:text-xl">
            {isDay3 ? DAY_3_CONTENT.prize : DAY_18_CONTENT.prize}
          </p>
        </div>

        {/* Foil Canvas Overlay */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            aria-label="Tarjeta para raspar"
          />
        )}
      </div>

      {/* Progress / keyboard helper */}
      {!revealed && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs text-tinta-suave">
            Raspado: <strong className="text-vino">{Math.min(100, scratchPercent)}%</strong> (llega al
            52% para revelar)
          </p>
          <button
            type="button"
            onClick={handleKeyboardScratch}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rosa px-3.5 py-1.5 text-xs font-medium text-vino hover:bg-rosa-suave/50"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Raspar un poquito más</span>
          </button>
        </div>
      )}

      {/* Action after reveal */}
      {revealed && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {!couponSaved ? (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-vino px-6 py-2.5 text-sm font-semibold text-blanco shadow-md transition-colors hover:bg-vino-dark"
            >
              <BookmarkCheck className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{isDay3 ? DAY_3_CONTENT.buttonLabel : 'Guardar mi cupón de princesa'}</span>
            </button>
          ) : (
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-rosa-suave px-4 py-1.5 text-xs font-semibold text-vino">
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                Cupón guardado en «Mis premios y recuerdos»
              </p>
              <div>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="cursor-pointer text-xs font-medium text-tinta-suave underline hover:text-vino"
                >
                  Volver a raspar por diversión
                </button>
              </div>
              <CelebrationBanner
                day={day}
                message="Tu cupón ya quedó guardado para cuando quieras reclamarlo."
                onReturn={onReturn}
              />
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}
