import { useCallback, useEffect, useState } from 'react'
import type {
  CakeFrostingId,
  CakeShapeId,
  Day16FSMState,
  PlacedCakeTopping,
} from '../data/day16Bakery'
import type { Day15FSMState } from '../data/day15Letters'
import type { SavedPrize } from '../data/gifts'
import { notifyDanielGiftCompleted } from '../utils/notifyDaniel'

const STORAGE_KEY = 'diciembre_gabi_progress_v1'

export interface Day7VelitasProgress {
  firstLanternReleased: boolean
  discoveredIds: number[]
  heartCompleted: boolean
  gabyCompleted: boolean
  letterOpened: boolean
}

export interface Day8BirthdayProgress {
  animationWatched: boolean
  watched21: boolean
  letterOpened: boolean
  closingReached: boolean
}

export interface Day9MuseumProgress {
  started: boolean
  visitedStationIds: number[]
  finaleOpened: boolean
}

export interface Day10DestinationsProgress {
  started: boolean
  exploredIds: number[]
  medellinItems: string[]
  glampingLightsOn: boolean
  glampingConstellation: string | null
  jacuzziMood: 'sunset' | 'night' | 'stars'
  beachTime: 'morning' | 'sunset' | 'night'
  churchWeddingStage: boolean
  finaleOpened: boolean
}

export interface Day11TreasureProgress {
  fsmState: string
  started: boolean
  solvedStep: number
  jacketInteracted: boolean
  keyObtained: boolean
  discoveredFlowers: string[]
  boxInspected: boolean
  boxSolved: boolean
  connectedStarIndices: number[]
  connectedStarCount: number
  chestOpened: boolean
  finaleOpened: boolean
}

export interface Day12UniverseProgress {
  started: boolean
  exploredPlanetIds: number[]
  connectedStarIndices: number[]
  constellationDone: boolean
  wishMade: boolean
  letterOpened: boolean
}

export const DAY13_CROSSWORD_REVISION = 3

export interface Day13CrosswordProgress {
  revision?: number
  started: boolean
  gridLetters: Record<string, string>
  solvedClueIds: number[]
  finaleOpened: boolean
}

export interface Day14ShoppingItem {
  id: string
  text: string
}

export interface Day14DreamDateProgress {
  chaseStarted: boolean
  attempts: number
  caught: boolean
  opened: boolean
  shoppingList: Day14ShoppingItem[]
  finaleSaved: boolean
}

export interface Day15LettersProgress {
  fsmState: Day15FSMState
  started: boolean
  mailboxOpened: boolean
  discoveredLetterIds: number[]
  allSixSaved: boolean
}

export interface Day16BakeryProgress {
  fsmState: Day16FSMState
  started: boolean
  selectedIngredientIds: string[]
  mixProgress: number
  selectedShape: CakeShapeId | null
  baked: boolean
  frosting: CakeFrostingId
  placedToppings: PlacedCakeTopping[]
  recipeSaved: boolean
}

export interface AdventProgressState {
  completedDays: number[]
  prizes: SavedPrize[]
  day4SixHearts: number[]
  day6HeardIds: number[]
  day7Prize: string | null
  day7Velitas: Day7VelitasProgress
  day8Birthday: Day8BirthdayProgress
  day9Museum: Day9MuseumProgress
  day10Destinations: Day10DestinationsProgress
  day11Treasure: Day11TreasureProgress
  day12Universe: Day12UniverseProgress
  day13Crossword: Day13CrosswordProgress
  day14DreamDate: Day14DreamDateProgress
  day15Letters: Day15LettersProgress
  day16Bakery: Day16BakeryProgress
  day12BoxId: string | null
  day20Answers: Record<number, string>
  day13Solved: boolean
  muted: boolean
  animationsPaused: boolean
}

const DEFAULT_DAY7_VELITAS: Day7VelitasProgress = {
  firstLanternReleased: false,
  discoveredIds: [],
  heartCompleted: false,
  gabyCompleted: false,
  letterOpened: false,
}

const DEFAULT_DAY8_BIRTHDAY: Day8BirthdayProgress = {
  animationWatched: false,
  watched21: false,
  letterOpened: false,
  closingReached: false,
}

const DEFAULT_DAY9_MUSEUM: Day9MuseumProgress = {
  started: false,
  visitedStationIds: [],
  finaleOpened: false,
}

const DEFAULT_DAY10_DESTINATIONS: Day10DestinationsProgress = {
  started: false,
  exploredIds: [],
  medellinItems: [],
  glampingLightsOn: false,
  glampingConstellation: null,
  jacuzziMood: 'sunset',
  beachTime: 'sunset',
  churchWeddingStage: false,
  finaleOpened: false,
}

const DEFAULT_DAY11_TREASURE: Day11TreasureProgress = {
  fsmState: 'INTRO',
  started: false,
  solvedStep: 0,
  jacketInteracted: false,
  keyObtained: false,
  discoveredFlowers: [],
  boxInspected: false,
  boxSolved: false,
  connectedStarIndices: [],
  connectedStarCount: 0,
  chestOpened: false,
  finaleOpened: false,
}

const DEFAULT_DAY12_UNIVERSE: Day12UniverseProgress = {
  started: false,
  exploredPlanetIds: [],
  connectedStarIndices: [],
  constellationDone: false,
  wishMade: false,
  letterOpened: false,
}

const DEFAULT_DAY13_CROSSWORD: Day13CrosswordProgress = {
  revision: DAY13_CROSSWORD_REVISION,
  started: false,
  gridLetters: {},
  solvedClueIds: [],
  finaleOpened: false,
}

const DEFAULT_DAY14_DREAM_DATE: Day14DreamDateProgress = {
  chaseStarted: false,
  attempts: 0,
  caught: false,
  opened: false,
  shoppingList: [],
  finaleSaved: false,
}

const DEFAULT_DAY15_LETTERS: Day15LettersProgress = {
  fsmState: 'INTRO',
  started: false,
  mailboxOpened: false,
  discoveredLetterIds: [],
  allSixSaved: false,
}

const DEFAULT_DAY16_BAKERY: Day16BakeryProgress = {
  fsmState: 'INTRO',
  started: false,
  selectedIngredientIds: [],
  mixProgress: 0,
  selectedShape: null,
  baked: false,
  frosting: 'crema_rosa',
  placedToppings: [],
  recipeSaved: false,
}

const DEFAULT_STATE: AdventProgressState = {
  completedDays: [],
  prizes: [],
  day4SixHearts: [],
  day6HeardIds: [],
  day7Prize: null,
  day7Velitas: DEFAULT_DAY7_VELITAS,
  day8Birthday: DEFAULT_DAY8_BIRTHDAY,
  day9Museum: DEFAULT_DAY9_MUSEUM,
  day10Destinations: DEFAULT_DAY10_DESTINATIONS,
  day11Treasure: DEFAULT_DAY11_TREASURE,
  day12Universe: DEFAULT_DAY12_UNIVERSE,
  day13Crossword: DEFAULT_DAY13_CROSSWORD,
  day14DreamDate: DEFAULT_DAY14_DREAM_DATE,
  day15Letters: DEFAULT_DAY15_LETTERS,
  day16Bakery: DEFAULT_DAY16_BAKERY,
  day12BoxId: null,
  day20Answers: {},
  day13Solved: false,
  muted: false,
  animationsPaused: false,
}

function loadInitialState(): AdventProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<AdventProgressState>
    const parsedVelitas = parsed.day7Velitas as Partial<Day7VelitasProgress> | undefined
    const parsedBirthday = parsed.day8Birthday as Partial<Day8BirthdayProgress> | undefined
    const parsedMuseum = parsed.day9Museum as Partial<Day9MuseumProgress> | undefined
    const parsedDest = parsed.day10Destinations as Partial<Day10DestinationsProgress> | undefined
    const parsedTreasure = parsed.day11Treasure as Partial<Day11TreasureProgress> | undefined
    const parsedUniverse = parsed.day12Universe as Partial<Day12UniverseProgress> | undefined
    const parsedCrossword = parsed.day13Crossword as Partial<Day13CrosswordProgress> | undefined
    const validDay13Revision = parsedCrossword?.revision === DAY13_CROSSWORD_REVISION
    const parsedDay14 = parsed.day14DreamDate as Partial<Day14DreamDateProgress> | undefined
    const parsedDay15 = parsed.day15Letters as Partial<Day15LettersProgress> | undefined
    const parsedDay16 = parsed.day16Bakery as Partial<Day16BakeryProgress> | undefined
    const rawCompletedDays = Array.isArray(parsed.completedDays) ? parsed.completedDays : []
    return {
      completedDays: validDay13Revision ? rawCompletedDays : rawCompletedDays.filter((d) => d !== 13),
      prizes: Array.isArray(parsed.prizes) ? parsed.prizes : [],
      day4SixHearts: Array.isArray(parsed.day4SixHearts) ? parsed.day4SixHearts : [],
      day6HeardIds: Array.isArray(parsed.day6HeardIds) ? parsed.day6HeardIds : [],
      day7Prize: typeof parsed.day7Prize === 'string' ? parsed.day7Prize : null,
      day7Velitas: {
        firstLanternReleased: Boolean(parsedVelitas?.firstLanternReleased),
        discoveredIds: Array.isArray(parsedVelitas?.discoveredIds)
          ? parsedVelitas.discoveredIds.filter((n) => typeof n === 'number')
          : [],
        heartCompleted: Boolean(parsedVelitas?.heartCompleted),
        gabyCompleted: Boolean(parsedVelitas?.gabyCompleted),
        letterOpened: Boolean(parsedVelitas?.letterOpened),
      },
      day8Birthday: {
        animationWatched: Boolean(parsedBirthday?.animationWatched),
        watched21: Boolean(parsedBirthday?.watched21),
        letterOpened: Boolean(parsedBirthday?.letterOpened),
        closingReached: Boolean(parsedBirthday?.closingReached),
      },
      day9Museum: {
        started: Boolean(parsedMuseum?.started),
        visitedStationIds: Array.isArray(parsedMuseum?.visitedStationIds)
          ? parsedMuseum.visitedStationIds.filter((n) => typeof n === 'number')
          : [],
        finaleOpened: Boolean(parsedMuseum?.finaleOpened),
      },
      day10Destinations: {
        started: Boolean(parsedDest?.started),
        exploredIds: Array.isArray(parsedDest?.exploredIds)
          ? parsedDest.exploredIds.filter((n) => typeof n === 'number')
          : [],
        medellinItems: Array.isArray(parsedDest?.medellinItems)
          ? parsedDest.medellinItems.filter((s) => typeof s === 'string')
          : [],
        glampingLightsOn: Boolean(parsedDest?.glampingLightsOn),
        glampingConstellation:
          typeof parsedDest?.glampingConstellation === 'string' ? parsedDest.glampingConstellation : null,
        jacuzziMood:
          parsedDest?.jacuzziMood === 'night' || parsedDest?.jacuzziMood === 'stars'
            ? parsedDest.jacuzziMood
            : 'sunset',
        beachTime:
          parsedDest?.beachTime === 'morning' || parsedDest?.beachTime === 'night'
            ? parsedDest.beachTime
            : 'sunset',
        churchWeddingStage: Boolean(parsedDest?.churchWeddingStage),
        finaleOpened: Boolean(parsedDest?.finaleOpened),
      },
      day11Treasure: {
        fsmState: typeof parsedTreasure?.fsmState === 'string' ? parsedTreasure.fsmState : 'INTRO',
        started: Boolean(parsedTreasure?.started),
        solvedStep: typeof parsedTreasure?.solvedStep === 'number' ? parsedTreasure.solvedStep : 0,
        jacketInteracted: Boolean(parsedTreasure?.jacketInteracted),
        keyObtained: Boolean(parsedTreasure?.keyObtained),
        discoveredFlowers: Array.isArray(parsedTreasure?.discoveredFlowers)
          ? parsedTreasure.discoveredFlowers.filter((s) => typeof s === 'string')
          : [],
        boxInspected: Boolean(parsedTreasure?.boxInspected),
        boxSolved: Boolean(parsedTreasure?.boxSolved),
        connectedStarIndices: Array.isArray(parsedTreasure?.connectedStarIndices)
          ? parsedTreasure.connectedStarIndices.filter((n) => typeof n === 'number')
          : [],
        connectedStarCount:
          typeof parsedTreasure?.connectedStarCount === 'number' ? parsedTreasure.connectedStarCount : 0,
        chestOpened: Boolean(parsedTreasure?.chestOpened),
        finaleOpened: Boolean(parsedTreasure?.finaleOpened),
      },
      day12Universe: {
        started: Boolean(parsedUniverse?.started),
        exploredPlanetIds: Array.isArray(parsedUniverse?.exploredPlanetIds)
          ? parsedUniverse.exploredPlanetIds.filter((n) => typeof n === 'number')
          : [],
        connectedStarIndices: Array.isArray(parsedUniverse?.connectedStarIndices)
          ? parsedUniverse.connectedStarIndices.filter((n) => typeof n === 'number')
          : [],
        constellationDone: Boolean(parsedUniverse?.constellationDone),
        wishMade: Boolean(parsedUniverse?.wishMade),
        letterOpened: Boolean(parsedUniverse?.letterOpened),
      },
      day13Crossword: validDay13Revision
        ? {
            revision: DAY13_CROSSWORD_REVISION,
            started: Boolean(parsedCrossword?.started),
            gridLetters:
              parsedCrossword?.gridLetters && typeof parsedCrossword.gridLetters === 'object'
                ? Object.fromEntries(
                    Object.entries(parsedCrossword.gridLetters).filter(
                      ([k, v]) => typeof k === 'string' && typeof v === 'string',
                    ),
                  )
                : {},
            solvedClueIds: Array.isArray(parsedCrossword?.solvedClueIds)
              ? parsedCrossword.solvedClueIds.filter((n) => typeof n === 'number')
              : [],
            finaleOpened: Boolean(parsedCrossword?.finaleOpened),
          }
        : DEFAULT_DAY13_CROSSWORD,
      day14DreamDate: {
        chaseStarted: Boolean(parsedDay14?.chaseStarted),
        attempts: typeof parsedDay14?.attempts === 'number' ? parsedDay14.attempts : 0,
        caught: Boolean(parsedDay14?.caught),
        opened: Boolean(parsedDay14?.opened),
        shoppingList: Array.isArray(parsedDay14?.shoppingList)
          ? parsedDay14.shoppingList.filter(
              (item): item is Day14ShoppingItem =>
                Boolean(item) && typeof item.id === 'string' && typeof item.text === 'string',
            )
          : [],
        finaleSaved: Boolean(parsedDay14?.finaleSaved),
      },
      day15Letters: {
        fsmState: typeof parsedDay15?.fsmState === 'string' ? (parsedDay15.fsmState as Day15FSMState) : 'INTRO',
        started: Boolean(parsedDay15?.started),
        mailboxOpened: Boolean(parsedDay15?.mailboxOpened),
        discoveredLetterIds: Array.isArray(parsedDay15?.discoveredLetterIds)
          ? parsedDay15.discoveredLetterIds.filter((n) => typeof n === 'number' && n >= 1 && n <= 6)
          : [],
        allSixSaved: Boolean(parsedDay15?.allSixSaved),
      },
      day16Bakery: {
        fsmState: typeof parsedDay16?.fsmState === 'string' ? (parsedDay16.fsmState as Day16FSMState) : 'INTRO',
        started: Boolean(parsedDay16?.started),
        selectedIngredientIds: Array.isArray(parsedDay16?.selectedIngredientIds)
          ? parsedDay16.selectedIngredientIds.filter((s) => typeof s === 'string')
          : [],
        mixProgress: typeof parsedDay16?.mixProgress === 'number' ? parsedDay16.mixProgress : 0,
        selectedShape:
          parsedDay16?.selectedShape === 'corazon' ||
          parsedDay16?.selectedShape === 'redondo' ||
          parsedDay16?.selectedShape === 'cuadrado'
            ? parsedDay16.selectedShape
            : null,
        baked: Boolean(parsedDay16?.baked),
        frosting:
          parsedDay16?.frosting === 'crema_blanca' ||
          parsedDay16?.frosting === 'crema_rosa' ||
          parsedDay16?.frosting === 'chocolate_derretido'
            ? parsedDay16.frosting
            : 'crema_rosa',
        placedToppings: Array.isArray(parsedDay16?.placedToppings)
          ? parsedDay16.placedToppings.filter(
              (t): t is PlacedCakeTopping =>
                Boolean(t) &&
                typeof t.id === 'string' &&
                typeof t.kind === 'string' &&
                typeof t.x === 'number' &&
                typeof t.z === 'number',
            )
          : [],
        recipeSaved: Boolean(parsedDay16?.recipeSaved),
      },
      day12BoxId: typeof parsed.day12BoxId === 'string' ? parsed.day12BoxId : null,
      day20Answers:
        parsed.day20Answers && typeof parsed.day20Answers === 'object' ? parsed.day20Answers : {},
      day13Solved: Boolean(parsed.day13Solved),
      muted: Boolean(parsed.muted),
      animationsPaused: Boolean(parsed.animationsPaused),
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function useAdventProgress() {
  const [state, setState] = useState<AdventProgressState>(loadInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state])

  const markDayCompleted = useCallback((day: number) => {
    notifyDanielGiftCompleted(day)
    setState((prev) => {
      if (prev.completedDays.includes(day)) return prev
      return {
        ...prev,
        completedDays: [...prev.completedDays, day].sort((a, b) => a - b),
      }
    })
  }, [])

  const savePrize = useCallback((prize: Omit<SavedPrize, 'claimed' | 'earnedAt'>) => {
    setState((prev) => {
      if (prev.prizes.some((p) => p.id === prize.id)) {
        return prev
      }
      const nextPrize: SavedPrize = {
        ...prize,
        claimed: false,
        earnedAt: new Date().toISOString(),
      }
      return {
        ...prev,
        prizes: [...prev.prizes, nextPrize],
      }
    })
  }, [])

  const togglePrizeClaimed = useCallback((prizeId: string) => {
    setState((prev) => ({
      ...prev,
      prizes: prev.prizes.map((p) => (p.id === prizeId ? { ...p, claimed: !p.claimed } : p)),
    }))
  }, [])

  const discoverDay4Heart = useCallback((heartId: number) => {
    setState((prev) => {
      if (prev.day4SixHearts.includes(heartId)) return prev
      return {
        ...prev,
        day4SixHearts: [...prev.day4SixHearts, heartId].sort((a, b) => a - b),
      }
    })
  }, [])

  const markDay6SongHeard = useCallback((songId: number) => {
    setState((prev) => {
      if (prev.day6HeardIds.includes(songId)) return prev
      return {
        ...prev,
        day6HeardIds: [...prev.day6HeardIds, songId].sort((a, b) => a - b),
      }
    })
  }, [])

  const setDay7Prize = useCallback((prizeText: string) => {
    setState((prev) => {
      if (prev.day7Prize) return prev // Keep original prize when replaying
      return { ...prev, day7Prize: prizeText }
    })
  }, [])

  const updateDay7Velitas = useCallback((patch: Partial<Day7VelitasProgress>) => {
    setState((prev) => ({
      ...prev,
      day7Velitas: {
        ...prev.day7Velitas,
        ...patch,
      },
    }))
  }, [])

  const discoverDay7Lantern = useCallback((lanternId: number) => {
    setState((prev) => {
      if (prev.day7Velitas.discoveredIds.includes(lanternId)) return prev
      return {
        ...prev,
        day7Velitas: {
          ...prev.day7Velitas,
          discoveredIds: [...prev.day7Velitas.discoveredIds, lanternId].sort((a, b) => a - b),
        },
      }
    })
  }, [])

  const updateDay8Birthday = useCallback((patch: Partial<Day8BirthdayProgress>) => {
    setState((prev) => ({
      ...prev,
      day8Birthday: {
        ...prev.day8Birthday,
        ...patch,
      },
    }))
  }, [])

  const updateDay9Museum = useCallback((patch: Partial<Day9MuseumProgress>) => {
    setState((prev) => ({
      ...prev,
      day9Museum: { ...prev.day9Museum, ...patch },
    }))
  }, [])

  const updateDay10Destinations = useCallback((patch: Partial<Day10DestinationsProgress>) => {
    setState((prev) => ({
      ...prev,
      day10Destinations: { ...prev.day10Destinations, ...patch },
    }))
  }, [])

  const updateDay11Treasure = useCallback((patch: Partial<Day11TreasureProgress>) => {
    setState((prev) => ({
      ...prev,
      day11Treasure: { ...prev.day11Treasure, ...patch },
    }))
  }, [])

  const updateDay12Universe = useCallback((patch: Partial<Day12UniverseProgress>) => {
    setState((prev) => ({
      ...prev,
      day12Universe: { ...prev.day12Universe, ...patch },
    }))
  }, [])

  const updateDay13Crossword = useCallback((patch: Partial<Day13CrosswordProgress>) => {
    setState((prev) => ({
      ...prev,
      day13Crossword: { ...prev.day13Crossword, ...patch },
    }))
  }, [])

  const updateDay14DreamDate = useCallback((patch: Partial<Day14DreamDateProgress>) => {
    setState((prev) => ({
      ...prev,
      day14DreamDate: { ...prev.day14DreamDate, ...patch },
    }))
  }, [])

  const updateDay15Letters = useCallback((patch: Partial<Day15LettersProgress>) => {
    setState((prev) => ({
      ...prev,
      day15Letters: { ...prev.day15Letters, ...patch },
    }))
  }, [])

  const updateDay16Bakery = useCallback((patch: Partial<Day16BakeryProgress>) => {
    setState((prev) => ({
      ...prev,
      day16Bakery: { ...prev.day16Bakery, ...patch },
    }))
  }, [])

  const setDay12BoxId = useCallback((boxId: string) => {
    setState((prev) => {
      if (prev.day12BoxId) return prev // Keep original choice when replaying
      return { ...prev, day12BoxId: boxId }
    })
  }, [])

  const saveDay20Answer = useCallback((questionIdx: number, answer: string) => {
    setState((prev) => ({
      ...prev,
      day20Answers: {
        ...prev.day20Answers,
        [questionIdx]: answer,
      },
    }))
  }, [])

  const setDay13Solved = useCallback(() => {
    setState((prev) => ({ ...prev, day13Solved: true }))
  }, [])

  const toggleMuted = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }))
  }, [])

  const toggleAnimationsPaused = useCallback(() => {
    setState((prev) => ({ ...prev, animationsPaused: !prev.animationsPaused }))
  }, [])

  return {
    ...state,
    markDayCompleted,
    savePrize,
    togglePrizeClaimed,
    discoverDay4Heart,
    markDay6SongHeard,
    setDay7Prize,
    updateDay7Velitas,
    discoverDay7Lantern,
    updateDay8Birthday,
    updateDay9Museum,
    updateDay10Destinations,
    updateDay11Treasure,
    updateDay12Universe,
    updateDay13Crossword,
    updateDay14DreamDate,
    updateDay15Letters,
    updateDay16Bakery,
    setDay12BoxId,
    saveDay20Answer,
    setDay13Solved,
    toggleMuted,
    toggleAnimationsPaused,
  }
}
