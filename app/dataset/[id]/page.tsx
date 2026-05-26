'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { useWallet } from '@/lib/wallet'
import { Dataset, QueryFilter } from '@/types'

const CATEGORY_COLORS: Record<string, string> = {
  finance: 'bg-emerald-900/50 text-emerald-400 border-emerald-800',
  blockchain: 'bg-blue-900/50 text-blue-400 border-blue-800',
  ai: 'bg-purple-900/50 text-purple-400 border-purple-800',
  research: 'bg-amber-900/50 text-amber-400 border-amber-800',
  other: 'bg-zinc-800 text-zinc-400 border-zinc-700',
}

export default function DatasetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { wallet, credits, refreshCredits } = useWallet()

  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [loading, setLoading] = useState(true)
  const [queryWallet, setQueryWallet] = useState('')
  const [limit, setLimit] = useState('50')
  const [filters, setFilters] = useState<QueryFilter[]>([])
  const [querying, setQuerying] = useState(false)
  const [result, setResult] = useState<{ rows: Record<string, unknown>[]; total: number; costPaid: number; creditsRemaining: number } | null>(null)
  const [queryError, setQueryError] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    if (wallet) setQueryWallet(wallet)
  }, [wallet])

  const fetchDataset = useCallback(async () => {
    try {
      const res = await fetch(`/api/datasets/${id}`)
      const data = await res.json()
      setDataset(data.dataset)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchDataset() }, [fetchDataset])

  const addFilter = () => {
    setFilters(f => [...f, { column: '', operator: 'eq', value: '' }])
  }

  const updateFilter = (i: number, key: keyof QueryFilter, value: unknown) => {
    setFilters(f => f.map((filter, idx) => idx === i ? { ...filter, [key]: value } : filter))
  }

  const removeFilter = (i: number) => {
    setFilters(f => f.filter((_, idx) => idx !== i))
  }

  const handleQuery = async () => {
    if (!queryWallet) { setQueryError('Enter a wallet address'); return }
    if (!confirmed) { setConfirmed(true); return }
    setQuerying(true)
    setQueryError('')
    setConfirmed(false)
    try {
      const res = await fetch(`/api/datasets/${id}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userWallet: queryWallet,
          limit: parseInt(limit) || 50,
          filters: filters.filter(f => f.column),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setQueryError(data.error ?? 'Query failed')
        return
      }
      setResult(data)
      refreshCredits()
      fetchDataset()
    } catch {
      setQueryError('Query failed. Check your connection.')
    } finally {
      setQuerying(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-16 bg-zinc-900 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (!dataset) {
    return (
      <div className="text-center py-24 text-zinc-400">Dataset not found.</div>
    )
  }

  const colorClass = CATEGORY_COLORS[dataset.category] ?? CATEGORY_COLORS.other
  const headers = dataset.schema_preview.length > 0 ? Object.keys(dataset.schema_preview[0]) : []
  const resultHeaders = result && result.rows.length > 0 ? Object.keys(result.rows[0]) : []

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="flex flex-wrap items-start gap-3 mb-3">
          <span className={`text-xs px-2.5 py-1 rounded-full border uppercase font-mono ${colorClass}`}>
            {dataset.category}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full border border-zinc-700 text-zinc-400 font-mono uppercase">
            {dataset.file_format}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">{dataset.title}</h1>
        <p className="text-zinc-400 text-sm leading-relaxed mb-4">{dataset.description}</p>

        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <div className="text-zinc-500 text-xs uppercase tracking-wide mb-0.5">Creator</div>
            <div className="font-mono text-zinc-300 text-xs">
              {dataset.creator_wallet.slice(0, 8)}…{dataset.creator_wallet.slice(-6)}
            </div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs uppercase tracking-wide mb-0.5">Price per query</div>
            <div className="font-mono text-violet-400 text-lg font-bold">{dataset.price_per_access} credits</div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs uppercase tracking-wide mb-0.5">Total queries</div>
            <div className="font-mono text-white">{dataset.total_accesses.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs uppercase tracking-wide mb-0.5">Total revenue</div>
            <div className="font-mono text-emerald-400">{dataset.total_revenue.toFixed(2)} credits</div>
          </div>
        </div>
      </div>

      {/* Schema preview */}
      {headers.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-wide mb-3">Schema Preview</h2>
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
                {dataset.schema_preview.map((row, i) => (
                  <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    {headers.map(h => (
                      <td key={h} className="px-3 py-1.5 text-zinc-300 whitespace-nowrap max-w-40 truncate">
                        {String(row[h] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-zinc-600 text-xs mt-1.5">Showing first {dataset.schema_preview.length} rows only. Query to access full data.</p>
        </div>
      )}

      {/* Query panel */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-wide mb-5">Query Dataset</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">Your Wallet</label>
            <input
              value={queryWallet}
              onChange={e => setQueryWallet(e.target.value)}
              placeholder="0x... or any identifier"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 uppercase tracking-wide mb-1.5">Row limit</label>
              <input
                type="number"
                value={limit}
                onChange={e => setLimit(e.target.value)}
                min="1"
                max="1000"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 font-mono"
              />
            </div>
          </div>

          {/* Filters */}
          {filters.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-zinc-400 uppercase tracking-wide">Filters</div>
              {filters.map((f, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    placeholder="column"
                    value={f.column}
                    onChange={e => updateFilter(i, 'column', e.target.value)}
                    className="flex-1 bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-violet-500"
                  />
                  <select
                    value={f.operator}
                    onChange={e => updateFilter(i, 'operator', e.target.value)}
                    className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500"
                  >
                    <option value="eq">= eq</option>
                    <option value="gt">&gt; gt</option>
                    <option value="lt">&lt; lt</option>
                    <option value="contains">contains</option>
                  </select>
                  <input
                    placeholder="value"
                    value={String(f.value)}
                    onChange={e => updateFilter(i, 'value', e.target.value)}
                    className="flex-1 bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-violet-500"
                  />
                  <button onClick={() => removeFilter(i)} className="text-red-400 hover:text-red-300 text-xs px-1">✕</button>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={addFilter}
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
          >
            + Add filter
          </button>
        </div>

        {/* Cost warning */}
        {confirmed && (
          <div className="mt-4 bg-amber-950/40 border border-amber-800 rounded-lg px-4 py-3 text-sm text-amber-300">
            This query will cost <span className="font-bold font-mono">{dataset.price_per_access} credits</span>.
            {credits !== null && (
              <span className="ml-2 text-zinc-400">You have {credits.toFixed(2)} credits.</span>
            )}
            <div className="mt-1 text-xs text-amber-400">Click again to confirm.</div>
          </div>
        )}

        {queryError && (
          <div className="mt-4 bg-red-950/50 border border-red-800 rounded-lg px-4 py-2.5 text-red-400 text-sm">
            {queryError}
          </div>
        )}

        <button
          onClick={handleQuery}
          disabled={querying}
          className="mt-5 w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
        >
          {querying ? 'Querying…' : confirmed ? `Confirm — ${dataset.price_per_access} credits` : 'Query Dataset'}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-wide">
              Results — {result.rows.length} of {result.total} rows
            </h2>
            <div className="flex gap-4 text-xs font-mono">
              <span className="text-red-400">-{result.costPaid} cr paid</span>
              <span className="text-zinc-400">{result.creditsRemaining.toFixed(2)} cr remaining</span>
            </div>
          </div>

          {result.rows.length === 0 ? (
            <div className="text-center py-8 text-zinc-500 text-sm border border-zinc-800 rounded-lg">
              No rows matched your filters.
            </div>
          ) : (
            <div className="overflow-x-auto border border-zinc-800 rounded-lg">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900">
                    {resultHeaders.map(h => (
                      <th key={h} className="px-3 py-2 text-left text-zinc-400 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, i) => (
                    <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                      {resultHeaders.map(h => (
                        <td key={h} className="px-3 py-1.5 text-zinc-300 whitespace-nowrap max-w-48 truncate">
                          {String(row[h] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
