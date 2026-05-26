'use client'

import { useState, useEffect, useCallback } from 'react'
import DatasetCard from '@/components/DatasetCard'
import { Dataset, Category, SortOption } from '@/types'

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'finance', label: 'Finance' },
  { value: 'blockchain', label: 'Blockchain' },
  { value: 'ai', label: 'AI' },
  { value: 'research', label: 'Research' },
  { value: 'other', label: 'Other' },
]

const SORTS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
]

export default function ExplorePage() {
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<SortOption>('newest')
  const [page, setPage] = useState(1)

  const fetchDatasets = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ sort, page: String(page) })
      if (q) params.set('q', q)
      if (category !== 'all') params.set('category', category)
      const res = await fetch(`/api/datasets/search?${params}`)
      const data = await res.json()
      setDatasets(data.datasets ?? [])
      setTotal(data.total ?? 0)
    } finally {
      setLoading(false)
    }
  }, [q, category, sort, page])

  useEffect(() => { fetchDatasets() }, [fetchDatasets])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchDatasets()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Explore Datasets</h1>
        <p className="text-zinc-400 text-sm">Browse and query monetized data from creators worldwide.</p>
      </div>

      {/* Search + Sort */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search datasets…"
          value={q}
          onChange={e => { setQ(e.target.value); setPage(1) }}
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
        />
        <select
          value={sort}
          onChange={e => { setSort(e.target.value as SortOption); setPage(1) }}
          className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
        >
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </form>

      {/* Category tabs */}
      <div className="flex gap-1 mb-6 flex-wrap">
        {CATEGORIES.map(c => (
          <button
            key={c.value}
            onClick={() => { setCategory(c.value); setPage(1) }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              category === c.value
                ? 'bg-violet-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Results info */}
      {!loading && (
        <p className="text-zinc-500 text-xs mb-4">{total} dataset{total !== 1 ? 's' : ''} found</p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl h-48 animate-pulse" />
          ))}
        </div>
      ) : datasets.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-zinc-600 text-4xl mb-3">◻</div>
          <div className="text-zinc-400 text-sm">No datasets found. Try a different search or category.</div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {datasets.map(d => (
            <DatasetCard
              key={d.id}
              id={d.id}
              title={d.title}
              description={d.description}
              category={d.category}
              price_per_access={d.price_per_access}
              total_accesses={d.total_accesses}
              file_format={d.file_format}
              creator_wallet={d.creator_wallet}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && total > 12 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-300 disabled:opacity-40 hover:bg-zinc-700 transition-colors"
          >
            Previous
          </button>
          <span className="text-zinc-500 text-sm">Page {page}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={datasets.length < 12}
            className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-300 disabled:opacity-40 hover:bg-zinc-700 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
