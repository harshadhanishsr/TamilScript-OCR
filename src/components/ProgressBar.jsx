import { motion } from 'framer-motion'

export default function ProgressBar({ value = 0, color = '#D4750A' }) {
  return (
    <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      />
    </div>
  )
}
