import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ShareButton from '@/components/ShareButton'
import { computeVerdict } from '@/lib/verdict'

const verdict = computeVerdict('tequila-shot', 5)!

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.pushState({}, '', '/')
})

describe('ShareButton', () => {
  it('uses navigator.share when available', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, share })
    render(<ShareButton verdict={verdict} />)
    fireEvent.click(screen.getByRole('button', { name: /proclaim thy judgment/i }))
    await waitFor(() => expect(share).toHaveBeenCalledOnce())
    expect(share.mock.calls[0][0].text).toContain('REPENT')
  })
  it('does nothing when the user cancels the native share sheet', async () => {
    const share = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error('cancel'), { name: 'AbortError' }))
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { share, clipboard: { writeText } })
    render(<ShareButton verdict={verdict} />)
    fireEvent.click(screen.getByRole('button', { name: /proclaim thy judgment/i }))
    await waitFor(() => expect(share).toHaveBeenCalledOnce())
    expect(writeText).not.toHaveBeenCalled()
    expect(screen.queryByText(/copied unto thy clipboard/i)).toBeNull()
  })
  it('falls back to clipboard copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<ShareButton verdict={verdict} />)
    fireEvent.click(screen.getByRole('button', { name: /proclaim thy judgment/i }))
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce())
    expect(screen.getByText(/copied unto thy clipboard/i)).toBeDefined()
  })
  it('shows the raw URL when clipboard fails', async () => {
    // jsdom starts at http://localhost:3000/; put us on the verdict page as a browser would be
    window.history.pushState({}, '', '/verdict/tequila-shot/5')
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<ShareButton verdict={verdict} />)
    fireEvent.click(screen.getByRole('button', { name: /proclaim thy judgment/i }))
    await waitFor(() => expect(screen.getByText(/verdict\/tequila-shot\/5/)).toBeDefined())
  })
})
