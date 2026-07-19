import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Home from '@/app/page'

describe('confession booth', () => {
  it('asks what thou intendest to drink', () => {
    render(<Home />)
    expect(screen.getByText(/what dost thou intend to drink/i)).toBeDefined()
  })
  it('links to the verdict URL once a drink and quantity are chosen', () => {
    render(<Home />)
    fireEvent.click(screen.getByRole('button', { name: /spirits/i }))
    fireEvent.click(screen.getByRole('button', { name: /tequila shot/i }))
    const inc = screen.getByRole('button', { name: /increase quantity/i })
    for (let i = 0; i < 4; i++) fireEvent.click(inc)
    const judgment = screen.getByRole('link', { name: /face judgment/i })
    expect(judgment.getAttribute('href')).toBe('/verdict/tequila-shot/5')
  })
  it('clamps the stepper to 20', () => {
    render(<Home />)
    fireEvent.click(screen.getByRole('button', { name: /red wine/i }))
    const inc = screen.getByRole('button', { name: /increase quantity/i })
    for (let i = 0; i < 30; i++) fireEvent.click(inc)
    expect(screen.getByText('20')).toBeDefined()
  })
  it('starts with judgment disabled', () => {
    render(<Home />)
    expect(screen.queryByRole('link', { name: /face judgment/i })).toBeNull()
    expect(screen.getByRole('button', { name: /face judgment/i })).toBeDisabled()
  })
  it('clears the selection when switching categories', () => {
    render(<Home />)
    fireEvent.click(screen.getByRole('button', { name: /spirits/i }))
    fireEvent.click(screen.getByRole('button', { name: /tequila shot/i }))
    expect(screen.getByRole('link', { name: /face judgment/i })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: /^wine$/i }))
    expect(screen.queryByRole('link', { name: /face judgment/i })).toBeNull()
    expect(document.querySelector('.stained-frame[aria-pressed="true"]')).toBeNull()
  })
  it('clamps the stepper at the lower bound', () => {
    render(<Home />)
    const dec = screen.getByRole('button', { name: /decrease quantity/i })
    fireEvent.click(dec); fireEvent.click(dec)
    expect(screen.getByText('1')).toBeDefined()
  })
})
