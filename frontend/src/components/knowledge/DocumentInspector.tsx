
import { useEffect, useRef } from 'react'

import {
  X,
  Copy,
  Database,
  FileSearch,
  ChevronDown,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'

import { motion } from 'motion/react'
import { toast } from 'sonner'

import KnowledgeArtwork from './KnowledgeArtwork'

import {
  useDocumentDetails,
} from '../../hooks/useDocumentDetails'

interface DocumentInspectorProps {
  documentId: string | null
  onClose: () => void
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`

  return `${(bytes / 1024).toFixed(2)} KB`
}

export default function DocumentInspector({
  documentId,
  onClose,
}: DocumentInspectorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const {
    document,
    isLoading,
    error,
    retry,
  } = useDocumentDetails(documentId)

  const isOpen = Boolean(documentId)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    }

    if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  async function copyChunk(content: string) {
    try {
      await navigator.clipboard.writeText(content)

      toast.success('Chunk copied successfully.')
    } catch {
      toast.error('Unable to copy the chunk.')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Knowledge document inspector"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      className="nimbus-inspector-dialog bg-transparent"
    >
      {isOpen && (
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 32,
          }}
          className="
            ml-auto flex h-full w-full max-w-[620px]
            flex-col overflow-hidden border-l border-line
            bg-canvas text-foreground shadow-2xl
          "
        >
          <header className="flex shrink-0 items-center justify-between border-b border-line bg-surface px-6 py-5">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-sage p-3 text-sage-foreground">
                <FileSearch size={22} />
              </div>

              <div>
                <h2 className="font-display font-semibold">
                  Document inspector
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Nimbus Knowledge Library
                </p>
              </div>

            </div>

            <button
              type="button"
              autoFocus
              aria-label="Close document inspector"
              onClick={onClose}
              className="rounded-full border border-line p-2.5 hover:bg-surface-hover"
            >
              <X size={20} />
            </button>

          </header>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:p-7">

            {isLoading && (
              <div
                role="status"
                className="flex flex-col items-center gap-4 py-24 text-muted"
              >
                <LoaderCircle
                  size={32}
                  className="animate-spin text-success"
                />

                <p className="text-sm">
                  Retrieving indexed knowledge...
                </p>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-3xl border border-line bg-surface p-8 text-center"
              >
                <AlertCircle
                  size={32}
                  className="mx-auto text-danger"
                />

                <h3 className="mt-4 font-display text-xl font-semibold">
                  Document unavailable
                </h3>

                <p className="mt-3 text-sm text-muted">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={retry}
                  className="mx-auto mt-6 flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm text-accent-foreground"
                >
                  <RefreshCw size={16} />
                  Try again
                </button>
              </div>
            )}

            {document && (
              <div
                key={document.id}
                className="space-y-6"
              >

                {/* Document identity */}

                <div className="relative overflow-hidden rounded-[1.75rem] bg-sage p-6 text-sage-foreground">

                  <KnowledgeArtwork
                    variant={document.file_type}
                    className="mx-auto size-36 opacity-70"
                  />

                  <p className="text-[10px] uppercase tracking-[0.2em]">
                    {document.file_type} document
                  </p>

                  <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">
                    {document.title}.
                  </h3>

                  <p className="mt-2 break-all text-xs opacity-75">
                    {document.filename}
                  </p>

                </div>


                {/* Document statistics */}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                  {[
                    {
                      label: 'File size',
                      value: formatFileSize(
                        document.size_bytes,
                      ),
                    },
                    {
                      label: 'Indexed chunks',
                      value: document.chunk_count,
                    },
                    {
                      label: 'Index status',
                      value: document.is_indexed
                        ? 'Indexed'
                        : 'Not indexed',
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-line bg-surface p-4"
                    >
                      <p className="font-display text-lg font-semibold">
                        {stat.value}
                      </p>

                      <p className="mt-1 text-[11px] text-muted">
                        {stat.label}
                      </p>
                    </div>
                  ))}

                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">

                  <span>
                    File modified:
                    {' '}
                    {new Date(
                      document.updated_at,
                    ).toLocaleDateString()}
                  </span>

                  {document.is_indexed && (
                    <span className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 size={14} />
                      Indexed source
                    </span>
                  )}

                </div>


                {/* Actual ChromaDB chunks */}

                <div className="border-t border-line pt-6">

                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                    Vector database
                  </p>

                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                    Indexed knowledge.
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Inspect the stored text available
                    to the retrieval system.
                  </p>

                </div>

                {document.chunks.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">
                    No indexed chunks are available
                    for this document.
                  </div>
                )}

                <div className="space-y-3">

                  {document.chunks.map(
                    (chunk, index) => (
                      <details
                        key={chunk.id}
                        open={index === 0}
                        className="group rounded-2xl border border-line bg-surface"
                      >

                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5">

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-success">
                              Chunk {String(index + 1).padStart(2, '0')}
                            </p>

                            <p className="mt-1 text-[11px] text-muted">
                              {chunk.character_count} characters
                            </p>
                          </div>

                          <ChevronDown
                            size={18}
                            className="text-muted transition-transform group-open:rotate-180"
                          />

                        </summary>

                        <div className="border-t border-line p-5">

                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                            {chunk.content}
                          </p>

                          <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">

                            <span className="min-w-0 truncate font-mono text-[10px] text-muted" title={chunk.id}>
                              ID: {chunk.id}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                void copyChunk(chunk.content)
                              }
                              className="flex shrink-0 items-center gap-2 rounded-full border border-line px-3 py-2 text-xs hover:bg-surface-hover"
                            >
                              <Copy size={14} />
                              Copy
                            </button>

                          </div>

                        </div>

                      </details>
                    ),
                  )}

                </div>

                <p className="text-xs leading-relaxed text-muted">
                  These are stored retrieval chunks,
                  not necessarily the complete original
                  document or the exact chunks used in
                  a particular answer.
                </p>

              </div>
            )}

          </div>

          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-surface px-6 py-4">

            <div className="flex items-center gap-2 text-xs text-muted">
              <Database
                size={16}
                className="text-success"
              />

              Powered by ChromaDB
            </div>

            <span className="text-[10px] text-muted">
              Read-only inspection
            </span>

          </footer>

        </motion.aside>
      )}
    </dialog>
  )
}
