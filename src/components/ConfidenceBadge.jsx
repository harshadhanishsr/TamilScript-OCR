import clsx from 'clsx'

const CONFIG = {
  high:     { label: '✓ High',     classes: 'bg-green-100 text-green-800 border-green-300' },
  medium:   { label: '~ Medium',   classes: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
  low:      { label: '⚠ Low',      classes: 'bg-red-100 text-red-800 border-red-300' },
  fragment: { label: '◌ Fragment', classes: 'bg-stone-100 text-stone-600 border-stone-300' },
}

export default function ConfidenceBadge({ confidence }) {
  const cfg = CONFIG[confidence?.toLowerCase()] || CONFIG.fragment
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border', cfg.classes)}>
      {cfg.label}
    </span>
  )
}
