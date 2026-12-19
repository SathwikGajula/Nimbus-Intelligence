import { Moon, Sun } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { motion } from 'motion/react'
import Brand from '../ui/Brand'
import { navigationItems } from '../../constants/navigation'
import { cn } from '../../utils/cn'

interface HeaderProps {
  isDark: boolean
  onToggleTheme: () => void
}

export default function Header({
  isDark,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header
      className="
        sticky top-0 z-30
        border-b border-line/70
        bg-canvas/85 backdrop-blur-xl
      "
    >
      <div
        className="
          mx-auto grid h-20 max-w-[1600px]
          grid-cols-2 items-center px-5
          md:grid-cols-[1fr_auto_1fr]
          md:px-10
        "
      >

        {/* Brand */}

        <div>
          <Brand />
        </div>


        {/* Pill navigation */}

        <nav
          aria-label="Main navigation"
          className="
            hidden items-center gap-1
            rounded-full border border-line
            bg-surface p-1.5 md:flex
          "
        >

          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'relative rounded-full px-6 py-2.5',
                  'text-sm font-medium transition-colors',
                  isActive
                    ? 'text-canvas'
                    : 'text-muted hover:text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="header-active-pill"
                      className="
                        absolute inset-0 rounded-full
                        bg-foreground
                      "
                      transition={{
                        type: 'spring',
                        stiffness: 350,
                        damping: 32,
                      }}
                    />
                  )}

                  <span className="relative z-10">
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

        </nav>


        {/* Right actions */}

        <div className="flex items-center justify-end gap-3">

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isDark
                ? 'Enable light mode'
                : 'Enable dark mode'
            }
            className="
              flex size-11 items-center justify-center
              rounded-full border border-line
              bg-surface transition-colors
              hover:bg-surface-hover
            "
          >
            <motion.span
              key={isDark ? 'dark' : 'light'}
              initial={{ opacity: 0, rotate: -30 }}
              animate={{ opacity: 1, rotate: 0 }}
              transition={{ duration: 0.2 }}
            >
              {isDark
                ? <Sun size={19} />
                : <Moon size={19} />
              }
            </motion.span>
          </button>


          {/* Demo workspace identity */}

          <div
            title="Nimbus Tech workspace"
            className="
              flex size-11 items-center justify-center
              rounded-full bg-sage
              text-xs font-semibold text-sage-foreground
            "
          >
            NT
          </div>

        </div>

      </div>
    </header>
  )
}
