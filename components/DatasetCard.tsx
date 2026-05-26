import Link from 'next/link'

const CATEGORY_COLORS: Record<string, string> = {
  finance: 'bg-emerald-900/50 text-emerald-400 border-emerald-800',
  blockchain: 'bg-blue-900/50 text-blue-400 border-blue-800',
  ai: 'bg-purple-900/50 text-purple-400 border-purple-800',
  research: 'bg-amber-900/50 text-amber-400 border-amber-800',
  other: 'bg-zinc-800 text-zinc-400 border-zinc-700',
}

interface Props {
  id: string
  title: string
  description: string
  category: string
  price_per_access: number
  total_accesses: number
  file_format: string
  creator_wallet: string
}

export default function DatasetCard({
  id, title, description, category, price_per_access, total_accesses, file_format, creator_wallet,
}: Props) {
  const colorClass = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.other

  return (
    <Link href={`/dataset/${id}`} className="group block">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-600 transition-colors h-full flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-white font-medium text-sm leading-snug group-hover:text-violet-300 transition-colors line-clamp-2">
            {title}
          </h3>
          <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full border uppercase tracking-wide font-mono ${colorClass}`}>
            {category}
          </span>
        </div>

        <p className="text-zinc-400 text-xs leading-relaxed line-clamp-2 flex-1">{description}</p>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800">
          <div className="flex items-center gap-3">
            <span className="text-violet-400 font-mono font-semibold">{price_per_access} cr</span>
            <span className="text-zinc-500 uppercase font-mono">{file_format}</span>
          </div>
          <div className="flex items-center gap-1 text-zinc-500">
            <span>{total_accesses.toLocaleString()}</span>
            <span>queries</span>
          </div>
        </div>

        <div className="text-zinc-600 text-xs font-mono truncate">
          {creator_wallet.slice(0, 10)}…{creator_wallet.slice(-4)}
        </div>
      </div>
    </Link>
  )
}
