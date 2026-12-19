import {
  ArrowUpRight,
  MessageCircle,
  Sparkles,
} from 'lucide-react'

import { suggestedQuestions } from '../../constants/workspace'

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void
}

export default function SuggestedQuestions({
  onSelect,
}: SuggestedQuestionsProps) {
  return (
    <section
      aria-labelledby="suggested-heading"
      className="mt-12"
    >

      <div className="mb-5 flex items-center gap-2">

        <Sparkles
          size={18}
          className="text-success"
        />

        <h2
          id="suggested-heading"
          className="font-display text-xl font-semibold tracking-tight"
        >
          A little inspiration
        </h2>

      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

        {suggestedQuestions.map((question) => (

          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            className="
              group flex items-center gap-3
              rounded-2xl border border-line
              bg-surface p-4 text-left
              transition-colors duration-200
              hover:bg-surface-hover
            "
          >

            <div
              className="
                flex size-9 shrink-0
                items-center justify-center
                rounded-xl bg-canvas text-muted
              "
            >
              <MessageCircle size={17} />
            </div>

            <span className="flex-1 text-sm leading-relaxed">
              {question}
            </span>

            <ArrowUpRight
              size={18}
              className="
                shrink-0 text-muted
                transition-transform duration-200
                group-hover:-translate-y-0.5
                group-hover:translate-x-0.5
                group-hover:text-foreground
              "
            />

          </button>

        ))}

      </div>

    </section>
  )
}
