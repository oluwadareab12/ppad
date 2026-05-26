'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useWallet } from '@/lib/wallet'
import { Category } from '@/types'

const CATEGORIES: Category[] = ['finance', 'blockchain', 'ai', 'research', 'other']
const MAX_SIZE = 10 * 1024 * 1024

export default function PublishPage() {
  const router = useRouter()
  const { wallet } = useWallet()

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<Record<string, unknown>[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<Category>('other')
  const [price, setPrice] = useState('')
  const [walletInput, setWalletInput] = useState(wallet ?? '')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (f: File) => {
    setError('')
    if (f.size > MAX_SIZE) { setError('File exceeds 10MB'); return }
    const ext = f.name.split('.').pop()?.toLowerCase()
    if (ext !== 'csv' && ext !== 'json') { setError('Only CSV and JSON files are supported'); return }

    setFile(f)

    try {
      const text = await f.text()
      if (ext === 'csv') {
        const lines = text.split('\n').filter(Boolean)
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
        const rows = lines.slice(1, 6).map(line => {
          const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
          return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? '']))
        })
        setPreview(rows)
      } else {
        const data = JSON.parse(text)
        setPreview(Array.isArray(data) ? data.slice(0, 5) : [])
      }
    } catch {
      setPreview([])
    }
  }, [])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !title || !description || !price || !walletInput) {
      setError('All fields are required'); return
    }
    setError('')
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('title', title)
      form.append('description', description)
      form.append('pricePerAccess', price)
      form.append('category', category)
      form.append('creatorWallet', walletInput)

      const res = await fetch('/api/datasets/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Upload failed'); return }
      router.push(`/dataset/${data.dataset.id}`)
    } catch {
      setError('Upload failed. Check your connection.')
    } finally {
      setUploading(false)
    }
  }

  const headers = preview.length > 0 ? Object.keys(preview[0]) : []

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-1">Publish a Dataset</h1>
      <p className="text-zinc-400 text-sm mb-8">Upload your data and start earning per query.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
            dragging
              ? 'border-violet-500 bg-violet-950/20'
              : file
              ? 'border-emerald-600 bg-emerald-950/20'
              : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.json"
            className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
          />
          {file ? (
            <div>
              <div className="text-emerald-400 text-sm font-medium">{file.name}</div>
              <div className="text-zinc-500 text-xs mt-1">{(file.size / 1024).toFixed(1)} KB · Click to change</div>
            </div>
          ) : (
            <div>
              <div className="text-zinc-300 text-sm font-medium mb-1">Drop your CSV or JSON file here</div>
              <div className="text-zinc-500 text-xs">or click to browse · max 10MB</div>
            </div>
          )}
        </div>

        {/* Schema preview */}
        {preview.length > 0 && (
          <div>
            <div className="text-xs text-zinc-400 uppercase tracking-wide mb-2">Schema Preview (first {preview.length} rows)</div>
            <div className="overflow-x-auto border border-zinc-800 rounded-lg">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900">
                    {headers.map(h => (
                      <th key={h} className="px-3 py-2 text-left text-zinc-400 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, i) => (
                    <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                      {headers.map(h => (
                        <td key={h} className="px-3 py-1.5 text-zinc-300 whitespace-nowrap max-w-32 truncate">
                          {String(row[h] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="grid gap-4">
          <div>
            <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">Title</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. S&P 500 Daily OHLCV 2020–2024"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="What does this dataset contain? Who is it for?"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as Category)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">
                Price per query (credits)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder="e.g. 2.50"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">Creator Wallet Address</label>
            <input
              value={walletInput}
              onChange={e => setWalletInput(e.target.value)}
              placeholder="0x... or any identifier"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-2.5 text-red-400 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-medium py-3 rounded-lg transition-colors"
        >
          {uploading ? 'Uploading…' : 'Publish Dataset'}
        </button>
      </form>
    </div>
  )
}
