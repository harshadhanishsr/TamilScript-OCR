import { useState } from 'react'
import { Download, Copy, CheckCheck, FileSpreadsheet } from 'lucide-react'
import toast from 'react-hot-toast'
import { exportToExcel } from '../lib/excelExporter.js'
import useSessionStore from '../store/sessionStore.js'

export default function ExportButton() {
  const { editedContacts, totalPagesProcessed } = useSessionStore()
  const [copied, setCopied] = useState(false)

  const count = editedContacts.length

  function handleExcel() {
    if (count === 0) return
    exportToExcel(editedContacts, totalPagesProcessed)
    toast.success('tamil_contacts.xlsx downloaded!')
  }

  async function handleCopyCSV() {
    if (count === 0) return
    const headers = ['English Name', 'Tamil Name', 'Primary Phone', 'Alternate Phone', 'Confidence', 'Page', 'Notes']
    const rows = editedContacts.map(c => [
      c.english_name || '',
      c.tamil_name || '',
      c.phone_primary || '',
      c.phone_alternate || '',
      c.confidence || '',
      c.page_number || '',
      c.notes || '',
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    await navigator.clipboard.writeText(csv)
    setCopied(true)
    toast.success('CSV copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pb-8">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-heading text-xl font-bold text-foreground mb-1">Export Your Contacts</h3>
            <p className="text-stone-500 text-sm">
              {count > 0
                ? `${count} contacts ready · 3-sheet Excel: All Contacts / Needs Review / Summary`
                : 'No contacts extracted yet'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyCSV}
              disabled={count === 0}
              title={count === 0 ? 'No contacts yet' : 'Copy all as CSV'}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? <CheckCheck size={16} className="text-green-600" /> : <Copy size={16} />}
              Copy CSV
            </button>

            <button
              onClick={handleExcel}
              disabled={count === 0}
              title={count === 0 ? 'No contacts yet' : `Export ${count} contacts to Excel`}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold text-sm shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
              style={{background: count > 0 ? '#D4750A' : '#D4750A'}}
            >
              <FileSpreadsheet size={18} />
              <Download size={16} />
              Export {count > 0 ? `${count} contacts` : ''} to Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
