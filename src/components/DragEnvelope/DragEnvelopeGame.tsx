import { motion } from 'framer-motion'
import { Heart, MailOpen, Move, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { DAY_14_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface DragEnvelopeGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

export function DragEnvelopeGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: DragEnvelopeGameProps) {
  const [opened, setOpened] = useState(alreadyCompleted)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [nearTarget, setNearTarget] = useState(false)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const targetRef = useRef<HTMLDivElement>(null)
  const envelopeRef = useRef<HTMLDivElement>(null)

  const checkOverlap = () => {
    const t = targetRef.current?.getBoundingClientRect()
    const e = envelopeRef.current?.getBoundingClientRect()
    if (!t || !e) return false
    const ex = e.left + e.width / 2
    const ey = e.top + e.height / 2
    const tx = t.left + t.width / 2
    const ty = t.top + t.height / 2
    return Math.hypot(ex - tx, ey - ty) < 76
  }

  const handleOpen = () => {
    setOpened(true)
    setDragging(false)
    setOffset({ x: 0, y: 0 })
    soundEngine.playOpenGift()
    onComplete()
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (opened) return
    setDragging(true)
    startRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !startRef.current || opened) return
    const next = { x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y }
    setOffset(next)
    setNearTarget(checkOverlap())
  }

  const handlePointerUp = () => {
    if (!dragging) return
    setDragging(false)
    if (checkOverlap()) {
      handleOpen()
    } else {
      setOffset({ x: 0, y: 0 })
      setNearTarget(false)
    }
  }

  return (
    <div className="space-y-6">
      {!opened ? (
        <div className="space-y-5">
          <div className="relative flex min-h-[340px] flex-col items-center justify-between rounded-3xl border border-rosa bg-gradient-to-b from-crema via-blanco to-rosa-suave/40 p-6">
            {/* Center drop zone */}
            <div
              ref={targetRef}
              className={`mt-4 flex h-32 w-56 flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all ${
                nearTarget
                  ? 'scale-105 border-vino bg-rosa-suave/60 shadow-md'
                  : 'border-dorado/70 bg-blanco/70'
              }`}
            >
              <Heart
                className={`mb-1 h-7 w-7 transition-colors ${
                  nearTarget ? 'fill-vino text-vino' : 'text-dorado-dark'
                }`}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-vino">
                {nearTarget ? '¡Suelta aquí para abrir! ♡' : 'Arrastra el sobre hasta aquí'}
              </span>
            </div>

            {/* Draggable envelope */}
            <div
              ref={envelopeRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
                transition: dragging ? 'none' : 'transform 0.3s ease',
              }}
              className="touch-none cursor-grab select-none active:cursor-grabbing"
            >
              <div className="flex items-center gap-3 rounded-2xl border-2 border-dorado bg-blanco px-6 py-4 shadow-xl">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-vino text-blanco">
                  <MailOpen className="h-5 w-5 text-dorado-light" aria-hidden="true" />
                </div>
                <div className="text-left">
                  <p className="font-display text-sm font-semibold text-vino">
                    Abre cuando me extrañes
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-tinta-suave">
                    <Move className="h-3 w-3" aria-hidden="true" />
                    <span>Arrástrame hacia el centro</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleOpen}
              className="cursor-pointer text-xs font-medium text-tinta-suave underline hover:text-vino"
            >
              Llevar al centro y abrir con teclado
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-vino underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver a guardar en el sobre</span>
            </button>
          </div>
          <Letter title={DAY_14_CONTENT.title} body={DAY_14_CONTENT.body} />
          <CelebrationBanner day={14} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
