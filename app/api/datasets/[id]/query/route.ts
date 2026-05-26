import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/db/supabase'
import { storage } from '@/lib/storage/MockStorageProvider'
import { queryDataset } from '@/lib/query/queryEngine'
import { QueryFilter } from '@/types'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { userWallet, limit, offset, filters } = body as {
      userWallet: string
      limit?: number
      offset?: number
      filters?: QueryFilter[]
    }

    if (!userWallet) {
      return NextResponse.json({ error: 'userWallet is required' }, { status: 400 })
    }

    // Fetch dataset metadata
    const { data: dataset, error: dsErr } = await supabaseAdmin
      .from('datasets')
      .select('*')
      .eq('id', id)
      .single()

    if (dsErr || !dataset) {
      return NextResponse.json({ error: 'Dataset not found' }, { status: 404 })
    }

    // Ensure user exists with starting credits
    await supabaseAdmin
      .from('users')
      .upsert({ wallet: userWallet, credits: 100 }, { onConflict: 'wallet', ignoreDuplicates: true })

    const { data: freshUser } = await supabaseAdmin
      .from('users')
      .select('credits')
      .eq('wallet', userWallet)
      .single()

    if (!freshUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const price: number = dataset.price_per_access
    if (freshUser.credits < price) {
      return NextResponse.json({ error: 'Insufficient credits', credits: freshUser.credits, required: price }, { status: 402 })
    }

    // Deduct credits atomically
    const { error: deductErr } = await supabaseAdmin
      .from('users')
      .update({ credits: freshUser.credits - price })
      .eq('wallet', userWallet)
      .eq('credits', freshUser.credits)

    if (deductErr) {
      return NextResponse.json({ error: 'Credit deduction failed' }, { status: 500 })
    }

    // Retrieve and query the file
    const buffer = await storage.getFile(dataset.storage_reference)
    const result = await queryDataset(buffer, dataset.file_format, { limit, offset, filters })

    // Log access
    await supabaseAdmin.from('access_logs').insert({
      user_wallet: userWallet,
      dataset_id: id,
      amount_paid: price,
      query_params: { limit, offset, filters: filters ?? [] },
    })

    // Revenue distribution: 80% creator, 15% platform, 5% protocol reserve
    const creatorShare = parseFloat((price * 0.8).toFixed(4))

    // Update dataset stats
    await supabaseAdmin
      .from('datasets')
      .update({
        total_accesses: dataset.total_accesses + 1,
        total_revenue: parseFloat((dataset.total_revenue + price).toFixed(4)),
      })
      .eq('id', id)

    // Credit creator earnings back to creator wallet
    const { data: creator } = await supabaseAdmin
      .from('users')
      .select('credits')
      .eq('wallet', dataset.creator_wallet)
      .single()

    if (creator) {
      await supabaseAdmin
        .from('users')
        .update({ credits: parseFloat((creator.credits + creatorShare).toFixed(4)) })
        .eq('wallet', dataset.creator_wallet)
    }

    return NextResponse.json({
      rows: result.rows,
      total: result.total,
      costPaid: price,
      creditsRemaining: parseFloat((freshUser.credits - price).toFixed(4)),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
