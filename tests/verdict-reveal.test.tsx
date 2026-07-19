import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import VerdictReveal from '@/components/VerdictReveal'
import { computeVerdict } from '@/lib/verdict'

describe('VerdictReveal', () => {
  it('renders REPENT for 5 tequila shots with verses', () => {
    const verdict = computeVerdict('tequila-shot', 5)!
    render(<VerdictReveal verdict={verdict} />)
    expect(screen.getByText('REPENT')).toBeDefined()
    expect(screen.getAllByText(/[A-Z][a-z]+ \d+:\d+/).length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText(verdict.tier.benediction)).toBeDefined()
  })
  it('renders the beyond-reckoning line when clamped', () => {
    const verdict = computeVerdict('tequila-shot', 99)!
    render(<VerdictReveal verdict={verdict} />)
    expect(screen.getByText(/between thee and thy maker/i)).toBeDefined()
  })
})
