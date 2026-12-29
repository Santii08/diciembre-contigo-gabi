import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import { AdventCalendar } from './components/AdventCalendar/AdventCalendar'
import { AmbientBackdrop } from './components/AmbientBackdrop/AmbientBackdrop'
import { HeroCover } from './components/HeroCover/HeroCover'
import { DayExperienceModal } from './components/Modal/DayExperienceModal'
import { LockedDayModal } from './components/Modal/LockedDayModal'
import { BackgroundMusicPlayer } from './components/MusicPlayer/BackgroundMusicPlayer'
import { ChristmasPopupModal } from './components/Modal/ChristmasPopupModal'
import { PrizesVaultModal } from './components/PrizesVaultModal/PrizesVaultModal'
import type { CalendarDayMeta } from './data/calendarDays'
import { useAdventProgress } from './hooks/useAdventProgress'
import { countCompletedGifts, isDayUnlocked, isSpecialLoveQuestionNight } from './utils/dateUtils'
import { notifyDanielGiftOpened, notifyDanielVoucherCollected } from './utils/notifyDaniel'
import { soundEngine } from './utils/sound'

export function App() {
  const progress = useAdventProgress()
  const [view, setView] = useState<'cover' | 'calendar'>('cover')
  const [activeDay, setActiveDay] = useState<CalendarDayMeta | null>(null)
  const [lockedDay, setLockedDay] = useState<number | null>(null)
  const [vaultOpen, setVaultOpen] = useState(false)
  const [lovePopupDismissed, setLovePopupDismissed] = useState(false)
  const [musicStartSignal, setMusicStartSignal] = useState(0)

  const showSpecialLovePopup =
    view === 'calendar' &&
    !lovePopupDismissed &&
    !activeDay &&
    lockedDay === null &&
    !vaultOpen &&
    isSpecialLoveQuestionNight()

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
    notifyDanielGiftOpened(meta.day, meta.title, meta.category)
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
                onStartMusic={() => setMusicStartSignal((s) => s + 1)}
                onDiscover={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                  setView('calendar')
                }}
              />
            ) : (
              <AdventCalendar
                key="calendar"
                completedDays={progress.completedDays}
                prizesCount={progress.prizes.length}
                collectedVoucherIds={progress.prizes
                  .filter((p) => p.id.startsWith('voucher-'))
                  .map((p) => p.id.slice('voucher-'.length))}
                muted={progress.muted}
                animationsPaused={progress.animationsPaused}
                onToggleMuted={progress.toggleMuted}
                onToggleAnimations={progress.toggleAnimationsPaused}
                onResetProgress={import.meta.env.DEV ? progress.resetAllProgress : undefined}
                onCollectVoucher={(v) => {
                  progress.savePrize({
                    id: `voucher-${v.id}`,
                    day: 0,
                    title: v.title,
                    description: v.description,
                  })
                  notifyDanielVoucherCollected(v.id, v.title)
                }}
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
          playTriggerSignal={musicStartSignal}
          muted={progress.muted}
          externalPaused={activeDay?.day === 6 || activeDay?.day === 7 || activeDay?.day === 8}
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

        <ChristmasPopupModal
          open={showSpecialLovePopup}
          onClose={() => {
            soundEngine.playSoftTap()
            setLovePopupDismissed(true)
          }}
        />
      </div>
    </MotionConfig>
  )
}

export default App
