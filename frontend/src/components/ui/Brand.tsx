import { Asterisk } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'

export default function Brand() {
  return (
    <Link
      to="/"
      aria-label="Nimbus home"
      className="inline-flex items-center gap-1.5"
    >
      <motion.div
        whileHover={{ rotate: 90 }}
        transition={{ duration: 0.4 }}
      >
        <Asterisk
          size={38}
          strokeWidth={2.6}
        />
      </motion.div>

      <span className="font-display text-[30px] font-extrabold tracking-[-0.09em]">
        nimbus.
      </span>
    </Link>
  )
}
