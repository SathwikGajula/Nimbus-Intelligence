import { Asterisk } from 'lucide-react'
import { motion } from 'motion/react'

export default function ChatLoading() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="status"
      aria-live="polite"
      className="py-3"
    >

      <div className="flex items-center gap-4">

        <div className="relative flex size-12 shrink-0 items-center justify-center">

          <div
            className="
              absolute inset-0 animate-pulse
              rounded-2xl bg-accent opacity-50
            "
          />

          <div
            className="
              relative flex size-10 items-center
              justify-center rounded-xl
              bg-accent text-accent-foreground
            "
          >
            <Asterisk
              size={28}
              className="animate-rotate-slow"
            />
          </div>

        </div>

        <div>

          <p className="font-display text-sm font-semibold">
            Nimbus is working
          </p>

          <p className="mt-1 text-xs text-muted">
            Preparing your HR response...
          </p>

        </div>

      </div>


      <div className="mt-6 space-y-3">

        {[90, 75, 48].map((width, index) => (
          <div
            key={index}
            style={{
              width: `${width}%`,
              animationDelay: `${index * 150}ms`,
            }}
            className="
              h-3 animate-pulse rounded-full
              bg-surface-hover
            "
          />
        ))}

      </div>

    </motion.div>
  )
}
