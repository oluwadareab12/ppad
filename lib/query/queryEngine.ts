import Papa from 'papaparse'
import { QueryFilter, QueryResult } from '@/types'

const DEFAULT_LIMIT = 100
const MAX_LIMIT = 1000

function applyFilter(row: Record<string, unknown>, filter: QueryFilter): boolean {
  const cellValue = row[filter.column]
  const filterValue = filter.value

  switch (filter.operator) {
    case 'eq':
      return String(cellValue) === String(filterValue)
    case 'gt':
      return Number(cellValue) > Number(filterValue)
    case 'lt':
      return Number(cellValue) < Number(filterValue)
    case 'contains':
      return String(cellValue).toLowerCase().includes(String(filterValue).toLowerCase())
    default:
      return true
  }
}

export async function queryDataset(
  buffer: Buffer,
  format: 'csv' | 'json',
  params: {
    limit?: number
    offset?: number
    filters?: QueryFilter[]
  }
): Promise<QueryResult> {
  let rows: Record<string, unknown>[]

  if (format === 'csv') {
    const text = buffer.toString('utf-8')
    const result = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    })
    rows = result.data
  } else {
    rows = JSON.parse(buffer.toString('utf-8'))
    if (!Array.isArray(rows)) throw new Error('JSON dataset must be an array of objects')
  }

  if (params.filters && params.filters.length > 0) {
    rows = rows.filter(row =>
      params.filters!.every(f => applyFilter(row, f))
    )
  }

  const total = rows.length
  const offset = params.offset ?? 0
  const limit = Math.min(params.limit ?? DEFAULT_LIMIT, MAX_LIMIT)

  return {
    rows: rows.slice(offset, offset + limit),
    total,
  }
}

export function parseSchemaPreview(
  buffer: Buffer,
  format: 'csv' | 'json'
): Record<string, unknown>[] {
  if (format === 'csv') {
    const text = buffer.toString('utf-8')
    const result = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    })
    return result.data.slice(0, 5)
  } else {
    const data = JSON.parse(buffer.toString('utf-8'))
    if (!Array.isArray(data)) throw new Error('JSON dataset must be an array of objects')
    return data.slice(0, 5)
  }
}
