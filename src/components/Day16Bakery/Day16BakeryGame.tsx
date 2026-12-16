import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Award,
  Check,
  Eye,
  Flame,
  Heart,
  RotateCw,
  Sparkles,
  Undo2,
  Utensils,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import {
  BAKERY_CATEGORY_LABELS,
  DAY16_FROSTINGS,
  DAY16_INGREDIENTS,
  DAY16_SHAPES,
  DAY16_TOPPINGS,
  DAY_16_TEXT,
  type BakeryIngredientCategory,
  type CakeFrostingId,
  type CakeShapeId,
  type CakeToppingId,
  type Day16FSMState,
  type PlacedCakeTopping,
} from '../../data/day16Bakery'
import type { Day16BakeryProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { DecorationCameraPreset } from './Bakery3DScene'

const Bakery3DScene = lazy(() =>
  import('./Bakery3DScene').then((mod) => ({ default: mod.Bakery3DScene })),
)

interface Day16BakeryGameProps {
  bakeryProgress: Day16BakeryProgress
  onUpdateBakery: (patch: Partial<Day16BakeryProgress>) => void
  onSaveRecipePrize: (summary: string) => void
  onComplete: () => void
  onReturn: () => void
}

const CATEGORIES_ORDER: BakeryIngredientCategory[] = [
  'frutas',
  'dulces',
  'bases',
  'decoraciones',
]

export function Day16BakeryGame({
  bakeryProgress,
  onUpdateBakery,
  onSaveRecipePrize,
  onComplete,
  onReturn,
}: Day16BakeryGameProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const didMountRef = useRef(false)
  const transitionLockRef = useRef(false)

  const [fsmState, setFsmState] = useState<Day16FSMState>(() => {
    if (!bakeryProgress.started) return 'INTRO'
    if (bakeryProgress.recipeSaved) return 'COMPLETADO'
    return bakeryProgress.fsmState === 'INTRO' || bakeryProgress.fsmState === 'FACHADA'
      ? 'INGREDIENTES'
      : bakeryProgress.fsmState
  })

  const [activeCategory, setActiveCategory] = useState<BakeryIngredientCategory>('frutas')
  const [isMixing, setIsMixing] = useState(false)
  const [ovenProgress, setOvenProgress] = useState(bakeryProgress.baked ? 100 : 0)
  const [activeToppingKind, setActiveToppingKind] = useState<CakeToppingId>('fresas')
  const [cameraPreset, setCameraPreset] = useState<DecorationCameraPreset>('quarter')
  const [orbitAngleOffset, setOrbitAngleOffset] = useState(0)

  const mixProgressRef = useRef(bakeryProgress.mixProgress)
  useEffect(() => {
    mixProgressRef.current = bakeryProgress.mixProgress
  }, [bakeryProgress.mixProgress])

  // Smooth modal scroll-to-top when switching stages
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const scroller = rootRef.current?.closest('.dialog-scroll-body')
    if (scroller) {
      scroller.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  }, [fsmState, prefersReduced])

  // Clear transition guard cleanly
  const setStageSafe = (next: Day16FSMState, extraPatch: Partial<Day16BakeryProgress> = {}) => {
    setFsmState(next)
    onUpdateBakery({ fsmState: next, ...extraPatch })
  }

  // Handle PASTELERIA brief walk-through transition into INGREDIENTES
  useEffect(() => {
    if (fsmState !== 'PASTELERIA') return
    const wait = prefersReduced ? 350 : 1250
    const timer = window.setTimeout(() => {
      transitionLockRef.current = false
      setStageSafe('INGREDIENTES', { started: true })
    }, wait)
    return () => window.clearTimeout(timer)
  }, [fsmState, prefersReduced])

  // Hold-to-mix interval loop during MEZCLA
  useEffect(() => {
    if (!isMixing || fsmState !== 'MEZCLA') return
    if (mixProgressRef.current >= 100) {
      setIsMixing(false)
      return
    }
    const interval = window.setInterval(() => {
      const next = Math.min(100, Number((mixProgressRef.current + (prefersReduced ? 12 : 4.2)).toFixed(1)))
      mixProgressRef.current = next
      onUpdateBakery({ mixProgress: next })
      if (next >= 100) {
        setIsMixing(false)
        soundEngine.playWinSparkle()
        window.clearInterval(interval)
      }
    }, 85)
    return () => window.clearInterval(interval)
  }, [isMixing, fsmState, prefersReduced, onUpdateBakery])

  // Oven animation timer during HORNO
  useEffect(() => {
    if (fsmState !== 'HORNO') return
    if (bakeryProgress.baked && ovenProgress >= 100) return
    setOvenProgress(0)
    const stepDelay = prefersReduced ? 45 : 100
    let cur = 0
    const timer = window.setInterval(() => {
      cur = Math.min(100, cur + (prefersReduced ? 12 : 3.2))
      setOvenProgress(cur)
      if (cur >= 100) {
        window.clearInterval(timer)
        soundEngine.playWinSparkle()
        onUpdateBakery({ baked: true })
      }
    }, stepDelay)
    return () => window.clearInterval(timer)
  }, [fsmState, prefersReduced])

  const handleStartCooking = () => {
    if (transitionLockRef.current) return
    transitionLockRef.current = true
    soundEngine.playOpenGift()
    setStageSafe('PASTELERIA', { started: true })
  }

  const handleToggleIngredient = (id: string) => {
    if (fsmState !== 'INGREDIENTES') return
    soundEngine.playHeartPop()
    const current = bakeryProgress.selectedIngredientIds
    const exists = current.includes(id)
    const next = exists ? current.filter((i) => i !== id) : [...current, id]
    onUpdateBakery({ selectedIngredientIds: next })
  }

  const handleSelectIngredient3D = (id: string) => {
    if (fsmState !== 'INGREDIENTES') return
    soundEngine.playHeartPop()
    if (!bakeryProgress.selectedIngredientIds.includes(id)) {
      onUpdateBakery({
        selectedIngredientIds: [...bakeryProgress.selectedIngredientIds, id],
      })
    }
  }

  const handleProceedToMix = () => {
    if (bakeryProgress.selectedIngredientIds.length < 3) return
    soundEngine.playSoftTap()
    setStageSafe('MEZCLA')
  }

  const handleProceedToShape = () => {
    if (bakeryProgress.mixProgress < 100) return
    soundEngine.playSoftTap()
    setStageSafe('FORMA', {
      selectedShape: bakeryProgress.selectedShape ?? 'corazon',
    })
  }

  const handleSelectShape = (shape: CakeShapeId) => {
    if (fsmState !== 'FORMA') return
    soundEngine.playSoftTap()
    onUpdateBakery({ selectedShape: shape })
  }

  const handleStartBake = () => {
    if (!bakeryProgress.selectedShape) return
    soundEngine.playOpenGift()
    setOvenProgress(0)
    setStageSafe('HORNO', { baked: false })
  }

  const handleGoToDecorate = () => {
    if (ovenProgress < 100 && !bakeryProgress.baked) return
    soundEngine.playSoftTap()
    setStageSafe('DECORACION', { baked: true })
  }

  const handleSelectFrosting = (f: CakeFrostingId) => {
    soundEngine.playSoftTap()
    onUpdateBakery({ frosting: f })
  }

  const handlePlaceTopping = (x: number, z: number) => {
    if (fsmState !== 'DECORACION') return
    soundEngine.playHeartPop()
    const item: PlacedCakeTopping = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: activeToppingKind,
      x,
      z,
      rotation: Number((Math.random() * Math.PI * 2).toFixed(2)),
      scale: Number((0.92 + Math.random() * 0.2).toFixed(2)),
    }
    onUpdateBakery({
      placedToppings: [...bakeryProgress.placedToppings, item],
    })
  }

  const handleQuickAddTopping = () => {
    const count = bakeryProgress.placedToppings.length
    const angle = count * 1.15
    const radius = count === 0 ? 0 : 0.14 + (count % 3) * 0.09
    handlePlaceTopping(
      Number((Math.cos(angle) * radius).toFixed(3)),
      Number((Math.sin(angle) * radius).toFixed(3)),
    )
  }

  const handleUndoTopping = () => {
    if (bakeryProgress.placedToppings.length === 0) return
    soundEngine.playSoftTap()
    onUpdateBakery({
      placedToppings: bakeryProgress.placedToppings.slice(0, -1),
    })
  }

  const handleFinishDecoration = () => {
    soundEngine.playWinSparkle()
    setStageSafe('PRESENTACION')
  }

  const handleDiscoverInvite = () => {
    soundEngine.playSoftTap()
    setStageSafe('INVITACION')
  }

  const handleSaveRecipe = () => {
    soundEngine.playWinSparkle()
    const shapeLabel =
      DAY16_SHAPES.find((s) => s.id === (bakeryProgress.selectedShape ?? 'corazon'))?.label ??
      'Corazón'
    const frostLabel =
      DAY16_FROSTINGS.find((f) => f.id === bakeryProgress.frosting)?.label ?? 'Crema rosa'
    const ingNames = bakeryProgress.selectedIngredientIds
      .map((id) => DAY16_INGREDIENTS.find((i) => i.id === id)?.name)
      .filter(Boolean)
      .join(', ')

    onSaveRecipePrize(
      `Postrecito (${shapeLabel}, ${frostLabel}) con ${ingNames || 'ingredientes elegidos por Gabi'} y ${bakeryProgress.placedToppings.length} toques decorativos. Vale por una tarde preparando postrecitos juntos.`,
    )
    setStageSafe('COMPLETADO', { recipeSaved: true })
    onComplete()
  }

  const selectedCount = bakeryProgress.selectedIngredientIds.length
  const canContinueRecipe = selectedCount >= 3
  const mixDone = bakeryProgress.mixProgress >= 100
  const ovenDone = ovenProgress >= 100 || bakeryProgress.baked

  return (
    <div ref={rootRef} className="space-y-5">
      {/* 3D Cozy Bakery Canvas */}
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#f6dfe3] text-sm font-medium text-vino sm:h-[395px]">
              Abriendo nuestra pequeña pastelería...
            </div>
          }
        >
          <Bakery3DScene
            fsmState={fsmState}
            selectedIngredientIds={bakeryProgress.selectedIngredientIds}
            mixProgress={bakeryProgress.mixProgress}
            isMixing={isMixing}
            selectedShape={bakeryProgress.selectedShape}
            ovenProgress={ovenProgress}
            frosting={bakeryProgress.frosting}
            placedToppings={bakeryProgress.placedToppings}
            cameraPreset={cameraPreset}
            orbitAngleOffset={orbitAngleOffset}
            prefersReduced={Boolean(prefersReduced)}
            onSelectIngredient3D={handleSelectIngredient3D}
            onPlaceToppingOnCake={handlePlaceTopping}
          />
        </Suspense>

        {/* Subtle HUD badge */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-[#FFFCF8]/90 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
            <Utensils className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
            <span>{DAY_16_TEXT.signTitle}</span>
          </span>
        </div>

        {/* Camera orbit helpers during DECORACION */}
        {fsmState === 'DECORACION' && (
          <div className="absolute right-3 bottom-3 flex flex-wrap items-center gap-1.5">
            {(
              [
                ['front', 'Frente'],
                ['quarter', '3/4'],
                ['top', 'Desde arriba'],
              ] as Array<[DecorationCameraPreset, string]>
            ).map(([presetId, label]) => (
              <button
                key={presetId}
                type="button"
                onClick={() => setCameraPreset(presetId)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-xs backdrop-blur-xs transition-colors ${
                  cameraPreset === presetId
                    ? 'border-vino bg-vino text-blanco'
                    : 'border-dorado/70 bg-blanco/90 text-vino hover:bg-rosa-suave'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOrbitAngleOffset((a) => a + Math.PI / 4)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dorado/70 bg-blanco/90 px-2.5 py-1 text-[11px] font-medium text-vino shadow-xs hover:bg-rosa-suave"
              title="Girar pastel 45°"
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>Girar</span>
            </button>
          </div>
        )}
      </div>

      {/* INTERACTIVE CONTROLS PER STATE */}
      <AnimatePresence mode="wait">
        {/* INTRO / FACHADA */}
        {(fsmState === 'INTRO' || fsmState === 'FACHADA') && (
          <motion.section
            key="bakery-intro"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.38 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-dorado/70 bg-rosa-suave/55 px-4 py-1 text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
              <Sparkles className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
              <span>{DAY_16_TEXT.introBanner}</span>
            </div>

            <p className="font-letter mx-auto mt-4 max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              «{DAY_16_TEXT.introBody}»
            </p>

            <p className="font-display mt-4 text-base font-semibold tracking-wide text-vino sm:text-lg">
              {DAY_16_TEXT.introQuestion}
            </p>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={handleStartCooking}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold tracking-wide text-blanco shadow-md transition-transform active:scale-95"
              >
                <span>{DAY_16_TEXT.introButton}</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* PASTELERIA WALK-IN */}
        {fsmState === 'PASTELERIA' && (
          <motion.section
            key="bakery-walkin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="paper-card rounded-2xl border border-dorado/55 p-6 text-center"
          >
            <p className="font-letter text-xl text-vino italic">
              Abriendo las puertas de nuestra pastelería y acercándonos a la mesa de preparación...
            </p>
          </motion.section>
        )}

        {/* STAGE 1 — INGREDIENTES */}
        {fsmState === 'INGREDIENTES' && (
          <motion.section
            key="bakery-ingredients"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-4 sm:p-6"
          >
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Etapa 1 · Escoger ingredientes
                </span>
                <p className="text-sm text-tinta-suave">
                  Toca los ingredientes en la mesa 3D o aquí abajo para agregarlos al tazón (elige al menos 3).
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold ${
                  canContinueRecipe
                    ? 'border-pino/40 bg-pino/10 text-pino'
                    : 'border-dorado/75 bg-crema text-vino'
                }`}
              >
                Nuestros ingredientes: {selectedCount}/3
              </span>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeCategory === cat
                      ? 'border-vino bg-vino text-blanco'
                      : 'border-dorado/65 bg-blanco text-tinta-suave hover:bg-rosa-suave/50'
                  }`}
                >
                  {BAKERY_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* Ingredients grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {DAY16_INGREDIENTS.filter((i) => i.category === activeCategory).map((ing) => {
                const selected = bakeryProgress.selectedIngredientIds.includes(ing.id)
                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => handleToggleIngredient(ing.id)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                      selected
                        ? 'border-vino bg-rosa-suave/65 text-vino shadow-xs'
                        : 'border-dorado/50 bg-blanco text-tinta hover:border-vino/45'
                    }`}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-dorado/40 text-base shadow-2xs"
                      style={{ backgroundColor: `${ing.color}22` }}
                      aria-hidden="true"
                    >
                      {ing.emoji}
                    </span>
                    <span className="min-w-0 flex-1 text-xs font-semibold leading-tight">
                      {ing.name}
                    </span>
                    {selected && <Check className="h-4 w-4 shrink-0 text-vino" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>

            {/* Summary chips of chosen ingredients */}
            {selectedCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dorado/40 bg-crema/70 px-3 py-2 text-xs text-tinta-suave">
                <span className="font-medium text-vino">En el tazón:</span>
                {bakeryProgress.selectedIngredientIds.map((id) => {
                  const opt = DAY16_INGREDIENTS.find((o) => o.id === id)
                  if (!opt) return null
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 rounded-full bg-blanco px-2.5 py-0.5 font-medium text-tinta shadow-2xs"
                    >
                      <span>{opt.emoji}</span>
                      <span>{opt.name}</span>
                    </span>
                  )
                })}
              </div>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="button"
                disabled={!canContinueRecipe}
                onClick={handleProceedToMix}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{DAY_16_TEXT.continueRecipeButton}</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* STAGE 2 — MEZCLA */}
        {fsmState === 'MEZCLA' && (
          <motion.section
            key="bakery-mix"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 text-center sm:p-6"
          >
            <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
              Etapa 2 · Preparar la mezcla
            </span>

            {/* Visual mix progress bar */}
            <div className="mx-auto max-w-md space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-tinta-suave">
                <span>Batido de ingredientes</span>
                <span className="font-semibold text-vino">{Math.round(bakeryProgress.mixProgress)}%</span>
              </div>
              <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#d8899f] via-[#792d47] to-[#d9b77e] transition-all duration-100"
                  style={{ width: `${bakeryProgress.mixProgress}%` }}
                />
              </div>
            </div>

            {!mixDone ? (
              <div className="space-y-2">
                <p className="text-sm text-tinta-suave">
                  Mantén presionado el botón para que la batidora mezcle tus ingredientes con crema y chocolate.
                </p>
                <button
                  type="button"
                  onPointerDown={() => {
                    soundEngine.playSoftTap()
                    setIsMixing(true)
                  }}
                  onPointerUp={() => setIsMixing(false)}
                  onPointerLeave={() => setIsMixing(false)}
                  onPointerCancel={() => setIsMixing(false)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault()
                      setIsMixing(true)
                    }
                  }}
                  onKeyUp={() => setIsMixing(false)}
                  className={`btn-artisan-wine inline-flex min-h-12 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/80 px-8 py-3 text-sm font-semibold tracking-wide text-blanco shadow-md transition-transform ${
                    isMixing ? 'scale-95 ring-4 ring-rosa/70' : ''
                  }`}
                >
                  <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>{DAY_16_TEXT.mixHoldButton}</span>
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <p className="font-letter text-xl text-vino sm:text-2xl">
                  «{DAY_16_TEXT.mixCompleteMessage}»
                </p>
                <button
                  type="button"
                  onClick={handleProceedToShape}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <span>{DAY_16_TEXT.mixNextButton}</span>
                </button>
              </motion.div>
            )}
          </motion.section>
        )}

        {/* STAGE 3A — FORMA */}
        {fsmState === 'FORMA' && (
          <motion.section
            key="bakery-shape"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 text-center sm:p-6"
          >
            <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
              Etapa 3 · Darle forma al postre
            </span>
            <p className="text-sm text-tinta-suave">
              La mezcla ya está en la mesa. Escoge la forma del molde antes de llevarlo al horno:
            </p>

            <div className="mx-auto grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
              {DAY16_SHAPES.map((s) => {
                const active = bakeryProgress.selectedShape === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectShape(s.id)}
                    className={`cursor-pointer rounded-2xl border p-4 text-center transition-all ${
                      active
                        ? 'border-vino bg-rosa-suave/65 text-vino shadow-sm ring-2 ring-dorado/60'
                        : 'border-dorado/55 bg-blanco text-tinta hover:border-vino/45'
                    }`}
                  >
                    <div className="text-2xl" aria-hidden="true">
                      {s.emoji}
                    </div>
                    <div className="font-display mt-1 text-base font-semibold">{s.label}</div>
                    <div className="text-xs text-tinta-suave">{s.subtitle}</div>
                  </button>
                )
              })}
            </div>

            <div className="pt-1">
              <button
                type="button"
                disabled={!bakeryProgress.selectedShape}
                onClick={handleStartBake}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Flame className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>Hornear nuestro postrecito</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* STAGE 3B — HORNO */}
        {fsmState === 'HORNO' && (
          <motion.section
            key="bakery-oven"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 text-center sm:p-6"
          >
            <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
              Horneando con cariño
            </span>

            <div className="mx-auto max-w-md space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-tinta-suave">
                <span>{ovenDone ? '¡Listo y doradito!' : 'Temperatura cálida en el horno...'}</span>
                <span className="font-semibold text-vino">{Math.round(ovenProgress)}%</span>
              </div>
              <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#f3b076] via-[#d96e4b] to-[#d9b77e] transition-all duration-100"
                  style={{ width: `${ovenProgress}%` }}
                />
              </div>
            </div>

            {ovenDone && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <p className="font-letter text-xl text-vino sm:text-2xl">
                  «{DAY_16_TEXT.bakedMessage}»
                </p>
                <button
                  type="button"
                  onClick={handleGoToDecorate}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <span>{DAY_16_TEXT.decorateButton}</span>
                </button>
              </motion.div>
            )}
          </motion.section>
        )}

        {/* STAGE 4 — DECORACIÓN */}
        {fsmState === 'DECORACION' && (
          <motion.section
            key="bakery-decorate"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-4 sm:p-6"
          >
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Etapa 4 · Decoración del postre
                </span>
                <p className="text-sm text-tinta-suave">
                  Elige la cobertura, selecciona un toque y toca encima del pastel 3D para colocarlo donde tú quieras.
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-dorado/65 bg-crema px-3 py-1 text-xs font-semibold text-vino">
                {bakeryProgress.placedToppings.length} decoraciones puestas
              </span>
            </div>

            {/* Frostings */}
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-vino uppercase">
                1. Cobertura del postre
              </p>
              <div className="flex flex-wrap gap-2">
                {DAY16_FROSTINGS.map((f) => {
                  const active = bakeryProgress.frosting === f.id
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => handleSelectFrosting(f.id)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'border-vino bg-rosa-suave/70 text-vino ring-2 ring-dorado/55'
                          : 'border-dorado/55 bg-blanco text-tinta hover:bg-rosa-suave/35'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border"
                        style={{ backgroundColor: f.color, borderColor: f.swatchBorder }}
                        aria-hidden="true"
                      />
                      <span>{f.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Toppings */}
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-vino uppercase">
                2. Elige un toque y toca el pastel 3D para colocarlo
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DAY16_TOPPINGS.map((t) => {
                  const active = activeToppingKind === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSoftTap()
                        setActiveToppingKind(t.id)
                      }}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                        active
                          ? 'border-vino bg-rosa-suave/75 text-vino ring-2 ring-dorado/55'
                          : 'border-dorado/50 bg-blanco text-tinta hover:border-vino/45'
                      }`}
                    >
                      <span className="text-base" aria-hidden="true">
                        {t.emoji}
                      </span>
                      <span className="leading-tight">{t.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Action buttons: Quick place + Undo + Finish */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-dorado/35 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleQuickAddTopping}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 bg-crema px-4 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave/60"
                >
                  <Sparkles className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
                  <span>Poner toque arriba</span>
                </button>
                <button
                  type="button"
                  disabled={bakeryProgress.placedToppings.length === 0}
                  onClick={handleUndoTopping}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-tinta-suave hover:bg-rosa-suave/40 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Deshacer</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleFinishDecoration}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>{DAY_16_TEXT.finishDecorateButton}</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* STAGE 5 — PRESENTACIÓN FINAL */}
        {fsmState === 'PRESENTACION' && (
          <motion.section
            key="bakery-presentation"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.42 }}
            className="paper-artisan rounded-2xl border border-dorado/85 bg-gradient-to-b from-[#FFFDF9] via-[#FDF3EC] to-[#F9E6EA] px-5 py-6 text-center shadow-md sm:px-8"
          >
            {/* Golden plaque */}
            <div className="mx-auto max-w-md rounded-2xl border-2 border-dorado bg-gradient-to-r from-[#f8e7c1] via-[#fff5dc] to-[#f3dcab] px-5 py-4 shadow-sm">
              <div className="flex items-center justify-center gap-1.5 text-vino">
                <Award className="h-5 w-5 text-dorado-dark" aria-hidden="true" />
                <span className="font-display text-base font-bold tracking-wide sm:text-lg">
                  {DAY_16_TEXT.plaqueTitle}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-tinta-suave">
                {DAY_16_TEXT.plaqueSubtitle}
              </p>
            </div>

            <p className="font-letter mx-auto mt-5 max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              «{DAY_16_TEXT.presentationComment}»
            </p>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={handleDiscoverInvite}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/80 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>{DAY_16_TEXT.discoverInviteButton}</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* INVITACIÓN FINAL / COMPLETADO */}
        {(fsmState === 'INVITACION' || fsmState === 'COMPLETADO') && (
          <motion.article
            key="bakery-invitation"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="paper-artisan rounded-2xl border border-dorado/80 px-5 py-6 shadow-md sm:px-9 sm:py-8"
          >
            <div className="border-b border-dorado/40 pb-4 text-center">
              <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                Una cita para nosotros
              </span>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino sm:text-[26px]">
                Para nuestra tarde junticos ♡
              </h3>
            </div>

            <div className="mx-auto mt-5 max-w-2xl space-y-4">
              {DAY_16_TEXT.invitationParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]"
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-dorado/75 bg-gradient-to-r from-rosa-suave/70 via-crema to-rosa-suave/70 px-5 py-4 text-center shadow-xs">
              <p className="font-display text-base font-bold tracking-wide text-vino sm:text-lg">
                {DAY_16_TEXT.nextDateTitle}
              </p>
              <p className="mt-1.5 text-xs text-tinta-suave">
                Tu receta guardada:{' '}
                <span className="font-semibold text-vino">
                  forma{' '}
                  {DAY16_SHAPES.find((s) => s.id === (bakeryProgress.selectedShape ?? 'redondo'))
                    ?.label.toLowerCase()}{' '}
                  ·{' '}
                  {DAY16_FROSTINGS.find((f) => f.id === bakeryProgress.frosting)?.label.toLowerCase()}{' '}
                  · {bakeryProgress.placedToppings.length} decoraciones
                </span>
              </p>
            </div>

            {!bakeryProgress.recipeSaved ? (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveRecipe}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>{DAY_16_TEXT.saveRecipeButton}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStageSafe('DECORACION')}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-1.5 text-xs font-medium text-vino hover:bg-rosa-suave/50"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ver o ajustar la decoración de mi postre</span>
                  </button>
                </div>

                <CelebrationBanner
                  day={16}
                  message="Tu receta y nuestra próxima cita quedaron guardadas con muchísimo cariño en tus recuerdos."
                  onReturn={onReturn}
                />
              </div>
            )}
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  )
}
