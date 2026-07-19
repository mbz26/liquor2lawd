import { describe, it, expect } from 'vitest'
import { DRINKS } from '@/data/drinks'
import { TIERS } from '@/data/tiers'

describe('drinks catalog', () => {
  it('has ~20 drinks', () => {
    expect(DRINKS.length).toBeGreaterThanOrEqual(18)
  })
  it('has unique, URL-safe ids', () => {
    const ids = DRINKS.map(d => d.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/)
  })
  it('has sinfulness within 1-10', () => {
    for (const d of DRINKS) {
      expect(d.sinfulness).toBeGreaterThanOrEqual(1)
      expect(d.sinfulness).toBeLessThanOrEqual(10)
    }
  })
  it('has at least one associated sin and flavor text per drink', () => {
    for (const d of DRINKS) {
      expect(d.associatedSins.length).toBeGreaterThanOrEqual(1)
      expect(d.flavorText.length).toBeGreaterThan(10)
    }
  })
})

describe('tiers', () => {
  it('has 4 tiers with strictly ascending minScore starting at 0', () => {
    expect(TIERS.map(t => t.id)).toEqual(['blessed', 'caution', 'flirting', 'repent'])
    expect(TIERS[0].minScore).toBe(0)
    for (let i = 1; i < TIERS.length; i++) {
      expect(TIERS[i].minScore).toBeGreaterThan(TIERS[i - 1].minScore)
    }
  })
})
