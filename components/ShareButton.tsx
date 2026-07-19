'use client'

import { useState } from 'react'
import { shareText, type Verdict } from '@/lib/verdict'

type State = 'idle' | 'copied' | 'manual'

export default function ShareButton({ verdict }: { verdict: Verdict }) {
  const [state, setState] = useState<State>('idle')
  const url =
    typeof window !== 'undefined'
      ? window.location.href
      : `/verdict/${verdict.drink.id}/${verdict.qty}`

  async function share() {
    const text = shareText(verdict)
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Liquor2Lawd', text, url })
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return // user cancelled — do nothing
        // real failure — fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      setState('copied')
    } catch {
      setState('manual')
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={share}
        className="wax-seal font-display px-8 py-4 text-sm tracking-widest text-[var(--parchment)]"
      >
        ✠ PROCLAIM THY JUDGMENT ✠
      </button>
      {state === 'copied' && <p className="text-xs opacity-80">Copied unto thy clipboard.</p>}
      {state === 'manual' && (
        <p className="select-all break-all text-xs opacity-80">{url}</p>
      )}
    </div>
  )
}
