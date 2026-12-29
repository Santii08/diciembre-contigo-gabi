import { useCallback, useEffect, useState } from 'react'
import type {
  Day16DessertId,
  Day16FSMState,
  Day16SavedRecipe,
  LemonCakeSubStage,
  PlacedLemonDecor,
  SmoresSubStage,
  TiramisuSubStage,
} from '../data/day16Bakery'
import type { Day15FSMState } from '../data/day15Letters'
import type { SavedPrize } from '../data/gifts'
import {
  clearAllNotificationKeys,
  clearDayNotificationKeys,
  notifyDanielGiftCompleted,
} from '../utils/notifyDaniel'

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

export const DAY16_BAKERY_REVISION = 2

export interface Day16BakeryProgress {
  revision?: number
  fsmState: Day16FSMState
  started: boolean
  selectedDessert: Day16DessertId | null
  // Receta A: S'mores
  smoresStage: SmoresSubStage
  smoresTrayPlaced: string[]
  smoresToastLevel: number
  smoresToastLocked: boolean
  smoresAssembled: boolean
  // Receta B: Tiramisú
  tiramisuStage: TiramisuSubStage
  tiramisuCreamIngredients: string[]
  tiramisuCreamMixed: number
  tiramisuDippedCount: number
  tiramisuBuiltLayers: number
  tiramisuCocoaCoverage: number
  // Receta C: Torta de limón
  lemonStage: LemonCakeSubStage
  lemonBatterIngredients: string[]
  lemonBatterMixed: number
  lemonPoured: boolean
  lemonBaked: number
  lemonFrostingIngredients: string[]
  lemonFrostingMixed: number
  lemonGlazed: boolean
  lemonDecor: PlacedLemonDecor[]
  // Finale & Recetario
  letterRead: boolean
  recetario: Day16SavedRecipe[]
}

export const DAYS_17_24_REVISION = 2

export interface Day17MirrorProgress {
  started: boolean
  discoveredStarIds: number[]
  completed: boolean
}

export interface Day18GardenProgress {
  started: boolean
  plantedIds: number[]
  wateredIds: number[]
  completed: boolean
}

export interface Day19BoutiqueProgress {
  started: boolean
  openedBoxIds: number[]
  completed: boolean
}

export interface Day20SkyProgress {
  started: boolean
  discoveredStarIds: number[]
  completed: boolean
}

export interface Day21BookProgress {
  started: boolean
  bookOpened: boolean
  visitedPageIds: number[]
  currentPage: number
  completed: boolean
}

export const GLOBAL_PROGRESS_REVISION = 3

export interface Day22WorldProgress {
  started: boolean
  visitedDestIds: string[]
  favoriteDestIds: string[]
  completedActivities: string[]
  letterOpened: boolean
  completed: boolean
}

export interface Day23HeartProgress {
  started: boolean
  litIds: number[]
  completed: boolean
}

export interface Day24FinaleProgress {
  started: boolean
  discoveredOrnaments: number[]
  boxOpened: boolean
  letterRevealed: boolean
  finaleCompleted: boolean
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
  day17Mirror: Day17MirrorProgress
  day18Garden: Day18GardenProgress
  day19Boutique: Day19BoutiqueProgress
  day20Sky: Day20SkyProgress
  day21Book: Day21BookProgress
  day22World: Day22WorldProgress
  day23Heart: Day23HeartProgress
  day24Finale: Day24FinaleProgress
  day12BoxId: string | null
  day20Answers: Record<number, string>
  day13Solved: boolean
  days17to24Revision?: number
  globalResetRevision?: number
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

export const DEFAULT_DAY16_BAKERY: Day16BakeryProgress = {
  revision: DAY16_BAKERY_REVISION,
  fsmState: 'INTRO_FACHADA',
  started: false,
  selectedDessert: null,
  smoresStage: 'A1_INGREDIENTES',
  smoresTrayPlaced: [],
  smoresToastLevel: 0,
  smoresToastLocked: false,
  smoresAssembled: false,
  tiramisuStage: 'B1_CREMA',
  tiramisuCreamIngredients: [],
  tiramisuCreamMixed: 0,
  tiramisuDippedCount: 0,
  tiramisuBuiltLayers: 0,
  tiramisuCocoaCoverage: 0,
  lemonStage: 'C1_MASA',
  lemonBatterIngredients: [],
  lemonBatterMixed: 0,
  lemonPoured: false,
  lemonBaked: 0,
  lemonFrostingIngredients: [],
  lemonFrostingMixed: 0,
  lemonGlazed: false,
  lemonDecor: [],
  letterRead: false,
  recetario: [],
}

const DEFAULT_DAY17_MIRROR: Day17MirrorProgress = {
  started: false,
  discoveredStarIds: [],
  completed: false,
}

const DEFAULT_DAY18_GARDEN: Day18GardenProgress = {
  started: false,
  plantedIds: [],
  wateredIds: [],
  completed: false,
}

const DEFAULT_DAY19_BOUTIQUE: Day19BoutiqueProgress = {
  started: false,
  openedBoxIds: [],
  completed: false,
}

const DEFAULT_DAY20_SKY: Day20SkyProgress = {
  started: false,
  discoveredStarIds: [],
  completed: false,
}

const DEFAULT_DAY21_BOOK: Day21BookProgress = {
  started: false,
  bookOpened: false,
  visitedPageIds: [],
  currentPage: 1,
  completed: false,
}

const DEFAULT_DAY22_WORLD: Day22WorldProgress = {
  started: false,
  visitedDestIds: [],
  favoriteDestIds: [],
  completedActivities: [],
  letterOpened: false,
  completed: false,
}

const DEFAULT_DAY23_HEART: Day23HeartProgress = {
  started: false,
  litIds: [],
  completed: false,
}

const DEFAULT_DAY24_FINALE: Day24FinaleProgress = {
  started: false,
  discoveredOrnaments: [],
  boxOpened: false,
  letterRevealed: false,
  finaleCompleted: false,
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
  day17Mirror: DEFAULT_DAY17_MIRROR,
  day18Garden: DEFAULT_DAY18_GARDEN,
  day19Boutique: DEFAULT_DAY19_BOUTIQUE,
  day20Sky: DEFAULT_DAY20_SKY,
  day21Book: DEFAULT_DAY21_BOOK,
  day22World: DEFAULT_DAY22_WORLD,
  day23Heart: DEFAULT_DAY23_HEART,
  day24Finale: DEFAULT_DAY24_FINALE,
  day12BoxId: null,
  day20Answers: {},
  day13Solved: false,
  days17to24Revision: DAYS_17_24_REVISION,
  globalResetRevision: GLOBAL_PROGRESS_REVISION,
  muted: false,
  animationsPaused: false,
}

function loadInitialState(): AdventProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<AdventProgressState>
    if (parsed.globalResetRevision !== GLOBAL_PROGRESS_REVISION) {
      clearAllNotificationKeys()
      return {
        ...DEFAULT_STATE,
        muted: Boolean(parsed.muted),
        animationsPaused: Boolean(parsed.animationsPaused),
      }
    }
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
    const validDay16Revision = parsedDay16?.revision === DAY16_BAKERY_REVISION
    const valid17to24 = parsed.days17to24Revision === DAYS_17_24_REVISION
    const rawCompletedDays = Array.isArray(parsed.completedDays) ? parsed.completedDays : []
    const cleaned13 = validDay13Revision ? rawCompletedDays : rawCompletedDays.filter((d) => d !== 13)
    const cleaned16 = validDay16Revision ? cleaned13 : cleaned13.filter((d) => d !== 16)
    const finalCompleted = valid17to24 ? cleaned16 : cleaned16.filter((d) => d < 17 || d > 24)
    return {
      completedDays: finalCompleted,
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
      day16Bakery: validDay16Revision
        ? {
            revision: DAY16_BAKERY_REVISION,
            fsmState:
              typeof parsedDay16?.fsmState === 'string'
                ? (parsedDay16.fsmState as Day16FSMState)
                : 'INTRO_FACHADA',
            started: Boolean(parsedDay16?.started),
            selectedDessert:
              parsedDay16?.selectedDessert === 'smores' ||
              parsedDay16?.selectedDessert === 'tiramisu' ||
              parsedDay16?.selectedDessert === 'torta_limon'
                ? parsedDay16.selectedDessert
                : null,
            smoresStage: parsedDay16?.smoresStage ?? 'A1_INGREDIENTES',
            smoresTrayPlaced: Array.isArray(parsedDay16?.smoresTrayPlaced)
              ? parsedDay16.smoresTrayPlaced.filter((s) => typeof s === 'string')
              : [],
            smoresToastLevel:
              typeof parsedDay16?.smoresToastLevel === 'number' ? parsedDay16.smoresToastLevel : 0,
            smoresToastLocked: Boolean(parsedDay16?.smoresToastLocked),
            smoresAssembled: Boolean(parsedDay16?.smoresAssembled),
            tiramisuStage: parsedDay16?.tiramisuStage ?? 'B1_CREMA',
            tiramisuCreamIngredients: Array.isArray(parsedDay16?.tiramisuCreamIngredients)
              ? parsedDay16.tiramisuCreamIngredients.filter((s) => typeof s === 'string')
              : [],
            tiramisuCreamMixed:
              typeof parsedDay16?.tiramisuCreamMixed === 'number' ? parsedDay16.tiramisuCreamMixed : 0,
            tiramisuDippedCount:
              typeof parsedDay16?.tiramisuDippedCount === 'number' ? parsedDay16.tiramisuDippedCount : 0,
            tiramisuBuiltLayers:
              typeof parsedDay16?.tiramisuBuiltLayers === 'number' ? parsedDay16.tiramisuBuiltLayers : 0,
            tiramisuCocoaCoverage:
              typeof parsedDay16?.tiramisuCocoaCoverage === 'number'
                ? parsedDay16.tiramisuCocoaCoverage
                : 0,
            lemonStage: parsedDay16?.lemonStage ?? 'C1_MASA',
            lemonBatterIngredients: Array.isArray(parsedDay16?.lemonBatterIngredients)
              ? parsedDay16.lemonBatterIngredients.filter((s) => typeof s === 'string')
              : [],
            lemonBatterMixed:
              typeof parsedDay16?.lemonBatterMixed === 'number' ? parsedDay16.lemonBatterMixed : 0,
            lemonPoured: Boolean(parsedDay16?.lemonPoured),
            lemonBaked: typeof parsedDay16?.lemonBaked === 'number' ? parsedDay16.lemonBaked : 0,
            lemonFrostingIngredients: Array.isArray(parsedDay16?.lemonFrostingIngredients)
              ? parsedDay16.lemonFrostingIngredients.filter((s) => typeof s === 'string')
              : [],
            lemonFrostingMixed:
              typeof parsedDay16?.lemonFrostingMixed === 'number' ? parsedDay16.lemonFrostingMixed : 0,
            lemonGlazed: Boolean(parsedDay16?.lemonGlazed),
            lemonDecor: Array.isArray(parsedDay16?.lemonDecor)
              ? parsedDay16.lemonDecor.filter(
                  (d): d is PlacedLemonDecor =>
                    Boolean(d) && typeof d.id === 'string' && typeof d.kind === 'string',
                )
              : [],
            letterRead: Boolean(parsedDay16?.letterRead),
            recetario: Array.isArray(parsedDay16?.recetario) ? parsedDay16.recetario : [],
          }
        : DEFAULT_DAY16_BAKERY,
      day12BoxId: typeof parsed.day12BoxId === 'string' ? parsed.day12BoxId : null,
      day17Mirror: valid17to24
        ? {
            started: Boolean(parsed.day17Mirror?.started),
            discoveredStarIds: Array.isArray(parsed.day17Mirror?.discoveredStarIds)
              ? parsed.day17Mirror.discoveredStarIds.filter((n) => typeof n === 'number')
              : [],
            completed: Boolean(parsed.day17Mirror?.completed),
          }
        : DEFAULT_DAY17_MIRROR,
      day18Garden: valid17to24
        ? {
            started: Boolean(parsed.day18Garden?.started),
            plantedIds: Array.isArray(parsed.day18Garden?.plantedIds)
              ? parsed.day18Garden.plantedIds.filter((n) => typeof n === 'number')
              : [],
            wateredIds: Array.isArray(parsed.day18Garden?.wateredIds)
              ? parsed.day18Garden.wateredIds.filter((n) => typeof n === 'number')
              : [],
            completed: Boolean(parsed.day18Garden?.completed),
          }
        : DEFAULT_DAY18_GARDEN,
      day19Boutique: valid17to24
        ? {
            started: Boolean(parsed.day19Boutique?.started),
            openedBoxIds: Array.isArray(parsed.day19Boutique?.openedBoxIds)
              ? parsed.day19Boutique.openedBoxIds.filter((n) => typeof n === 'number')
              : [],
            completed: Boolean(parsed.day19Boutique?.completed),
          }
        : DEFAULT_DAY19_BOUTIQUE,
      day20Sky: valid17to24
        ? {
            started: Boolean(parsed.day20Sky?.started),
            discoveredStarIds: Array.isArray(parsed.day20Sky?.discoveredStarIds)
              ? parsed.day20Sky.discoveredStarIds.filter((n) => typeof n === 'number')
              : [],
            completed: Boolean(parsed.day20Sky?.completed),
          }
        : DEFAULT_DAY20_SKY,
      day21Book: valid17to24
        ? {
            started: Boolean(parsed.day21Book?.started),
            bookOpened: Boolean(parsed.day21Book?.bookOpened),
            visitedPageIds: Array.isArray(parsed.day21Book?.visitedPageIds)
              ? parsed.day21Book.visitedPageIds.filter((n) => typeof n === 'number')
              : [],
            currentPage: typeof parsed.day21Book?.currentPage === 'number' ? parsed.day21Book.currentPage : 1,
            completed: Boolean(parsed.day21Book?.completed),
          }
        : DEFAULT_DAY21_BOOK,
      day22World: valid17to24
        ? {
            started: Boolean(parsed.day22World?.started),
            visitedDestIds: Array.isArray(parsed.day22World?.visitedDestIds)
              ? parsed.day22World.visitedDestIds.filter((s) => typeof s === 'string')
              : [],
            favoriteDestIds: Array.isArray(parsed.day22World?.favoriteDestIds)
              ? parsed.day22World.favoriteDestIds.filter((s) => typeof s === 'string')
              : [],
            completedActivities: Array.isArray(parsed.day22World?.completedActivities)
              ? parsed.day22World.completedActivities.filter((s) => typeof s === 'string')
              : [],
            letterOpened: Boolean(parsed.day22World?.letterOpened),
            completed: Boolean(parsed.day22World?.completed),
          }
        : DEFAULT_DAY22_WORLD,
      day23Heart: valid17to24
        ? {
            started: Boolean(parsed.day23Heart?.started),
            litIds: Array.isArray(parsed.day23Heart?.litIds)
              ? parsed.day23Heart.litIds.filter((n) => typeof n === 'number')
              : [],
            completed: Boolean(parsed.day23Heart?.completed),
          }
        : DEFAULT_DAY23_HEART,
      day24Finale: valid17to24
        ? {
            started: Boolean(parsed.day24Finale?.started),
            discoveredOrnaments: Array.isArray(parsed.day24Finale?.discoveredOrnaments)
              ? parsed.day24Finale.discoveredOrnaments.filter((n) => typeof n === 'number')
              : [],
            boxOpened: Boolean(parsed.day24Finale?.boxOpened),
            letterRevealed: Boolean(parsed.day24Finale?.letterRevealed),
            finaleCompleted: Boolean(parsed.day24Finale?.finaleCompleted),
          }
        : DEFAULT_DAY24_FINALE,
      day20Answers:
        valid17to24 && parsed.day20Answers && typeof parsed.day20Answers === 'object'
          ? parsed.day20Answers
          : {},
      day13Solved: Boolean(parsed.day13Solved),
      days17to24Revision: DAYS_17_24_REVISION,
      globalResetRevision: GLOBAL_PROGRESS_REVISION,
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

  const updateDay17Mirror = useCallback((patch: Partial<Day17MirrorProgress>) => {
    setState((prev) => ({
      ...prev,
      day17Mirror: { ...prev.day17Mirror, ...patch },
    }))
  }, [])

  const updateDay18Garden = useCallback((patch: Partial<Day18GardenProgress>) => {
    setState((prev) => ({
      ...prev,
      day18Garden: { ...prev.day18Garden, ...patch },
    }))
  }, [])

  const updateDay19Boutique = useCallback((patch: Partial<Day19BoutiqueProgress>) => {
    setState((prev) => ({
      ...prev,
      day19Boutique: { ...prev.day19Boutique, ...patch },
    }))
  }, [])

  const updateDay20Sky = useCallback((patch: Partial<Day20SkyProgress>) => {
    setState((prev) => ({
      ...prev,
      day20Sky: { ...prev.day20Sky, ...patch },
    }))
  }, [])

  const updateDay21Book = useCallback((patch: Partial<Day21BookProgress>) => {
    setState((prev) => ({
      ...prev,
      day21Book: { ...prev.day21Book, ...patch },
    }))
  }, [])

  const updateDay22World = useCallback((patch: Partial<Day22WorldProgress>) => {
    setState((prev) => ({
      ...prev,
      day22World: { ...prev.day22World, ...patch },
    }))
  }, [])

  const updateDay23Heart = useCallback((patch: Partial<Day23HeartProgress>) => {
    setState((prev) => ({
      ...prev,
      day23Heart: { ...prev.day23Heart, ...patch },
    }))
  }, [])

  const updateDay24Finale = useCallback((patch: Partial<Day24FinaleProgress>) => {
    setState((prev) => ({
      ...prev,
      day24Finale: { ...prev.day24Finale, ...patch },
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

  const resetDay = useCallback((day: number) => {
    clearDayNotificationKeys(day)
    setState((prev) => {
      const next: AdventProgressState = {
        ...prev,
        completedDays: prev.completedDays.filter((d) => d !== day),
      }
      if (day === 4) next.day4SixHearts = []
      if (day === 6) next.day6HeardIds = []
      if (day === 7) next.day7Velitas = DEFAULT_DAY7_VELITAS
      if (day === 8) next.day8Birthday = DEFAULT_DAY8_BIRTHDAY
      if (day === 9) next.day9Museum = DEFAULT_DAY9_MUSEUM
      if (day === 10) next.day10Destinations = DEFAULT_DAY10_DESTINATIONS
      if (day === 11) next.day11Treasure = DEFAULT_DAY11_TREASURE
      if (day === 12) next.day12Universe = DEFAULT_DAY12_UNIVERSE
      if (day === 13) {
        next.day13Crossword = DEFAULT_DAY13_CROSSWORD
        next.day13Solved = false
      }
      if (day === 14) next.day14DreamDate = DEFAULT_DAY14_DREAM_DATE
      if (day === 15) next.day15Letters = DEFAULT_DAY15_LETTERS
      if (day === 16) next.day16Bakery = DEFAULT_DAY16_BAKERY
      if (day === 17) next.day17Mirror = DEFAULT_DAY17_MIRROR
      if (day === 18) next.day18Garden = DEFAULT_DAY18_GARDEN
      if (day === 19) next.day19Boutique = DEFAULT_DAY19_BOUTIQUE
      if (day === 20) next.day20Sky = DEFAULT_DAY20_SKY
      if (day === 21) next.day21Book = DEFAULT_DAY21_BOOK
      if (day === 22) next.day22World = DEFAULT_DAY22_WORLD
      if (day === 23) next.day23Heart = DEFAULT_DAY23_HEART
      if (day === 24) next.day24Finale = DEFAULT_DAY24_FINALE
      return next
    })
  }, [])

  const resetAllProgress = useCallback(() => {
    clearAllNotificationKeys()
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
    setState({
      ...DEFAULT_STATE,
      days17to24Revision: DAYS_17_24_REVISION,
      globalResetRevision: GLOBAL_PROGRESS_REVISION,
    })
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
    updateDay17Mirror,
    updateDay18Garden,
    updateDay19Boutique,
    updateDay20Sky,
    updateDay21Book,
    updateDay22World,
    updateDay23Heart,
    updateDay24Finale,
    setDay12BoxId,
    saveDay20Answer,
    setDay13Solved,
    toggleMuted,
    toggleAnimationsPaused,
    resetDay,
    resetAllProgress,
  }
}
