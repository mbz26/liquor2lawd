import { DRINKS } from '@/data/drinks'
import { TIERS } from '@/data/tiers'
import { VERSES } from '@/data/verses'
import type { Drink, Tier, Verse } from './types'

export const MIN_QTY = 1
export const MAX_QTY = 20

export interface RenderedVerse {
  ref: string
  text: string
  explanation: string
}

export interface Verdict {
  drink: Drink
  qty: number
  /** true when the requested quantity exceeded MAX_QTY */
  beyondReckoning: boolean
  score: number
  tier: Tier
  verses: RenderedVerse[]
}

export function pluralUnit(unit: string, qty: number): string {
  if (qty === 1) return unit
  return unit === 'glass' ? 'glasses' : `${unit}s`
}

export function computeVerdict(drinkId: string, rawQty: number): Verdict | null {
  const drink = DRINKS.find(d => d.id === drinkId)
  if (!drink || !Number.isInteger(rawQty)) return null

  const beyondReckoning = rawQty > MAX_QTY
  const qty = Math.min(Math.max(rawQty, MIN_QTY), MAX_QTY)
  const score = drink.sinfulness * qty

  const tier = TIERS.findLast(t => score >= t.minScore)!
  const verses = selectVerses(tier, drink).map(v => ({
    ref: v.ref,
    text: v.text,
    explanation: renderApplication(v.application, drink, qty),
  }))

  return { drink, qty, beyondReckoning, score, tier, verses }
}

/** Verses for the tier, ranked by sin overlap with the drink; stable order. */
function selectVerses(tier: Tier, drink: Drink): Verse[] {
  const pool = VERSES
    .map((v, index) => ({ v, index }))
    .filter(({ v }) => v.tiers.includes(tier.id))
    .map(({ v, index }) => ({
      v,
      index,
      overlap: v.sins.filter(s => drink.associatedSins.includes(s)).length,
    }))
  pool.sort((a, b) => b.overlap - a.overlap || a.index - b.index)
  return pool.slice(0, 3).map(p => p.v)
}

/** "5 tequila shots" when the name embeds its unit, else "3 glasses of Red Wine" */
export function drinkPhrase(drink: Drink, qty: number): string {
  const name = drink.name.toLowerCase()
  if (name.endsWith(` ${drink.unit}`)) {
    return `${qty} ${pluralUnit(name, qty)}`
  }
  return `${qty} ${pluralUnit(drink.unit, qty)} of ${drink.name}`
}

function renderApplication(template: string, drink: Drink, qty: number): string {
  return template
    .replaceAll('{qty} {unit} of {drink}', drinkPhrase(drink, qty))
    .replaceAll('{drink}', drink.name)
    .replaceAll('{qty}', String(qty))
    .replaceAll('{unit}', pluralUnit(drink.unit, qty))
}

/** Parse route params; null when the URL cannot be judged. */
export function verdictFromParams(drinkId: string, qty: string): Verdict | null {
  if (!/^\d{1,4}$/.test(qty)) return null
  return computeVerdict(drinkId, parseInt(qty, 10))
}

export function shareText(verdict: Verdict): string {
  const { qty, drink, tier } = verdict
  return `Liquor2Lawd has judged my ${drinkPhrase(drink, qty)}: ${tier.name} ⛪`
}
