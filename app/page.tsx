'use client'

import { useState } from 'react'
import Link from 'next/link'
import { DRINKS } from '@/data/drinks'
import { MAX_QTY, MIN_QTY, pluralUnit } from '@/lib/verdict'
import type { Category } from '@/lib/types'

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'wine', label: 'Wine' },
  { id: 'beer', label: 'Beer' },
  { id: 'spirits', label: 'Spirits' },
  { id: 'cocktails', label: 'Cocktails' },
  { id: 'other', label: 'Other' },
]

export default function Home() {
  const [category, setCategory] = useState<Category>('wine')
  const [drinkId, setDrinkId] = useState<string | null>(null)
  const [qty, setQty] = useState(1)

  const drinks = DRINKS.filter(d => d.category === category)
  const selected = DRINKS.find(d => d.id === drinkId) ?? null

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="font-display text-center text-xl gilt">
        What dost thou intend to drink, my child?
      </h2>

      <div role="group" aria-label="Drink categories" className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            aria-pressed={c.id === category}
            onClick={() => { setCategory(c.id); setDrinkId(null) }}
            className={`font-display px-4 py-1 border rounded-full text-sm tracking-wide ${
              c.id === category
                ? 'border-[var(--gold)] gilt'
                : 'border-[var(--gold)]/30 opacity-70 hover:opacity-100'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3">
        {drinks.map(d => (
          <button
            key={d.id}
            aria-pressed={d.id === drinkId}
            onClick={() => setDrinkId(d.id)}
            className="stained-frame flex flex-col gap-2 p-4 text-left"
          >
            <span className="font-display tracking-wide">{d.name}</span>
            <span className="text-xs italic opacity-80">{d.flavorText}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <button
          aria-label="Decrease quantity"
          onClick={() => setQty(q => Math.max(MIN_QTY, q - 1))}
          className="stained-frame h-10 w-10 font-display text-xl"
        >
          −
        </button>
        <div className="text-center">
          <span className="font-display text-3xl gilt">{qty}</span>
          <p className="text-xs opacity-70">
            {selected ? pluralUnit(selected.unit, qty) : 'measure'}
          </p>
        </div>
        <button
          aria-label="Increase quantity"
          onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))}
          className="stained-frame h-10 w-10 font-display text-xl"
        >
          +
        </button>
      </div>

      {selected ? (
        <Link
          href={`/verdict/${selected.id}/${qty}`}
          className="font-display bg-gradient-to-b from-[#7a1f2b] to-[#4c0f18] border-2 border-[var(--gold)] gilt px-10 py-4 text-xl tracking-widest hover:brightness-125"
        >
          FACE JUDGMENT
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="font-display border-2 border-[var(--gold)]/30 px-10 py-4 text-xl tracking-widest opacity-40"
        >
          FACE JUDGMENT
        </button>
      )}
    </div>
  )
}
