import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="text-4xl" aria-hidden="true">🕯️</p>
      <h2 className="font-display gilt text-3xl">404 — ANATHEMA</h2>
      <p className="italic opacity-80">
        That libation is not known to the Church. Return and confess again.
      </p>
      <Link href="/" className="font-display underline">
        Back to the confession booth
      </Link>
    </div>
  )
}
