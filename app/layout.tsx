import type { Metadata } from 'next'
import { Cinzel, EB_Garamond } from 'next/font/google'
import Link from 'next/link'
import Seal from '@/components/Seal'
import './globals.css'

const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel' })
const garamond = EB_Garamond({ subsets: ['latin'], variable: '--font-garamond' })

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000'
  ),
  title: 'Liquor2Lawd — In Vino Iudicium',
  description:
    'Confess what thou intendest to drink, and receive judgment from the scriptures.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${cinzel.variable} ${garamond.variable} font-body antialiased`}>
        <header className="flex flex-col items-center gap-2 pt-8 pb-4">
          <Link href="/" className="flex flex-col items-center gap-2">
            <Seal size={72} />
            <h1 className="font-display gilt text-3xl tracking-widest">LIQUOR2LAWD</h1>
            <p className="font-body italic text-sm opacity-80">In Vino Iudicium</p>
          </Link>
        </header>
        <main className="mx-auto max-w-3xl px-4 pb-16">{children}</main>
        <footer className="pb-8 text-center text-xs opacity-60">
          <p>Nihil obstat: absolutely nothing.</p>
          <p className="mt-1">All verses KJV. Drink responsibly, or at least repentantly.</p>
        </footer>
      </body>
    </html>
  )
}
