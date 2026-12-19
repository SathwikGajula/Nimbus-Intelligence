import { ChartNoAxesCombined } from 'lucide-react'

export default function InsightsPage() {
  return (
    <section className="mx-auto max-w-5xl py-10">

      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        Workspace / Insights
      </p>

      <h1 className="mt-5 font-display text-5xl font-semibold tracking-tight">
        Intelligence in numbers.
      </h1>

      <p className="mt-4 text-muted">
        Understand how your AI assistant performs.
      </p>

      <div className="mt-10 rounded-[2rem] border border-line bg-surface p-12 text-center">

        <ChartNoAxesCombined
          size={42}
          className="mx-auto text-muted"
        />

        <h2 className="mt-5 font-display text-xl font-semibold">
          AI performance and evaluation
        </h2>

        <p className="mt-2 text-sm text-muted">
          Evaluation dashboard integration is coming soon.
        </p>

      </div>

    </section>
  )
}
