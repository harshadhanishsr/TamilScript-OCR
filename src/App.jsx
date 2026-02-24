import { useState } from 'react'
import toast from 'react-hot-toast'
import Header from './components/Header.jsx'
import ApiKeyGate from './components/ApiKeyGate.jsx'
import Uploader from './components/Uploader.jsx'
import ProcessingQueue from './components/ProcessingQueue.jsx'
import ReviewTable from './components/ReviewTable.jsx'
import ExportButton from './components/ExportButton.jsx'
import useSessionStore from './store/sessionStore.js'
import { preprocessImage } from './lib/imageUtils.js'
import { extractContactsFromPage } from './lib/groqApi.js'
import { normalizePhone } from './lib/phoneNormalizer.js'

const STAGE = {
  UPLOAD: 'upload',
  PROCESSING: 'processing',
  REVIEW: 'review',
}

export default function App() {
  const {
    apiKey,
    pages,
    editedContacts,
    isProcessing,
    setApiKey,
    addContacts,
    updatePageStatus,
    setIsProcessing,
    setCurrentPageIndex,
    clearSession,
  } = useSessionStore()

  const [stage, setStage] = useState(STAGE.UPLOAD)

  async function processAllPages() {
    if (isProcessing || pages.length === 0) return
    setIsProcessing(true)
    setStage(STAGE.PROCESSING)

    let runningId = editedContacts.length + 1

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i]
      if (page.status === 'done') { runningId += 1; continue }

      setCurrentPageIndex(i)

      try {
        updatePageStatus(page.id, 'preprocessing')
        const { base64, mimeType } = await preprocessImage(page.file)

        updatePageStatus(page.id, 'extracting')
        let contacts = null
        let retries = 0

        while (contacts === null) {
          try {
            contacts = await extractContactsFromPage(base64, mimeType, apiKey, i + 1, runningId)
          } catch (err) {
            if (err.message.startsWith('RATE_LIMIT:') && retries < 2) {
              retries++
              toast(`Rate limit hit — waiting 30s before retry (${retries}/2)…`, { icon: '⏳' })
              await new Promise(r => setTimeout(r, 30000))
            } else {
              throw err
            }
          }
        }

        const normalized = contacts.map(c => ({
          ...c,
          phone_primary: normalizePhone(c.phone_primary),
          phone_alternate: normalizePhone(c.phone_alternate),
          page_number: i + 1,
        }))

        addContacts(normalized)
        runningId += contacts.length
        updatePageStatus(page.id, 'done')

      } catch (err) {
        updatePageStatus(page.id, 'error')
        let msg = err.message
        if (msg.includes('401') || msg.includes('Invalid Groq')) {
          msg = 'Invalid API key. Get a free key at console.groq.com/keys'
        } else if (msg.includes('decode') || msg.includes('image')) {
          msg = 'Could not read image. Try converting to JPG first.'
        }
        toast.error(`Page ${i + 1}: ${msg}`, { duration: 6000 })
      }

      // Delay between pages to respect rate limits
      if (i < pages.length - 1) {
        await new Promise(r => setTimeout(r, 2000))
      }
    }

    setIsProcessing(false)
    setStage(STAGE.REVIEW)
    toast.success('All pages processed!')
  }

  function handleChangeKey() {
    setApiKey(null)
    setStage(STAGE.UPLOAD)
  }

  if (!apiKey) return <ApiKeyGate />

  return (
    <div className="min-h-screen" style={{ background: '#FAF7F2' }}>
      <Header onChangeKey={handleChangeKey} />

      <main>
        {stage === STAGE.UPLOAD && (
          <Uploader onProcess={processAllPages} />
        )}

        {stage === STAGE.PROCESSING && (
          <>
            <ProcessingQueue />
            {editedContacts.length > 0 && (
              <div className="border-t border-stone-200 mt-4">
                <div className="max-w-full px-4 pt-4">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-1">
                    Live Results — {editedContacts.length} contacts extracted so far
                  </h3>
                  <p className="text-stone-500 text-xs mb-4">Table updates in real time as each page completes</p>
                </div>
                <ReviewTable />
              </div>
            )}
          </>
        )}

        {stage === STAGE.REVIEW && (
          <>
            <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground">Review & Export</h2>
                <p className="text-stone-500 text-sm">
                  {editedContacts.length} contacts from {pages.length} pages · Click any cell to edit
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStage(STAGE.UPLOAD)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors"
                >
                  + Add More Pages
                </button>
                <button
                  onClick={() => { clearSession(); setStage(STAGE.UPLOAD) }}
                  className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors"
                >
                  Start Over
                </button>
              </div>
            </div>
            <ExportButton />
            <ReviewTable />
          </>
        )}
      </main>
    </div>
  )
}
