import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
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
  it('keeps sound off by default and toggles on click', () => {
    const verdict = computeVerdict('red-wine', 1)!
    render(<VerdictReveal verdict={verdict} />)
    const toggle = screen.getByRole('button', { name: /sound/i })
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
  })
})
