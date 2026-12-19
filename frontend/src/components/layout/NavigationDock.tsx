import { Plus } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'

import {
  navigationItems,
  settingsNavigation,
} from '../../constants/navigation'

import IconButton from '../ui/IconButton'

interface NavigationDockProps {
  onNewConversation: () => void
}

export default function NavigationDock({
  onNewConversation,
}: NavigationDockProps) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <aside
      aria-label="Application navigation"
      className="
        fixed bottom-4 left-1/2 z-40
        flex -translate-x-1/2 items-center
        gap-2 rounded-[1.75rem] border border-line
        bg-surface p-2 shadow-xl shadow-black/5

        md:bottom-auto md:left-6 md:top-1/2
        md:-translate-x-0 md:-translate-y-1/2
        md:flex-col md:gap-3 md:p-3
      "
    >

      {/* New conversation */}

      <IconButton
        label="New conversation"
        onClick={onNewConversation}
        className="
          bg-accent text-accent-foreground
          hover:bg-accent hover:brightness-95
        "
      >
        <Plus size={24} strokeWidth={2} />
      </IconButton>


      {/* Divider */}

      <div className="h-7 w-px bg-line md:h-px md:w-7" />


      {/* Main navigation */}

      {navigationItems.map((item) => {
        const Icon = item.icon

        const isActive =
          location.pathname === item.path

        return (
          <div
            key={item.path}
            className="relative"
          >

            {isActive && (
              <motion.div
                layoutId="dock-active-indicator"
                className="
                  absolute -bottom-1 left-1/2
                  h-1 w-4 -translate-x-1/2
                  rounded-full bg-foreground

                  md:-left-3 md:bottom-auto
                  md:top-1/2 md:h-4 md:w-1
                  md:translate-x-0 md:-translate-y-1/2
                "
                transition={{
                  type: 'spring',
                  stiffness: 350,
                  damping: 30,
                }}
              />
            )}

            <IconButton
              label={item.label}
              active={isActive}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => navigate(item.path)}
            >
              <Icon size={21} strokeWidth={1.8} />
            </IconButton>

          </div>
        )
      })}


      {/* Divider */}

      <div className="h-7 w-px bg-line md:h-px md:w-7" />


      {/* Settings */}

      <IconButton
        label={settingsNavigation.label}
        active={
          location.pathname === settingsNavigation.path
        }
        onClick={() =>
          navigate(settingsNavigation.path)
        }
      >
        <settingsNavigation.icon
          size={21}
          strokeWidth={1.8}
        />
      </IconButton>

    </aside>
  )
}
