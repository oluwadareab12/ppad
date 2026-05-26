import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import { WalletProvider } from '@/lib/wallet'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'PPAD — Pay-Per-Access Data',
  description: 'Decentralized data marketplace. Turn your datasets into revenue streams.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-zinc-950 text-zinc-100 antialiased font-sans">
        <WalletProvider>
          <Navbar />
          <main className="pt-14">{children}</main>
        </WalletProvider>
      </body>
    </html>
  )
}
