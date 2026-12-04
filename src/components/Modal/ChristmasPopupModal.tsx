import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

interface ChristmasPopupModalProps {
  open: boolean
  onClose: () => void
}

export function ChristmasPopupModal({ open, onClose }: ChristmasPopupModalProps) {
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
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="w-[min(92vw,470px)] rounded-2xl shadow-[0_28px_80px_-20px_rgba(32,7,14,0.65)]"
    >
      {open && (
        <article className="relative overflow-clip rounded-2xl border-2 border-[#D9B77E] bg-[radial-gradient(ellipse_at_top,#7C1F3A_0%,#531125_58%,#330816_100%)] p-6 text-center text-crema sm:p-8">
          {/* Subtle winter snow sparkles */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {[
              { top: '12%', left: '14%', size: 3 },
              { top: '18%', left: '84%', size: 4 },
              { top: '38%', left: '10%', size: 3 },
              { top: '34%', left: '90%', size: 3 },
              { top: '78%', left: '16%', size: 3 },
              { top: '74%', left: '82%', size: 4 },
            ].map((dot, idx) => (
              <span
                key={idx}
                className="animate-twinkle absolute rounded-full bg-dorado-light/75"
                style={{
                  top: dot.top,
                  left: dot.left,
                  width: `${dot.size}px`,
                  height: `${dot.size}px`,
                  animationDelay: `${idx * 0.4}s`,
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mensaje"
            className="absolute top-3.5 right-3.5 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-dorado/55 bg-[#460D1E]/75 text-crema transition-colors hover:bg-[#6D1A33]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="relative z-10 flex flex-col items-center">
            {/* Festive Christmas Holly, Pine Sprigs & Golden Star Illustration */}
            <svg viewBox="0 0 120 56" className="mb-3 h-14 w-30" fill="none" aria-hidden="true">
              {/* Pine sprigs left & right */}
              <path d="M56 30 C40 24, 24 26, 12 34" stroke="#456556" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M64 30 C80 24, 96 26, 108 34" stroke="#456556" strokeWidth="2.4" strokeLinecap="round" />
              {/* Holly leaves */}
              <path
                d="M57 29 C46 18, 30 18, 25 27 C34 31, 44 33, 57 29 Z"
                fill="#2E5643"
                stroke="#EED5A8"
                strokeWidth="0.9"
              />
              <path
                d="M63 29 C74 18, 90 18, 95 27 C86 31, 76 33, 63 29 Z"
                fill="#2E5643"
                stroke="#EED5A8"
                strokeWidth="0.9"
              />
              {/* Golden Christmas Star at center */}
              <path
                d="M60 6 L63.6 15.2 L73.2 15.8 L65.8 22 L68.2 31.4 L60 26.2 L51.8 31.4 L54.2 22 L46.8 15.8 L56.4 15.2 Z"
                fill="#EED5A8"
                stroke="#AE874A"
                strokeWidth="1"
              />
              {/* Red winter holly berries */}
              <circle cx="54" cy="33" r="3.4" fill="#B82542" stroke="#F8D8DE" strokeWidth="0.7" />
              <circle cx="60" cy="36" r="3.6" fill="#9E1C36" stroke="#F8D8DE" strokeWidth="0.7" />
              <circle cx="66" cy="33" r="3.4" fill="#B82542" stroke="#F8D8DE" strokeWidth="0.7" />
            </svg>

            <p id={titleId} className="text-[11px] font-semibold tracking-[0.2em] text-dorado-light uppercase">
              Navidad contigo ♡
            </p>

            <p className="font-letter mt-4 text-[1.48rem] leading-[1.6] text-crema italic sm:text-[1.72rem]">
              ¿Qué harías por amor? jajaja qué no haría yo por Gabriela, esa es la pregunta
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-7 py-2.5 text-sm font-semibold text-tinta shadow-[0_12px_26px_-8px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5"
            >
              <span>Ver mi calendario ♡</span>
            </button>
          </div>
        </article>
      )}
    </dialog>
  )
}
