import type { CalendarDayMeta } from '../../data/calendarDays'
import { DAY_18_CONTENT, DAY_3_CONTENT } from '../../data/messages'
import type { useAdventProgress } from '../../hooks/useAdventProgress'
import { isDay5EarlyException, isDay6EarlyException } from '../../utils/dateUtils'
import { ChristmasFinaleGame } from '../ChristmasFinale/ChristmasFinaleGame'
import { Day9MuseumGame } from '../Day9Museum/Day9MuseumGame'
import { Day10DestinationsGame } from '../Day10Destinations/Day10DestinationsGame'
import { Day11TreasureGame } from '../Day11Treasure/Day11TreasureGame'
import { Day12UniverseGame } from '../Day12Universe/Day12UniverseGame'
import { Day13CrosswordGame } from '../Day13Crossword/Day13CrosswordGame'
import { Day14DreamDateGame } from '../Day14DreamDate/Day14DreamDateGame'
import { Day15LettersGame } from '../Day15Letters/Day15LettersGame'
import { Day16BakeryGame } from '../Day16Bakery/Day16BakeryGame'
import { FortuneCookieGame } from '../FortuneCookie/FortuneCookieGame'
import { HeartPopGame } from '../HeartGame/HeartPopGame'
import { HeartKeysGame } from '../HeartKeys/HeartKeysGame'
import { MusicDiscsGame } from '../MusicDiscs/MusicDiscsGame'
import { NatureGiftsGame } from '../NatureGifts/NatureGiftsGame'
import { PhotoBoothGame } from '../PhotoBooth/PhotoBoothGame'
import { PrizeWheelGame } from '../PrizeWheel/PrizeWheelGame'
import { PuzzleGame } from '../Puzzle/PuzzleGame'
import { QuestionWheelGame } from '../QuestionWheel/QuestionWheelGame'
import { ScratchCardGame } from '../ScratchCard/ScratchCardGame'
import { SealedLetterGame } from '../SealedLetter/SealedLetterGame'
import { SnowGlobeGame } from '../SnowGlobe/SnowGlobeGame'
import { WelcomeLetterDay2 } from '../WelcomeLetter/WelcomeLetterDay2'
import { EditorialModal, type EditorialTemplate } from './EditorialModal'
import { NarrativeReveal } from './NarrativeReveal'

interface DayExperienceModalProps {
  dayMeta: CalendarDayMeta | null
  progress: ReturnType<typeof useAdventProgress>
  onClose: () => void
}

function getTemplateForDay(day: number): EditorialTemplate {
  switch (day) {
    case 2:
    case 5:
    case 7:
    case 8:
    case 15:
    case 23:
      return 'letter'
    case 21:
      return 'poem'
    case 3:
    case 18:
      return 'lottery'
    case 6:
    case 9:
      return 'memory'
    case 13:
      return 'crossword'
    case 11:
      return 'treasure'
    case 19:
      return 'photos'
    case 12:
    case 14:
    case 16:
    case 20:
      return 'prize'
    default:
      return 'keepsake'
  }
}

export function DayExperienceModal({
  dayMeta,
  progress,
  onClose,
}: DayExperienceModalProps) {
  if (!dayMeta) {
    return (
      <EditorialModal open={false} onClose={onClose} title="">
        <div />
      </EditorialModal>
    )
  }

  const alreadyCompleted = progress.completedDays.includes(dayMeta.day)
  const completeDay = () => progress.markDayCompleted(dayMeta.day)
  const template = getTemplateForDay(dayMeta.day)

  const renderContent = () => {
    switch (dayMeta.day) {
      case 2:
        return (
          <WelcomeLetterDay2
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 3:
        return (
          <ScratchCardGame
            day={3}
            alreadyCompleted={alreadyCompleted}
            onSaveCoupon={() =>
              progress.savePrize({
                id: 'day-3-cita',
                day: 3,
                title: 'Cita Sorpresa (Primer Regalito)',
                description: DAY_3_CONTENT.prize,
              })
            }
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 4:
        return (
          <HeartPopGame
            discoveredHearts={progress.day4SixHearts}
            alreadyCompleted={alreadyCompleted && progress.day4SixHearts.length >= 6}
            onDiscoverHeart={progress.discoverDay4Heart}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 5:
        return (
          <SealedLetterGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 6:
        return (
          <PuzzleGame
            alreadyCompleted={alreadyCompleted}
            heardIds={progress.day6HeardIds}
            onMarkSongHeard={progress.markDay6SongHeard}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 7:
        return (
          <PrizeWheelGame
            velitasProgress={progress.day7Velitas}
            onUpdateVelitas={progress.updateDay7Velitas}
            onDiscoverLantern={progress.discoverDay7Lantern}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 8:
        return (
          <MusicDiscsGame
            birthdayProgress={progress.day8Birthday}
            onUpdateBirthday={progress.updateDay8Birthday}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 9:
        return (
          <Day9MuseumGame
            museumProgress={progress.day9Museum}
            onUpdateMuseum={progress.updateDay9Museum}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 10:
        return (
          <Day10DestinationsGame
            destProgress={progress.day10Destinations}
            onUpdateDest={progress.updateDay10Destinations}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 11:
        return (
          <Day11TreasureGame
            treasureProgress={progress.day11Treasure}
            onUpdateTreasure={progress.updateDay11Treasure}
            onSaveTreasurePrize={() =>
              progress.savePrize({
                id: 'day-11-tesoro',
                day: 11,
                title: 'El tesoro que escondí para ti (Cofre Abierto)',
                description:
                  'Recuerdo del bosque encantado, la llave dorada y nuestra constelación.',
              })
            }
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 12:
        return (
          <Day12UniverseGame
            universeProgress={progress.day12Universe}
            onUpdateUniverse={progress.updateDay12Universe}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 13:
        return (
          <Day13CrosswordGame
            crosswordProgress={progress.day13Crossword}
            onUpdateCrossword={progress.updateDay13Crossword}
            onComplete={() => {
              progress.setDay13Solved()
              completeDay()
            }}
            onReturn={onClose}
          />
        )
      case 14:
        return (
          <Day14DreamDateGame
            dreamProgress={progress.day14DreamDate}
            onUpdateDream={progress.updateDay14DreamDate}
            onSaveDreamPrize={() =>
              progress.savePrize({
                id: 'day-14-dream-date',
                day: 14,
                title: 'Un Dream Date de Compras Juntos 🛍️',
                description:
                  'Vale por un día entero de compras, consentirte, decirte lo hermosa que te ves y disfrutar contigo.',
              })
            }
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 15:
        return (
          <Day15LettersGame
            lettersProgress={progress.day15Letters}
            onUpdateLetters={progress.updateDay15Letters}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 16:
        return (
          <Day16BakeryGame
            bakeryProgress={progress.day16Bakery}
            onUpdateBakery={progress.updateDay16Bakery}
            onSaveRecipePrize={(summary) =>
              progress.savePrize({
                id: 'day-16-pasteleria',
                day: 16,
                title: 'Nuestra próxima cita: Una tarde de postrecitos juntos 🍓',
                description: summary,
              })
            }
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 17:
        return (
          <FortuneCookieGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 18:
        return (
          <ScratchCardGame
            day={18}
            alreadyCompleted={alreadyCompleted}
            onSaveCoupon={() =>
              progress.savePrize({
                id: 'day-18-princesa',
                day: 18,
                title: 'Una Tarde de Princesa',
                description: DAY_18_CONTENT.prize,
              })
            }
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 19:
        return (
          <PhotoBoothGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 20:
        return (
          <QuestionWheelGame
            savedAnswers={progress.day20Answers}
            alreadyCompleted={alreadyCompleted}
            onSaveAnswer={progress.saveDay20Answer}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 21:
        return (
          <HeartKeysGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 22:
        return (
          <SnowGlobeGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 23:
        return (
          <NatureGiftsGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      case 24:
        return (
          <ChristmasFinaleGame
            alreadyCompleted={alreadyCompleted}
            onComplete={completeDay}
            onReturn={onClose}
          />
        )
      default:
        return null
    }
  }

  return (
    <EditorialModal
      open={Boolean(dayMeta)}
      onClose={onClose}
      dayNumber={dayMeta.day}
      title={dayMeta.title}
      subtitle={`${dayMeta.day} de diciembre de 2026 · ${dayMeta.category}`}
      template={template}
      wide={dayMeta.day >= 6 && dayMeta.day <= 16}
    >
      <NarrativeReveal
        day={dayMeta.day}
        template={template}
        skipInitially={alreadyCompleted || (dayMeta.day >= 7 && dayMeta.day <= 16)}
      >
        {/* Special early-open exception banner for Days 5 & 6 opened early */}
        {((dayMeta.day === 5 && isDay5EarlyException()) ||
          (dayMeta.day === 6 && isDay6EarlyException())) && (
          <div className="mb-4 rounded-xl border border-dorado/75 bg-gradient-to-r from-rosa-suave/70 via-crema to-rosa-suave/70 px-4 py-3 text-center shadow-xs">
            <p className="font-letter text-lg leading-snug font-semibold text-vino italic sm:text-xl">
              Esta es una excepción Gabiiiii, solo porq me encanta verte feliz abriendo cada díaa ♡
            </p>
          </div>
        )}

        {/* Editorial Epigraph Instructions (replaces generic UI alert box) */}
        {dayMeta.day !== 4 &&
          !(dayMeta.day >= 6 && dayMeta.day <= 13) &&
          dayMeta.day !== 15 &&
          dayMeta.day !== 16 && (
          <p className="font-letter mb-5 border-l-2 border-dorado/80 pl-3.5 text-lg leading-snug text-tinta-suave italic">
            {dayMeta.instructions}
          </p>
        )}

        {renderContent()}
      </NarrativeReveal>
    </EditorialModal>
  )
}
