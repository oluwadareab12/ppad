import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/db/supabase'
import { Category, SortOption } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q') ?? ''
    const category = searchParams.get('category') as Category | null
    const sort = (searchParams.get('sort') ?? 'newest') as SortOption
    const page = parseInt(searchParams.get('page') ?? '1')
    const pageSize = 12

    let query = supabaseAdmin
      .from('datasets')
      .select('id,title,description,price_per_access,category,creator_wallet,file_format,total_accesses,total_revenue,created_at', { count: 'exact' })

    if (q) {
      query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)
    }
    if (category && category !== ('all' as Category)) {
      query = query.eq('category', category)
    }

    switch (sort) {
      case 'popular':
        query = query.order('total_accesses', { ascending: false })
        break
      case 'newest':
        query = query.order('created_at', { ascending: false })
        break
      case 'price_asc':
        query = query.order('price_per_access', { ascending: true })
        break
      case 'price_desc':
        query = query.order('price_per_access', { ascending: false })
        break
    }

    const from = (page - 1) * pageSize
    query = query.range(from, from + pageSize - 1)

    const { data, error, count } = await query
    if (error) throw error

    return NextResponse.json({ datasets: data, total: count, page, pageSize })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
