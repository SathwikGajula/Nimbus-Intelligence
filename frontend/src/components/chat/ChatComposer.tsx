import { useLayoutEffect, useRef } from 'react'

import {
  ArrowUpRight,
  Sparkles,
  LoaderCircle,
} from 'lucide-react'

import { motion } from 'motion/react'

interface ChatComposerProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading?: boolean
}

const MAX_LENGTH = 2000
const MAX_HEIGHT = 180

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  isLoading = false,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const canSubmit =
    value.trim().length > 0 && !isLoading


  // Automatically resize the textarea.

  useLayoutEffect(() => {
    const textarea = textareaRef.current

    if (!textarea) return

    textarea.style.height = 'auto'

    textarea.style.height =
      `${Math.min(textarea.scrollHeight, MAX_HEIGHT)}px`

    textarea.style.overflowY =
      textarea.scrollHeight > MAX_HEIGHT
        ? 'auto'
        : 'hidden'

  }, [value])


  function handleSubmit() {
    if (!canSubmit) return

    onSubmit()
  }


  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={(event) => {
        event.preventDefault()
        handleSubmit()
      }}
      className="
        nimbus-composer rounded-[1.75rem]
        border border-line bg-surface
        p-5 shadow-xl shadow-black/[0.025]
        transition-all duration-300 md:p-6
      "
    >

      <textarea
        ref={textareaRef}
        id="nimbus-composer"
        aria-label="Ask Nimbus"
        placeholder="What's on your mind today?"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        onKeyDown={(event) => {
          if (
            event.key === 'Enter' &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault()
            handleSubmit()
          }
        }}
        maxLength={MAX_LENGTH}
        rows={2}
        className="
          nimbus-composer-input
          block min-h-14 w-full resize-none
          border-none bg-transparent p-0
          text-base leading-relaxed outline-none
          placeholder:text-muted/70 md:text-lg
        "
      />


      <div className="mt-4 flex items-center justify-between gap-3">

        {/* AI identity */}

        <div className="flex items-center gap-2 text-sm text-muted">

          <Sparkles
            size={17}
            className="shrink-0 text-success"
          />

          <span>Ask Nimbus</span>

        </div>


        {/* Composer controls */}

        <div className="flex items-center gap-3">

          <span
            className={`
              text-xs tabular-nums
              ${value.length >= 1900
                ? 'text-danger'
                : 'text-muted'
              }
            `}
          >
            {value.length}/{MAX_LENGTH}
          </span>

          <motion.button
            type="submit"
            disabled={!canSubmit}
            aria-label="Send question"
            whileHover={
              canSubmit ? { scale: 1.06 } : undefined
            }
            whileTap={
              canSubmit ? { scale: 0.94 } : undefined
            }
            className="
              flex size-12 shrink-0
              items-center justify-center
              rounded-full bg-accent
              text-accent-foreground
              transition-opacity
              disabled:opacity-45
            "
          >

            {isLoading ? (
              <LoaderCircle
                size={22}
                className="animate-spin"
              />
            ) : (
              <ArrowUpRight size={23} />
            )}

          </motion.button>

        </div>

      </div>

    </motion.form>
  )
}
