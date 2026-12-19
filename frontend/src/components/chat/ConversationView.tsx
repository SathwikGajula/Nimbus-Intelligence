import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  ArrowLeft,
  PanelRightOpen,
  Plus,
} from 'lucide-react'

import {
  AnimatePresence,
  motion,
} from 'motion/react'

import ChatMessage from './ChatMessage'
import ChatLoading from './ChatLoading'
import ChatComposer from './ChatComposer'

import IntelligencePanel from '../agent/IntelligencePanel'

import type {
  ChatMessage as ChatMessageType,
} from '../../types/chat'

interface ConversationViewProps {
  title?: string
  messages: ChatMessageType[]
  question: string
  isLoading: boolean
  onQuestionChange: (value: string) => void
  onSubmit: () => void
  onNewConversation: () => void
}

export default function ConversationView({
  title,
  messages,
  question,
  isLoading,
  onQuestionChange,
  onSubmit,
  onNewConversation,
}: ConversationViewProps) {
  const [panelOpen, setPanelOpen] =
    useState(true)

  const [selectedMessageId, setSelectedMessageId] =
    useState<string | null>(null)

  const endRef = useRef<HTMLDivElement>(null)

  const conversationTitle =
    title ??
    messages.find(
      (message) => message.role === 'user',
    )?.content ??
    'New conversation'

  const latestResponse = [...messages]
    .reverse()
    .find(
      (message) => message.role === 'assistant',
    )

  const selectedMessage =
    messages.find(
      (message) =>
        message.id === selectedMessageId,
    ) ?? latestResponse

  useEffect(() => {
    endRef.current?.scrollIntoView({
      block: 'end',
      behavior: 'instant',
    })
  }, [messages.length, isLoading])

  function inspectMessage(
    message: ChatMessageType,
  ) {
    setSelectedMessageId(message.id)
    setPanelOpen(true)
  }

  return (
    <section className="mx-auto max-w-7xl">

      <header className="mb-8">

        <div className="flex items-center justify-between gap-3">

          <button
            type="button"
            onClick={onNewConversation}
            className="
              flex items-center gap-2
              text-xs text-muted
              hover:text-foreground
            "
          >
            <ArrowLeft size={15} />
            Workspace
          </button>

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={onNewConversation}
              className="
                flex items-center gap-2
                rounded-full border border-line
                bg-surface px-3 py-2
                text-xs transition-colors
                hover:bg-surface-hover
              "
            >
              <Plus size={16} />

              <span className="hidden sm:inline">
                New conversation
              </span>

              <span className="sm:hidden">
                New
              </span>

            </button>

            <button
              type="button"
              onClick={() =>
                setPanelOpen((previous) => !previous)
              }
              aria-label="Toggle intelligence panel"
              aria-expanded={panelOpen}
              className="
                flex size-9 items-center
                justify-center rounded-full
                border border-line bg-surface
                hover:bg-surface-hover
              "
            >
              <PanelRightOpen size={18} />
            </button>

          </div>

        </div>

        <h1
          title={conversationTitle}
          className="
            mt-5 truncate font-display
            text-2xl font-semibold
            tracking-[-0.04em] md:text-3xl
          "
        >
          {conversationTitle}
        </h1>

        <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-muted">
          Nimbus Intelligence / Conversation
        </p>

      </header>

      <div
        className={`
          grid items-start gap-6
          ${panelOpen
            ? 'lg:grid-cols-[minmax(0,1fr)_300px]'
            : 'grid-cols-1'
          }
        `}
      >

        <motion.div
          layout
          className="min-w-0"
        >

          <div className="space-y-8 pb-8">

            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onInspect={inspectMessage}
              />
            ))}

            {isLoading && <ChatLoading />}

            <div ref={endRef} />

          </div>

          <div
            className="
              sticky bottom-24 z-20
              bg-canvas pb-3 pt-3
              md:bottom-0
            "
          >

            <ChatComposer
              value={question}
              onChange={onQuestionChange}
              onSubmit={onSubmit}
              isLoading={isLoading}
            />

            <p className="mt-3 text-center text-[10px] leading-relaxed text-muted">
              AI-generated answers may contain errors.
              Each question is processed independently.
            </p>

          </div>

        </motion.div>

        <AnimatePresence initial={false}>

          {panelOpen && (
            <IntelligencePanel
              key="intelligence-panel"
              message={selectedMessage}
              onClose={() => setPanelOpen(false)}
            />
          )}

        </AnimatePresence>

      </div>

    </section>
  )
}
