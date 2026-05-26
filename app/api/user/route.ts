import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/db/supabase'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const wallet = searchParams.get('wallet')
    if (!wallet) return NextResponse.json({ error: 'wallet required' }, { status: 400 })

    // Upsert user on first access
    await supabaseAdmin
      .from('users')
      .upsert({ wallet, credits: 100 }, { onConflict: 'wallet', ignoreDuplicates: true })

    const { data, error } = await supabaseAdmin
      .from('users')
      .select('wallet,username,credits,created_at')
      .eq('wallet', wallet)
      .single()

    if (error) throw error
    return NextResponse.json({ user: data })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
