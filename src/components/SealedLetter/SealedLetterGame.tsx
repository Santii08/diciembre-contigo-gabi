import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { RotateCcw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DAY_5_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface SealedLetterGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

type TreePieceId = 'base' | 'mid' | 'top'

const TREE_PIECES_SCRAMBLED: { id: TreePieceId; label: string; order: number }[] = [
  { id: 'top', label: 'Punta del árbol', order: 2 },
  { id: 'base', label: 'Base del árbol', order: 0 },
  { id: 'mid', label: 'Centro del árbol', order: 1 },
]

// Scrambled ornament display order in tray so Gabi matches each shape to the tree
const ORNAMENT_TRAY_ORDER = [2, 0, 4, 1, 3]

const TREE_SPOTS: { id: number; leftPct: number; topPct: number; hint: string }[] = [
  { id: 0, leftPct: 43.1, topPct: 37.6, hint: 'Silueta redonda' },
  { id: 1, leftPct: 57.7, topPct: 43.9, hint: 'Silueta de campana' },
  { id: 2, leftPct: 36.2, topPct: 62.4, hint: 'Silueta de bastoncito' },
  { id: 3, leftPct: 63.1, topPct: 65.4, hint: 'Silueta de corazón' },
  { id: 4, leftPct: 50.0, topPct: 10.7, hint: 'Punta para la estrella' },
]

function OrnamentMiniIcon({ id }: { id: number }) {
  switch (id) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="10" y="3" width="4" height="3" rx="0.8" fill="#D9B77E" />
          <circle cx="12" cy="13" r="7" fill="#8D2341" stroke="#EED5A8" strokeWidth="1.2" />
          <path d="M9.5 10 A3.5 3.5 0 0 1 13 8.5" stroke="#FFF4E6" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )
    case 1:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M12 4 C8.5 4 7 7 7 11 L5.5 16 H18.5 L17 11 C17 7 15.5 4 12 4 Z"
            fill="#EED5A8"
            stroke="#AE874A"
            strokeWidth="1.2"
          />
          <circle cx="12" cy="17.5" r="2" fill="#8D2341" />
        </svg>
      )
    case 2:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M9 19 V9 C9 6 11 4.5 13.5 4.5 C16 4.5 17 6.2 17 8"
            stroke="#FFF8F0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M9 19 V9 C9 6 11 4.5 13.5 4.5 C16 4.5 17 6.2 17 8"
            stroke="#A5243D"
            strokeWidth="3.5"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
        </svg>
      )
    case 3:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M12 19.5 S5 14.5 5 9.2 C5 6.6 7 5 9.2 5 C10.6 5 11.5 5.8 12 6.8 C12.5 5.8 13.4 5 14.8 5 C17 5 19 6.6 19 9.2 C19 14.5 12 19.5 12 19.5 Z"
            fill="#F09BB0"
            stroke="#EED5A8"
            strokeWidth="1.2"
          />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M12 3 L14.5 8.5 L20.5 9.2 L16 13.2 L17.3 19.2 L12 16 L6.7 19.2 L8 13.2 L3.5 9.2 L9.5 8.5 Z"
            fill="#F5D98E"
            stroke="#AE874A"
            strokeWidth="1.1"
          />
        </svg>
      )
  }
}

export function SealedLetterGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: SealedLetterGameProps) {
  const prefersReduced = useReducedMotion()
  // Always start with the interactive tree activity first when opening Day 5
  const [stage, setStage] = useState<'puzzle' | 'letter'>('puzzle')
  // Phase 1: Assemble tree tiers in order (0 = empty trunk, 1 = base, 2 = base+mid, 3 = full tree)
  const [buildStep, setBuildStep] = useState(0)
  // Phase 2: Select an ornament and click its exact silhouette on the tree
  const [selectedOrnamentId, setSelectedOrnamentId] = useState<number | null>(null)
  const [placedIds, setPlacedIds] = useState<number[]>([])
  const [activeNoteId, setActiveNoteId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const treeAssembled = buildStep >= 3
  const allPlaced = placedIds.length >= DAY_5_CONTENT.ornaments.length
  const activeOrnament =
    activeNoteId !== null
      ? DAY_5_CONTENT.ornaments.find((o) => o.id === activeNoteId) ?? null
      : null

  const handleTapTreePiece = (piece: { id: TreePieceId; label: string; order: number }) => {
    if (piece.order === buildStep) {
      soundEngine.playSoftTap()
      const next = buildStep + 1
      setBuildStep(next)
      setFeedback(null)
      if (next === 3) soundEngine.playHeartPop()
    } else if (piece.order > buildStep) {
      soundEngine.playLockedBump()
      setFeedback(
        buildStep === 0
          ? 'Primero va la base del árbol, de abajo hacia arriba ♡'
          : 'Primero pon el centro del árbol antes de la punta ♡',
      )
    }
  }

  const handleSelectOrnament = (id: number) => {
    soundEngine.playSoftTap()
    if (placedIds.includes(id)) {
      setActiveNoteId(id)
      setSelectedOrnamentId(null)
      setFeedback(null)
      return
    }
    setSelectedOrnamentId(id)
    setFeedback(null)
  }

  const handleTapTreeSpot = (spotId: number) => {
    if (!treeAssembled) return

    if (placedIds.includes(spotId)) {
      soundEngine.playSoftTap()
      setActiveNoteId(spotId)
      return
    }

    if (selectedOrnamentId === null) {
      soundEngine.playLockedBump()
      setFeedback('Primero toca un adorno de abajo para elegirlo y luego colócalo aquí ♡')
      return
    }

    if (selectedOrnamentId === spotId) {
      soundEngine.playSoftTap()
      const nextPlaced = [...placedIds, spotId]
      setPlacedIds(nextPlaced)
      setActiveNoteId(spotId)
      setSelectedOrnamentId(null)
      setFeedback(null)
      if (nextPlaced.length === DAY_5_CONTENT.ornaments.length) {
        soundEngine.playWinSparkle()
      }
    } else {
      soundEngine.playLockedBump()
      setFeedback('Esa silueta es de otra figurita — busca el espacio que tenga su misma forma ♡')
    }
  }

  const handleOpenLetter = () => {
    if (!allPlaced) return
    soundEngine.playOpenGift()
    onComplete()
    setStage('letter')
  }

  const handleReplay = () => {
    setBuildStep(0)
    setSelectedOrnamentId(null)
    setPlacedIds([])
    setActiveNoteId(null)
    setFeedback(null)
    setStage('puzzle')
  }

  if (stage === 'letter') {
    const paragraphs = DAY_5_CONTENT.body.split('\n\n')
    const mainParagraphs = paragraphs.slice(0, -1)
    const signature = paragraphs[paragraphs.length - 1] ?? ''

    return (
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        {/* Signature Vinotinto-Rojo Stationery Mat */}
        <div className="rounded-2xl border border-dorado/60 bg-[radial-gradient(ellipse_at_top,#7C1F3A_0%,#531125_58%,#2E0815_100%)] p-3.5 shadow-inner sm:p-7">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-rosa-suave/90 underline underline-offset-4 transition-colors hover:text-crema"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver a armar el arbolito</span>
            </button>
          </div>

          {/* Warm Cotton Paper Note */}
          <article
            className="relative mx-auto max-w-xl rounded-[3px] border border-[#E4D1B4] bg-[#FCF7EC] px-5 py-7 text-left shadow-[inset_0_0_28px_rgba(217,183,126,0.16),0_22px_50px_-14px_rgba(12,2,5,0.72)] sm:px-10 sm:py-9"
            style={{
              backgroundImage:
                'radial-gradient(rgba(121,45,71,0.03) 1px, transparent 0), linear-gradient(180deg, rgba(255,253,248,0.68) 0%, rgba(250,241,226,0.52) 100%)',
              backgroundSize: '24px 24px, 100% 100%',
            }}
          >
            {/* Subtle horizontal fold crease */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#C7AF8B]/40 to-transparent"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between text-[11px] font-medium tracking-wide text-[#8A5A66]">
                <span>5 de diciembre · Para ti, Gabi</span>
                <svg viewBox="0 0 28 24" className="h-5 w-6" fill="none" aria-hidden="true">
                  <path d="M14 2 L16 7 L21 7.6 L17.3 11 L18.3 16 L14 13.4 L9.7 16 L10.7 11 L7 7.6 L12 7 Z" fill="#D9B77E" stroke="#9E7438" strokeWidth="0.9" />
                  <path d="M5 19 C9 16, 19 16, 23 19" stroke="#792D47" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </div>

              <h2 className="font-letter mt-2.5 text-[1.68rem] leading-tight font-semibold text-[#691A32] sm:text-[1.95rem]">
                {DAY_5_CONTENT.title}
              </h2>
              <div className="mt-2.5 mb-5 h-px w-16 bg-[#792D47]/30" aria-hidden="true" />

              <div className="font-letter space-y-4 text-[1.2rem] leading-[1.8] text-[#2D141C] sm:text-[1.3rem]">
                {mainParagraphs.map((p, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {p}
                  </p>
                ))}
              </div>

              <div className="mt-6 flex items-end justify-between gap-4 border-t border-[#E6D4BA]/75 pt-4">
                <p className="font-letter whitespace-pre-line text-[1.3rem] font-semibold text-[#691A32] italic sm:text-[1.42rem]">
                  {signature}
                </p>

                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#AE874A]/80 bg-[radial-gradient(circle_at_35%_30%,#8D2543,#5A1228)] shadow-md"
                >
                  <span className="text-xs font-semibold text-[#FFF8F0]">♡</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <CelebrationBanner day={5} onReturn={onReturn} />
      </motion.div>
    )
  }

  // === TWO-STEP CHRISTMAS TREE BUILD & DECORATE CHALLENGE ===
  const has = (id: number) => placedIds.includes(id)
  const treeGlowOpacity = 0.14 + (buildStep + placedIds.length) * 0.08

  return (
    <div className="relative overflow-clip rounded-2xl border border-dorado/60 bg-[radial-gradient(ellipse_at_top,#7C1F3A_0%,#531125_58%,#2E0815_100%)] px-4 py-5 text-center text-crema shadow-inner sm:px-6 sm:py-6">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {[
          { top: '9%', left: '12%' },
          { top: '14%', left: '87%' },
          { top: '38%', left: '8%' },
          { top: '34%', left: '91%' },
          { top: '76%', left: '13%' },
          { top: '72%', left: '86%' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-dorado-light/75"
            style={{ top: dot.top, left: dot.left, animationDelay: `${idx * 0.45}s` }}
          />
        ))}
        <div
          className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-700"
          style={{
            opacity: treeGlowOpacity,
            background:
              'radial-gradient(circle, rgba(255,222,155,0.65) 0%, rgba(217,183,126,0.22) 52%, transparent 78%)',
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {alreadyCompleted && (
          <div className="mb-1.5 flex w-full justify-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSoftTap()
                setStage('letter')
              }}
              className="cursor-pointer text-[11px] font-medium text-rosa-suave/80 underline underline-offset-4 hover:text-crema"
            >
              Ver mi cartita guardada ♡
            </button>
          </div>
        )}
        <p className="font-letter max-w-md text-[1.08rem] leading-snug text-crema italic sm:text-xl">
          {!treeAssembled ? DAY_5_CONTENT.introBuild : DAY_5_CONTENT.introDecorate}
        </p>

        {/* Interactive Tree Stage (SVG + Accurate Tap Targets Over Each Spot) */}
        <div className="relative mt-2.5 h-52 w-[260px] select-none sm:h-[224px] sm:w-[280px]">
          <svg
            viewBox="0 0 260 205"
            className="h-full w-full drop-shadow-[0_14px_24px_rgba(14,2,6,0.45)]"
            fill="none"
            aria-label="Arbolito navideño para armar y decorar"
          >
            <defs>
              <linearGradient id="pine-tier-5" x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#35614B" />
                <stop offset="60%" stopColor="#244736" />
                <stop offset="100%" stopColor="#162F23" />
              </linearGradient>
            </defs>

            {/* Shadow & Trunk */}
            <ellipse cx="130" cy="188" rx="74" ry="8" fill="#18040A" fillOpacity="0.55" />
            <rect x="119" y="162" width="22" height="24" rx="3" fill="#5D3729" stroke="#AE874A" strokeWidth="1" />

            {/* Ghost outlines before tree pieces are placed */}
            {buildStep < 1 && (
              <path d="M130 92 L58 164 H202 Z" stroke="#EED5A8" strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="4 4" />
            )}
            {buildStep < 2 && (
              <path d="M130 62 L72 126 H188 Z" stroke="#EED5A8" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="4 4" />
            )}
            {buildStep < 3 && (
              <path d="M130 34 L90 88 H170 Z" stroke="#EED5A8" strokeOpacity="0.24" strokeWidth="1.2" strokeDasharray="4 4" />
            )}

            {/* Tier 1: Base */}
            {buildStep >= 1 && (
              <motion.path
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                d="M130 92 L58 164 H202 Z"
                fill="url(#pine-tier-5)"
                stroke="#C8A262"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            )}

            {/* Tier 2: Middle */}
            {buildStep >= 2 && (
              <motion.path
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                d="M130 62 L72 126 H188 Z"
                fill="url(#pine-tier-5)"
                stroke="#C8A262"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            )}

            {/* Tier 3: Top */}
            {buildStep >= 3 && (
              <motion.path
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                d="M130 34 L90 88 H170 Z"
                fill="url(#pine-tier-5)"
                stroke="#C8A262"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            )}

            {/* Garlands & Fairy Lights appear once tree is assembled */}
            {treeAssembled && (
              <>
                <path d="M95 82 Q130 96 165 82" stroke="#EED5A8" strokeWidth="1.4" strokeOpacity={allPlaced ? '0.95' : '0.45'} strokeDasharray="3 3" />
                <path d="M78 122 Q130 140 182 122" stroke="#EED5A8" strokeWidth="1.4" strokeOpacity={allPlaced ? '0.95' : '0.45'} strokeDasharray="3 3" />
                <path d="M64 156 Q130 174 196 156" stroke="#EED5A8" strokeWidth="1.4" strokeOpacity={allPlaced ? '0.95' : '0.45'} strokeDasharray="3 3" />
                {[
                  { cx: 118, cy: 58, step: 1 },
                  { cx: 142, cy: 65, step: 2 },
                  { cx: 100, cy: 104, step: 1 },
                  { cx: 130, cy: 112, step: 3 },
                  { cx: 162, cy: 108, step: 2 },
                  { cx: 82, cy: 148, step: 4 },
                  { cx: 115, cy: 150, step: 3 },
                  { cx: 146, cy: 152, step: 4 },
                  { cx: 178, cy: 146, step: 5 },
                ].map((bulb, i) => {
                  const lit = placedIds.length >= bulb.step
                  return (
                    <circle
                      key={i}
                      cx={bulb.cx}
                      cy={bulb.cy}
                      r={lit ? 3.2 : 2.1}
                      fill={lit ? '#FFE79E' : '#856B45'}
                      opacity={lit ? 1 : 0.45}
                    />
                  )
                })}
              </>
            )}

            {/* Wrapped Gifts & Letter Gift appear under the tree once fully decorated */}
            {allPlaced && (
              <motion.g initial={{ opacity: 0, y: 8, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6 }}>
                <g transform="translate(64, 166)">
                  <rect x="0" y="3" width="26" height="20" rx="3" fill="#8D2341" stroke="#EED5A8" strokeWidth="1.2" />
                  <rect x="11" y="3" width="4" height="20" fill="#EED5A8" />
                  <rect x="0" y="11" width="26" height="4" fill="#EED5A8" />
                  <path d="M13 3 C9 -2, 6 2, 11 3 M13 3 C17 -2, 20 2, 15 3" stroke="#EED5A8" strokeWidth="1.2" fill="none" />
                </g>
                <g transform="translate(158, 164)">
                  <rect x="0" y="0" width="38" height="25" rx="3" fill="#FCF6EA" stroke="#D9B77E" strokeWidth="1.4" />
                  <path d="M1 1 L19 14 L37 1" fill="#F4DCE2" stroke="#D9B77E" strokeWidth="1" />
                  <circle cx="19" cy="12" r="4.2" fill="#8D2341" stroke="#EED5A8" strokeWidth="0.9" />
                </g>
              </motion.g>
            )}

            {/* Subtle Matched-Shape Silhouettes When Tree Is Assembled */}
            {treeAssembled && !has(0) && (
              <circle cx="112" cy="77" r="8" stroke="#EED5A8" strokeOpacity="0.6" strokeDasharray="2 2" fill="#2B0712" fillOpacity="0.28" />
            )}
            {treeAssembled && !has(1) && (
              <path d="M150 83 C147 83 145.5 86 145.5 89.5 L144 95 H156 L154.5 89.5 C154.5 86 153 83 150 83 Z" stroke="#EED5A8" strokeOpacity="0.6" strokeDasharray="2 2" fill="#2B0712" fillOpacity="0.28" />
            )}
            {treeAssembled && !has(2) && (
              <path d="M91 136 V125 C91 122 93 120.5 95.5 120.5 C98 120.5 99 122 99 124" stroke="#EED5A8" strokeWidth="2.8" strokeOpacity="0.55" strokeDasharray="2 2" strokeLinecap="round" />
            )}
            {treeAssembled && !has(3) && (
              <path d="M164 142 S156 136.5 156 131 C156 128 158 126.5 160.5 126.5 C162 126.5 163.2 127.5 164 128.6 C164.8 127.5 166 126.5 167.5 126.5 C170 126.5 172 128 172 131 C172 136.5 164 142 164 142 Z" stroke="#EED5A8" strokeOpacity="0.6" strokeDasharray="2 2" fill="#2B0712" fillOpacity="0.28" />
            )}
            {treeAssembled && !has(4) && (
              <path d="M130 11 L133 17.5 L140 18.2 L134.8 22.8 L136.2 29.8 L130 26.2 L123.8 29.8 L125.2 22.8 L120 18.2 L127 17.5 Z" stroke="#EED5A8" strokeOpacity="0.65" strokeDasharray="2 2" fill="#2B0712" fillOpacity="0.28" />
            )}

            {/* Placed Ornaments */}
            {has(0) && (
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}>
                <line x1="112" y1="64" x2="112" y2="69" stroke="#EED5A8" strokeWidth="1" />
                <circle cx="112" cy="77" r="8.5" fill="#9E2546" stroke="#EED5A8" strokeWidth="1.2" />
                <path d="M108.5 73.5 A4 4 0 0 1 113.5 72" stroke="#FFF4E6" strokeWidth="1.2" strokeLinecap="round" />
              </motion.g>
            )}
            {has(1) && (
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}>
                <path d="M150 82 C146.5 82 144.5 85.5 144.5 90 L142.5 96 H157.5 L155.5 90 C155.5 85.5 153.5 82 150 82 Z" fill="#EED5A8" stroke="#8E662C" strokeWidth="1" />
                <circle cx="150" cy="97.5" r="2.2" fill="#8D2341" />
              </motion.g>
            )}
            {has(2) && (
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}>
                <path d="M90 137 V125 C90 121.5 92.2 119.8 95 119.8 C97.5 119.8 99 121.5 99 123.5" stroke="#FFF8F0" strokeWidth="4" strokeLinecap="round" />
                <path d="M90 137 V125 C90 121.5 92.2 119.8 95 119.8 C97.5 119.8 99 121.5 99 123.5" stroke="#A5243D" strokeWidth="4" strokeDasharray="3.2 3.2" strokeLinecap="round" />
              </motion.g>
            )}
            {has(3) && (
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}>
                <path d="M164 143 S155.5 137 155.5 131 C155.5 128 157.8 126 160.3 126 C162 126 163.2 127 164 128.2 C164.8 127 166 126 167.7 126 C170.2 126 172.5 128 172.5 131 C172.5 137 164 143 164 143 Z" fill="#F09BB0" stroke="#EED5A8" strokeWidth="1.2" />
              </motion.g>
            )}
            {has(4) && (
              <motion.g initial={{ scale: 0, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}>
                <circle cx="130" cy="22" r="14" fill="#FFE79E" fillOpacity="0.28" />
                <path
                  d="M130 8 L133.6 16.5 L142.8 17.5 L136 23.6 L137.8 32.6 L130 28 L122.2 32.6 L124 23.6 L117.2 17.5 L126.4 16.5 Z"
                  fill="#F7DC91"
                  stroke="#AE874A"
                  strokeWidth="1.1"
                />
              </motion.g>
            )}
          </svg>

          {/* Interactive Clickable Hit Spots Over Each Ornament Position */}
          {treeAssembled &&
            TREE_SPOTS.map((spot) => {
              const placed = has(spot.id)
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleTapTreeSpot(spot.id)}
                  aria-label={
                    placed
                      ? `Adorno colocado: ${DAY_5_CONTENT.ornaments[spot.id].label}`
                      : `Espacio en el árbol: ${spot.hint}`
                  }
                  style={{ left: `${spot.leftPct}%`, top: `${spot.topPct}%` }}
                  className={`absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-transform hover:scale-115 focus-visible:outline-dorado-light ${
                    selectedOrnamentId !== null && !placed
                      ? 'ring-1 ring-dorado-light/55 hover:bg-dorado-light/15'
                      : ''
                  }`}
                />
              )
            })}
        </div>

        {/* Feedback / Message Card Area */}
        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.p
              key={feedback}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 max-w-md rounded-xl border border-dorado/45 bg-[#310A16]/85 px-4 py-2 text-xs font-medium text-dorado-light sm:text-sm"
            >
              {feedback}
            </motion.p>
          ) : activeOrnament ? (
            <motion.div
              key={activeOrnament.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3 }}
              className="mt-2 w-full max-w-md rounded-xl border border-dorado/55 bg-[#310A16]/85 px-4 py-2.5 text-center shadow-md"
            >
              <p className="text-[10px] font-semibold tracking-[0.16em] text-dorado-light uppercase">
                {activeOrnament.label}
              </p>
              <p className="font-letter mt-0.5 text-[1.05rem] leading-snug text-crema sm:text-lg">
                {activeOrnament.note}
              </p>
            </motion.div>
          ) : treeAssembled && !allPlaced ? (
            <p className="mt-2 text-xs text-dorado-light/85">
              {selectedOrnamentId !== null
                ? `Ahora toca en el árbol la silueta de: ${DAY_5_CONTENT.ornaments[selectedOrnamentId].label}`
                : `Elige un adorno abajo (${placedIds.length} de ${DAY_5_CONTENT.ornaments.length} colgados)`}
            </p>
          ) : null}
        </AnimatePresence>

        {/* Bottom Controls: Step 1 Pieces OR Step 2 Ornaments Tray OR Open-Letter CTA */}
        {!treeAssembled ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
            {TREE_PIECES_SCRAMBLED.map((piece) => {
              const placed = piece.order < buildStep
              return (
                <button
                  key={piece.id}
                  type="button"
                  disabled={placed}
                  onClick={() => handleTapTreePiece(piece)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
                    placed
                      ? 'cursor-default border-dorado/30 bg-[#2C0914]/50 text-crema/45'
                      : 'cursor-pointer border-dorado/75 bg-[#4B1022]/90 text-crema shadow-sm hover:-translate-y-0.5 hover:bg-[#61162E]'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#35614B] ring-1 ring-dorado/70" />
                  <span>{piece.label}</span>
                  {placed && <span className="text-dorado-light">✓</span>}
                </button>
              )
            })}
          </div>
        ) : !allPlaced ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {ORNAMENT_TRAY_ORDER.map((ornId) => {
              const orn = DAY_5_CONTENT.ornaments[ornId]
              const placed = placedIds.includes(orn.id)
              const selected = selectedOrnamentId === orn.id
              return (
                <button
                  key={orn.id}
                  type="button"
                  onClick={() => handleSelectOrnament(orn.id)}
                  aria-pressed={selected}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    selected
                      ? 'scale-105 border-dorado-light bg-dorado/25 text-crema ring-2 ring-dorado-light/70'
                      : placed
                        ? 'border-dorado/35 bg-[#3B0E1D]/60 text-rosa-suave/75 hover:bg-[#4E1326]'
                        : 'border-dorado/75 bg-[#4B1022]/90 text-crema shadow-sm hover:-translate-y-0.5 hover:bg-[#61162E]'
                  }`}
                >
                  <OrnamentMiniIcon id={orn.id} />
                  <span>{orn.label}</span>
                  {placed && <span className="text-[10px] text-dorado-light">✓</span>}
                </button>
              )
            })}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3.5 flex flex-col items-center gap-2.5"
          >
            <p className="font-letter text-base text-dorado-light italic sm:text-lg">
              {DAY_5_CONTENT.treeReadyText}
            </p>
            <button
              type="button"
              onClick={handleOpenLetter}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-6 py-2 text-sm font-semibold text-tinta shadow-[0_12px_26px_-8px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5"
            >
              <Sparkles className="h-4 w-4 text-vino-dark" aria-hidden="true" />
              <span>Abrir mi regalito debajo del árbol 🎁</span>
            </button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
