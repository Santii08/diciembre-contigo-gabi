import { motion } from 'framer-motion'

interface LetterProps {
  title?: string
  body: string
  className?: string
  isPoem?: boolean
}

export function Letter({ title, body, className = '', isPoem = false }: LetterProps) {
  const paragraphs = body.split('\n\n')

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`paper-artisan relative mx-auto max-w-2xl rounded-xl border border-dorado/55 p-6 shadow-[0_14px_34px_-20px_rgba(121,45,71,0.28)] sm:p-9 ${className}`}
    >
      {/* Inner stationery blind rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-lg border border-rosa/60"
      />

      {/* Pressed botanical flourish in corner */}
      <svg
        viewBox="0 0 42 42"
        className="pointer-events-none absolute top-2 right-2 h-6 w-6 opacity-75 sm:top-3 sm:right-3 sm:h-8 sm:w-8"
        fill="none"
        aria-hidden="true"
      >
        <path d="M10 34 C16 24, 21 17, 27 10" stroke="#456556" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M27 10 C21 12, 20 8, 24 4 C26 6, 27 8, 27 10 Z" fill="#EFCFD4" stroke="#792D47" strokeWidth="0.8" />
        <path d="M27 10 C32 11, 34 7, 30 3 C28 5, 27 7, 27 10 Z" fill="#792D47" fillOpacity="0.55" />
      </svg>

      <div className="relative z-10">
        {title && (
          <div className="mb-5 px-5 text-center sm:px-7">
            <h2 className="font-display text-xl font-semibold text-vino sm:text-3xl">
              {title}
            </h2>
            <div className="mx-auto mt-2.5 flex items-center justify-center gap-2" aria-hidden="true">
              <span className="h-px w-10 bg-dorado/75" />
              <span className="h-1.5 w-1.5 rotate-45 bg-vino/60" />
              <span className="h-px w-10 bg-dorado/75" />
            </div>
          </div>
        )}
        <div
          className={`font-letter space-y-4 text-lg leading-relaxed text-tinta sm:text-[1.28rem] sm:leading-[1.78] ${
            isPoem ? 'text-center italic' : ''
          }`}
        >
          {paragraphs.map((p, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      </div>
    </motion.article>
  )
}
