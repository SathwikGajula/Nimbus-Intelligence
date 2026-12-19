import { motion } from 'motion/react'

export default function WorkspaceHero() {
  return (
    <section
      className="
        flex flex-col items-center justify-between
        gap-8 py-12 md:flex-row md:py-16
      "
    >

      <div className="flex-1">

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-5 text-xs font-medium uppercase tracking-[0.25em] text-muted"
        >
          The intelligent workplace
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="
            font-display text-5xl font-semibold
            leading-[1.05] tracking-[-0.065em]
            sm:text-6xl lg:text-[82px]
          "
        >
          Knowledge.

          <br />

          <span className="text-muted">
            Without friction.
          </span>

        </motion.h1>

        <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
          Your workplace, a little more human.
          Find the answers you need, without
          the endless searching.
        </p>

      </div>


      {/* Animated Nimbus identity */}

      <div className="animate-float w-36 shrink-0 md:w-48 lg:w-56">

        <svg
          viewBox="0 0 200 200"
          className="animate-rotate-slow w-full"
          aria-hidden="true"
        >

          {Array.from({ length: 24 }, (_, index) => (
            <ellipse
              key={index}
              cx="100"
              cy="100"
              rx="82"
              ry={18 + index * 1.2}
              transform={`rotate(${index * 15} 100 100)`}
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.5"
            />
          ))}

          <circle
            cx="100"
            cy="100"
            r="15"
            className="fill-accent"
          />

        </svg>

      </div>

    </section>
  )
}
