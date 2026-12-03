import { motion } from 'framer-motion'
import { Flower2, Gift, Heart, Mail, Moon, RotateCcw, Sparkles, Star, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DAY_9_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface MemoryGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

interface CardItem {
  uid: number
  pairId: string
  label: string
  fragment: string
  order: number
}

function PairIcon({ id, className }: { id: string; className?: string }) {
  switch (id) {
    case 'tulipanes':
      return <Flower2 className={className} aria-hidden="true" />
    case 'estrellas':
      return <Star className={className} aria-hidden="true" />
    case 'luna':
      return <Moon className={className} aria-hidden="true" />
    case 'carta':
      return <Mail className={className} aria-hidden="true" />
    case 'corazon':
      return <Heart className={className} aria-hidden="true" />
    case 'regalo':
      return <Gift className={className} aria-hidden="true" />
    case 'sol':
      return <Sun className={className} aria-hidden="true" />
    default:
      return <Sparkles className={className} aria-hidden="true" />
  }
}

function buildShuffledCards(): CardItem[] {
  const doubled: CardItem[] = []
  DAY_9_CONTENT.pairs.forEach((p, idx) => {
    doubled.push({ uid: idx * 2, pairId: p.id, label: p.label, fragment: p.fragment, order: p.order })
    doubled.push({
      uid: idx * 2 + 1,
      pairId: p.id,
      label: p.label,
      fragment: p.fragment,
      order: p.order,
    })
  })
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[doubled[i], doubled[j]] = [doubled[j], doubled[i]]
  }
  return doubled
}

function shuffleFragments() {
  const items = [...DAY_9_CONTENT.pairs]
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  if (items.every((item, idx) => item.order === idx)) {
    ;[items[0], items[1]] = [items[1], items[0]]
  }
  return items
}

export function MemoryGame({ alreadyCompleted, onComplete, onReturn }: MemoryGameProps) {
  const [cards, setCards] = useState<CardItem[]>(() => buildShuffledCards())
  const [flippedUids, setFlippedUids] = useState<number[]>([])
  const [matchedIds, setMatchedIds] = useState<string[]>(() =>
    alreadyCompleted ? DAY_9_CONTENT.pairs.map((p) => p.id) : [],
  )
  const [lockedBoard, setLockedBoard] = useState(false)

  // Phase 2: ordering fragments
  const availablePool = useMemo(() => shuffleFragments(), [])
  const [orderedIds, setOrderedIds] = useState<string[]>(() =>
    alreadyCompleted ? DAY_9_CONTENT.pairs.map((p) => p.id) : [],
  )
  const [orderError, setOrderError] = useState<string | null>(null)
  const [solvedPhrase, setSolvedPhrase] = useState(alreadyCompleted)

  const allPairsFound = matchedIds.length === DAY_9_CONTENT.pairs.length

  const handleFlip = (card: CardItem) => {
    if (lockedBoard || solvedPhrase) return
    if (matchedIds.includes(card.pairId) || flippedUids.includes(card.uid)) return

    soundEngine.playSoftTap()
    const nextFlipped = [...flippedUids, card.uid]
    setFlippedUids(nextFlipped)

    if (nextFlipped.length === 2) {
      setLockedBoard(true)
      const [firstUid, secondUid] = nextFlipped
      const first = cards.find((c) => c.uid === firstUid)!
      const second = cards.find((c) => c.uid === secondUid)!

      if (first.pairId === second.pairId) {
        soundEngine.playHeartPop()
        setMatchedIds((prev) => [...prev, first.pairId])
        setFlippedUids([])
        setLockedBoard(false)
      } else {
        window.setTimeout(() => {
          setFlippedUids([])
          setLockedBoard(false)
        }, 720)
      }
    }
  }

  const handleToggleFragment = (id: string) => {
    if (solvedPhrase) return
    setOrderError(null)
    soundEngine.playSoftTap()

    if (orderedIds.includes(id)) {
      setOrderedIds((prev) => prev.filter((item) => item !== id))
    } else {
      const next = [...orderedIds, id]
      setOrderedIds(next)

      if (next.length === DAY_9_CONTENT.pairs.length) {
        const isCorrect = next.every((itemId, idx) => DAY_9_CONTENT.pairs[idx].id === itemId)
        if (isCorrect) {
          setSolvedPhrase(true)
          soundEngine.playWinSparkle()
          onComplete()
        } else {
          soundEngine.playLockedBump()
          setOrderError('Casi... revisa el orden de los fragmentos para que la frase tenga sentido. ♡')
        }
      }
    }
  }

  const handleResetAll = () => {
    setCards(buildShuffledCards())
    setFlippedUids([])
    setMatchedIds([])
    setOrderedIds([])
    setOrderError(null)
    setSolvedPhrase(false)
    setLockedBoard(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-tinta-suave">
        <span>
          Parejas encontradas: <strong className="text-vino">{matchedIds.length} / 8</strong>
        </span>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex cursor-pointer items-center gap-1 text-vino underline"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reiniciar juego</span>
        </button>
      </div>

      {/* Stage 1: Memory Grid */}
      {!allPairsFound && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {cards.map((card) => {
            const isUp = flippedUids.includes(card.uid) || matchedIds.includes(card.pairId)
            const isMatched = matchedIds.includes(card.pairId)
            return (
              <motion.button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card)}
                whileTap={{ scale: 0.96 }}
                aria-label={isUp ? `${card.label}: ${card.fragment}` : 'Tarjeta oculta'}
                className={`flex min-h-[76px] cursor-pointer flex-col items-center justify-center rounded-xl border p-2 text-center transition-all sm:min-h-[88px] ${
                  isMatched
                    ? 'border-dorado bg-rosa-suave/65 text-vino'
                    : isUp
                      ? 'border-vino bg-blanco text-vino shadow-sm'
                      : 'border-dorado/40 bg-gradient-to-br from-vino to-vino-dark text-dorado-light shadow-xs hover:brightness-110'
                }`}
              >
                {isUp ? (
                  <>
                    <PairIcon id={card.pairId} className="mb-1 h-5 w-5 text-vino" />
                    <span className="text-[11px] font-semibold leading-tight">{card.label}</span>
                  </>
                ) : (
                  <Heart className="h-5 w-5 opacity-70" aria-hidden="true" />
                )}
              </motion.button>
            )
          })}
        </div>
      )}

      {/* Discovered Fragments */}
      {matchedIds.length > 0 && !allPairsFound && (
        <div className="rounded-2xl border border-rosa/70 bg-blanco/85 p-4">
          <p className="mb-2 text-xs font-semibold tracking-wider text-vino uppercase">
            Fragmentos descubiertos:
          </p>
          <div className="flex flex-wrap gap-2">
            {matchedIds.map((id) => {
              const pair = DAY_9_CONTENT.pairs.find((p) => p.id === id)!
              return (
                <span
                  key={id}
                  className="rounded-full border border-dorado/50 bg-rosa-suave/50 px-3 py-1 text-xs font-medium text-tinta"
                >
                  {pair.label}: «{pair.fragment}»
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Stage 2: Order Fragments */}
      {allPairsFound && !solvedPhrase && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 rounded-2xl border border-dorado/60 bg-blanco p-5"
        >
          <div className="text-center">
            <h2 className="font-display text-lg font-semibold text-vino">
              ¡Encontraste las 8 parejas!
            </h2>
            <p className="mt-1 text-sm text-tinta-suave">
              Ahora toca los fragmentos en el orden correcto para armar tu frase secreta:
            </p>
          </div>

          {/* Selected sequence */}
          <div className="min-h-[68px] rounded-xl border border-dashed border-vino/35 bg-crema p-3">
            {orderedIds.length === 0 ? (
              <p className="text-center text-xs text-tinta-suave italic">
                Toca las piezas de abajo para ir formando la frase aquí...
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {orderedIds.map((id) => {
                  const pair = DAY_9_CONTENT.pairs.find((p) => p.id === id)!
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleToggleFragment(id)}
                      className="cursor-pointer rounded-full bg-vino px-3 py-1.5 text-xs font-medium text-blanco shadow-xs"
                    >
                      {pair.fragment} ×
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Available pool */}
          <div className="flex flex-wrap justify-center gap-2">
            {availablePool.map((item) => {
              const used = orderedIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={used}
                  onClick={() => handleToggleFragment(item.id)}
                  className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                    used
                      ? 'border-rosa/40 bg-rosa-suave/20 text-tinta-suave/40'
                      : 'border-dorado/60 bg-blanco text-vino shadow-xs hover:bg-rosa-suave/60'
                  }`}
                >
                  {item.fragment}
                </button>
              )
            })}
          </div>

          {orderError && (
            <p className="text-center text-xs font-medium text-vino">{orderError}</p>
          )}
        </motion.div>
      )}

      {/* Final Phrase Reveal ONLY after solving */}
      {solvedPhrase && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4 text-center"
        >
          <div className="paper-card rounded-2xl border-2 border-dorado p-6 shadow-md">
            <Sparkles className="mx-auto mb-3 h-7 w-7 text-dorado-dark" aria-hidden="true" />
            <p className="text-xs font-semibold tracking-[0.15em] text-dorado-dark uppercase">
              Frase Secreta Revelada
            </p>
            <p className="font-letter mt-3 text-2xl leading-relaxed font-semibold text-vino italic sm:text-3xl">
              “{DAY_9_CONTENT.finalPhrase}”
            </p>
          </div>
          <CelebrationBanner day={9} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
