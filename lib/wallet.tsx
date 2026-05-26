'use client'

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'

interface WalletContextValue {
  wallet: string | null
  credits: number | null
  connect: (address: string) => Promise<void>
  disconnect: () => void
  refreshCredits: () => Promise<void>
}

const WalletContext = createContext<WalletContextValue>({
  wallet: null,
  credits: null,
  connect: async () => {},
  disconnect: () => {},
  refreshCredits: async () => {},
})

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<string | null>(null)
  const [credits, setCredits] = useState<number | null>(null)

  const fetchUser = useCallback(async (address: string) => {
    const res = await fetch(`/api/user?wallet=${encodeURIComponent(address)}`)
    if (res.ok) {
      const { user } = await res.json()
      setCredits(user.credits)
    }
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem('ppad_wallet')
    if (stored) {
      setWallet(stored)
      fetchUser(stored)
    }
  }, [fetchUser])

  const connect = useCallback(async (address: string) => {
    localStorage.setItem('ppad_wallet', address)
    setWallet(address)
    await fetchUser(address)
  }, [fetchUser])

  const disconnect = useCallback(() => {
    localStorage.removeItem('ppad_wallet')
    setWallet(null)
    setCredits(null)
  }, [])

  const refreshCredits = useCallback(async () => {
    if (wallet) await fetchUser(wallet)
  }, [wallet, fetchUser])

  return (
    <WalletContext.Provider value={{ wallet, credits, connect, disconnect, refreshCredits }}>
      {children}
    </WalletContext.Provider>
  )
}

export const useWallet = () => useContext(WalletContext)
