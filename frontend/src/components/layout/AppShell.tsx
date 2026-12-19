import {
  useCallback,
  useEffect,
} from 'react'

import {
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  AnimatePresence,
  motion,
} from 'motion/react'

import Header from './Header'
import NavigationDock from './NavigationDock'

import { useTheme } from '../../hooks/useTheme'

export default function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()

  const { isDark, toggleTheme } = useTheme()

  const focusComposer = useCallback(() => {
    navigate('/')

    window.setTimeout(() => {
      document
        .getElementById('nimbus-composer')
        ?.focus()
    }, 400)
  }, [navigate])

  const startNewConversation = useCallback(() => {
    window.dispatchEvent(
      new Event('nimbus:new-conversation'),
    )

    navigate('/')

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }, [navigate])

  useEffect(() => {
    function handleKeyboard(
      event: KeyboardEvent,
    ) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()

        focusComposer()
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
  }, [focusComposer])

  return (
    <div
      className="
        min-h-dvh bg-canvas text-foreground
        transition-colors duration-300
      "
    >

      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      <NavigationDock
        onNewConversation={startNewConversation}
      />

      <main
        className="
          mx-auto max-w-[1600px]
          px-5 pb-28 pt-8
          md:pl-32 md:pr-12 md:pb-12
          lg:pl-40 lg:pr-20
        "
      >

        <AnimatePresence mode="wait">

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>

        </AnimatePresence>

      </main>

    </div>
  )
}
