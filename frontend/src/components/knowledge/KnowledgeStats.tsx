
import {
  Files,
  Layers3,
  Network,
  CheckCircle2,
} from 'lucide-react'

import { motion } from 'motion/react'

import type {
  KnowledgeOverview,
} from '../../types/knowledge'

interface KnowledgeStatsProps {
  overview: KnowledgeOverview
}

export default function KnowledgeStats({
  overview,
}: KnowledgeStatsProps) {
  const stats = [
    {
      label: 'Knowledge sources',

      value: String(
        overview.total_documents,
      ).padStart(2, '0'),

      description:
        `${overview.indexed_documents} indexed documents`,

      icon: Files,

      className: 'bg-sage text-sage-foreground',
    },

    {
      label: 'Indexed chunks',

      value: overview.total_chunks,

      description: 'Searchable knowledge units',

      icon: Layers3,

      className: 'bg-sand text-sand-foreground',
    },

    {
      label: 'Vector dimensions',

      value: overview.vector_dimensions,

      description: 'Semantic representation',

      icon: Network,

      className: 'bg-lavender text-lavender-foreground',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">

      {stats.map((stat, index) => {
        const Icon = stat.icon

        return (
          <motion.article
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: index * 0.08,
            }}
            className={`
              rounded-[1.5rem] p-5 md:p-6
              ${stat.className}
            `}
          >

            <div className="flex items-center justify-between">

              <Icon
                size={22}
                strokeWidth={1.5}
              />

              <span className="text-[10px] tracking-widest opacity-60">
                0{index + 1}
              </span>

            </div>

            <p className="mt-6 font-display text-4xl font-semibold tracking-[-0.06em] tabular-nums md:text-5xl">
              {stat.value}
            </p>

            <h3 className="mt-2 text-sm font-semibold">
              {stat.label}
            </h3>

            <div className="mt-2 flex items-center gap-1.5 text-[11px] opacity-75">

              {index === 0 &&
                overview.indexed_documents ===
                  overview.total_documents &&
                overview.total_documents > 0 && (
                  <CheckCircle2 size={13} />
                )}

              {stat.description}

            </div>

          </motion.article>
        )
      })}

    </div>
  )
}
