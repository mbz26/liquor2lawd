import { ImageResponse } from 'next/og'
import { verdictFromParams } from '@/lib/verdict'

export const alt = 'Liquor2Lawd verdict card'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const TIER_COLORS: Record<string, string> = {
  blessed: '#fff7e0',
  caution: '#e6c96b',
  flirting: '#f0913d',
  repent: '#ff4a1f',
}

export default async function Image({
  params,
}: {
  params: Promise<{ drinkId: string; qty: string }>
}) {
  const { drinkId, qty } = await params
  const verdict = verdictFromParams(drinkId, qty)

  // Invalid URLs deliberately serve a generic "JUDGMENT AWAITS" card — crawlers
  // fetch the image independently of the 404 page.
  const tierName = verdict?.tier.name ?? 'JUDGMENT AWAITS'
  const subtitle = verdict
    ? `${verdict.qty} × ${verdict.drink.name}`
    : 'Liquor2Lawd'
  const verseRef = verdict?.verses[0]?.ref ?? ''
  const color = verdict ? TIER_COLORS[verdict.tier.id] : '#e6c96b'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          background: 'radial-gradient(ellipse at 50% 0%, #2b1b3d 0%, #1a0710 70%)',
          border: '16px solid #c9a227',
          fontFamily: 'serif',
        }}
      >
        <div style={{ color: '#e6c96b', fontSize: 36, letterSpacing: 8 }}>LIQUOR2LAWD</div>
        <div style={{ color: '#c9a227', fontSize: 28, fontStyle: 'italic' }}>{subtitle}</div>
        <div style={{ color, fontSize: 110, fontWeight: 700, letterSpacing: 6 }}>{tierName}</div>
        {verseRef ? (
          <div style={{ color: '#f3e9d2', fontSize: 30, fontStyle: 'italic' }}>{verseRef}</div>
        ) : null}
      </div>
    ),
    size
  )
}
