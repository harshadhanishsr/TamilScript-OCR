import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, Clock, Loader2, Cpu } from 'lucide-react'
import useSessionStore from '../store/sessionStore.js'

const STATUS_CONFIG = {
  waiting:       { label: 'Waiting',       icon: Clock,       color: 'text-stone-400', bg: 'bg-stone-100' },
  preprocessing: { label: 'Preprocessing', icon: Cpu,         color: 'text-blue-600',  bg: 'bg-blue-50', animate: true },
  extracting:    { label: 'Extracting…',   icon: Loader2,     color: 'text-amber-600', bg: 'bg-amber-50', animate: true },
  done:          { label: 'Done',          icon: CheckCircle2, color: 'text-green-700', bg: 'bg-green-50' },
  error:         { label: 'Error',         icon: XCircle,     color: 'text-red-600',   bg: 'bg-red-50' },
}

export default function ProcessingQueue() {
  const pages = useSessionStore(s => s.pages)
  const editedContacts = useSessionStore(s => s.editedContacts)

  const doneCount = pages.filter(p => p.status === 'done').length

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading text-xl font-bold text-foreground">Processing Pages</h2>
        <span className="text-sm text-stone-500">
          {doneCount}/{pages.length} complete · {editedContacts.length} contacts extracted
        </span>
      </div>

      <div className="space-y-2">
        {pages.map(page => {
          const cfg = STATUS_CONFIG[page.status] || STATUS_CONFIG.waiting
          const Icon = cfg.icon

          return (
            <motion.div
              key={page.id}
              layout
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${cfg.bg} border-transparent`}
            >
              <img
                src={page.previewUrl}
                alt={`Page ${page.pageNumber}`}
                className="w-10 h-12 object-cover rounded-lg border border-stone-200 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-stone-800">Page {page.pageNumber}</p>
                <p className="text-xs text-stone-500 truncate">{page.file?.name}</p>
              </div>
              <div className={`flex items-center gap-1.5 text-sm font-medium ${cfg.color}`}>
                <Icon size={16} className={cfg.animate ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">{cfg.label}</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
