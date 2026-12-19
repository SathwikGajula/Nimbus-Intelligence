
import { motion } from 'motion/react'

interface KnowledgeArtworkProps {
  variant: string
  className?: string
}

export default function KnowledgeArtwork({
  variant,
  className = '',
}: KnowledgeArtworkProps) {
  return (
    <motion.svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={className}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <g
        stroke="currentColor"
        strokeWidth="1.2"
      >

        {variant === 'Markdown' && (
          <>
            {Array.from({ length: 8 }, (_, i) => (
              <rect
                key={i}
                x="44"
                y="26"
                width="72"
                height="108"
                rx="9"
                transform={`rotate(${i * 9 - 31.5} 80 80)`}
              />
            ))}
          </>
        )}

        {variant === 'PDF' && (
          <>
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse
                key={i}
                cx="80"
                cy="80"
                rx="56"
                ry="27"
                transform={`rotate(${i * 20} 80 80)`}
              />
            ))}
          </>
        )}

        {variant === 'Word' && (
          <>
            {Array.from({ length: 7 }, (_, i) => (
              <rect
                key={i}
                x={24 + i * 7}
                y={24 + i * 7}
                width={112 - i * 14}
                height={112 - i * 14}
                rx="8"
                transform={`rotate(${i * 12} 80 80)`}
              />
            ))}
          </>
        )}

        {variant === 'CSV' && (
          <>
            {Array.from({ length: 6 }, (_, row) =>
              Array.from({ length: 6 }, (_, col) => (
                <rect
                  key={`${row}-${col}`}
                  x={26 + col * 18}
                  y={26 + row * 18}
                  width="13"
                  height="13"
                  rx="3"
                  transform={`rotate(${(row + col) * 3} ${32 + col * 18} ${32 + row * 18})`}
                />
              )),
            )}
          </>
        )}

        {variant === 'HTML' && (
          <>
            {Array.from({ length: 7 }, (_, i) => (
              <circle
                key={i}
                cx="80"
                cy="80"
                r={15 + i * 8}
              />
            ))}

            <path d="M20 80 H140 M80 20 V140" />
          </>
        )}

        {variant === 'Image' && (
          <>
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d={`
                  M ${20 + i * 4} 120
                  Q 50 ${20 + i * 7}
                  80 ${80 + i * 3}
                  T ${140 - i * 4} 40
                `}
              />
            ))}
          </>
        )}

      </g>

      <circle
        cx="80"
        cy="80"
        r="4"
        fill="currentColor"
      />
    </motion.svg>
  )
}
