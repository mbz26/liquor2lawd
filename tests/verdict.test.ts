import { describe, it, expect } from 'vitest'
import { computeVerdict, shareText, MAX_QTY } from '@/lib/verdict'
import { DRINKS } from '@/data/drinks'

describe('computeVerdict', () => {
  it('blesses one glass of red wine (canonical)', () => {
    expect(computeVerdict('red-wine', 1)?.tier.id).toBe('blessed')
  })
  it('condemns five tequila shots to REPENT (canonical)', () => {
    expect(computeVerdict('tequila-shot', 5)?.tier.id).toBe('repent')
  })
  it('maps tier boundaries correctly for tequila (sinfulness 7)', () => {
    expect(computeVerdict('tequila-shot', 1)?.tier.id).toBe('caution')   // 7
    expect(computeVerdict('tequila-shot', 2)?.tier.id).toBe('flirting')  // 14
    expect(computeVerdict('tequila-shot', 4)?.tier.id).toBe('repent')    // 28
  })
  it('clamps quantity above MAX_QTY and flags beyondReckoning', () => {
    const v = computeVerdict('tequila-shot', 500)
    expect(v?.qty).toBe(MAX_QTY)
    expect(v?.beyondReckoning).toBe(true)
    expect(v?.tier.id).toBe('repent')
  })
  it('clamps quantity below 1', () => {
    expect(computeVerdict('red-wine', 0)?.qty).toBe(1)
  })
  it('returns null for unknown drink or non-integer qty', () => {
    expect(computeVerdict('communion-hooch', 2)).toBeNull()
    expect(computeVerdict('red-wine', 1.5)).toBeNull()
    expect(computeVerdict('red-wine', NaN)).toBeNull()
  })
  it('is deterministic', () => {
    const a = computeVerdict('margarita', 3)
    const b = computeVerdict('margarita', 3)
    expect(a).toEqual(b)
  })
  it('always yields 2-3 fully rendered verses (invariant)', () => {
    for (const d of DRINKS) {
      for (let qty = 1; qty <= 20; qty++) {
        const v = computeVerdict(d.id, qty)!
        expect(v.verses.length, `${d.id} x${qty}`).toBeGreaterThanOrEqual(2)
        expect(v.verses.length).toBeLessThanOrEqual(3)
        for (const verse of v.verses) {
          expect(verse.explanation).not.toMatch(/\{(drink|qty|unit)\}/)
        }
      }
    }
  })
  it('pluralizes units in explanations and share text', () => {
    const v = computeVerdict('red-wine', 3)!
    expect(shareText(v)).toContain('3 glasses of Red Wine')
    const one = computeVerdict('red-wine', 1)!
    expect(shareText(one)).toContain('1 glass of Red Wine')
  })
})
