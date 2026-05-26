'use client'

import { useState } from 'react'
import { useWallet } from '@/lib/wallet'

interface Props {
  onClose: () => void
}

export default function WalletModal({ onClose }: Props) {
  const { connect } = useWallet()
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConnect = async () => {
    const trimmed = address.trim()
    if (!trimmed) { setError('Enter a wallet address'); return }
    setLoading(true)
    setError('')
    try {
      await connect(trimmed)
      onClose()
    } catch {
      setError('Failed to connect. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-md mx-4">
        <h2 className="text-lg font-semibold text-white mb-1">Connect Wallet</h2>
        <p className="text-zinc-400 text-sm mb-4">
          Enter any wallet address. New wallets start with 100 free credits (1 credit = $0.01).
        </p>

        <input
          type="text"
          placeholder="0x... or any identifier"
          value={address}
          onChange={e => setAddress(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleConnect()}
          className="w-full bg-zinc-800 border border-zinc-600 rounded-lg px-3 py-2.5 text-white font-mono text-sm placeholder-zinc-500 focus:outline-none focus:border-violet-500 mb-3"
        />

        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={handleConnect}
            disabled={loading}
            className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-lg transition-colors"
          >
            {loading ? 'Connecting…' : 'Connect'}
          </button>
          <button
            onClick={onClose}
            className="px-4 text-zinc-400 hover:text-white text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
