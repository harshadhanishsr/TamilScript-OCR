import { useState } from 'react'
import { Eye, EyeOff, ExternalLink, ShieldCheck } from 'lucide-react'
import useSessionStore from '../store/sessionStore.js'
import { isValidGroqKey } from '../lib/groqApi.js'

export default function ApiKeyGate() {
  const [key, setKey] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const setApiKey = useSessionStore(s => s.setApiKey)

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = key.trim()
    if (!isValidGroqKey(trimmed)) {
      setError('That does not look like a valid Groq API key. Keys start with "gsk_".')
      return
    }
    setApiKey(trimmed)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: '#FAF7F2' }}>
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl text-4xl mb-4 font-tamil shadow-md" style={{ background: '#D4750A', color: 'white' }}>
            த
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground mb-1">Tamil Notebook Extractor</h1>
          <p className="font-tamil text-stone-500 text-sm">தமிழ் குறிப்பேடு தொடர்பு பிரித்தெடுப்பான்</p>
        </div>

        {/* Privacy notice */}
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 mb-6 flex gap-3">
          <ShieldCheck size={20} className="text-green-700 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-green-800">
            <p className="font-semibold mb-1">Your privacy is protected</p>
            <p>Your API key is used only in your browser. It is <strong>never stored or sent to any server</strong>. It disappears when you close this tab.</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6">

          {/* Groq badge */}
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-stone-100">
            <div className="w-6 h-6 rounded flex items-center justify-center bg-orange-500">
              <span className="text-white text-xs font-bold">G</span>
            </div>
            <span className="text-sm font-semibold text-stone-700">Powered by Groq · Llama 4 Scout Vision</span>
            <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">100% Free</span>
          </div>

          <label className="block text-sm font-semibold text-stone-700 mb-2">
            Groq API Key
          </label>
          <div className="relative mb-1">
            <input
              type={show ? 'text' : 'password'}
              value={key}
              onChange={e => { setKey(e.target.value); setError('') }}
              placeholder="gsk_..."
              className="w-full border border-stone-300 rounded-lg px-3 py-2.5 pr-10 text-sm font-mono focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ '--tw-ring-color': '#D4750A' }}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => setShow(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && <p className="text-red-600 text-xs mb-3 mt-1">{error}</p>}

          <p className="text-xs text-stone-500 mb-4 mt-2">
            Don't have a key?{' '}
            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-700 hover:underline inline-flex items-center gap-0.5"
            >
              Get one free at console.groq.com <ExternalLink size={11} />
            </a>
          </p>

          {/* Free tier info */}
          <div className="rounded-lg bg-green-50 border border-green-200 px-3 py-2 mb-4 text-xs text-green-800">
            <p className="font-semibold mb-0.5">✓ Completely Free — No credit card ever</p>
            <p>30 requests/minute · 14,400 requests/day · No billing required</p>
          </div>

          <button
            type="submit"
            disabled={!key.trim()}
            className="w-full py-2.5 rounded-lg font-semibold text-white text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: '#D4750A' }}
          >
            Start Extracting Contacts →
          </button>
        </form>

        {/* How to get key */}
        <div className="mt-4 bg-white rounded-xl border border-stone-200 p-4 text-xs text-stone-600">
          <p className="font-semibold text-stone-700 mb-2">How to get your free Groq API key:</p>
          <ol className="space-y-1 list-decimal list-inside">
            <li>Go to <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">console.groq.com/keys</a></li>
            <li>Sign up free with Google or email</li>
            <li>Click <strong>"Create API Key"</strong></li>
            <li>Copy the key (starts with <code className="bg-stone-100 px-1 rounded">gsk_</code>)</li>
            <li>Paste it above and click Start</li>
          </ol>
        </div>

        <p className="text-center text-xs text-stone-400 mt-4">
          Open source · MIT License ·{' '}
          <a href="https://github.com/[username]/tamil-notebook-extractor" className="hover:underline">View on GitHub</a>
        </p>
      </div>
    </div>
  )
}
