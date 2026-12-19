import { workspaceCategories } from '../../constants/workspace'
import BentoCard from './BentoCard'

interface BentoGridProps {
  onSelect: (question: string) => void
}

export default function BentoGrid({
  onSelect,
}: BentoGridProps) {
  return (
    <section
      aria-labelledby="explore-heading"
      className="mt-12"
    >

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <h2
          id="explore-heading"
          className="font-display text-xl font-semibold tracking-tight"
        >
          Explore your workplace
        </h2>

        <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
          Curated for you
        </span>

      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {workspaceCategories.map((category, index) => (
          <BentoCard
            key={category.id}
            category={category}
            index={index}
            onSelect={onSelect}
          />
        ))}

      </div>

    </section>
  )
}
