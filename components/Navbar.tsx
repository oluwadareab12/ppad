'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useWallet } from '@/lib/wallet'
import WalletModal from './WalletModal'

function truncate(s: string) {
  if (s.length <= 10) return s
  return `${s.slice(0, 6)}…${s.slice(-4)}`
}

export default function Navbar() {
  const { wallet, credits, disconnect } = useWallet()
  const [showModal, setShowModal] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-white font-bold tracking-tight text-lg">
              <span className="text-violet-400">PP</span>AD
            </Link>
            <div className="hidden sm:flex items-center gap-4 text-sm">
              <Link href="/explore" className="text-zinc-400 hover:text-white transition-colors">Explore</Link>
              <Link href="/publish" className="text-zinc-400 hover:text-white transition-colors">Publish</Link>
              <Link href="/docs" className="text-zinc-400 hover:text-white transition-colors">API Docs</Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {wallet ? (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(v => !v)}
                  className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-green-400" />
                  <span className="font-mono text-zinc-200">{truncate(wallet)}</span>
                  <span className="text-violet-400 font-medium">{credits?.toFixed(2) ?? '—'} cr</span>
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-10 bg-zinc-800 border border-zinc-700 rounded-lg py-1 min-w-[140px] shadow-xl">
                    <button
                      onClick={() => { disconnect(); setShowMenu(false) }}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-zinc-700 transition-colors"
                    >
                      Disconnect
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
              >
                Connect
              </button>
            )}
          </div>
        </div>
      </nav>

      {showModal && <WalletModal onClose={() => setShowModal(false)} />}
    </>
  )
}
