
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  Search,
  LayoutGrid,
  List,
  RefreshCw,
  Database,
  AlertCircle,
  FileSearch,
  X,
} from 'lucide-react'

import {
  AnimatePresence,
  motion,
} from 'motion/react'

import { useKnowledge } from '../hooks/useKnowledge'

import KnowledgeArtwork from '../components/knowledge/KnowledgeArtwork'
import KnowledgeStats from '../components/knowledge/KnowledgeStats'
import DocumentCard from '../components/knowledge/DocumentCard'
import DocumentInspector from '../components/knowledge/DocumentInspector'

import type {
  KnowledgeDocument,
  KnowledgeView,
} from '../types/knowledge'

function KnowledgeSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading knowledge library"
      className="animate-pulse space-y-8"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="h-44 rounded-[1.5rem] border border-line bg-surface p-6"
          >
            <div className="size-6 rounded-lg bg-surface-hover" />
            <div className="mt-6 h-10 w-20 rounded-lg bg-surface-hover" />
            <div className="mt-4 h-3 w-32 max-w-full rounded-full bg-surface-hover" />
          </div>
        ))}
      </div>

      <div className="h-12 rounded-xl border border-line bg-surface" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="rounded-[1.75rem] border border-line bg-surface p-3"
          >
            <div className="h-36 rounded-[1.2rem] bg-surface-hover" />

            <div className="space-y-4 p-4">
              <div className="h-5 w-3/4 rounded-full bg-surface-hover" />
              <div className="h-3 w-1/2 rounded-full bg-surface-hover" />
              <div className="h-8 w-full rounded-xl bg-surface-hover" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function KnowledgePage() {
  const {
    overview,
    isLoading,
    error,
    refresh,
  } = useKnowledge()

  const [searchParams, setSearchParams] =
    useSearchParams()

  const selectedDocumentId =
    searchParams.get('source')

  const [search, setSearch] = useState('')
  const [fileType, setFileType] = useState('All')

  const [view, setView] =
    useState<KnowledgeView>('grid')

  const documents = overview?.documents ?? []

  const fileTypes = [
    'All',
    ...new Set(
      documents.map(
        (document) => document.file_type,
      ),
    ),
  ]

  const query = search.trim().toLowerCase()

  const filteredDocuments = documents.filter(
    (document) => {
      const matchesSearch =
        document.title.toLowerCase().includes(query) ||
        document.filename.toLowerCase().includes(query) ||
        document.file_type.toLowerCase().includes(query)

      const matchesType =
        fileType === 'All' ||
        document.file_type === fileType

      return matchesSearch && matchesType
    },
  )

  function selectDocument(
    document: KnowledgeDocument,
  ) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)

      next.set('source', document.id)

      return next
    })
  }

  function closeInspector() {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)

      next.delete('source')

      return next
    }, { replace: true })
  }

  function clearFilters() {
    setSearch('')
    setFileType('All')
  }

  return (
    <section className="mx-auto max-w-6xl">

      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          Workspace / Knowledge
        </span>

        <span className="text-[11px] tracking-widest text-muted">
          02 — LIBRARY
        </span>
      </div>

      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative flex items-center justify-between gap-5 py-10 md:py-14"
      >
        <div className="min-w-0 flex-1">

          <p className="mb-4 flex items-center gap-2 text-xs font-medium text-success">
            <Database size={15} />
            Your connected knowledge base
          </p>

          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.065em] sm:text-5xl lg:text-6xl">
            Knowledge,
            <span className="block text-muted">
              beautifully organized.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted md:text-base">
            Explore the documents, indexed knowledge
            and information behind every intelligent
            answer from Nimbus.
          </p>

        </div>

        <div className="hidden shrink-0 sm:block">

          <motion.div
            animate={{
              y: [0, -8, 0],
              rotate: [0, 3, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="flex size-40 items-center justify-center rounded-full bg-sage text-sage-foreground lg:size-52"
          >
            <KnowledgeArtwork
              variant="Markdown"
              className="size-36 opacity-70 lg:size-48"
            />
          </motion.div>

        </div>
      </motion.header>

      {isLoading && !overview && (
        <KnowledgeSkeleton />
      )}

      {error && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-[1.75rem] border border-line bg-surface p-8 text-center md:p-12"
        >
          <AlertCircle
            size={32}
            className="mx-auto text-danger"
          />

          <h2 className="mt-5 font-display text-xl font-semibold">
            Unable to load knowledge
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {error}
          </p>

          <button
            type="button"
            onClick={refresh}
            disabled={isLoading}
            className="mx-auto mt-6 flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? 'animate-spin' : ''}
            />

            Try again
          </button>
        </motion.div>
      )}

      {overview && (
        <>
          <KnowledgeStats overview={overview} />

          <div className="mt-12 flex flex-wrap items-end justify-between gap-4">

            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                Your knowledge collection
              </p>

              <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em]">
                Explore documents.
              </h2>
            </div>

            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              aria-label="Refresh knowledge library"
              className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-xs text-muted hover:bg-surface-hover disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={isLoading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">

            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 focus-within:border-success">

              <Search
                size={19}
                className="shrink-0 text-muted"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                aria-label="Search knowledge documents"
                placeholder="Search documents..."
                className="nimbus-knowledge-search min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="text-muted hover:text-foreground"
                >
                  <X size={17} />
                </button>
              )}

            </div>

            <div className="flex shrink-0 items-center gap-1 self-start rounded-2xl border border-line bg-surface p-1.5 sm:self-auto">

              {([
                { value: 'grid', icon: LayoutGrid, label: 'Grid' },
                { value: 'list', icon: List, label: 'List' },
              ] as const).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setView(item.value)}
                  aria-label={`${item.label} view`}
                  aria-pressed={view === item.value}
                  className={`
                    flex items-center gap-2 rounded-xl
                    px-4 py-2.5 text-xs transition-colors
                    ${view === item.value
                      ? 'bg-foreground text-canvas'
                      : 'text-muted hover:bg-surface-hover'}
                  `}
                >
                  <item.icon size={17} />
                  {item.label}
                </button>
              ))}

            </div>

          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">

            {fileTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFileType(type)}
                aria-pressed={fileType === type}
                className={`
                  rounded-full border px-4 py-2
                  text-xs font-medium transition-colors
                  ${fileType === type
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-line bg-surface text-muted hover:bg-surface-hover'}
                `}
              >
                {type}
              </button>
            ))}

          </div>

          <p
            aria-live="polite"
            className="mb-4 mt-6 text-xs text-muted"
          >
            Showing {filteredDocuments.length}
            {' '}of {documents.length} documents
          </p>

          <AnimatePresence mode="wait">

            {filteredDocuments.length > 0 ? (
              <motion.div
                key={view}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={
                  view === 'grid'
                    ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'
                    : 'flex flex-col gap-3'
                }
              >
                {filteredDocuments.map(
                  (document, index) => (
                    <DocumentCard
                      key={document.id}
                      document={document}
                      index={index}
                      view={view}
                      onSelect={selectDocument}
                    />
                  ),
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-[1.75rem] border border-dashed border-line bg-surface px-6 py-16 text-center"
              >
                <FileSearch
                  size={38}
                  strokeWidth={1.3}
                  className="mx-auto text-muted"
                />

                <h3 className="mt-5 font-display text-xl font-semibold">
                  No documents found.
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Try another keyword or file type.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-full border border-line px-5 py-2.5 text-xs font-medium hover:bg-surface-hover"
                >
                  Clear filters
                </button>
              </motion.div>
            )}

          </AnimatePresence>

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">

            <div className="flex items-center gap-2 text-xs text-muted">
              <Database
                size={16}
                className="text-success"
              />

              Powered by ChromaDB
            </div>

            <span className="rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[10px] text-muted">
              {overview.collection_name}
            </span>

          </footer>
        </>
      )}

      <DocumentInspector
        key={selectedDocumentId ?? 'closed'}
        documentId={selectedDocumentId}
        onClose={closeInspector}
      />

    </section>
  )
}
