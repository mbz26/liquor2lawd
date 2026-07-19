import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { shareText, verdictFromParams } from '@/lib/verdict'
import VerdictReveal from '@/components/VerdictReveal'

interface Props {
  params: Promise<{ drinkId: string; qty: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { drinkId, qty } = await params
  const verdict = verdictFromParams(drinkId, qty)
  // Invalid params end in notFound(), which discards segment metadata and
  // renders the 404 boundary — the layout's default metadata applies.
  if (!verdict) return {}
  return {
    title: `${verdict.tier.name} — Liquor2Lawd`,
    description: shareText(verdict),
  }
}

export default async function VerdictPage({ params }: Props) {
  const { drinkId, qty } = await params
  const verdict = verdictFromParams(drinkId, qty)
  if (!verdict) notFound()
  return <VerdictReveal verdict={verdict} />
}
