import { NextRequest, NextResponse } from 'next/server'
import { storage } from '@/lib/storage/MockStorageProvider'
import { supabaseAdmin } from '@/lib/db/supabase'
import { parseSchemaPreview } from '@/lib/query/queryEngine'
import { Category, FileFormat } from '@/types'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

// PostgreSQL rejects null bytes in text/jsonb columns — strip them before insert
function sanitizeForDb(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  return JSON.parse(JSON.stringify(rows).replace(/\x00/g, ''))
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const pricePerAccess = formData.get('pricePerAccess') as string
    const category = formData.get('category') as Category
    const creatorWallet = formData.get('creatorWallet') as string

    if (!file || !title || !description || !pricePerAccess || !category || !creatorWallet) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File exceeds 10MB limit' }, { status: 400 })
    }

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (ext !== 'csv' && ext !== 'json') {
      return NextResponse.json({ error: 'Only CSV and JSON files are supported' }, { status: 400 })
    }
    const fileFormat: FileFormat = ext

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let schemaPreview: Record<string, unknown>[]
    try {
      schemaPreview = sanitizeForDb(parseSchemaPreview(buffer, fileFormat))
    } catch {
      return NextResponse.json({ error: 'Failed to parse file. Ensure it is valid CSV or JSON.' }, { status: 400 })
    }

    const mimeType = fileFormat === 'csv' ? 'text/csv' : 'application/json'
    const { reference } = await storage.uploadFile(buffer, file.name, mimeType)

    // Ensure user record exists
    await supabaseAdmin.from('users').upsert(
      { wallet: creatorWallet, credits: 100 },
      { onConflict: 'wallet', ignoreDuplicates: true }
    )

    const { data, error } = await supabaseAdmin
      .from('datasets')
      .insert({
        title,
        description,
        price_per_access: parseFloat(pricePerAccess),
        category,
        creator_wallet: creatorWallet,
        storage_reference: reference,
        file_format: fileFormat,
        schema_preview: schemaPreview,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ dataset: data }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
