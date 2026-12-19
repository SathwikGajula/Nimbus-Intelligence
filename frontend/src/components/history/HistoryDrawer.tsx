import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Asterisk,
  Plus,
  Search,
  X,
  MessageSquare,
  Pencil,
  Trash2,
  Check,
  HardDrive,
  History,
} from 'lucide-react'

import {
  AnimatePresence,
  motion,
} from 'motion/react'

import type {
  Conversation,
} from '../../types/conversation'

interface HistoryDrawerProps {
  open: boolean
  conversations: Conversation[]
  activeConversationId: string | null
  onClose: () => void
  onNew: () => void
  onSelect: (id: string) => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
}

const groups = [
  'Today',
  'Yesterday',
  'Previous 7 days',
  'Older',
] as const

function getDateGroup(date: string) {
  const now = new Date()
  const updated = new Date(date)

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  )

  const yesterday = new Date(today)

  yesterday.setDate(
    yesterday.getDate() - 1,
  )

  const sevenDaysAgo = new Date(today)

  sevenDaysAgo.setDate(
    sevenDaysAgo.getDate() - 7,
  )

  if (updated >= today) return 'Today'

  if (updated >= yesterday) return 'Yesterday'

  if (updated >= sevenDaysAgo) {
    return 'Previous 7 days'
  }

  return 'Older'
}

export default function HistoryDrawer({
  open,
  conversations,
  activeConversationId,
  onClose,
  onNew,
  onSelect,
  onRename,
  onDelete,
}: HistoryDrawerProps) {
  const [search, setSearch] = useState('')

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [editingTitle, setEditingTitle] =
    useState('')

  const [deleteId, setDeleteId] =
    useState<string | null>(null)

  const dialogRef =
    useRef<HTMLDialogElement>(null)

  const searchRef =
    useRef<HTMLInputElement>(null)


  // Native modal provides focus containment
  // and prevents background interaction.

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()

      searchRef.current?.focus()
    }

    if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])


  const query = search.trim().toLowerCase()

  const filtered = conversations.filter(
    (conversation) =>
      conversation.title
        .toLowerCase()
        .includes(query) ||

      conversation.messages.some(
        (message) =>
          message.content
            .toLowerCase()
            .includes(query),
      ),
  )

  function beginRename(
    conversation: Conversation,
  ) {
    setEditingId(conversation.id)
    setEditingTitle(conversation.title)
    setDeleteId(null)
  }

  function finishRename() {
    if (!editingId || !editingTitle.trim()) {
      return
    }

    onRename(editingId, editingTitle)

    setEditingId(null)
    setEditingTitle('')
  }

  function closeDrawer() {
    setEditingId(null)
    setDeleteId(null)
    setSearch('')
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="history-heading"
      onCancel={(event) => {
        event.preventDefault()
        closeDrawer()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeDrawer()
        }
      }}
      className="
        nimbus-history-dialog
        bg-transparent text-foreground
      "
    >

      <AnimatePresence>

        {open && (
          <motion.aside
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{
              type: 'spring',
              stiffness: 320,
              damping: 32,
            }}
            className="
              flex h-full w-full max-w-[390px]
              flex-col overflow-hidden
              border-r border-line bg-surface
              shadow-2xl
            "
          >

            {/* Drawer identity */}

            <header className="shrink-0 p-6">

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <Asterisk
                    size={27}
                    className="text-success"
                  />

                  <span className="font-display text-lg font-bold tracking-tight">
                    nimbus.
                  </span>

                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close history"
                  className="rounded-full p-2 text-muted hover:bg-surface-hover"
                >
                  <X size={20} />
                </button>

              </div>

              <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-muted">
                Your personal workspace
              </p>

              <h2
                id="history-heading"
                className="mt-2 font-display text-4xl font-semibold tracking-[-0.06em]"
              >
                History.
              </h2>

              <p className="mt-2 text-sm text-muted">
                Pick up where you left off.
              </p>


              {/* New conversation */}

              <button
                type="button"
                onClick={() => {
                  onNew()
                  closeDrawer()
                }}
                className="
                  mt-6 flex w-full items-center
                  justify-center gap-2
                  rounded-2xl bg-accent
                  px-4 py-3.5 text-sm font-semibold
                  text-accent-foreground
                  transition-transform
                  active:scale-[0.98]
                "
              >
                <Plus size={19} />

                New conversation
              </button>


              {/* Search */}

              <div
                className="
                  mt-4 flex items-center gap-3
                  rounded-xl border border-line
                  bg-canvas px-3 py-3
                  focus-within:border-success
                "
              >

                <Search
                  size={18}
                  className="shrink-0 text-muted"
                />

                <input
                  ref={searchRef}
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  aria-label="Search conversations"
                  placeholder="Search conversations..."
                  className="
                    nimbus-history-input
                    min-w-0 flex-1 bg-transparent
                    text-sm outline-none
                    placeholder:text-muted
                  "
                />

                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch('')}
                  >
                    <X size={15} />
                  </button>
                )}

              </div>

            </header>


            {/* Scrollable conversation list */}

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">

              {filtered.length === 0 && (
                <div className="px-5 py-14 text-center">

                  <History
                    size={34}
                    className="mx-auto text-muted"
                  />

                  <p className="mt-4 font-display text-lg font-semibold">
                    {query
                      ? 'No matches found'
                      : 'A fresh beginning.'}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {query
                      ? 'Try searching for another keyword.'
                      : 'Your conversations will appear here once you start asking questions.'}
                  </p>

                </div>
              )}

              {groups.map((group) => {
                const items = filtered.filter(
                  (item) =>
                    getDateGroup(item.updatedAt) === group,
                )

                if (!items.length) return null

                return (
                  <section
                    key={group}
                    className="mb-6"
                  >

                    <h3 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
                      {group}
                    </h3>

                    <div className="space-y-1">

                      {items.map((item) => {
                        const active =
                          item.id === activeConversationId

                        return (
                          <div
                            key={item.id}
                            className={`
                              group rounded-xl p-2
                              transition-colors
                              ${active
                                ? 'bg-sage text-sage-foreground'
                                : 'hover:bg-surface-hover'
                              }
                            `}
                          >

                            {editingId === item.id ? (

                              <form
                                onSubmit={(event) => {
                                  event.preventDefault()
                                  finishRename()
                                }}
                                className="flex items-center gap-2 p-1"
                              >

                                <input
                                  autoFocus
                                  value={editingTitle}
                                  maxLength={100}
                                  aria-label="Conversation title"
                                  onChange={(event) =>
                                    setEditingTitle(
                                      event.target.value,
                                    )
                                  }
                                  className="
                                    min-w-0 flex-1
                                    rounded-lg border
                                    border-line bg-surface
                                    p-2 text-sm text-foreground
                                  "
                                />

                                <button
                                  type="submit"
                                  disabled={!editingTitle.trim()}
                                  aria-label="Save title"
                                  className="p-1"
                                >
                                  <Check size={17} />
                                </button>

                                <button
                                  type="button"
                                  aria-label="Cancel rename"
                                  onClick={() =>
                                    setEditingId(null)
                                  }
                                >
                                  <X size={17} />
                                </button>

                              </form>

                            ) : (

                              <div className="flex items-center gap-1">

                                <button
                                  type="button"
                                  aria-current={
                                    active ? 'true' : undefined
                                  }
                                  onClick={() => {
                                    onSelect(item.id)
                                    closeDrawer()
                                  }}
                                  className="
                                    flex min-w-0 flex-1
                                    items-center gap-3
                                    rounded-lg p-2 text-left
                                  "
                                >

                                  <MessageSquare
                                    size={17}
                                    className="shrink-0 opacity-65"
                                  />

                                  <div className="min-w-0">

                                    <p
                                      title={item.title}
                                      className="truncate text-sm font-medium"
                                    >
                                      {item.title}
                                    </p>

                                    <p className="mt-1 text-[10px] opacity-60">
                                      {item.messages.length}
                                      {' '}messages
                                    </p>

                                  </div>

                                </button>


                                {/* Rename */}

                                <button
                                  type="button"
                                  aria-label={`Rename ${item.title}`}
                                  title="Rename"
                                  onClick={() =>
                                    beginRename(item)
                                  }
                                  className="
                                    rounded-lg p-2
                                    opacity-70
                                    hover:bg-black/5
                                    hover:opacity-100
                                  "
                                >
                                  <Pencil size={14} />
                                </button>


                                {/* Delete */}

                                <button
                                  type="button"
                                  aria-label={`Delete ${item.title}`}
                                  title="Delete"
                                  onClick={() =>
                                    setDeleteId(item.id)
                                  }
                                  className="
                                    rounded-lg p-2
                                    opacity-70
                                    hover:text-danger
                                    hover:opacity-100
                                  "
                                >
                                  <Trash2 size={14} />
                                </button>

                              </div>

                            )}


                            {/* Inline delete confirmation */}

                            {deleteId === item.id && (
                              <div className="mt-2 rounded-xl border border-line bg-surface p-3 text-foreground">

                                <p className="text-xs font-medium">
                                  Delete this conversation?
                                </p>

                                <p className="mt-1 text-[10px] text-muted">
                                  This action cannot be undone.
                                </p>

                                <div className="mt-3 flex justify-end gap-2">

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDeleteId(null)
                                    }
                                    className="rounded-lg px-3 py-2 text-xs text-muted"
                                  >
                                    Cancel
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDelete(item.id)
                                      setDeleteId(null)
                                    }}
                                    className="
                                      rounded-lg bg-red-600
                                      px-3 py-2 text-xs
                                      font-medium text-white
                                    "
                                  >
                                    Delete
                                  </button>

                                </div>

                              </div>
                            )}

                          </div>
                        )
                      })}

                    </div>

                  </section>
                )
              })}

            </div>


            {/* Storage information */}

            <footer className="shrink-0 border-t border-line p-5">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-canvas p-3">
                  <HardDrive
                    size={19}
                    className="text-success"
                  />
                </div>

                <div>

                  <p className="text-xs font-semibold">
                    Local conversation storage
                  </p>

                  <p className="mt-1 text-[10px] text-muted">
                    {conversations.length}
                    {' '}saved conversations
                  </p>

                </div>

              </div>

              <p className="mt-3 text-[10px] leading-relaxed text-muted">
                History is stored in this browser.
                Clearing browser data may remove it.
              </p>

            </footer>

          </motion.aside>
        )}

      </AnimatePresence>

    </dialog>
  )
}
