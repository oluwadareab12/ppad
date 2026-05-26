export type FileFormat = 'csv' | 'json'
export type Category = 'finance' | 'blockchain' | 'ai' | 'research' | 'other'
export type SortOption = 'popular' | 'newest' | 'price_asc' | 'price_desc'
export type FilterOperator = 'eq' | 'gt' | 'lt' | 'contains'

export interface Dataset {
  id: string
  title: string
  description: string
  price_per_access: number
  category: Category
  creator_wallet: string
  storage_reference: string
  file_format: FileFormat
  schema_preview: Record<string, unknown>[]
  total_accesses: number
  total_revenue: number
  created_at: string
}

export interface User {
  id: string
  wallet: string
  username: string | null
  credits: number
  created_at: string
}

export interface AccessLog {
  id: string
  user_wallet: string
  dataset_id: string
  amount_paid: number
  query_params: Record<string, unknown>
  timestamp: string
}

export interface QueryFilter {
  column: string
  operator: FilterOperator
  value: unknown
}

export interface QueryParams {
  limit?: number
  offset?: number
  filters?: QueryFilter[]
}

export interface QueryResult {
  rows: Record<string, unknown>[]
  total: number
}
