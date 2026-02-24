import { useState, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table'
import { Trash2, ChevronsUpDown, Search } from 'lucide-react'
import ConfidenceBadge from './ConfidenceBadge.jsx'
import { formatPhoneDisplay } from '../lib/phoneNormalizer.js'
import { needsReview } from '../lib/tamilUtils.js'
import useSessionStore from '../store/sessionStore.js'

function EditableCell({ value, onSave, tamil = false }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value || '')

  function commit() {
    setEditing(false)
    onSave(val)
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={val}
        onChange={e => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false) }}
        className={`border border-amber-400 rounded px-1.5 py-0.5 text-sm w-full outline-none ${tamil ? 'font-tamil' : ''}`}
        style={tamil ? {fontFamily:'Noto Sans Tamil, sans-serif'} : {}}
      />
    )
  }

  return (
    <span
      className={`editable-cell ${tamil ? 'font-tamil' : ''}`}
      onClick={() => setEditing(true)}
      title="Click to edit"
      style={tamil ? {fontFamily:'Noto Sans Tamil, sans-serif'} : {}}
    >
      {value || <span className="text-stone-300 italic text-xs">—</span>}
    </span>
  )
}

export default function ReviewTable() {
  const { editedContacts, updateContact, deleteContact } = useSessionStore()
  const [tab, setTab] = useState('all')
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState([])

  const displayData = useMemo(() =>
    tab === 'review' ? editedContacts.filter(needsReview) : editedContacts,
    [editedContacts, tab]
  )

  const reviewCount = useMemo(() => editedContacts.filter(needsReview).length, [editedContacts])

  const columns = useMemo(() => [
    {
      id: 'index',
      header: '#',
      cell: info => <span className="text-stone-400 text-xs">{info.row.index + 1}</span>,
      size: 40,
      enableSorting: false,
    },
    {
      accessorKey: 'english_name',
      header: 'English Name',
      cell: info => (
        <EditableCell
          value={info.getValue()}
          onSave={v => updateContact(info.row.original.id, 'english_name', v)}
        />
      ),
    },
    {
      accessorKey: 'tamil_name',
      header: 'Tamil Name',
      cell: info => (
        <EditableCell
          value={info.getValue()}
          onSave={v => updateContact(info.row.original.id, 'tamil_name', v)}
          tamil
        />
      ),
    },
    {
      accessorKey: 'phone_primary',
      header: 'Primary Phone',
      cell: info => (
        <EditableCell
          value={info.getValue()}
          onSave={v => updateContact(info.row.original.id, 'phone_primary', v)}
        />
      ),
    },
    {
      accessorKey: 'phone_alternate',
      header: 'Alt. Phone',
      cell: info => (
        <EditableCell
          value={info.getValue()}
          onSave={v => updateContact(info.row.original.id, 'phone_alternate', v)}
        />
      ),
    },
    {
      accessorKey: 'confidence',
      header: 'Confidence',
      cell: info => <ConfidenceBadge confidence={info.getValue()} />,
      size: 110,
    },
    {
      accessorKey: 'page_number',
      header: 'Page',
      cell: info => <span className="text-stone-500 text-xs">{info.getValue()}</span>,
      size: 55,
    },
    {
      accessorKey: 'notes',
      header: 'Notes',
      cell: info => (
        <span className="text-xs text-stone-400 truncate block max-w-[160px]" title={info.getValue()}>
          {info.getValue() || ''}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: info => (
        <button
          onClick={() => deleteContact(info.row.original.id)}
          className="text-stone-300 hover:text-red-500 transition-colors p-1 rounded"
          title="Delete contact"
        >
          <Trash2 size={14} />
        </button>
      ),
      size: 36,
      enableSorting: false,
    },
  ], [updateContact, deleteContact])

  const table = useReactTable({
    data: displayData,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  if (editedContacts.length === 0) return null

  return (
    <div className="max-w-full px-4 py-6">
      {/* Tabs + search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex gap-1 bg-stone-100 rounded-lg p-1 w-fit">
          {[
            { id: 'all', label: `All (${editedContacts.length})` },
            { id: 'review', label: `Needs Review (${reviewCount})` },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                tab === t.id ? 'bg-white shadow-sm text-foreground' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 sm:max-w-xs ml-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
            placeholder="Search contacts…"
            className="w-full pl-8 pr-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-stone-200 shadow-sm bg-white">
        <table className="w-full review-table">
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id}>
                {hg.headers.map(header => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    style={{ width: header.getSize() }}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && (
                        <ChevronsUpDown size={12} className="text-stone-400" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr
                key={row.id}
                className={needsReview(row.original) ? 'low-confidence' : ''}
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {table.getRowModel().rows.length === 0 && (
          <div className="text-center py-8 text-stone-400 text-sm">
            No contacts match your search.
          </div>
        )}
      </div>

      <p className="text-xs text-stone-400 mt-2">
        Showing {table.getRowModel().rows.length} of {displayData.length} contacts · Click any cell to edit
      </p>
    </div>
  )
}
