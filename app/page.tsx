import Link from 'next/link'
import { supabaseAdmin } from '@/lib/db/supabase'

async function getStats() {
  try {
    const [{ count: datasets }, { data: agg }] = await Promise.all([
      supabaseAdmin.from('datasets').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('datasets').select('total_accesses,total_revenue'),
    ])
    const totalQueries = agg?.reduce((s, d) => s + (d.total_accesses ?? 0), 0) ?? 0
    const totalRevenue = agg?.reduce((s, d) => s + (d.total_revenue ?? 0), 0) ?? 0
    return { datasets: datasets ?? 0, totalQueries, totalRevenue }
  } catch {
    return { datasets: 0, totalQueries: 0, totalRevenue: 0 }
  }
}

export default async function LandingPage() {
  const stats = await getStats()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 max-w-4xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 bg-violet-950/50 border border-violet-800/50 text-violet-400 text-xs font-mono px-3 py-1 rounded-full mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          Built on Shelby Protocol · Devnet
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold text-white leading-tight tracking-tight mb-4">
          Turn your datasets into{' '}
          <span className="text-violet-400">revenue streams</span>
        </h1>

        <p className="text-zinc-400 text-lg max-w-2xl mb-10 leading-relaxed">
          PPAD is a decentralized data marketplace where creators earn micro-revenue every time
          their data is queried — not just downloaded. Programmable, monetizable data infrastructure.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-14">
          <Link
            href="/explore"
            className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
          >
            Explore Datasets
          </Link>
          <Link
            href="/publish"
            className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
          >
            Publish Dataset
          </Link>
        </div>

        {/* Feature bullets */}
        <div className="grid sm:grid-cols-3 gap-4 w-full max-w-2xl text-left mb-16">
          {[
            {
              icon: '⚡',
              title: 'Pay-per-query',
              desc: 'Consumers pay only for the data they actually query. No bulk downloads, no wasted spend.',
            },
            {
              icon: '💸',
              title: 'Instant earnings',
              desc: '80% of each query fee goes directly to the dataset creator — credited automatically.',
            },
            {
              icon: '🔍',
              title: 'Filtered access',
              desc: 'Server-side query engine lets users filter, paginate, and slice datasets before paying.',
            },
          ].map(f => (
            <div key={f.title} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{f.icon}</div>
              <div className="text-white font-medium text-sm mb-1">{f.title}</div>
              <div className="text-zinc-400 text-xs leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 w-full max-w-2xl">
          {[
            { label: 'Total Datasets', value: stats.datasets.toLocaleString() },
            { label: 'Total Queries', value: stats.totalQueries.toLocaleString() },
            { label: 'Creator Earnings', value: `${(stats.totalRevenue * 0.8).toFixed(2)} cr` },
          ].map(s => (
            <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center">
              <div className="text-3xl font-bold text-violet-400 font-mono">{s.value}</div>
              <div className="text-zinc-500 text-xs mt-1 uppercase tracking-wide">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-800 py-6 text-center text-zinc-600 text-xs">
        PPAD · Pay-Per-Access Data · Powered by Shelby Protocol
      </footer>
    </div>
  )
}
