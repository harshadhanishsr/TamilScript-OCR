import { Github, KeyRound } from 'lucide-react'
import useSessionStore from '../store/sessionStore.js'

export default function Header({ onChangeKey }) {
  const apiKey = useSessionStore(s => s.apiKey)

  return (
    <header className="border-b border-amber-200 bg-white/60 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-tamil text-lg font-bold select-none" style={{ background: '#D4750A' }}>
            த
          </div>
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="font-heading text-xl font-bold text-foreground leading-none">
                Tamil Notebook Extractor
              </h1>
              <span className="font-tamil text-sm text-amber-700 leading-none hidden sm:inline">
                தமிழ் குறிப்பேடு
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5 hidden sm:block">
              Powered by Groq · Llama 4 Scout Vision · Free · No data leaves your device
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {apiKey && (
            <button
              onClick={onChangeKey}
              className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-amber-700 transition-colors px-2 py-1 rounded"
            >
              <KeyRound size={13} />
              <span className="hidden sm:inline">Change API Key</span>
            </button>
          )}
          <a
            href="https://github.com/[username]/tamil-notebook-extractor"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 transition-colors"
          >
            <Github size={16} />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  )
}
