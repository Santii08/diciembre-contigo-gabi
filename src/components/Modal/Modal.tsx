import { ArrowLeft, X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
}

export function Modal({ open, onClose, title, subtitle, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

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

    // Fallback light dismiss when closedby="any" is unsupported (e.g. Safari)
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
      className="w-[min(94vw,760px)] rounded-3xl shadow-[0_30px_90px_-18px_rgba(45,14,24,0.6)]"
    >
      {open && (
        <div className="paper-card flex max-h-[90dvh] flex-col overflow-clip rounded-3xl border border-dorado/45 text-tinta">
          {/* Header */}
          <header className="flex items-start justify-between gap-3 border-b border-rosa/60 bg-blanco/90 px-5 py-4 sm:px-7">
            <div className="min-w-0">
              {subtitle && (
                <p className="text-xs font-medium tracking-[0.14em] text-dorado-dark uppercase">
                  {subtitle}
                </p>
              )}
              <h1 id={titleId} className="font-display text-xl font-semibold text-vino sm:text-2xl">
                {title}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Cerrar ventana"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-rosa/70 bg-crema text-vino transition-colors hover:bg-rosa-suave"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>

          {/* Body */}
          <div className="dialog-scroll-body flex-1 overflow-y-auto px-5 py-6 sm:px-8">
            {children}
          </div>

          {/* Footer */}
          <footer className="flex items-center justify-between border-t border-rosa/50 bg-blanco/90 px-5 py-3.5 sm:px-7">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-vino/25 bg-crema px-4 py-2 text-sm font-medium text-vino transition-colors hover:bg-rosa-suave"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Regresar al calendario</span>
            </button>
            <span className="text-xs text-tinta-suave italic">Diciembre contigo, Gabi ♡</span>
          </footer>
        </div>
      )}
    </dialog>
  )
}
