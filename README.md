# PPAD — Pay-Per-Access Data

Decentralized data marketplace where creators upload datasets and earn micro-revenue every time their data is queried. Built on Next.js 16 with Supabase for metadata/auth and an abstracted StorageProvider interface (ready for Shelby Protocol).

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a new project.

### 2. Run the database schema

In the Supabase SQL editor, run the contents of `supabase-schema.sql`.

### 3. Create storage bucket

In Supabase → Storage, create a bucket named **`datasets`** (private, not public).

### 4. Configure environment variables

Copy `.env.local` and fill in your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 5. Run the dev server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

```
ppad/
├── app/                        # Next.js App Router pages
│   ├── page.tsx                # Landing page (stats, hero)
│   ├── explore/                # Dataset marketplace
│   ├── dataset/[id]/           # Dataset detail + query panel
│   ├── publish/                # Publisher upload form
│   ├── docs/                   # API documentation
│   └── api/datasets/           # REST API routes
├── lib/
│   ├── storage/
│   │   ├── StorageProvider.ts      # Interface (swap for Shelby later)
│   │   └── MockStorageProvider.ts  # Supabase Storage implementation
│   ├── db/supabase.ts
│   ├── query/queryEngine.ts        # Server-side CSV/JSON filter engine
│   └── wallet.tsx                  # Wallet context (localStorage)
├── components/                 # Navbar, DatasetCard, WalletModal
└── types/index.ts
```

## StorageProvider Interface

To swap to Shelby Protocol storage when available, implement `StorageProvider` and update the singleton export in `lib/storage/MockStorageProvider.ts`. Nothing else changes.

```typescript
interface StorageProvider {
  uploadFile(file: Buffer, filename: string, mimeType: string): Promise<{ reference: string }>
  getFile(reference: string): Promise<Buffer>
  deleteFile(reference: string): Promise<void>
}
```

## Credit System

- 1 credit = $0.01 (simulated)
- New wallets receive 100 free credits on first connection
- Revenue per query: **80% creator**, 15% platform, 5% protocol reserve
- No real wallet integration — wallet address is a text identifier for MVP

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/datasets/upload` | Upload dataset (multipart/form-data) |
| GET | `/api/datasets/search` | Search marketplace |
| GET | `/api/datasets/[id]` | Dataset metadata + schema preview |
| POST | `/api/datasets/[id]/query` | Query dataset (deducts credits) |
| GET | `/api/user` | Get/create user by wallet |

See `/docs` in the running app for full API documentation with curl examples.
