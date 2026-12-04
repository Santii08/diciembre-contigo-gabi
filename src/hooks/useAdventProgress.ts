import { useCallback, useEffect, useState } from 'react'
import type { SavedPrize } from '../data/gifts'
import { notifyDanielGiftCompleted } from '../utils/notifyDaniel'

const STORAGE_KEY = 'diciembre_gabi_progress_v1'

export interface AdventProgressState {
  completedDays: number[]
  prizes: SavedPrize[]
  day4SixHearts: number[]
  day6HeardIds: number[]
  day7Prize: string | null
  day12BoxId: string | null
  day20Answers: Record<number, string>
  day13Solved: boolean
  muted: boolean
  animationsPaused: boolean
}

const DEFAULT_STATE: AdventProgressState = {
  completedDays: [],
  prizes: [],
  day4SixHearts: [],
  day6HeardIds: [],
  day7Prize: null,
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
    return {
      completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : [],
      prizes: Array.isArray(parsed.prizes) ? parsed.prizes : [],
      day4SixHearts: Array.isArray(parsed.day4SixHearts) ? parsed.day4SixHearts : [],
      day6HeardIds: Array.isArray(parsed.day6HeardIds) ? parsed.day6HeardIds : [],
      day7Prize: typeof parsed.day7Prize === 'string' ? parsed.day7Prize : null,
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
    setDay12BoxId,
    saveDay20Answer,
    setDay13Solved,
    toggleMuted,
    toggleAnimationsPaused,
  }
}
