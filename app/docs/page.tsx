export default function DocsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-1">API Reference</h1>
      <p className="text-zinc-400 text-sm mb-10">
        All endpoints are REST. Base URL: <code className="font-mono text-violet-400">https://your-domain.com</code>
      </p>

      <div className="space-y-10">
        <Endpoint
          method="POST"
          path="/api/datasets/upload"
          desc="Upload a new dataset and publish it to the marketplace."
          contentType="multipart/form-data"
          body={[
            { name: 'file', type: 'File', desc: 'CSV or JSON file (max 10MB)' },
            { name: 'title', type: 'string', desc: 'Dataset name' },
            { name: 'description', type: 'string', desc: 'Dataset description' },
            { name: 'pricePerAccess', type: 'number', desc: 'Credits charged per query' },
            { name: 'category', type: 'finance|blockchain|ai|research|other', desc: 'Category tag' },
            { name: 'creatorWallet', type: 'string', desc: 'Creator wallet address' },
          ]}
          response={`{
  "dataset": {
    "id": "uuid",
    "title": "My Dataset",
    "price_per_access": 2.5,
    "category": "finance",
    "file_format": "csv",
    "schema_preview": [{ "date": "2024-01-01", "price": 100.5 }],
    "created_at": "2024-01-01T00:00:00Z"
  }
}`}
          curl={`curl -X POST https://your-domain.com/api/datasets/upload \\
  -F "file=@data.csv" \\
  -F "title=My Dataset" \\
  -F "description=Daily stock prices" \\
  -F "pricePerAccess=2.5" \\
  -F "category=finance" \\
  -F "creatorWallet=0xabc123"`}
        />

        <Endpoint
          method="GET"
          path="/api/datasets/search"
          desc="Search and browse the dataset marketplace."
          params={[
            { name: 'q', type: 'string?', desc: 'Keyword search (title, description)' },
            { name: 'category', type: 'string?', desc: 'Filter by category' },
            { name: 'sort', type: 'popular|newest|price_asc|price_desc', desc: 'Sort order (default: newest)' },
            { name: 'page', type: 'number?', desc: 'Page number (default: 1, 12 per page)' },
          ]}
          response={`{
  "datasets": [
    {
      "id": "uuid",
      "title": "My Dataset",
      "price_per_access": 2.5,
      "total_accesses": 142,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 36,
  "page": 1,
  "pageSize": 12
}`}
          curl={`curl "https://your-domain.com/api/datasets/search?q=stock&category=finance&sort=popular"`}
        />

        <Endpoint
          method="GET"
          path="/api/datasets/:id"
          desc="Get full metadata and schema preview for a dataset."
          response={`{
  "dataset": {
    "id": "uuid",
    "title": "My Dataset",
    "description": "Daily stock prices 2020–2024",
    "price_per_access": 2.5,
    "category": "finance",
    "creator_wallet": "0xabc123",
    "file_format": "csv",
    "schema_preview": [{ "date": "2024-01-01", "open": 100 }],
    "total_accesses": 142,
    "total_revenue": 355
  }
}`}
          curl={`curl "https://your-domain.com/api/datasets/your-dataset-id"`}
        />

        <Endpoint
          method="POST"
          path="/api/datasets/:id/query"
          desc="Query a dataset. Deducts credits from the user and returns filtered rows."
          contentType="application/json"
          body={[
            { name: 'userWallet', type: 'string', desc: 'The querying user\'s wallet address' },
            { name: 'limit', type: 'number?', desc: 'Max rows to return (default: 100, max: 1000)' },
            { name: 'offset', type: 'number?', desc: 'Row offset for pagination' },
            { name: 'filters', type: 'Filter[]?', desc: 'Array of filter objects' },
          ]}
          response={`{
  "rows": [{ "date": "2024-01-01", "open": 100.5, "close": 102.3 }],
  "total": 1250,
  "costPaid": 2.5,
  "creditsRemaining": 97.5
}`}
          curl={`curl -X POST https://your-domain.com/api/datasets/your-dataset-id/query \\
  -H "Content-Type: application/json" \\
  -d '{
    "userWallet": "0xabc123",
    "limit": 100,
    "filters": [
      { "column": "volume", "operator": "gt", "value": 10000 }
    ]
  }'`}
        />

        <Endpoint
          method="GET"
          path="/api/user"
          desc="Get or create a user by wallet address. New wallets start with 100 credits."
          params={[
            { name: 'wallet', type: 'string', desc: 'Wallet address' },
          ]}
          response={`{
  "user": {
    "wallet": "0xabc123",
    "username": null,
    "credits": 100,
    "created_at": "2024-01-01T00:00:00Z"
  }
}`}
          curl={`curl "https://your-domain.com/api/user?wallet=0xabc123"`}
        />

        {/* Filter schema */}
        <div>
          <h2 className="text-base font-semibold text-white mb-3">Filter Object Schema</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 font-mono text-sm text-zinc-300">
            <pre>{`{
  "column": "price",         // Column name in the dataset
  "operator": "gt",          // eq | gt | lt | contains
  "value": 100               // Comparison value
}`}</pre>
          </div>
          <div className="mt-3 space-y-1 text-xs text-zinc-500">
            <div><span className="text-violet-400 font-mono">eq</span> — exact match (string comparison)</div>
            <div><span className="text-violet-400 font-mono">gt</span> — numeric greater than</div>
            <div><span className="text-violet-400 font-mono">lt</span> — numeric less than</div>
            <div><span className="text-violet-400 font-mono">contains</span> — case-insensitive string contains</div>
          </div>
        </div>

        {/* Credits */}
        <div>
          <h2 className="text-base font-semibold text-white mb-3">Credit System</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-400 space-y-2">
            <p>• 1 credit = $0.01 USD (simulated)</p>
            <p>• New wallets receive 100 free credits on first connection</p>
            <p>• Revenue distribution per query: <span className="text-emerald-400">80% creator</span>, <span className="text-zinc-300">15% platform</span>, <span className="text-zinc-500">5% protocol reserve</span></p>
            <p>• Creator earnings are credited to their wallet in real-time</p>
          </div>
        </div>
      </div>
    </div>
  )
}

interface Param { name: string; type: string; desc: string }

function Endpoint({
  method, path, desc, contentType, params, body, response, curl,
}: {
  method: string
  path: string
  desc: string
  contentType?: string
  params?: Param[]
  body?: Param[]
  response: string
  curl: string
}) {
  const methodColor: Record<string, string> = {
    GET: 'bg-blue-900/50 text-blue-400 border-blue-800',
    POST: 'bg-emerald-900/50 text-emerald-400 border-emerald-800',
  }

  return (
    <div className="border border-zinc-800 rounded-xl overflow-hidden">
      <div className="bg-zinc-900 px-4 py-3 flex items-center gap-3 border-b border-zinc-800">
        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${methodColor[method]}`}>
          {method}
        </span>
        <code className="text-white font-mono text-sm">{path}</code>
      </div>

      <div className="p-5 space-y-5">
        <p className="text-zinc-400 text-sm">{desc}</p>

        {contentType && (
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wide mb-1">Content-Type</div>
            <code className="text-violet-400 font-mono text-xs">{contentType}</code>
          </div>
        )}

        {params && (
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wide mb-2">Query Parameters</div>
            <ParamTable rows={params} />
          </div>
        )}

        {body && (
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wide mb-2">Request Body</div>
            <ParamTable rows={body} />
          </div>
        )}

        <div>
          <div className="text-xs text-zinc-500 uppercase tracking-wide mb-2">Response</div>
          <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-xs text-zinc-300 font-mono overflow-x-auto">
            {response}
          </pre>
        </div>

        <div>
          <div className="text-xs text-zinc-500 uppercase tracking-wide mb-2">Example (curl)</div>
          <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-xs text-zinc-300 font-mono overflow-x-auto">
            {curl}
          </pre>
        </div>
      </div>
    </div>
  )
}

function ParamTable({ rows }: { rows: Param[] }) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="border-b border-zinc-800">
          <th className="text-left py-1.5 pr-4 text-zinc-500 font-normal">Name</th>
          <th className="text-left py-1.5 pr-4 text-zinc-500 font-normal">Type</th>
          <th className="text-left py-1.5 text-zinc-500 font-normal">Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.name} className="border-b border-zinc-800/50">
            <td className="py-1.5 pr-4 font-mono text-violet-400">{r.name}</td>
            <td className="py-1.5 pr-4 font-mono text-zinc-400">{r.type}</td>
            <td className="py-1.5 text-zinc-400">{r.desc}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
