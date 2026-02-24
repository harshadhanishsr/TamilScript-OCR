import { create } from 'zustand'

const useSessionStore = create((set, get) => ({
  apiKey: null,
  pages: [],
  contacts: [],
  editedContacts: [],
  isProcessing: false,
  currentPageIndex: 0,
  totalPagesProcessed: 0,

  setApiKey: (key) => set({ apiKey: key }),

  addPages: (files) => {
    const existing = get().pages
    const newPages = files.map((file, i) => ({
      id: `page-${Date.now()}-${i}`,
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'waiting',
      pageNumber: existing.length + i + 1,
    }))
    set({ pages: [...existing, ...newPages] })
  },

  reorderPages: (newPages) => {
    const reindexed = newPages.map((p, i) => ({ ...p, pageNumber: i + 1 }))
    set({ pages: reindexed })
  },

  removePage: (id) => {
    const filtered = get().pages.filter(p => p.id !== id)
    const reindexed = filtered.map((p, i) => ({ ...p, pageNumber: i + 1 }))
    set({ pages: reindexed })
  },

  updatePageStatus: (id, status) => {
    set(state => ({
      pages: state.pages.map(p => p.id === id ? { ...p, status } : p)
    }))
  },

  setIsProcessing: (val) => set({ isProcessing: val }),
  setCurrentPageIndex: (idx) => set({ currentPageIndex: idx }),

  addContacts: (newContacts) => {
    set(state => ({
      contacts: [...state.contacts, ...newContacts],
      editedContacts: [...state.editedContacts, ...newContacts],
      totalPagesProcessed: state.totalPagesProcessed + 1,
    }))
  },

  updateContact: (id, field, value) => {
    set(state => ({
      editedContacts: state.editedContacts.map(c =>
        c.id === id ? { ...c, [field]: value } : c
      )
    }))
  },

  deleteContact: (id) => {
    set(state => ({
      editedContacts: state.editedContacts.filter(c => c.id !== id)
    }))
  },

  clearSession: () => set({
    pages: [],
    contacts: [],
    editedContacts: [],
    isProcessing: false,
    currentPageIndex: 0,
    totalPagesProcessed: 0,
  }),
}))

export default useSessionStore
