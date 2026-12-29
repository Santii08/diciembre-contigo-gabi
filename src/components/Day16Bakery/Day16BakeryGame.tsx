import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Award,
  BookOpen,
  Check,
  Coffee,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
  Undo2,
  Utensils,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import {
  DAY16_DESSERTS,
  DAY_16_MASTER_TEXT,
  LEMON_BATTER_INGREDIENTS,
  LEMON_DECOR_OPTIONS,
  LEMON_FROSTING_INGREDIENTS,
  SMORES_INGREDIENTS,
  TIRAMISU_CREAM_INGREDIENTS,
  type Day16DessertId,
  type Day16FSMState,
  type Day16SavedRecipe,
  type LemonDecorKind,
  type PlacedLemonDecor,
} from '../../data/day16Bakery'
import { DEFAULT_DAY16_BAKERY, type Day16BakeryProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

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

  const [hoveredDessert, setHoveredDessert] = useState<Day16DessertId | null>(null)
  const [introReady, setIntroReady] = useState(
    bakeryProgress.started || Boolean(prefersReduced),
  )
  const [showcaseSpin, setShowcaseSpin] = useState(false)
  const [helperNotice, setHelperNotice] = useState<string | null>(null)
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)

  // Live continuous hold-action states
  const [activeMixing, setActiveMixing] = useState(false)
  const [activeToasting, setActiveToasting] = useState(false)
  const [toastOutcome, setToastOutcome] = useState<'idle' | 'burnt' | 'perfect'>('idle')

  const [activeDipping, setActiveDipping] = useState(false)
  const [dippingProgress, setDippingProgress] = useState(0)
  const [dipErrorMsg, setDipErrorMsg] = useState<string | null>(null)

  const [siftingCocoa, setSiftingCocoa] = useState(false)
  const [pouringMold, setPouringMold] = useState(false)
  const [pouringGlaze, setPouringGlaze] = useState(false)
  const [activeDecorKind, setActiveDecorKind] = useState<LemonDecorKind>('rodaja_limon')

  const progressRef = useRef(bakeryProgress)
  useEffect(() => {
    progressRef.current = bakeryProgress
  }, [bakeryProgress])

  const dipRef = useRef(dippingProgress)
  useEffect(() => {
    dipRef.current = dippingProgress
  }, [dippingProgress])

  const fsmState = bakeryProgress.fsmState

  // Scroll modal to top smoothly on major state transitions
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const scroller = rootRef.current?.closest('.dialog-scroll-body')
    if (scroller) {
      scroller.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  }, [fsmState, bakeryProgress.smoresStage, bakeryProgress.tiramisuStage, bakeryProgress.lemonStage, prefersReduced])

  // Fallback timer for facade intro entrance button
  useEffect(() => {
    if (fsmState !== 'INTRO_FACHADA' || introReady) return
    const t = window.setTimeout(() => setIntroReady(true), 3600)
    return () => window.clearTimeout(t)
  }, [fsmState, introReady])

  const patchState = (patch: Partial<Day16BakeryProgress>) => {
    setHelperNotice(null)
    onUpdateBakery(patch)
  }

  // --- CONTINUOUS ACTION LOOPS (TOAST, MIX, DIP, SIFT, BAKE) ---
  // A2: Toast Marshmallow
  useEffect(() => {
    if (!activeToasting || fsmState !== 'RECETA_SMORES' || bakeryProgress.smoresStage !== 'A2_TOSTAR') return
    const timer = window.setInterval(() => {
      const next = Math.min(100, Number((progressRef.current.smoresToastLevel + (prefersReduced ? 12 : 4.2)).toFixed(1)))
      onUpdateBakery({ smoresToastLevel: next })
      if (next >= 92) {
        setActiveToasting(false)
        setToastOutcome('burnt')
        soundEngine.playLockedBump()
        window.clearInterval(timer)
      }
    }, 90)
    return () => window.clearInterval(timer)
  }, [activeToasting, fsmState, bakeryProgress.smoresStage, prefersReduced, onUpdateBakery])

  // B1 & C1 & C4: Hold-to-mix
  useEffect(() => {
    if (!activeMixing) return
    const timer = window.setInterval(() => {
      const p = progressRef.current
      if (p.fsmState === 'RECETA_TIRAMISU' && p.tiramisuStage === 'B1_CREMA') {
        const next = Math.min(100, Math.round(p.tiramisuCreamMixed + (prefersReduced ? 18 : 6)))
        onUpdateBakery({ tiramisuCreamMixed: next })
        if (next >= 100) {
          setActiveMixing(false)
          soundEngine.playWinSparkle()
        }
      } else if (p.fsmState === 'RECETA_TORTA_LIMON' && p.lemonStage === 'C1_MASA') {
        const next = Math.min(100, Math.round(p.lemonBatterMixed + (prefersReduced ? 18 : 6)))
        onUpdateBakery({ lemonBatterMixed: next })
        if (next >= 100) {
          setActiveMixing(false)
          soundEngine.playWinSparkle()
        }
      } else if (p.fsmState === 'RECETA_TORTA_LIMON' && p.lemonStage === 'C4_COBERTURA') {
        const next = Math.min(100, Math.round(p.lemonFrostingMixed + (prefersReduced ? 18 : 7)))
        onUpdateBakery({ lemonFrostingMixed: next })
        if (next >= 100) {
          setActiveMixing(false)
          soundEngine.playWinSparkle()
        }
      }
    }, 85)
    return () => window.clearInterval(timer)
  }, [activeMixing, prefersReduced, onUpdateBakery])

  // B2: Dipping Biscuit in Espresso
  useEffect(() => {
    if (!activeDipping || fsmState !== 'RECETA_TIRAMISU' || bakeryProgress.tiramisuStage !== 'B2_BIZCOCHOS') return
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(dipRef.current + (prefersReduced ? 16 : 6.5)))
      dipRef.current = next
      setDippingProgress(next)
      if (next >= 92) {
        setActiveDipping(false)
        soundEngine.playLockedBump()
        setDipErrorMsg('¡Ups! Ese bizcocho se remojó demasiado en el café; intentemos con otro fresco.')
        dipRef.current = 0
        setDippingProgress(0)
        window.clearInterval(timer)
      }
    }, 90)
    return () => window.clearInterval(timer)
  }, [activeDipping, fsmState, bakeryProgress.tiramisuStage, prefersReduced])

  // B4: Cocoa sifting
  useEffect(() => {
    if (!siftingCocoa || fsmState !== 'RECETA_TIRAMISU' || bakeryProgress.tiramisuStage !== 'B4_CACAO') return
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(progressRef.current.tiramisuCocoaCoverage + (prefersReduced ? 18 : 6)))
      onUpdateBakery({ tiramisuCocoaCoverage: next })
      if (next >= 100) {
        setSiftingCocoa(false)
        soundEngine.playWinSparkle()
      }
    }, 90)
    return () => window.clearInterval(timer)
  }, [siftingCocoa, fsmState, bakeryProgress.tiramisuStage, prefersReduced, onUpdateBakery])

  // C3: Oven Baking Loop
  useEffect(() => {
    if (fsmState !== 'RECETA_TORTA_LIMON' || bakeryProgress.lemonStage !== 'C3_HORNEAR') return
    if (bakeryProgress.lemonBaked >= 100) return
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(progressRef.current.lemonBaked + (prefersReduced ? 14 : 3.5)))
      onUpdateBakery({ lemonBaked: next })
      if (next >= 100) {
        soundEngine.playWinSparkle()
        window.clearInterval(timer)
      }
    }, 95)
    return () => window.clearInterval(timer)
  }, [fsmState, bakeryProgress.lemonStage, bakeryProgress.lemonBaked, prefersReduced, onUpdateBakery])

  // --- EVENT HANDLERS ---
  const handleEnterDate = () => {
    if (transitionLockRef.current) return
    transitionLockRef.current = true
    soundEngine.playOpenGift()
    patchState({ started: true, fsmState: 'ENTRADA_PASTELERIA' })
    window.setTimeout(() => {
      transitionLockRef.current = false
    }, 450)
  }

  const handleGoToVitrine = () => {
    soundEngine.playSoftTap()
    setShowcaseSpin(false)
    patchState({ fsmState: 'SELECCION_POSTRE' })
  }

  const handleSelectDessert = (id: Day16DessertId) => {
    soundEngine.playHeartPop()
    setHoveredDessert(id)
    setShowcaseSpin(true)
    patchState({ selectedDessert: id })
  }

  const handleBeginChosenRecipe = () => {
    if (!bakeryProgress.selectedDessert) return
    soundEngine.playOpenGift()
    const targetFsm: Day16FSMState =
      bakeryProgress.selectedDessert === 'smores'
        ? 'RECETA_SMORES'
        : bakeryProgress.selectedDessert === 'tiramisu'
          ? 'RECETA_TIRAMISU'
          : 'RECETA_TORTA_LIMON'
    patchState({ fsmState: targetFsm })
  }

  const handleDropIngredient = (ingredientId: string) => {
    const p = progressRef.current
    if (p.fsmState === 'RECETA_SMORES' && p.smoresStage === 'A1_INGREDIENTES') {
      const expected = SMORES_INGREDIENTS[p.smoresTrayPlaced.length]?.id
      if (ingredientId !== expected) {
        soundEngine.playLockedBump()
        const expectedDef = SMORES_INGREDIENTS[p.smoresTrayPlaced.length]
        setHelperNotice(`Primero coloca "${expectedDef?.name}" en su lugar (${expectedDef?.targetHint}) para armar bien la base.`)
        return
      }
      soundEngine.playHeartPop()
      const next = [...p.smoresTrayPlaced, ingredientId]
      patchState({ smoresTrayPlaced: next })
      return
    }

    if (p.fsmState === 'RECETA_TIRAMISU' && p.tiramisuStage === 'B1_CREMA') {
      if (p.tiramisuCreamIngredients.includes(ingredientId)) return
      soundEngine.playHeartPop()
      patchState({ tiramisuCreamIngredients: [...p.tiramisuCreamIngredients, ingredientId] })
      return
    }

    if (p.fsmState === 'RECETA_TORTA_LIMON') {
      if (p.lemonStage === 'C1_MASA') {
        if (p.lemonBatterIngredients.includes(ingredientId)) return
        soundEngine.playHeartPop()
        patchState({ lemonBatterIngredients: [...p.lemonBatterIngredients, ingredientId] })
      } else if (p.lemonStage === 'C4_COBERTURA' && !p.lemonGlazed) {
        if (p.lemonFrostingIngredients.includes(ingredientId)) return
        soundEngine.playHeartPop()
        patchState({ lemonFrostingIngredients: [...p.lemonFrostingIngredients, ingredientId] })
      }
    }
  }

  // Stop holding toast -> evaluate point
  const handleReleaseToast = () => {
    if (!activeToasting) return
    setActiveToasting(false)
    const lvl = progressRef.current.smoresToastLevel
    if (lvl >= 55 && lvl < 92) {
      soundEngine.playWinSparkle()
      setToastOutcome('perfect')
      patchState({ smoresToastLocked: true })
    } else if (lvl >= 92) {
      setToastOutcome('burnt')
    } else {
      setHelperNotice('Tostémoslo un poquitico más hasta que llegue a la zona doradita (55%–88%).')
    }
  }

  const handleReleaseDip = () => {
    if (!activeDipping) return
    setActiveDipping(false)
    const pct = dipRef.current
    if (pct >= 32 && pct < 92) {
      soundEngine.playHeartPop()
      setDipErrorMsg(null)
      dipRef.current = 0
      setDippingProgress(0)
      const nextCount = progressRef.current.tiramisuDippedCount + 1
      patchState({
        tiramisuDippedCount: nextCount,
        tiramisuStage: nextCount >= 3 ? 'B3_CAPAS' : 'B2_BIZCOCHOS',
      })
    } else if (pct < 32) {
      setDipErrorMsg('Sumérgelo un segundo más (al menos 32%) para que tome el sabor del café.')
      dipRef.current = 0
      setDippingProgress(0)
    }
  }

  const handleBuildTiramisuLayer = (stepNum: number) => {
    const cur = bakeryProgress.tiramisuBuiltLayers
    if (stepNum !== cur + 1) {
      soundEngine.playLockedBump()
      const expectedName =
        cur === 0
          ? '1. Primera capa de bizcochos'
          : cur === 1
            ? '2. Primera capa de crema'
            : cur === 2
              ? '3. Segunda capa de bizcochos'
              : '4. Segunda capa de crema'
      setHelperNotice(`Sigamos el orden del tiramisú: ahora toca "${expectedName}".`)
      return
    }
    soundEngine.playHeartPop()
    const next = cur + 1
    patchState({
      tiramisuBuiltLayers: next,
      tiramisuStage: next >= 4 ? 'B4_CACAO' : 'B3_CAPAS',
    })
  }

  const handlePourLemonIntoMold = () => {
    if (pouringMold || bakeryProgress.lemonPoured) return
    soundEngine.playOpenGift()
    setPouringMold(true)
    window.setTimeout(() => {
      setPouringMold(false)
      patchState({ lemonPoured: true, lemonStage: 'C3_HORNEAR', lemonBaked: 0 })
    }, prefersReduced ? 350 : 1200)
  }

  const handleGlazeLemonCake = () => {
    if (pouringGlaze || bakeryProgress.lemonGlazed) return
    soundEngine.playOpenGift()
    setPouringGlaze(true)
    window.setTimeout(() => {
      setPouringGlaze(false)
      patchState({ lemonGlazed: true, lemonStage: 'C5_DECORAR' })
    }, prefersReduced ? 350 : 1100)
  }

  const handlePlaceLemonDecor = (x: number, z: number) => {
    if (fsmState !== 'RECETA_TORTA_LIMON' || bakeryProgress.lemonStage !== 'C5_DECORAR') return
    soundEngine.playHeartPop()
    const newDecor: PlacedLemonDecor = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: activeDecorKind,
      x,
      z,
      rotation: Number((Math.random() * Math.PI * 2).toFixed(2)),
    }
    patchState({ lemonDecor: [...bakeryProgress.lemonDecor, newDecor] })
  }

  const handleQuickAddLemonDecor = () => {
    const count = bakeryProgress.lemonDecor.length
    const a = count * 1.25
    const r = count === 0 ? 0 : 0.14
    handlePlaceLemonDecor(Number((Math.cos(a) * r).toFixed(3)), Number((Math.sin(a) * r).toFixed(3)))
  }

  const handleUndoLemonDecor = () => {
    if (bakeryProgress.lemonDecor.length === 0) return
    soundEngine.playSoftTap()
    patchState({ lemonDecor: bakeryProgress.lemonDecor.slice(0, -1) })
  }

  const buildCurrentRecipeSummary = (): Day16SavedRecipe => {
    const dessert = DAY16_DESSERTS.find((d) => d.id === bakeryProgress.selectedDessert) ?? DAY16_DESSERTS[0]
    if (dessert.id === 'smores') {
      return {
        id: `rec-${Date.now()}`,
        dessertId: 'smores',
        dessertName: dessert.name,
        ingredients: SMORES_INGREDIENTS.map((i) => i.name),
        processSummary: `Malvavisco tostado al ${Math.round(bakeryProgress.smoresToastLevel)}% y montado con chocolate derretido`,
        decorationsSummary: 'Capas doradas y malvavisco fundido',
        toastLevel: Math.round(bakeryProgress.smoresToastLevel),
        savedAt: new Date().toLocaleDateString('es-CO'),
      }
    }
    if (dessert.id === 'tiramisu') {
      return {
        id: `rec-${Date.now()}`,
        dessertId: 'tiramisu',
        dessertName: dessert.name,
        ingredients: [...TIRAMISU_CREAM_INGREDIENTS.map((i) => i.name), 'Bizcochos en café', 'Cacao tamizado'],
        processSummary: 'Crema batida, 3 bizcochos remojados y 4 capas armadas',
        decorationsSummary: `Cobertura uniforme de cacao (${bakeryProgress.tiramisuCocoaCoverage}%)`,
        cocoaCoverage: bakeryProgress.tiramisuCocoaCoverage,
        savedAt: new Date().toLocaleDateString('es-CO'),
      }
    }
    const decorCount = bakeryProgress.lemonDecor.length
    return {
      id: `rec-${Date.now()}`,
      dessertId: 'torta_limon',
      dessertName: dessert.name,
      ingredients: LEMON_BATTER_INGREDIENTS.map((i) => i.name),
      processSummary: 'Masa mezclada, horneada a 100% y bañada en cobertura de limón',
      decorationsSummary: `${decorCount} detalles artesanales de limón y crema`,
      lemonDecor: bakeryProgress.lemonDecor,
      savedAt: new Date().toLocaleDateString('es-CO'),
    }
  }

  const handleSaveOurRecipe = () => {
    soundEngine.playWinSparkle()
    const newEntry = buildCurrentRecipeSummary()
    onSaveRecipePrize(
      `${newEntry.dessertName}: ${newEntry.processSummary}. ${DAY_16_MASTER_TEXT.inviteText}`,
    )
    patchState({
      fsmState: 'COMPLETADO',
      recetario: [...bakeryProgress.recetario, newEntry],
    })
    onComplete()
  }

  const handleStartAnotherRecipe = () => {
    soundEngine.playSoftTap()
    setConfirmResetOpen(false)
    setShowcaseSpin(false)
    setToastOutcome('idle')
    setDippingProgress(0)
    setDipErrorMsg(null)
    // Preserve previous recetario entries without overwriting!
    onUpdateBakery({
      ...DEFAULT_DAY16_BAKERY,
      started: true,
      fsmState: 'SELECCION_POSTRE',
      recetario: bakeryProgress.recetario,
    })
  }

  const activeDessertMeta = DAY16_DESSERTS.find((d) => d.id === bakeryProgress.selectedDessert)

  return (
    <div ref={rootRef} className="space-y-5">
      {/* 3D Cozy Bakery Canvas */}
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[305px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#f6dfe3] text-sm font-medium text-vino sm:h-[400px]">
              Abriendo nuestra pequeña pastelería...
            </div>
          }
        >
          <Bakery3DScene
            progress={bakeryProgress}
            hoveredDessert={hoveredDessert}
            activeMixing={activeMixing}
            activeToasting={activeToasting}
            dippingProgress={dippingProgress}
            siftingCocoa={siftingCocoa}
            pouringIntoMold={pouringMold}
            pouringGlaze={pouringGlaze}
            showcaseSpin={showcaseSpin}
            activeDecorKind={activeDecorKind}
            prefersReduced={Boolean(prefersReduced)}
            onHoverDessert={setHoveredDessert}
            onSelectDessert3D={handleSelectDessert}
            onDropIngredient3D={handleDropIngredient}
            onPlaceLemonDecor3D={handlePlaceLemonDecor}
            onIntroFinished={() => setIntroReady(true)}
          />
        </Suspense>

        {/* Top-left HUD tag */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-[#FFFCF8]/92 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
            <Utensils className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
            <span>{DAY_16_MASTER_TEXT.signTitle}</span>
          </span>
          {activeDessertMeta && (
            <span className="inline-flex items-center gap-1 rounded-full border border-dorado/70 bg-vino/90 px-3 py-1 text-[11px] font-medium text-blanco shadow-xs">
              <span>Receta: {activeDessertMeta.name}</span>
            </span>
          )}
        </div>

        {/* Top-right shortcut to Recetario if saved records already exist */}
        {bakeryProgress.recetario.length > 0 && fsmState !== 'RECETARIO' && fsmState !== 'COMPLETADO' && (
          <button
            type="button"
            onClick={() => patchState({ fsmState: 'RECETARIO' })}
            className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dorado/80 bg-blanco/95 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs hover:bg-rosa-suave"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nuestro recetario ({bakeryProgress.recetario.length})</span>
          </button>
        )}
      </div>

      {/* Inline validation/guidance helper toast */}
      {helperNotice && (
        <div className="rounded-xl border border-dorado/80 bg-rosa-suave/60 px-4 py-2.5 text-center text-xs font-medium text-vino">
          {helperNotice}
        </div>
      )}

      {/* --- STAGE UI PANELS --- */}
      <AnimatePresence mode="wait">
        {/* 1. INTRO FACHADA */}
        {fsmState === 'INTRO_FACHADA' && (
          <motion.section
            key="d16-intro-fachada"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <h3 className="font-display text-xl font-semibold text-vino sm:text-2xl">
              {DAY_16_MASTER_TEXT.welcomeHeading}
            </h3>
            <p className="font-letter mx-auto mt-3 max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_16_MASTER_TEXT.welcomeBody}
            </p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: introReady ? 1 : 0.72 }}
              className="mt-5 flex flex-wrap justify-center gap-3"
            >
              <button
                type="button"
                onClick={handleEnterDate}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>{DAY_16_MASTER_TEXT.enterDateButton}</span>
              </button>
              {bakeryProgress.recetario.length > 0 && (
                <button
                  type="button"
                  onClick={() => patchState({ fsmState: 'COMPLETADO' })}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/70 bg-blanco px-5 py-2.5 text-xs font-semibold text-vino hover:bg-rosa-suave/55"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Ver Nuestro recetario ❤️</span>
                </button>
              )}
            </motion.div>
          </motion.section>
        )}

        {/* 2. ENTRADA PASTELERÍA */}
        {fsmState === 'ENTRADA_PASTELERIA' && (
          <motion.section
            key="d16-entrada"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_16_MASTER_TEXT.interiorIntro}
            </p>
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={handleGoToVitrine}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <span>Acercarnos a la vitrina ✨</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* 3. SELECCIÓN DE POSTRE (Exclusivamente S'mores, Tiramisú, Torta de limón) */}
        {fsmState === 'SELECCION_POSTRE' && (
          <motion.section
            key="d16-seleccion"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 sm:p-6"
          >
            <div className="text-center">
              <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                Vitrina de G + D · Escoge tu postre
              </span>
              <p className="mt-1 text-sm text-tinta-suave">
                Toca uno de los tres postres en la vitrina 3D o aquí abajo para verlo de cerca:
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {DAY16_DESSERTS.map((d) => {
                const chosen = bakeryProgress.selectedDessert === d.id
                return (
                  <button
                    key={d.id}
                    type="button"
                    onMouseEnter={() => setHoveredDessert(d.id)}
                    onMouseLeave={() => setHoveredDessert(null)}
                    onClick={() => handleSelectDessert(d.id)}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      chosen
                        ? 'border-vino bg-rosa-suave/65 shadow-sm ring-2 ring-dorado/65'
                        : 'border-dorado/55 bg-blanco hover:border-vino/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tracking-[0.14em] text-vino uppercase">
                        {d.shortLabel}
                      </span>
                      {chosen && <Check className="h-4 w-4 text-vino" aria-hidden="true" />}
                    </div>
                    <h4 className="font-display mt-1 text-lg font-semibold text-tinta">
                      {d.name}
                    </h4>
                    <p className="font-letter mt-1 text-base leading-snug text-tinta-suave italic">
                      {d.description}
                    </p>
                  </button>
                )
              })}
            </div>

            {bakeryProgress.selectedDessert && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-dorado/60 bg-crema/75 p-4 text-center"
              >
                <p className="font-letter text-lg text-vino sm:text-xl">
                  {DAY_16_MASTER_TEXT.chosenMessage}
                </p>
                <button
                  type="button"
                  onClick={handleBeginChosenRecipe}
                  className="btn-artisan-wine mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <span>{DAY_16_MASTER_TEXT.startRecipeButton}</span>
                </button>
              </motion.div>
            )}
          </motion.section>
        )}

        {/* --- RECETA A: S'MORES --- */}
        {fsmState === 'RECETA_SMORES' && (
          <motion.section
            key={`smores-${bakeryProgress.smoresStage}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 sm:p-6"
          >
            {bakeryProgress.smoresStage === 'A1_INGREDIENTES' && (
              <>
                <div className="text-center">
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                    Receta A · S’mores · Paso 1 de 3
                  </span>
                  <p className="font-letter mt-1 text-xl text-tinta">
                    {DAY_16_MASTER_TEXT.smores.a1Text}
                  </p>
                  <p className="mt-1 text-xs text-tinta-suave">
                    Arrastra en la mesa 3D o toca en orden cada ingrediente ({bakeryProgress.smoresTrayPlaced.length}/3):
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {SMORES_INGREDIENTS.map((ing) => {
                    const placed = bakeryProgress.smoresTrayPlaced.includes(ing.id)
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        disabled={placed}
                        onClick={() => handleDropIngredient(ing.id)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all disabled:cursor-default ${
                          placed
                            ? 'border-pino/40 bg-pino/10 text-pino'
                            : 'border-dorado/60 bg-blanco text-tinta hover:border-vino'
                        }`}
                      >
                        <div>
                          <div>{ing.name}</div>
                          <div className="text-[11px] font-normal text-tinta-suave">
                            Destino: {ing.targetHint}
                          </div>
                        </div>
                        {placed ? (
                          <Check className="h-4 w-4 shrink-0 text-pino" aria-hidden="true" />
                        ) : (
                          <span className="rounded-full bg-crema px-2 py-0.5 text-[10px] text-vino">
                            Colocar
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {bakeryProgress.smoresTrayPlaced.length >= 3 && (
                  <div className="pt-1 text-center">
                    <p className="font-letter text-lg text-vino">
                      {DAY_16_MASTER_TEXT.smores.a1Done}
                    </p>
                    <button
                      type="button"
                      onClick={() => patchState({ smoresStage: 'A2_TOSTAR' })}
                      className="btn-artisan-wine mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <Flame className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>Tostar el malvavisco</span>
                    </button>
                  </div>
                )}
              </>
            )}

            {bakeryProgress.smoresStage === 'A2_TOSTAR' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta A · S’mores · Paso 2 de 3
                </span>
                <p className="font-letter text-xl text-tinta">
                  {DAY_16_MASTER_TEXT.smores.a2ToastWarn}
                </p>

                <div className="mx-auto max-w-md space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-tinta-suave">
                    <span>Punto dorado (detén entre 55% y 90%)</span>
                    <span className="font-semibold text-vino">
                      {Math.round(bakeryProgress.smoresToastLevel)}%
                    </span>
                  </div>
                  <div className="relative h-4 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                    <div
                      className="absolute inset-y-0 bg-dorado/30"
                      style={{ left: '55%', width: '35%' }}
                    />
                    <div
                      className={`h-full rounded-full transition-all duration-75 ${
                        toastOutcome === 'burnt'
                          ? 'bg-[#4b2b1d]'
                          : 'bg-gradient-to-r from-[#fff2d6] via-[#e2a44c] to-[#b5662b]'
                      }`}
                      style={{ width: `${bakeryProgress.smoresToastLevel}%` }}
                    />
                  </div>
                </div>

                {toastOutcome === 'burnt' ? (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-vino">
                      ¡Se nos doró de más jajaja! Probemos con otro malvavisco fresquito sin problema.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setToastOutcome('idle')
                        patchState({ smoresToastLevel: 0, smoresToastLocked: false })
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2.5 text-sm font-semibold text-blanco"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Volver a tostar</span>
                    </button>
                  </div>
                ) : !bakeryProgress.smoresToastLocked ? (
                  <button
                    type="button"
                    onPointerDown={() => {
                      soundEngine.playSoftTap()
                      setActiveToasting(true)
                    }}
                    onPointerUp={handleReleaseToast}
                    onPointerLeave={handleReleaseToast}
                    onPointerCancel={handleReleaseToast}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault()
                        setActiveToasting(true)
                      }
                    }}
                    onKeyUp={handleReleaseToast}
                    className={`btn-artisan-wine inline-flex min-h-12 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/80 px-8 py-3 text-sm font-semibold text-blanco shadow-md ${
                      activeToasting ? 'scale-95 ring-4 ring-dorado/60' : ''
                    }`}
                  >
                    <Flame className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                    <span>MANTÉN PRESIONADO PARA TOSTAR</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-pino">
                      ¡Punto dorado perfecto! Listo para montar.
                    </p>
                    <button
                      type="button"
                      onClick={() => patchState({ smoresStage: 'A3_MONTAR' })}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <span>Montar el S’more</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {bakeryProgress.smoresStage === 'A3_MONTAR' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta A · S’mores · Paso 3 de 3
                </span>
                {!bakeryProgress.smoresAssembled ? (
                  <>
                    <p className="text-sm text-tinta-suave">
                      Lleva el malvavisco tostado encima del chocolate y presiona la segunda galleta para fundir el S’more:
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        patchState({ smoresAssembled: true })
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <span>Colocar galleta arriba y fundir ✨</span>
                    </button>
                  </>
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    <p className="font-letter text-xl text-vino sm:text-2xl">
                      {DAY_16_MASTER_TEXT.smores.a3Done}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        patchState({ fsmState: 'PRESENTACION_POSTRE' })
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <span>{DAY_16_MASTER_TEXT.smores.presentButton}</span>
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </motion.section>
        )}

        {/* --- RECETA B: TIRAMISÚ --- */}
        {fsmState === 'RECETA_TIRAMISU' && (
          <motion.section
            key={`tiramisu-${bakeryProgress.tiramisuStage}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 sm:p-6"
          >
            {bakeryProgress.tiramisuStage === 'B1_CREMA' && (
              <div className="space-y-4">
                <div className="text-center">
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                    Receta B · Tiramisú · Paso 1 de 4 (Preparar la crema)
                  </span>
                  <p className="font-letter mt-1 text-xl text-tinta">
                    {DAY_16_MASTER_TEXT.tiramisu.b1Text}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {TIRAMISU_CREAM_INGREDIENTS.map((ing) => {
                    const added = bakeryProgress.tiramisuCreamIngredients.includes(ing.id)
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        disabled={added}
                        onClick={() => handleDropIngredient(ing.id)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
                          added
                            ? 'border-pino/40 bg-pino/10 text-pino'
                            : 'border-dorado/60 bg-blanco text-tinta hover:border-vino'
                        }`}
                      >
                        <span>{ing.name}</span>
                        {added ? <Check className="h-4 w-4 text-pino" /> : <span className="text-vino">Incorporar</span>}
                      </button>
                    )
                  })}
                </div>

                {bakeryProgress.tiramisuCreamIngredients.length >= 3 && (
                  <div className="space-y-3 text-center">
                    <div className="mx-auto max-w-md space-y-1">
                      <div className="flex justify-between text-xs text-tinta-suave">
                        <span>Textura cremosa del mascarpone</span>
                        <span className="font-semibold text-vino">{bakeryProgress.tiramisuCreamMixed}%</span>
                      </div>
                      <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#f5dfc1] to-[#d9b06b] transition-all duration-75"
                          style={{ width: `${bakeryProgress.tiramisuCreamMixed}%` }}
                        />
                      </div>
                    </div>

                    {bakeryProgress.tiramisuCreamMixed < 100 ? (
                      <button
                        type="button"
                        onPointerDown={() => setActiveMixing(true)}
                        onPointerUp={() => setActiveMixing(false)}
                        onPointerLeave={() => setActiveMixing(false)}
                        onPointerCancel={() => setActiveMixing(false)}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault()
                            setActiveMixing(true)
                          }
                        }}
                        onKeyUp={() => setActiveMixing(false)}
                        className="btn-artisan-wine inline-flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                      >
                        <span>MANTÉN PRESIONADO PARA BATIR</span>
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <p className="font-letter text-lg text-vino">
                          {DAY_16_MASTER_TEXT.tiramisu.b1Done}
                        </p>
                        <button
                          type="button"
                          onClick={() => patchState({ tiramisuStage: 'B2_BIZCOCHOS' })}
                          className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco"
                        >
                          <Coffee className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                          <span>Remojar los bizcochos</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {bakeryProgress.tiramisuStage === 'B2_BIZCOCHOS' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta B · Tiramisú · Paso 2 de 4 ({bakeryProgress.tiramisuDippedCount}/3 bizcochos listos)
                </span>
                <p className="text-sm text-tinta-suave">
                  Mantén sumergido el bizcocho en el café un instante (entre 32% y 90%) y suéltalo para pasarlo al recipiente sin que se empape de más:
                </p>

                <div className="mx-auto max-w-md space-y-1">
                  <div className="flex justify-between text-xs text-tinta-suave">
                    <span>Absorción de café</span>
                    <span className="font-semibold text-vino">{dippingProgress}%</span>
                  </div>
                  <div className="relative h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                    <div className="absolute inset-y-0 bg-dorado/30" style={{ left: '32%', width: '58%' }} />
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#d7af7a] to-[#5a3121] transition-all duration-75"
                      style={{ width: `${dippingProgress}%` }}
                    />
                  </div>
                </div>

                {dipErrorMsg && <p className="text-xs font-medium text-vino">{dipErrorMsg}</p>}

                <button
                  type="button"
                  onPointerDown={() => {
                    setDipErrorMsg(null)
                    soundEngine.playSoftTap()
                    setActiveDipping(true)
                  }}
                  onPointerUp={handleReleaseDip}
                  onPointerLeave={handleReleaseDip}
                  onPointerCancel={handleReleaseDip}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault()
                      setActiveDipping(true)
                    }
                  }}
                  onKeyUp={handleReleaseDip}
                  className="btn-artisan-wine inline-flex min-h-12 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/75 px-7 py-3 text-sm font-semibold text-blanco shadow-md"
                >
                  <Coffee className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>SUMERGIR BIZCOCHO {bakeryProgress.tiramisuDippedCount + 1} EN CAFÉ</span>
                </button>
              </div>
            )}

            {bakeryProgress.tiramisuStage === 'B3_CAPAS' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta B · Tiramisú · Paso 3 de 4 (Construir las capas)
                </span>
                <p className="text-sm text-tinta-suave">
                  Arma el tiramisú siguiendo el orden exacto de las cuatro capas ({bakeryProgress.tiramisuBuiltLayers}/4):
                </p>

                <div className="mx-auto grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    [1, '1. Primera capa de bizcochos'],
                    [2, '2. Primera capa de crema'],
                    [3, '3. Segunda capa de bizcochos'],
                    [4, '4. Segunda capa de crema'],
                  ].map(([num, label]) => {
                    const done = bakeryProgress.tiramisuBuiltLayers >= Number(num)
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={done}
                        onClick={() => handleBuildTiramisuLayer(Number(num))}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all ${
                          done
                            ? 'border-pino/40 bg-pino/10 text-pino'
                            : 'border-dorado/60 bg-blanco text-tinta hover:border-vino'
                        }`}
                      >
                        <span>{label}</span>
                        {done && <Check className="h-4 w-4 text-pino" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {bakeryProgress.tiramisuStage === 'B4_CACAO' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta B · Tiramisú · Paso 4 de 4 (Decorar con cacao)
                </span>
                <div className="mx-auto max-w-md space-y-1">
                  <div className="flex justify-between text-xs text-tinta-suave">
                    <span>Cobertura de cacao fino</span>
                    <span className="font-semibold text-vino">{bakeryProgress.tiramisuCocoaCoverage}%</span>
                  </div>
                  <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#b57b5b] to-[#562d1e] transition-all duration-75"
                      style={{ width: `${bakeryProgress.tiramisuCocoaCoverage}%` }}
                    />
                  </div>
                </div>

                {bakeryProgress.tiramisuCocoaCoverage < 100 ? (
                  <button
                    type="button"
                    onPointerDown={() => setSiftingCocoa(true)}
                    onPointerUp={() => setSiftingCocoa(false)}
                    onPointerLeave={() => setSiftingCocoa(false)}
                    onPointerCancel={() => setSiftingCocoa(false)}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault()
                        setSiftingCocoa(true)
                      }
                    }}
                    onKeyUp={() => setSiftingCocoa(false)}
                    className="btn-artisan-wine inline-flex min-h-12 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/75 px-7 py-3 text-sm font-semibold text-blanco shadow-md"
                  >
                    <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                    <span>TAMIZAR CACAO SOBRE EL POSTRE</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="font-letter text-xl text-vino">
                      {DAY_16_MASTER_TEXT.tiramisu.b4Done}
                    </p>
                    <button
                      type="button"
                      onClick={() => patchState({ fsmState: 'PRESENTACION_POSTRE' })}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <span>{DAY_16_MASTER_TEXT.tiramisu.presentButton}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.section>
        )}

        {/* --- RECETA C: TORTA DE LIMÓN --- */}
        {fsmState === 'RECETA_TORTA_LIMON' && (
          <motion.section
            key={`lemon-${bakeryProgress.lemonStage}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-card space-y-4 rounded-2xl border border-dorado/65 p-5 sm:p-6"
          >
            {bakeryProgress.lemonStage === 'C1_MASA' && (
              <div className="space-y-4">
                <div className="text-center">
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                    Receta C · Torta de limón · Paso 1 de 5 (Preparar la masa)
                  </span>
                  <p className="font-letter mt-1 text-xl text-tinta">
                    {DAY_16_MASTER_TEXT.lemonCake.c1Text}
                  </p>
                  <p className="mt-1 text-xs text-tinta-suave">
                    Incorpora los 7 ingredientes al recipiente ({bakeryProgress.lemonBatterIngredients.length}/7):
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LEMON_BATTER_INGREDIENTS.map((ing) => {
                    const added = bakeryProgress.lemonBatterIngredients.includes(ing.id)
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        disabled={added}
                        onClick={() => handleDropIngredient(ing.id)}
                        className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                          added
                            ? 'border-pino/40 bg-pino/10 text-pino'
                            : 'border-dorado/55 bg-blanco text-tinta hover:border-vino'
                        }`}
                      >
                        <span className="truncate">{ing.name}</span>
                        {added && <Check className="h-3.5 w-3.5 shrink-0 text-pino" />}
                      </button>
                    )
                  })}
                </div>

                {bakeryProgress.lemonBatterIngredients.length >= LEMON_BATTER_INGREDIENTS.length && (
                  <div className="space-y-3 text-center">
                    <div className="mx-auto max-w-md space-y-1">
                      <div className="flex justify-between text-xs text-tinta-suave">
                        <span>Mezcla suave de limón</span>
                        <span className="font-semibold text-vino">{bakeryProgress.lemonBatterMixed}%</span>
                      </div>
                      <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#f3e59f] to-[#d9be48] transition-all duration-75"
                          style={{ width: `${bakeryProgress.lemonBatterMixed}%` }}
                        />
                      </div>
                    </div>

                    {bakeryProgress.lemonBatterMixed < 100 ? (
                      <button
                        type="button"
                        onPointerDown={() => setActiveMixing(true)}
                        onPointerUp={() => setActiveMixing(false)}
                        onPointerLeave={() => setActiveMixing(false)}
                        onPointerCancel={() => setActiveMixing(false)}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault()
                            setActiveMixing(true)
                          }
                        }}
                        onKeyUp={() => setActiveMixing(false)}
                        className="btn-artisan-wine inline-flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco"
                      >
                        <span>MANTÉN PRESIONADO PARA MEZCLAR</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => patchState({ lemonStage: 'C2_MOLDE' })}
                        className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco"
                      >
                        <span>Llevar la mezcla al molde</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {bakeryProgress.lemonStage === 'C2_MOLDE' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta C · Torta de limón · Paso 2 de 5
                </span>
                <p className="text-sm text-tinta-suave">
                  Vierte la masa de limón en el molde redondo para llevarla al horno:
                </p>
                <button
                  type="button"
                  disabled={pouringMold}
                  onClick={handlePourLemonIntoMold}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco disabled:opacity-60"
                >
                  <span>{pouringMold ? 'Vertiendo la mezcla en el molde...' : 'Verter masa en el molde'}</span>
                </button>
              </div>
            )}

            {bakeryProgress.lemonStage === 'C3_HORNEAR' && (
              <div className="space-y-4 text-center">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                  Receta C · Torta de limón · Paso 3 de 5 (Horneando)
                </span>
                <div className="mx-auto max-w-md space-y-1">
                  <div className="flex justify-between text-xs text-tinta-suave">
                    <span>{bakeryProgress.lemonBaked >= 100 ? '¡Torta doradita y lista!' : 'Horneando en el horno cálido...'}</span>
                    <span className="font-semibold text-vino">{bakeryProgress.lemonBaked}%</span>
                  </div>
                  <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f3b673] to-[#d97b45] transition-all duration-75"
                      style={{ width: `${bakeryProgress.lemonBaked}%` }}
                    />
                  </div>
                </div>
                {bakeryProgress.lemonBaked >= 100 && (
                  <button
                    type="button"
                    onClick={() => patchState({ lemonStage: 'C4_COBERTURA' })}
                    className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco"
                  >
                    <span>Preparar cobertura de limón ✨</span>
                  </button>
                )}
              </div>
            )}

            {bakeryProgress.lemonStage === 'C4_COBERTURA' && (
              <div className="space-y-4">
                <div className="text-center">
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                    Receta C · Torta de limón · Paso 4 de 5 (Preparar cobertura)
                  </span>
                  <p className="mt-1 text-xs text-tinta-suave">
                    Mezcla limón, crema y azúcar ({bakeryProgress.lemonFrostingIngredients.length}/3) para cubrir la torta:
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {LEMON_FROSTING_INGREDIENTS.map((ing) => {
                    const added = bakeryProgress.lemonFrostingIngredients.includes(ing.id)
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        disabled={added}
                        onClick={() => handleDropIngredient(ing.id)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          added ? 'border-pino/40 bg-pino/10 text-pino' : 'border-dorado/60 bg-blanco text-tinta hover:border-vino'
                        }`}
                      >
                        <span>{ing.name}</span>
                        {added && <Check className="h-3.5 w-3.5 text-pino" />}
                      </button>
                    )
                  })}
                </div>

                {bakeryProgress.lemonFrostingIngredients.length >= 3 && (
                  <div className="space-y-3 text-center">
                    <div className="mx-auto max-w-md space-y-1">
                      <div className="flex justify-between text-xs text-tinta-suave">
                        <span>Cobertura suave de limón</span>
                        <span className="font-semibold text-vino">{bakeryProgress.lemonFrostingMixed}%</span>
                      </div>
                      <div className="h-3.5 overflow-hidden rounded-full border border-dorado/65 bg-crema">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#fcf6c5] to-[#e7d66b] transition-all duration-75"
                          style={{ width: `${bakeryProgress.lemonFrostingMixed}%` }}
                        />
                      </div>
                    </div>

                    {bakeryProgress.lemonFrostingMixed < 100 ? (
                      <button
                        type="button"
                        onPointerDown={() => setActiveMixing(true)}
                        onPointerUp={() => setActiveMixing(false)}
                        onPointerLeave={() => setActiveMixing(false)}
                        onPointerCancel={() => setActiveMixing(false)}
                        className="btn-artisan-wine inline-flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco"
                      >
                        <span>BATIR COBERTURA DE LIMÓN</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={pouringGlaze}
                        onClick={handleGlazeLemonCake}
                        className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco"
                      >
                        <span>{pouringGlaze ? 'Cubriendo la torta...' : 'Bañar la torta con la cobertura'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {bakeryProgress.lemonStage === 'C5_DECORAR' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-vino uppercase">
                      Receta C · Torta de limón · Paso 5 de 5 (Decorar)
                    </span>
                    <p className="text-xs text-tinta-suave">
                      Selecciona un detalle y toca la superficie 3D de la torta para colocarlo.
                    </p>
                  </div>
                  <span className="rounded-full border border-dorado/65 bg-crema px-3 py-1 text-xs font-semibold text-vino">
                    {bakeryProgress.lemonDecor.length} detalles colocados
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LEMON_DECOR_OPTIONS.map((opt) => {
                    const active = activeDecorKind === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setActiveDecorKind(opt.id)}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          active
                            ? 'border-vino bg-rosa-suave/70 text-vino ring-2 ring-dorado/55'
                            : 'border-dorado/50 bg-blanco text-tinta'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-dorado/60"
                          style={{ backgroundColor: opt.color }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dorado/35 pt-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleQuickAddLemonDecor}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 bg-crema px-4 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave/60"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-dorado-dark" />
                      <span>Colocar toque en la torta</span>
                    </button>
                    <button
                      type="button"
                      disabled={bakeryProgress.lemonDecor.length === 0}
                      onClick={handleUndoLemonDecor}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-tinta-suave disabled:opacity-45"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      <span>Deshacer</span>
                    </button>
                  </div>

                  {bakeryProgress.lemonDecor.length >= 1 && (
                    <div className="w-full pt-2 text-center">
                      <p className="font-letter text-lg text-vino">
                        {DAY_16_MASTER_TEXT.lemonCake.c5Done}
                      </p>
                      <button
                        type="button"
                        onClick={() => patchState({ fsmState: 'PRESENTACION_POSTRE' })}
                        className="btn-artisan-wine mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                      >
                        <span>{DAY_16_MASTER_TEXT.lemonCake.presentButton}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* --- PRESENTACIÓN DEL POSTRE --- */}
        {fsmState === 'PRESENTACION_POSTRE' && (
          <motion.section
            key="d16-presentacion"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/85 bg-gradient-to-b from-[#FFFDF9] via-[#FDF3EC] to-[#F9E6EA] px-5 py-6 text-center shadow-md sm:px-8"
          >
            <div className="mx-auto max-w-md rounded-2xl border-2 border-dorado bg-gradient-to-r from-[#f8e7c1] via-[#fff6de] to-[#f3dcab] px-5 py-4 shadow-sm">
              <div className="flex items-center justify-center gap-1.5 text-vino">
                <Award className="h-5 w-5 text-dorado-dark" aria-hidden="true" />
                <span className="font-display text-base font-bold tracking-wide sm:text-lg">
                  {DAY_16_MASTER_TEXT.presentationTitle}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-tinta-suave">
                {DAY_16_MASTER_TEXT.presentationSubtitle}
              </p>
              {activeDessertMeta && (
                <p className="mt-2 inline-block rounded-full bg-vino/10 px-3 py-0.5 text-xs font-semibold text-vino">
                  Postre preparado: {activeDessertMeta.name}
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSoftTap()
                  patchState({ fsmState: 'TRANSICION_MESA' })
                }}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/80 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>Acercarnos a nuestra mesa ❤️</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* --- TRANSICIÓN MESA PARA DOS --- */}
        {fsmState === 'TRANSICION_MESA' && (
          <motion.section
            key="d16-mesa"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/75 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_16_MASTER_TEXT.tableTransitionText}
            </p>
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  patchState({ fsmState: 'CARTA_FINAL', letterRead: true })
                }}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>Leer mi carta ❤️</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* --- CARTA ROMÁNTICA FINAL --- */}
        {fsmState === 'CARTA_FINAL' && (
          <motion.article
            key="d16-carta-final"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/80 px-5 py-6 shadow-md sm:px-9 sm:py-8"
          >
            <div className="border-b border-dorado/40 pb-4 text-center">
              <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                Una receta contigo sabe mejor
              </span>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino sm:text-[26px]">
                Para ti, mi chef favorita ♡
              </h3>
            </div>

            <div className="mx-auto mt-5 max-w-2xl space-y-4">
              {DAY_16_MASTER_TEXT.finalLetterParagraphs.map((para, i) => (
                <p
                  key={i}
                  className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]"
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSoftTap()
                  patchState({ fsmState: 'INVITACION' })
                }}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <span>Descubrir nuestra invitación 🍰</span>
              </button>
            </div>
          </motion.article>
        )}

        {/* --- INVITACIÓN FINAL --- */}
        {fsmState === 'INVITACION' && (
          <motion.section
            key="d16-invitacion"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="paper-artisan space-y-5 rounded-2xl border border-dorado/85 px-5 py-6 text-center shadow-md sm:px-8"
          >
            <div className="mx-auto max-w-lg rounded-2xl border border-dorado/75 bg-gradient-to-r from-rosa-suave/70 via-crema to-rosa-suave/70 px-5 py-5 shadow-xs">
              <span className="text-[11px] font-bold tracking-[0.18em] text-vino uppercase">
                {DAY_16_MASTER_TEXT.inviteTitle}
              </span>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-vino">
                {DAY_16_MASTER_TEXT.inviteText}
              </h3>
              <p className="font-letter mt-1.5 text-lg text-tinta-suave italic">
                {DAY_16_MASTER_TEXT.inviteSubtext}
              </p>
              {activeDessertMeta && (
                <p className="mt-3 text-xs font-medium text-vino">
                  Tu creación en la mesa: <strong>{activeDessertMeta.name}</strong>
                </p>
              )}
            </div>

            <p className="font-letter mx-auto max-w-2xl text-xl text-tinta sm:text-2xl">
              {DAY_16_MASTER_TEXT.closingQuote}
            </p>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSaveOurRecipe}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
              >
                <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>{DAY_16_MASTER_TEXT.saveButton}</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* --- NUESTRO RECETARIO & COMPLETADO --- */}
        {(fsmState === 'RECETARIO' || fsmState === 'COMPLETADO') && (
          <motion.section
            key="d16-recetario"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="paper-artisan space-y-5 rounded-2xl border border-dorado/80 px-5 py-6 shadow-md sm:px-8"
          >
            <div className="text-center">
              <h3 className="font-display text-2xl font-semibold text-vino">
                Nuestro recetario ❤️
              </h3>
              <p className="font-letter mt-1 text-lg text-tinta-suave italic">
                {DAY_16_MASTER_TEXT.closingQuote}
              </p>
            </div>

            {bakeryProgress.recetario.length === 0 ? (
              <div className="rounded-xl border border-dashed border-dorado/65 bg-blanco/80 p-5 text-center text-sm text-tinta-suave">
                Aún no hay recetas guardadas en nuestro recetario.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {bakeryProgress.recetario.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-dorado/65 bg-blanco/95 p-4 text-left shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold tracking-[0.16em] text-vino uppercase">
                        Creación #{idx + 1} · {entry.savedAt}
                      </span>
                      <span className="rounded-full bg-rosa-suave px-2.5 py-0.5 text-[10px] font-semibold text-vino">
                        Completado ♡
                      </span>
                    </div>
                    <h4 className="font-display mt-1 text-lg font-semibold text-vino">
                      {entry.dessertName}
                    </h4>
                    <p className="mt-1 text-xs text-tinta-suave">{entry.processSummary}</p>
                    <p className="mt-1 text-xs text-tinta-suave">
                      <strong className="text-tinta">Decoración:</strong> {entry.decorationsSummary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {entry.ingredients.map((ingName) => (
                        <span
                          key={ingName}
                          className="rounded-full bg-crema px-2 py-0.5 text-[10px] text-tinta-suave"
                        >
                          {ingName}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Replay another recipe cleanly WITHOUT overwriting saved recetario */}
            <div className="flex flex-col items-center gap-3 pt-1">
              {!confirmResetOpen ? (
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (bakeryProgress.recetario.length > 0) {
                        setConfirmResetOpen(true)
                      } else {
                        handleStartAnotherRecipe()
                      }
                    }}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 bg-blanco px-5 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave/55"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Preparar otra receta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => patchState({ fsmState: 'CARTA_FINAL' })}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-crema px-5 py-2 text-xs font-medium text-vino hover:bg-rosa-suave/50"
                  >
                    <span>Volver a leer mi carta</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-dorado/70 bg-crema px-4 py-3 text-center">
                  <p className="text-xs font-medium text-tinta">
                    Tu creación anterior se conservará guardada en "Nuestro recetario ❤️". ¿Quieres empezar otro postre en la vitrina?
                  </p>
                  <div className="mt-2.5 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleStartAnotherRecipe}
                      className="btn-artisan-wine cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-blanco"
                    >
                      Sí, elegir otro postre
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="cursor-pointer rounded-full border border-dorado/65 bg-blanco px-4 py-1.5 text-xs font-medium text-tinta-suave"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>

            <CelebrationBanner
              day={16}
              message={DAY_16_MASTER_TEXT.closingQuote}
              onReturn={onReturn}
            />
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
