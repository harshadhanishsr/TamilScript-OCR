import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, GripVertical, AlertTriangle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import useSessionStore from '../store/sessionStore.js'

export default function Uploader({ onProcess }) {
  const { pages, addPages, removePage, reorderPages } = useSessionStore()
  const [dragOver, setDragOver] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)

  const onDrop = useCallback((acceptedFiles) => {
    addPages(acceptedFiles)
  }, [addPages])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'] },
    multiple: true,
  })

  function handleDragStart(e, idx) {
    setDragIndex(idx)
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragOver(e, idx) {
    e.preventDefault()
    if (dragIndex === null || dragIndex === idx) return
    const newPages = [...pages]
    const [moved] = newPages.splice(dragIndex, 1)
    newPages.splice(idx, 0, moved)
    reorderPages(newPages)
    setDragIndex(idx)
  }

  function handleDragEnd() { setDragIndex(null) }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-1">Upload Notebook Pages</h2>
        <p className="text-stone-500 text-sm">Drag pages to reorder them. Pages will be processed in the displayed sequence.</p>
      </div>

      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all mb-6 ${
          isDragActive ? 'border-accent bg-amber-50' : 'border-stone-300 bg-white hover:border-amber-400 hover:bg-amber-50/50'
        }`}
        style={isDragActive ? {borderColor:'#D4750A'} : {}}
      >
        <input {...getInputProps()} />
        <Upload size={36} className="mx-auto mb-3 text-stone-400" />
        <p className="font-semibold text-stone-700 mb-1">Drop your notebook page photos here</p>
        <p className="text-sm text-stone-500">or click to browse · JPG, PNG, WEBP, HEIC accepted</p>
      </div>

      {/* Thumbnail grid */}
      {pages.length > 0 && (
        <>
          {pages.length > 20 && (
            <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-4 text-sm">
              <AlertTriangle size={16} />
              Large batch ({pages.length} pages) — extraction may take several minutes.
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
            <AnimatePresence>
              {pages.map((page, idx) => (
                <motion.div
                  key={page.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  draggable
                  onDragStart={e => handleDragStart(e, idx)}
                  onDragOver={e => handleDragOver(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`relative bg-white rounded-xl border-2 overflow-hidden cursor-grab active:cursor-grabbing shadow-sm transition-shadow hover:shadow-md ${
                    dragIndex === idx ? 'border-amber-400 opacity-70' : 'border-stone-200'
                  }`}
                >
                  <img
                    src={page.previewUrl}
                    alt={`Page ${page.pageNumber}`}
                    className="w-full aspect-[3/4] object-cover"
                  />
                  <div className="absolute top-1.5 left-1.5 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded font-medium">
                    {page.pageNumber}
                  </div>
                  <button
                    onClick={() => removePage(page.id)}
                    className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full p-0.5 transition-colors"
                  >
                    <X size={12} />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-1.5 flex items-center justify-center">
                    <GripVertical size={14} className="text-white/70" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onProcess}
              className="px-6 py-2.5 rounded-xl font-semibold text-white text-sm shadow-sm hover:shadow-md transition-all active:scale-95"
              style={{background:'#D4750A'}}
            >
              Process {pages.length} Page{pages.length !== 1 ? 's' : ''} →
            </button>
            <span className="text-sm text-stone-500">{pages.length} page{pages.length !== 1 ? 's' : ''} queued</span>
          </div>
        </>
      )}
    </div>
  )
}
