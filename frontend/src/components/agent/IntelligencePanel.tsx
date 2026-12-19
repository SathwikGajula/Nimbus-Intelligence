
import {
  PanelRightClose,
  ShieldCheck,
  FileText,
  Clock3,
  RefreshCw,
  Info,
  AlertCircle,
  Workflow,
  ArrowUpRight,
} from 'lucide-react'

import { motion } from 'motion/react'
import { Link } from 'react-router-dom'

import type {
  ChatMessage,
} from '../../types/chat'

interface IntelligencePanelProps {
  message?: ChatMessage
  onClose: () => void
}

export default function IntelligencePanel({
  message,
  onClose,
}: IntelligencePanelProps) {
  const response = message?.response

  const accepted =
    response?.answer_is_valid &&
    response.success

  const hasError =
    message?.isError ||
    response?.success === false

  const statusLabel = !message
    ? 'Awaiting response'
    : hasError
      ? 'Request unsuccessful'
      : response?.status === 'fallback'
        ? 'Fallback response'
        : accepted
          ? 'Evaluator accepted'
          : 'Not accepted'

  const StatusIcon = hasError
    ? AlertCircle
    : accepted
      ? ShieldCheck
      : Info

  const metrics = [
    {
      label: 'Response time',
      value:
        message?.latencyMs !== undefined
          ? `${(message.latencyMs / 1000).toFixed(2)}s`
          : '—',
      icon: Clock3,
    },
    {
      label: 'Retries',
      value: hasError
        ? '—'
        : response?.retry_count ?? '—',
      icon: RefreshCw,
    },
    {
      label: 'Sources',
      value: response?.sources.length ?? '—',
      icon: FileText,
    },
  ]

  return (
    <motion.aside
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 12 }}
      className="
        h-fit min-w-0 rounded-[1.75rem]
        border border-line bg-surface
        p-5 lg:sticky lg:top-28
      "
    >

      <div className="flex items-center justify-between gap-3">

        <h2 className="font-display text-lg font-semibold tracking-tight">
          Intelligence.
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close intelligence panel"
          className="rounded-xl p-2 text-muted hover:bg-surface-hover"
        >
          <PanelRightClose size={18} />
        </button>

      </div>

      <p className="mt-2 text-xs leading-relaxed text-muted">
        Explore the information behind this response.
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-canvas p-4">

        <p className="text-[10px] uppercase tracking-widest text-muted">
          Response status
        </p>

        <div
          className={`
            mt-3 flex items-center gap-2 text-sm font-medium
            ${hasError
              ? 'text-danger'
              : accepted
                ? 'text-success'
                : 'text-muted'}
          `}
        >
          <StatusIcon size={18} />
          {statusLabel}
        </div>

      </div>


      {/* Actual response metrics */}

      <div className="mt-6 space-y-3">

        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-xs text-muted">
              <metric.icon size={15} />
              {metric.label}
            </div>

            <span className="text-sm font-medium tabular-nums">
              {metric.value}
            </span>
          </div>
        ))}

      </div>


      {/* Connected knowledge sources */}

      <div className="mt-6 border-t border-line pt-5">

        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
          Knowledge sources
        </h3>

        <div className="mt-4 space-y-2">

          {response?.sources.length ? (
            response.sources.map((source) => {
              const filename = source
                .replace(/\\/g, '/')
                .split('/')
                .pop() || source

              const extension =
                filename.split('.').pop()?.toUpperCase()

              return (
                <Link
                  key={source}
                  to={`/knowledge?source=${encodeURIComponent(filename)}`}
                  className="
                    group flex items-center gap-3
                    rounded-2xl border border-line
                    bg-canvas p-3 transition-colors
                    hover:border-success
                    hover:bg-surface-hover
                  "
                >

                  <div className="rounded-xl bg-sage p-2.5 text-sage-foreground">
                    <FileText size={17} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="truncate text-xs font-medium">
                      {filename}
                    </p>

                    <p className="mt-1 text-[10px] text-muted">
                      {extension} · Inspect source
                    </p>

                  </div>

                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />

                </Link>
              )
            })
          ) : (
            <p className="rounded-xl bg-canvas p-4 text-xs leading-relaxed text-muted">
              No knowledge sources reported.
            </p>
          )}

        </div>

      </div>

      <div className="mt-6 border-t border-line pt-5">

        <div className="flex items-center gap-2 text-xs font-medium">
          <Workflow
            size={16}
            className="text-success"
          />

          Powered by LangGraph
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Response evaluation is an AI assessment,
          not a guarantee of factual accuracy.
          Sources indicate retrieved context.
        </p>

      </div>

    </motion.aside>
  )
}
