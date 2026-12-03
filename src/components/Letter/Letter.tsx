import { motion } from 'framer-motion'

interface LetterProps {
  title?: string
  body: string
  className?: string
}

export function Letter({ title, body, className = '' }: LetterProps) {
  const paragraphs = body.split('\n\n')

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`paper-card relative mx-auto max-w-2xl rounded-2xl border border-dorado/40 p-6 shadow-sm sm:p-9 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-xl border border-rosa/55"
      />
      <div className="relative z-10">
        {title && (
          <h2 className="font-display mb-5 border-b border-dorado/30 pb-3 text-center text-2xl font-semibold text-vino sm:text-3xl">
            {title}
          </h2>
        )}
        <div className="font-letter space-y-4 text-lg leading-relaxed text-tinta sm:text-[1.28rem] sm:leading-[1.75]">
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
