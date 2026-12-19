import {
  Asterisk,
  Copy,
  FileText,
  ShieldCheck,
  Info,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react'

import { motion } from 'motion/react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { toast } from 'sonner'

import type {
  ChatMessage as ChatMessageType,
} from '../../types/chat'

interface ChatMessageProps {
  message: ChatMessageType
  onInspect: (message: ChatMessageType) => void
}

export default function ChatMessage({
  message,
  onInspect,
}: ChatMessageProps) {
  const isUser = message.role === 'user'

  const isFallback =
    message.response?.status === 'fallback'

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(
        message.content,
      )

      toast.success('Response copied')
    } catch {
      toast.error('Unable to copy response')
    }
  }

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div
          className="
            max-w-[90%] rounded-[1.5rem]
            rounded-br-md bg-sage
            px-5 py-4 text-sage-foreground
            sm:max-w-[80%]
          "
        >
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed md:text-base">
            {message.content}
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="min-w-0"
    >

      {/* Assistant identity */}

      <div className="mb-5 flex items-center gap-3">

        <div
          className="
            flex size-11 shrink-0 items-center
            justify-center rounded-2xl
            bg-accent text-accent-foreground
          "
        >
          <Asterisk size={28} strokeWidth={2.4} />
        </div>

        <div>
          <h3 className="font-display text-sm font-bold">
            Nimbus Intelligence
          </h3>

          <p className="mt-0.5 text-xs text-muted">
            HR knowledge assistant
          </p>
        </div>

      </div>


      {/* Error or fallback notice */}

      {message.isError && (
        <div className="mb-4 flex items-center gap-2 text-sm text-danger">
          <AlertCircle size={17} />
          Request unsuccessful
        </div>
      )}

      {isFallback && (
        <div className="mb-4 flex items-center gap-2 text-sm text-muted">
          <Info size={17} />
          Limited knowledge available
        </div>
      )}


      {/* Markdown response */}

      <div className="nimbus-markdown">

        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
        >
          {message.content}
        </ReactMarkdown>

      </div>


      {/* Source references */}

      {!!message.response?.sources.length && (
        <div className="mt-5 flex flex-wrap gap-2">

          {message.response.sources.map(
            (source) => (
              <button
                key={source}
                type="button"
                onClick={() => onInspect(message)}
                className="
                  flex max-w-full items-center gap-2
                  rounded-xl border border-line
                  bg-surface px-3 py-2 text-xs
                  text-muted transition-colors
                  hover:bg-surface-hover
                  hover:text-foreground
                "
              >
                <FileText
                  size={15}
                  className="shrink-0 text-success"
                />

                <span className="truncate">
                  {source}
                </span>

                <ArrowUpRight
                  size={13}
                  className="shrink-0"
                />
              </button>
            ),
          )}

        </div>
      )}


      {/* Response actions */}

      <div
        className="
          mt-5 flex flex-wrap items-center
          justify-between gap-3
          border-b border-line pb-5
        "
      >

        <div className="flex items-center gap-1">

          <button
            type="button"
            onClick={copyMessage}
            title="Copy response"
            aria-label="Copy response"
            className="
              rounded-lg p-2 text-muted
              transition-colors
              hover:bg-surface-hover
              hover:text-foreground
            "
          >
            <Copy size={17} />
          </button>

          {message.response && (
            <button
              type="button"
              onClick={() => onInspect(message)}
              className="
                rounded-lg px-2 py-2
                text-xs text-muted
                hover:bg-surface-hover
                hover:text-foreground
              "
            >
              Response details
            </button>
          )}

        </div>

        {message.response?.answer_is_valid &&
          !message.isError && (
            <div className="flex items-center gap-1.5 text-xs text-success">
              <ShieldCheck size={15} />
              Evaluator accepted
            </div>
          )}

      </div>

    </motion.article>
  )
}
