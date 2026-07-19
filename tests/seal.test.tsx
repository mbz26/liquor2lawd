import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Seal from '@/components/Seal'

describe('Seal', () => {
  it('renders the crest', () => {
    render(<Seal />)
    expect(screen.getByRole('img', { name: /liquor2lawd seal/i })).toBeDefined()
  })
})
