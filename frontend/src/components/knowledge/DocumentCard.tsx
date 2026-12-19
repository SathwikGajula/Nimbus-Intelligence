
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Monitor,
  Table2,
  CalendarDays,
  ChartColumn,
  CheckCircle2,
  CircleAlert,
} from 'lucide-react'

import { motion } from 'motion/react'

import KnowledgeArtwork from './KnowledgeArtwork'

import type {
  KnowledgeDocument,
  KnowledgeView,
} from '../../types/knowledge'

interface DocumentCardProps {
  document: KnowledgeDocument
  index: number
  view: KnowledgeView
  onSelect: (document: KnowledgeDocument) => void
}

const fileStyles = {
  Markdown: {
    icon: BookOpen,
    color: 'bg-sage text-sage-foreground',
  },

  PDF: {
    icon: FileText,
    color: 'bg-sand text-sand-foreground',
  },

  Word: {
    icon: Monitor,
    color: 'bg-lavender text-lavender-foreground',
  },

  CSV: {
    icon: Table2,
    color: 'bg-sage text-sage-foreground',
  },

  HTML: {
    icon: CalendarDays,
    color: 'bg-sand text-sand-foreground',
  },

  Image: {
    icon: ChartColumn,
    color: 'bg-lavender text-lavender-foreground',
  },
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function DocumentCard({
  document,
  index,
  view,
  onSelect,
}: DocumentCardProps) {
  const style =
    fileStyles[
      document.file_type as keyof typeof fileStyles
    ] ?? {
      icon: FileText,
      color: 'bg-surface-hover text-foreground',
    }

  const Icon = style.icon

  const StatusIcon = document.is_indexed
    ? CheckCircle2
    : CircleAlert

  const statusClass = document.is_indexed
    ? 'text-success'
    : 'text-danger'

  const chunkLabel =
    `${document.chunk_count} ${
      document.chunk_count === 1
        ? 'chunk'
        : 'chunks'
    }`

  if (view === 'list') {
    return (
      <motion.button
        layout
        type="button"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        onClick={() => onSelect(document)}
        className="
          group flex w-full items-center
          gap-4 rounded-2xl border border-line
          bg-surface p-4 text-left
          transition-colors
          hover:bg-surface-hover
        "
      >

        <div
          className={`
            flex size-12 shrink-0 items-center
            justify-center rounded-xl
            ${style.color}
          `}
        >
          <Icon size={22} strokeWidth={1.6} />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="truncate text-sm font-semibold">
            {document.title}
          </h3>

          <p className="mt-1 truncate text-xs text-muted">
            {document.filename}
          </p>

          <p className="mt-1 text-[10px] text-muted sm:hidden">
            {formatFileSize(document.size_bytes)}
            {' · '}
            {chunkLabel}
          </p>

        </div>

        <div className="hidden text-right text-xs text-muted sm:block">
          <p>{formatFileSize(document.size_bytes)}</p>
          <p className="mt-1">{chunkLabel}</p>
        </div>

        <div
          className={`
            flex shrink-0 items-center gap-1.5
            text-xs ${statusClass}
          `}
        >
          <StatusIcon size={15} />

          <span className="hidden md:inline">
            {document.is_indexed
              ? 'Indexed'
              : 'Not indexed'}
          </span>
        </div>

        <ArrowUpRight
          size={17}
          className="
            shrink-0 text-muted
            transition-transform
            group-hover:-translate-y-0.5
            group-hover:translate-x-0.5
          "
        />

      </motion.button>
    )
  }

  return (
    <motion.button
      layout
      type="button"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index, 8) * 0.05,
      }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(document)}
      className="
        group flex h-full min-w-0 flex-col
        rounded-[1.75rem] border border-line
        bg-surface p-3 text-left
        transition-shadow
        hover:shadow-xl hover:shadow-black/5
      "
    >

      {/* Document artwork */}

      <div
        className={`
          relative flex h-36 items-center
          justify-center overflow-hidden
          rounded-[1.2rem]
          ${style.color}
        `}
      >

        <span className="absolute left-4 top-4 text-[10px] font-medium uppercase tracking-[0.15em]">
          {document.file_type}
        </span>

        <KnowledgeArtwork
          variant={document.file_type}
          className="
            size-36 opacity-65
            transition-transform duration-700
            group-hover:rotate-6
            group-hover:scale-110
          "
        />

        <div className="absolute bottom-3 right-3 rounded-xl bg-white/30 p-2">
          <Icon size={18} strokeWidth={1.5} />
        </div>

      </div>


      {/* Document information */}

      <div className="flex flex-1 flex-col px-3 pb-2 pt-5">

        <h3 className="font-display text-lg font-semibold tracking-tight">
          {document.title}
        </h3>

        <p className="mt-1 break-all text-xs text-muted">
          {document.filename}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-muted">

          <span className="rounded-full bg-canvas px-3 py-1.5">
            {formatFileSize(document.size_bytes)}
          </span>

          <span className="rounded-full bg-canvas px-3 py-1.5">
            {chunkLabel}
          </span>

        </div>

        <div className="flex-1" />

        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">

          <div
            className={`
              flex items-center gap-1.5
              text-xs ${statusClass}
            `}
          >
            <StatusIcon size={15} />

            {document.is_indexed
              ? 'Indexed'
              : 'Not indexed'}
          </div>

          <div
            className="
              flex size-9 items-center
              justify-center rounded-full
              border border-line
              transition-colors
              group-hover:border-accent
              group-hover:bg-accent
              group-hover:text-accent-foreground
            "
          >
            <ArrowUpRight size={18} />
          </div>

        </div>

      </div>

    </motion.button>
  )
}
