
import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import {
  ShieldCheck,
  History,
} from 'lucide-react'

import {
  AnimatePresence,
  motion,
} from 'motion/react'

import WorkspaceHero from '../components/workspace/WorkspaceHero'
import BentoGrid from '../components/workspace/BentoGrid'
import SuggestedQuestions from '../components/workspace/SuggestedQuestions'

import ChatComposer from '../components/chat/ChatComposer'
import ConversationView from '../components/chat/ConversationView'

import HistoryDrawer from '../components/history/HistoryDrawer'

import { useChat } from '../hooks/useChat'

export default function WorkspacePage() {
  const [question, setQuestion] = useState('')

  const [historyOpen, setHistoryOpen] =
    useState(false)

  const {
    messages,
    conversations,
    activeConversation,
    activeConversationId,
    isLoading,
    sendMessage,
    resetChat,
    selectConversation,
    renameConversation,
    deleteConversation,
  } = useChat()

  const hasConversation = messages.length > 0


  function selectQuestion(
    selectedQuestion: string,
  ) {
    setQuestion(selectedQuestion)

    const composer = document.getElementById(
      'nimbus-composer',
    )

    composer?.scrollIntoView({
      block: 'center',
    })

    composer?.focus({
      preventScroll: true,
    })
  }


  function handleSubmit() {
    const cleanQuestion = question.trim()

    if (!cleanQuestion || isLoading) return

    setQuestion('')

    void sendMessage(cleanQuestion)
  }


  const startNewConversation = useCallback(() => {
    resetChat()

    setQuestion('')
    setHistoryOpen(false)

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }, [resetChat])


  function openConversation(id: string) {
    if (id !== activeConversationId) {
      selectConversation(id)
      setQuestion('')
    }

    setHistoryOpen(false)

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }


  // Existing navigation dock integration.

  useEffect(() => {
    window.addEventListener(
      'nimbus:new-conversation',
      startNewConversation,
    )

    return () => {
      window.removeEventListener(
        'nimbus:new-conversation',
        startNewConversation,
      )
    }
  }, [startNewConversation])


  // Ctrl + Shift + H opens history.

  useEffect(() => {
    function handleKeyboard(
      event: KeyboardEvent,
    ) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === 'h'
      ) {
        event.preventDefault()

        setHistoryOpen(
          (previous) => !previous,
        )
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyboard,
    )

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyboard,
      )
    }
  }, [])


  return (
    <>

      {/* Persistent workspace toolbar */}

      <div className="mx-auto mb-5 flex max-w-7xl items-center justify-between gap-3">

        <span className="text-[10px] uppercase tracking-[0.18em] text-muted">
          {hasConversation
            ? 'Workspace / Conversation'
            : 'Workspace / Overview'}
        </span>

        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          aria-label="Open conversation history"
          aria-haspopup="dialog"
          aria-expanded={historyOpen}
          title="Conversation history (Ctrl + Shift + H)"
          className="
            group flex items-center gap-2
            rounded-full border border-line
            bg-surface px-4 py-2.5
            text-xs font-medium
            transition-colors
            hover:bg-surface-hover
          "
        >

          <History
            size={17}
            className="text-success"
          />

          History

          <span
            className="
              rounded-full bg-canvas
              px-2 py-0.5 text-[10px]
              tabular-nums text-muted
            "
          >
            {conversations.length}
          </span>

        </button>

      </div>


      {/* Workspace and conversation transitions */}

      <AnimatePresence mode="wait">

        {hasConversation ? (

          <motion.div
            key={
              activeConversationId ??
              'conversation'
            }
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >

            <ConversationView
              title={activeConversation?.title}
              messages={messages}
              question={question}
              isLoading={isLoading}
              onQuestionChange={setQuestion}
              onSubmit={handleSubmit}
              onNewConversation={
                startNewConversation
              }
            />

          </motion.div>

        ) : (

          <motion.section
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mx-auto max-w-5xl"
          >

            <WorkspaceHero />

            <ChatComposer
              value={question}
              onChange={setQuestion}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />

            <BentoGrid
              onSelect={selectQuestion}
            />

            <SuggestedQuestions
              onSelect={selectQuestion}
            />

            <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">

              <div className="flex items-center gap-2 text-xs text-muted">

                <ShieldCheck
                  size={16}
                  className="text-success"
                />

                Designed for grounded HR answers

              </div>

              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                Nimbus Intelligence / 2026
              </span>

            </footer>

          </motion.section>

        )}

      </AnimatePresence>


      {/* Conversation history drawer */}

      <HistoryDrawer
        open={historyOpen}
        conversations={conversations}
        activeConversationId={
          activeConversationId
        }
        onClose={() => setHistoryOpen(false)}
        onNew={startNewConversation}
        onSelect={openConversation}
        onRename={renameConversation}
        onDelete={deleteConversation}
      />

    </>
  )
}
