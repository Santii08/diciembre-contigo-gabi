import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import { AdventCalendar } from './components/AdventCalendar/AdventCalendar'
import { AmbientBackdrop } from './components/AmbientBackdrop/AmbientBackdrop'
import { HeroCover } from './components/HeroCover/HeroCover'
import { DayExperienceModal } from './components/Modal/DayExperienceModal'
import { LockedDayModal } from './components/Modal/LockedDayModal'
import { BackgroundMusicPlayer } from './components/MusicPlayer/BackgroundMusicPlayer'
import { PrizesVaultModal } from './components/PrizesVaultModal/PrizesVaultModal'
import type { CalendarDayMeta } from './data/calendarDays'
import { useAdventProgress } from './hooks/useAdventProgress'
import { countCompletedGifts, isDayUnlocked } from './utils/dateUtils'
import { soundEngine } from './utils/sound'

export function App() {
  const progress = useAdventProgress()
  const [view, setView] = useState<'cover' | 'calendar'>('cover')
  const [activeDay, setActiveDay] = useState<CalendarDayMeta | null>(null)
  const [lockedDay, setLockedDay] = useState<number | null>(null)
  const [vaultOpen, setVaultOpen] = useState(false)
  const [musicStartSignal, setMusicStartSignal] = useState(0)

  useEffect(() => {
    soundEngine.setMuted(progress.muted)
  }, [progress.muted])

  const handleSelectDay = (meta: CalendarDayMeta) => {
    // Always re-verify real Bogota time on every open attempt
    if (!isDayUnlocked(meta.day, new Date())) {
      soundEngine.playLockedBump()
      setLockedDay(meta.day)
      return
    }
    soundEngine.playOpenGift()
    setActiveDay(meta)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh]">
        <AmbientBackdrop paused={progress.animationsPaused} />

        <main className="relative z-10">
          <AnimatePresence mode="wait">
            {view === 'cover' ? (
              <HeroCover
                key="cover"
                completedCount={countCompletedGifts(progress.completedDays)}
                onDiscover={() => {
                  setMusicStartSignal((s) => s + 1)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                  setView('calendar')
                }}
              />
            ) : (
              <AdventCalendar
                key="calendar"
                completedDays={progress.completedDays}
                prizesCount={progress.prizes.length}
                muted={progress.muted}
                animationsPaused={progress.animationsPaused}
                onToggleMuted={progress.toggleMuted}
                onToggleAnimations={progress.toggleAnimationsPaused}
                onSelectDay={handleSelectDay}
                onOpenVault={() => {
                  soundEngine.playSoftTap()
                  setVaultOpen(true)
                }}
                onBackToCover={() => {
                  soundEngine.playSoftTap()
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                  setView('cover')
                }}
              />
            )}
          </AnimatePresence>
        </main>

        <BackgroundMusicPlayer
          autoStartSignal={musicStartSignal}
          muted={progress.muted}
        />

        <DayExperienceModal
          dayMeta={activeDay}
          progress={progress}
          onClose={() => setActiveDay(null)}
        />

        <LockedDayModal day={lockedDay} onClose={() => setLockedDay(null)} />

        <PrizesVaultModal
          open={vaultOpen}
          onClose={() => setVaultOpen(false)}
          prizes={progress.prizes}
          day20Answers={progress.day20Answers}
          onToggleClaimed={progress.togglePrizeClaimed}
        />
      </div>
    </MotionConfig>
  )
}

export default App
