'use client'

import { useState } from 'react'
import Link from 'next/link'
import { playOrganChord } from '@/lib/organ'
import { drinkPhrase, type Verdict } from '@/lib/verdict'
import ShareButton from '@/components/ShareButton'

export default function VerdictReveal({ verdict }: { verdict: Verdict }) {
  const { drink, qty, tier, verses, beyondReckoning } = verdict
  const [soundOn, setSoundOn] = useState(false)

  return (
    <div className={`theme-${tier.theme} flex flex-col items-center gap-8`}>
      <button
        onClick={() => {
          const next = !soundOn
          setSoundOn(next)
          if (next) playOrganChord()
        }}
        aria-pressed={soundOn}
        className="self-end text-xs opacity-60 hover:opacity-100"
      >
        🔔 sound {soundOn ? 'on' : 'off'}
      </button>

      <p className="candle text-4xl" aria-hidden="true">🕯️</p>

      <div className="rays text-center">
        <p className="text-sm uppercase tracking-[0.3em] opacity-70">
          Upon thy {drinkPhrase(drink, qty)}
        </p>
        <p className="mt-1 text-sm italic opacity-70">{drink.flavorText}</p>
      </div>

      <h2 className="tier-name font-display text-5xl sm:text-6xl text-center">{tier.name}</h2>

      {beyondReckoning && (
        <p className="rays text-center italic opacity-80">
          Quantities above 20 are between thee and thy Maker. Thou art judged at the limit of
          mortal reckoning.
        </p>
      )}

      <section className="flex w-full flex-col gap-6" aria-label="Scriptural judgment">
        {verses.map(v => (
          <article key={v.ref} className="sermon-card parchment-panel p-6">
            <h3 className="font-display text-lg tracking-wide">{v.ref}</h3>
            <blockquote className="mt-2 italic">“{v.text}”</blockquote>
            <p className="illuminated mt-4">{v.explanation}</p>
          </article>
        ))}
      </section>

      <div className="benediction flex flex-col items-center gap-6 text-center">
        <p className="font-display gilt text-lg">{tier.benediction}</p>
        <ShareButton verdict={verdict} />
        <Link href="/" className="text-sm underline opacity-70 hover:opacity-100">
          Confess another libation
        </Link>
      </div>
    </div>
  )
}
