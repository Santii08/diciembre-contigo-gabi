import { ArrowLeft, RotateCcw, X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

export type EditorialTemplate =
  | 'letter'
  | 'poem'
  | 'lottery'
  | 'memory'
  | 'crossword'
  | 'treasure'
  | 'photos'
  | 'prize'
  | 'keepsake'
  | 'locked'
  | 'vault'

interface EditorialModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  dayNumber?: number
  template?: EditorialTemplate
  wide?: boolean
  onReplayDay?: () => void
  children: ReactNode
}

const TEMPLATE_CONFIG: Record<
  EditorialTemplate,
  {
    surface: string
    outerBorder: string
    innerFrame: string
    eyebrowPrefix: string
    cornerMotif: 'tulip' | 'holly' | 'compass' | 'ticket' | 'book' | 'photo' | 'wax'
  }
> = {
  letter: {
    surface:
      'bg-gradient-to-b from-[#FFFDF9] via-[#FFF8F0] to-[#F9ECEA] text-tinta',
    outerBorder: 'border-dorado/65',
    innerFrame: 'border-rosa/65',
    eyebrowPrefix: 'Correspondencia para Gabi',
    cornerMotif: 'wax',
  },
  poem: {
    surface:
      'bg-gradient-to-r from-[#F4E6D8] via-[#FFF9F1] to-[#FFFDF8] text-tinta',
    outerBorder: 'border-dorado/70',
    innerFrame: 'border-dorado/40',
    eyebrowPrefix: 'Poesía de diciembre',
    cornerMotif: 'book',
  },
  lottery: {
    surface:
      'bg-gradient-to-br from-[#FFF9EE] via-[#FFFDF8] to-[#F7E5E8] text-tinta',
    outerBorder: 'border-vino/40 border-dashed',
    innerFrame: 'border-dorado/65',
    eyebrowPrefix: 'Lotería artesanal navideña',
    cornerMotif: 'ticket',
  },
  memory: {
    surface:
      'bg-gradient-to-b from-[#FAF0E6] via-[#FFF8F0] to-[#F5E6DE] text-tinta',
    outerBorder: 'border-marron/35',
    innerFrame: 'border-dorado/45',
    eyebrowPrefix: 'Mesa de recuerdos',
    cornerMotif: 'tulip',
  },
  crossword: {
    surface:
      'bg-gradient-to-b from-[#FFFCF6] via-[#FAF3E8] to-[#F6ECE0] text-tinta',
    outerBorder: 'border-tinta/25',
    innerFrame: 'border-vino/25',
    eyebrowPrefix: 'Pasatiempo de diciembre',
    cornerMotif: 'holly',
  },
  treasure: {
    surface:
      'bg-gradient-to-br from-[#FBF0DE] via-[#FFF7EB] to-[#F2E0C8] text-tinta',
    outerBorder: 'border-dorado-dark/55',
    innerFrame: 'border-dorado-dark/30 border-dashed',
    eyebrowPrefix: 'Mapa y acertijos',
    cornerMotif: 'compass',
  },
  photos: {
    surface:
      'bg-gradient-to-b from-[#F9EEF0] via-[#FFF9F4] to-[#F4E4E7] text-tinta',
    outerBorder: 'border-vino/35',
    innerFrame: 'border-dorado/45',
    eyebrowPrefix: 'Álbum de recuerdos',
    cornerMotif: 'photo',
  },
  prize: {
    surface:
      'bg-gradient-to-br from-[#FFFDF9] via-[#FBF0F2] to-[#FFF6E9] text-tinta',
    outerBorder: 'border-dorado/75',
    innerFrame: 'border-rosa/70',
    eyebrowPrefix: 'Boutique de mimos',
    cornerMotif: 'tulip',
  },
  keepsake: {
    surface:
      'bg-gradient-to-b from-[#FFFDF8] via-[#FFF7EF] to-[#F8E7EB] text-tinta',
    outerBorder: 'border-dorado/60',
    innerFrame: 'border-rosa/60',
    eyebrowPrefix: 'Caja de recuerdos',
    cornerMotif: 'holly',
  },
  locked: {
    surface:
      'bg-gradient-to-b from-[#FFFBF6] via-[#FFF6EC] to-[#F7E7EA] text-tinta',
    outerBorder: 'border-dorado/60',
    innerFrame: 'border-rosa/65',
    eyebrowPrefix: 'Sobre aún sellado',
    cornerMotif: 'wax',
  },
  vault: {
    surface:
      'bg-gradient-to-b from-[#FFFDF9] via-[#FFF8F0] to-[#F8EAEB] text-tinta',
    outerBorder: 'border-dorado/65',
    innerFrame: 'border-rosa/60',
    eyebrowPrefix: 'Colección personal',
    cornerMotif: 'tulip',
  },
}

function CornerOrnament({ motif }: { motif: (typeof TEMPLATE_CONFIG)[EditorialTemplate]['cornerMotif'] }) {
  if (motif === 'wax') {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 opacity-80 sm:h-11 sm:w-11" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="16" fill="#792D47" fillOpacity="0.14" stroke="#D9B77E" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="11" stroke="#792D47" strokeOpacity="0.3" strokeDasharray="2 2" />
        <path
          d="M24 30 C24 30 17 25.5 17 20.8 C17 18.4 18.8 17 20.8 17 C22.1 17 23.2 17.7 24 18.7 C24.8 17.7 25.9 17 27.2 17 C29.2 17 31 18.4 31 20.8 C31 25.5 24 30 24 30 Z"
          fill="#792D47"
          fillOpacity="0.65"
        />
      </svg>
    )
  }
  if (motif === 'compass') {
    return (
      <svg viewBox="0 0 48 48" className="h-10 w-10 opacity-75" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="16" stroke="#AE874A" strokeWidth="1.2" strokeDasharray="3 2" />
        <path d="M24 6 L27 21 L42 24 L27 27 L24 42 L21 27 L6 24 L21 21 Z" fill="#D9B77E" fillOpacity="0.45" stroke="#792D47" strokeWidth="0.9" />
      </svg>
    )
  }
  if (motif === 'ticket') {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 opacity-80" fill="none" aria-hidden="true">
        <path d="M24 6 L27 19 L40 22 L27 25 L24 38 L21 25 L8 22 L21 19 Z" fill="#D9B77E" fillOpacity="0.7" />
        <circle cx="12" cy="12" r="2" fill="#792D47" fillOpacity="0.4" />
        <circle cx="36" cy="36" r="2" fill="#792D47" fillOpacity="0.4" />
      </svg>
    )
  }
  if (motif === 'book' || motif === 'tulip') {
    return (
      <svg viewBox="0 0 48 48" className="h-10 w-10 opacity-80" fill="none" aria-hidden="true">
        <path d="M12 38 C18 28, 24 20, 31 12" stroke="#456556" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M31 12 C23 15, 22 9, 26 5 C29 7, 30 9, 31 12 Z" fill="#EFCFD4" stroke="#792D47" strokeWidth="0.9" />
        <path d="M31 12 C37 14, 39 8, 35 4 C32 6, 31 9, 31 12 Z" fill="#792D47" fillOpacity="0.55" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 opacity-75" fill="none" aria-hidden="true">
      <path d="M10 34 C18 24, 28 18, 38 14" stroke="#456556" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="22" cy="22" r="3" fill="#792D47" fillOpacity="0.55" />
      <circle cx="29" cy="26" r="2.5" fill="#D9B77E" />
    </svg>
  )
}

export function EditorialModal({
  open,
  onClose,
  title,
  subtitle,
  dayNumber,
  template = 'keepsake',
  wide = false,
  onReplayDay,
  children,
}: EditorialModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const cfg = TEMPLATE_CONFIG[template]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      dialog.returnValue = ''
      onClose()
    }

    dialog.addEventListener('close', handleClose)

    let cleanupOutside: (() => void) | undefined
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return (
          e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
        )
      }
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close()
        }
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onDown)
      dialog.addEventListener('pointerup', onUp)
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', onDown)
        dialog.removeEventListener('pointerup', onUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      cleanupOutside?.()
    }
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={`${
        wide ? 'dialog-wide w-[min(96vw,1100px)]' : 'w-[min(95vw,760px)]'
      } rounded-2xl shadow-[0_28px_80px_-20px_rgba(45,14,24,0.52)]`}
    >
      {open && (
        <article
          className={`relative flex max-h-[91dvh] flex-col overflow-clip rounded-2xl border-2 ${cfg.surface} ${cfg.outerBorder}`}
        >
          {/* Subtle paper grain */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(rgba(121, 45, 71, 0.05) 0.8px, transparent 0)',
              backgroundSize: '18px 18px',
            }}
          />

          {/* Book-spine left shadow for Poem template */}
          {template === 'poem' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#C8A682]/25 to-transparent"
            />
          )}

          {/* Top luxury ribbon accent for Prize template */}
          {template === 'prize' && (
            <div
              aria-hidden="true"
              className="h-2 w-full bg-gradient-to-r from-vino via-dorado to-vino"
            />
          )}

          {/* Inner stationery hairline frame */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-2.5 rounded-xl border ${cfg.innerFrame}`}
          />

          {/* Editorial Masthead (NOT a generic SaaS header bar) */}
          <header className="relative z-10 flex items-start justify-between gap-3 px-6 pt-6 pb-3 sm:px-9 sm:pt-7">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {dayNumber !== undefined && (
                  <span className="inline-flex items-center border-y border-dorado/65 px-2 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-vino uppercase">
                    {dayNumber} · DIC
                  </span>
                )}
                <span className="text-[10px] font-medium tracking-[0.18em] text-tinta-suave uppercase">
                  {subtitle ?? cfg.eyebrowPrefix}
                </span>
              </div>

              <h1
                id={titleId}
                className="font-display mt-2 text-2xl leading-tight font-semibold text-vino sm:text-3xl"
              >
                {title}
              </h1>

              {/* Editorial fine divider */}
              <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
                <span className="h-px w-14 bg-dorado/75" />
                <span className="h-1 w-1 rotate-45 bg-vino/60" />
                <span className="h-px flex-1 bg-rosa/60" />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden sm:block">
                <CornerOrnament motif={cfg.cornerMotif} />
              </div>
              {onReplayDay && (
                <button
                  type="button"
                  onClick={onReplayDay}
                  title="Volver a jugar este día desde cero"
                  aria-label="Volver a jugar este día desde cero"
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/60 bg-blanco/80 px-3 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Volver a jugar</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Cerrar sorpresa"
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/60 bg-blanco/80 px-3 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave"
              >
                <span className="hidden sm:inline">Cerrar</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Scrollable Editorial Body */}
          <div className="dialog-scroll-body relative z-10 flex-1 overflow-y-auto px-6 py-4 sm:px-9 sm:py-5">
            {children}
          </div>

          {/* Subtle Stationery Margin Return Strip */}
          <footer className="relative z-10 flex items-center justify-between gap-3 px-6 pt-2.5 pb-4 sm:px-9 sm:pb-5">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 border-b border-vino/35 pb-0.5 text-xs font-medium tracking-wide text-vino transition-colors hover:border-vino hover:text-vino-dark"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver al calendario</span>
            </button>
            <span className="font-letter text-sm text-tinta-suave italic">
              De Daniel para Gabi ♡
            </span>
          </footer>
        </article>
      )}
    </dialog>
  )
}
