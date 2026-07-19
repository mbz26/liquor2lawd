import { describe, it, expect } from 'vitest'
import { VERSES } from '@/data/verses'
import { DRINKS } from '@/data/drinks'
import { TIERS } from '@/data/tiers'

describe('verse library', () => {
  it('covers every tier with at least 3 verses', () => {
    for (const tier of TIERS) {
      const count = VERSES.filter(v => v.tiers.includes(tier.id)).length
      expect(count, `tier ${tier.id}`).toBeGreaterThanOrEqual(3)
    }
  })
  it('covers every sin referenced by any drink', () => {
    const drinkSins = new Set(DRINKS.flatMap(d => d.associatedSins))
    const verseSins = new Set(VERSES.flatMap(v => v.sins))
    for (const sin of drinkSins) {
      expect(verseSins.has(sin), `sin ${sin} has no verses`).toBe(true)
    }
  })
  it('uses only known placeholders in application templates', () => {
    for (const v of VERSES) {
      const placeholders = v.application.match(/\{[a-z]+\}/g) ?? []
      for (const p of placeholders) {
        expect(['{drink}', '{qty}', '{unit}']).toContain(p)
      }
      expect(v.application.length).toBeGreaterThan(20)
      expect(v.text.length).toBeGreaterThan(20)
    }
  })
  it('renders grammatically with plural units', () => {
    for (const v of VERSES) {
      const rendered = v.application
        .replaceAll('{drink}', 'Test Drink')
        .replaceAll('{qty}', '3')
        .replaceAll('{unit}', 'glasses')
      expect(rendered, v.ref).not.toMatch(/\bglasses number\b/)
      // {unit} for {unit} renders as a plural-for-plural repeat, e.g. "glasses for glasses";
      // deliberate singular idioms like "cup for cup" (no placeholder) are fine
      expect(rendered, v.ref).not.toMatch(/\bglasses for glasses\b/)
    }
  })
})
