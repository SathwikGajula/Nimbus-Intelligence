import type { ArtworkType } from '../../constants/workspace'
import { cn } from '../../utils/cn'

interface GeometricArtworkProps {
  type: ArtworkType
  className?: string
}

export default function GeometricArtwork({
  type,
  className,
}: GeometricArtworkProps) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none h-full w-full',
        className,
      )}
    >

      {type === 'wellbeing' &&
        Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x="53"
            y="15"
            width="54"
            height="130"
            rx="27"
            transform={`rotate(${i * 15} 80 80)`}
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.65"
          />
        ))}


      {type === 'rewards' &&
        Array.from({ length: 11 }, (_, i) => (
          <ellipse
            key={i}
            cx="80"
            cy={30 + i * 10}
            rx={50 - Math.abs(5 - i) * 3}
            ry="18"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.65"
          />
        ))}


      {type === 'support' &&
        Array.from({ length: 10 }, (_, i) => (
          <rect
            key={i}
            x={25 + i * 5}
            y={25 + i * 5}
            width={110 - i * 10}
            height={110 - i * 10}
            rx="10"
            transform={`rotate(${i * 12} 80 80)`}
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.7"
          />
        ))}


      {type === 'growth' &&
        Array.from({ length: 16 }, (_, i) => (
          <ellipse
            key={i}
            cx="80"
            cy="80"
            rx="22"
            ry="70"
            transform={`rotate(${i * 11.25} 80 80)`}
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.8"
          />
        ))}

      <circle
        cx="80"
        cy="80"
        r="5"
        fill="currentColor"
      />

    </svg>
  )
}
