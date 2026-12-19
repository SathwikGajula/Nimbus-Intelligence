
import type { ButtonHTMLAttributes } from 'react'
import { motion } from 'motion/react'

import { cn } from '../../utils/cn'

interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  active?: boolean
}

export default function IconButton({
  label,
  active = false,
  children,
  className,
  ...props
}: IconButtonProps) {
  return (
    <div className="group relative flex items-center justify-center">

      <button
        {...props}
        type={props.type ?? 'button'}
        aria-label={label}
        className={cn(
          'flex size-11 items-center justify-center',
          'rounded-2xl transition-colors duration-200',
          'text-muted hover:bg-surface-hover',
          'hover:text-foreground',
          active && 'bg-surface-hover text-foreground',
          className,
        )}
      >
        <motion.span
          whileTap={{ scale: 0.88 }}
          className="flex items-center justify-center"
        >
          {children}
        </motion.span>
      </button>

      <span
        role="tooltip"
        className="
          pointer-events-none absolute left-full z-50
          ml-3 hidden whitespace-nowrap rounded-lg
          bg-foreground px-3 py-2 text-xs text-canvas
          opacity-0 shadow-lg transition-opacity
          group-hover:opacity-100
          group-focus-within:opacity-100
          md:block
        "
      >
        {label}
      </span>

    </div>
  )
}
