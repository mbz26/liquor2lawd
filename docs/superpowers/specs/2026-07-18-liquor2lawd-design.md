# Liquor2Lawd — Design Spec

**Date:** 2026-07-18
**Status:** Approved pending user review

## What it is

A web app that judges what you're about to drink and delivers a verdict backed by
specific KJV Bible verses, each with an explanation of why this verse applies to
this drink at this quantity. Tone: **humorous but sincere** — playful Vatican-grade
theatrics, but the verses and the nudge toward moderation are genuine.

Canonical examples:

- 1 glass of red wine → **BLESSED** ("take a little wine for thy stomach's sake," 1 Timothy 5:23)
- 5 shots of tequila → **REPENT** (a party drink leading to revelry and lasciviousness; Galatians 5:19-21, Ephesians 5:18)

## Approach

Next.js (App Router, TypeScript, Tailwind) deployed to Vercel. **No database, no
auth, no API keys.** All content is static typed data; the verdict is a pure
function of `(drinkId, quantity)`, so every verdict is fully reconstructable from
its URL — sharing requires no storage.

Rejected alternatives: pure static SPA (no per-verdict OG share cards, no server
for the future LLM feature); full-stack with DB (YAGNI — the verdict is a pure
function; persistence adds ops burden with no v1 payoff).

## Content model

### Drinks (`data/drinks.ts`)

~20 drinks across categories: spirits (tequila shot, whiskey, vodka, rum, gin),
wine (red, white, rosé, champagne), beer (lager, IPA, stout), cocktails
(margarita, martini, Long Island iced tea, mimosa), other (hard seltzer, boxed
wine, moonshine). Each drink:

| Field | Meaning |
|---|---|
| `id` | URL-safe slug (`tequila-shot`) |
| `name`, `category`, `unit` | Display fields (unit: shot/glass/bottle/can/pint) |
| `sinfulness` | Base score 1–10 (red wine ≈ 2, moonshine ≈ 9) |
| `flavorText` | Per-drink personality line (tequila: "a known accomplice of poor decisions and lost sandals") |
| `associatedSins` | Tags steering verse selection: `revelry`, `lewdness`, `pride`, `sloth`, `vanity`, … |

### Verdict tiers (`data/tiers.ts`)

Score = `sinfulness × quantityMultiplier`, where `quantityMultiplier` grows with
quantity (roughly linearly, tuned per unit so that the canonical examples land:
1 glass of red wine → BLESSED, 5 tequila shots → REPENT). Exact thresholds are
tuned during implementation and pinned by the engine's unit tests. Mapped to four
tiers:

1. **BLESSED** — wine-positive verses, gentle benediction
2. **PROCEED WITH CAUTION** — moderation warnings
3. **FLIRTING WITH SIN** — direct warnings about drunkenness
4. **REPENT** — full fire and brimstone

### Verses (`data/verses.ts`)

~30 KJV verses (public domain), each tagged with the tiers and sins it addresses.
Anchor set: Proverbs 20:1, Ephesians 5:18, Galatians 5:19-21 (lewdness),
1 Timothy 5:23 and John 2 (BLESSED), Proverbs 31:6-7, Isaiah 5:11, 1 Peter 4:3
(REPENT).

### Verdict engine (`lib/verdict.ts`)

Pure function: `(drinkId, qty) → { tier, verses[], explanations[], flavorText }`.
Picks 2–3 verses matching tier + the drink's `associatedSins`; each verse pairs
with a written explanation connecting verse → this specific drink → why (or why
not) to reconsider. **Deterministic:** same input always yields the same verdict,
so share URLs reproduce exactly.

## Routes

- `/` — the confession booth. Category → drink picker, quantity stepper,
  "FACE JUDGMENT" button.
- `/verdict/[drinkId]/[qty]` — the sermon. Server component runs the engine and
  renders tier, verses, explanations, benediction, share button.
- OG image for verdict routes via Vercel OG generation: stained-glass card with
  tier name, drink, and a verse fragment — this is the link preview in
  iMessage/Slack/X.

**Sharing:** native `navigator.share` on mobile; copy-link fallback on desktop.
Pre-written share text: "Liquor2Lawd has judged my 5 tequila shots: REPENT ⛪".

## Aesthetic — "digital basilica"

Full Vatican treatment:

- **Palette:** near-black burgundy and cathedral purple, gilded gold accents,
  ivory parchment text panels.
- **Type:** ecclesiastical display serif (e.g. Cinzel, blackletter accents) for
  verdicts/headings; readable old-style serif for verse text; illuminated-manuscript
  drop caps on explanations.
- **Ornament:** gold filigree borders, stained-glass framing on drink cards, a
  cross-keys-and-chalice crest as the site seal. Latin flourishes: tagline
  *"In Vino Iudicium"*; footer *"Nihil obstat: absolutely nothing."*
- **Homepage:** framed as a confessional — "What dost thou intend to drink, my child?"
- **Verdict reveal (theatrical centerpiece):** staged CSS sequence honoring
  `prefers-reduced-motion` — (1) darkness and candlelight flicker, (2) light rays
  swell as the tier name descends in gilded letters (BLESSED: dove-white radiance;
  REPENT: hellfire glow, trembling letters), (3) verses reveal one at a time on
  parchment sermon cards, (4) closing benediction + share button styled as a papal
  wax seal.
- **Sound:** one optional organ chord on reveal, **off by default** behind a
  "🔔 sound" toggle.
- All static CSS/SVG; no animation libraries.

## Error handling

- Unknown drink ID → custom 404: "That libation is not known to the Church.
  Return and confess again."
- Quantity clamped to 1–20; >20 renders max-REPENT with "quantities above 20 are
  between thee and thy Maker." Non-numeric quantity → 404.
- Share failures (no `navigator.share`, clipboard denied) → visible copyable URL;
  never a dead button.
- Static data + pure engine → no network/DB failure modes in v1.

## Testing

- **Vitest unit tests** on the verdict engine: both canonical examples, tier
  boundary values, quantity clamping, and an invariant test that every
  drink × tier combination yields ≥2 verses (no dead-end verdicts).
- **Data validation test:** every sin tag referenced by a drink exists on at
  least one verse (catches content typos).
- **Render smoke tests** for the home and verdict pages.

## Out of scope for v1

- Free-text LLM confession box (v2; slots in as an API route — the structured
  picker remains the deterministic core)
- Any persistence: accounts, history, counters, leaderboards
- Multiple translations, localization
- Custom domain and analytics (bolt on in Vercel later)
