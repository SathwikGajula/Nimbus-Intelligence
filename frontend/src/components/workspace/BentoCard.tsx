import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'

import type { WorkspaceCategory } from '../../constants/workspace'

import GeometricArtwork from './GeometricArtwork'
import { cn } from '../../utils/cn'

interface BentoCardProps {
  category: WorkspaceCategory
  index: number
  onSelect: (question: string) => void
}

export default function BentoCard({
  category,
  index,
  onSelect,
}: BentoCardProps) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
      }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(category.question)}
      className={cn(
        'group relative isolate flex min-h-60',
        'flex-col justify-between overflow-hidden',
        'rounded-[1.75rem] p-6 text-left md:p-7',
        'transition-shadow hover:shadow-xl',
        'hover:shadow-black/5',
        category.className,
        category.wide && 'md:col-span-2',
      )}
    >

      {/* Category label */}

      <div className="relative z-10 flex items-center justify-between">

        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-75">
          {category.number} / {category.category}
        </span>

        <div
          className="
            flex size-9 items-center justify-center
            rounded-full border border-current/20
            transition-transform duration-300
            group-hover:rotate-12
          "
        >
          <ArrowUpRight size={19} />
        </div>

      </div>


      {/* Geometric illustration */}

      <div
        className={cn(
          'absolute right-0 top-1/2 -z-10',
          'w-36 -translate-y-1/2 opacity-35',
          'transition-all duration-700',
          'group-hover:scale-110',
          'group-hover:rotate-12',
          'group-hover:opacity-60',
          category.wide && 'md:right-8 md:w-52',
          category.artwork === 'growth' &&
            'text-[#d8f39e]',
        )}
      >
        <GeometricArtwork type={category.artwork} />
      </div>


      {/* Card content */}

      <div className="relative z-10 mt-12">

        <h2
          className={cn(
            'font-display text-2xl font-semibold',
            'leading-tight tracking-[-0.045em]',
            category.wide && 'md:text-4xl',
          )}
        >
          {category.title}
        </h2>

        <p className="mt-2 max-w-[240px] text-sm opacity-80">
          {category.description}
        </p>

      </div>

    </motion.button>
  )
}
