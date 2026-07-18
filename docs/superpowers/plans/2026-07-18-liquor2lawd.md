# Liquor2Lawd Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers-extended-cc:subagent-driven-development (recommended) or superpowers-extended-cc:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Next.js web app that judges a chosen drink + quantity and delivers a tiered verdict (BLESSED → REPENT) backed by KJV verses with per-drink explanations, presented with full Vatican theatrics and shareable verdict URLs.

**Architecture:** Static typed data (drinks, tiers, verses) + a pure verdict engine `(drinkId, qty) → Verdict`. Two routes: `/` (picker) and `/verdict/[drinkId]/[qty]` (server-rendered sermon, whole verdict lives in the URL). Dynamic OG share cards via `next/og`. No database, no auth, no API keys.

**Tech Stack:** Next.js (App Router, TypeScript, Tailwind v4), Vitest + Testing Library, deployed to Vercel.

**Spec:** `docs/superpowers/specs/2026-07-18-liquor2lawd-design.md`

---

### Task 1: Scaffold Next.js app with Vitest

**Goal:** A running Next.js TypeScript/Tailwind app in the existing repo with Vitest wired up and a passing smoke test.

**Files:**
- Create: entire Next.js scaffold at repo root (`app/`, `package.json`, `tsconfig.json`, …)
- Create: `vitest.config.ts`
- Create: `tests/setup.test.ts`
- Modify: `package.json` (test scripts)

**Acceptance Criteria:**
- [ ] `npm run dev` serves the default page without errors
- [ ] `npm test` runs Vitest and passes
- [ ] Existing `docs/` and git history preserved

**Verify:** `npm test` → 1 passing test; `npm run build` → succeeds

**Steps:**

- [ ] **Step 1: Scaffold (docs/ must be moved aside — create-next-app refuses non-empty dirs)**

```bash
cd /Users/mike/proj/liquor2lawd
mv docs /tmp/l2l-docs
npx create-next-app@latest . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes
mv /tmp/l2l-docs docs
```

- [ ] **Step 2: Install test dependencies**

```bash
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 3: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, '.') },
  },
})
```

- [ ] **Step 4: Add test scripts to `package.json`** (in `"scripts"`)

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Write smoke test `tests/setup.test.ts`**

```ts
import { describe, it, expect } from 'vitest'

describe('test harness', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2)
  })
})
```

- [ ] **Step 6: Verify**

Run: `npm test` → Expected: 1 passed
Run: `npm run build` → Expected: build succeeds

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with Vitest"
```

---

### Task 2: Types, tiers, and drinks catalog with validation tests

**Goal:** The core domain types, the four verdict tiers, and the full ~20-drink catalog, with data-validation tests.

**Files:**
- Create: `lib/types.ts`
- Create: `data/tiers.ts`
- Create: `data/drinks.ts`
- Test: `tests/data.test.ts`

**Acceptance Criteria:**
- [ ] 20 drinks across 5 categories, each with id/name/category/unit/sinfulness/flavorText/associatedSins
- [ ] 4 tiers with ascending `minScore` (0, 5, 13, 25)
- [ ] Validation tests pass: unique slug ids, sinfulness 1–10, ≥1 sin per drink, non-empty flavor text

**Verify:** `npm test -- tests/data.test.ts` → all pass

**Steps:**

- [ ] **Step 1: Write failing validation tests `tests/data.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { DRINKS } from '@/data/drinks'
import { TIERS } from '@/data/tiers'

describe('drinks catalog', () => {
  it('has ~20 drinks', () => {
    expect(DRINKS.length).toBeGreaterThanOrEqual(18)
  })
  it('has unique, URL-safe ids', () => {
    const ids = DRINKS.map(d => d.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/)
  })
  it('has sinfulness within 1-10', () => {
    for (const d of DRINKS) {
      expect(d.sinfulness).toBeGreaterThanOrEqual(1)
      expect(d.sinfulness).toBeLessThanOrEqual(10)
    }
  })
  it('has at least one associated sin and flavor text per drink', () => {
    for (const d of DRINKS) {
      expect(d.associatedSins.length).toBeGreaterThanOrEqual(1)
      expect(d.flavorText.length).toBeGreaterThan(10)
    }
  })
})

describe('tiers', () => {
  it('has 4 tiers with strictly ascending minScore starting at 0', () => {
    expect(TIERS.map(t => t.id)).toEqual(['blessed', 'caution', 'flirting', 'repent'])
    expect(TIERS[0].minScore).toBe(0)
    for (let i = 1; i < TIERS.length; i++) {
      expect(TIERS[i].minScore).toBeGreaterThan(TIERS[i - 1].minScore)
    }
  })
})
```

Run: `npm test -- tests/data.test.ts` → Expected: FAIL (modules don't exist)

- [ ] **Step 2: Create `lib/types.ts`**

```ts
export type Sin =
  | 'revelry'
  | 'lewdness'
  | 'pride'
  | 'sloth'
  | 'vanity'
  | 'deception'
  | 'gluttony'

export type Category = 'wine' | 'beer' | 'spirits' | 'cocktails' | 'other'

export type TierId = 'blessed' | 'caution' | 'flirting' | 'repent'

export interface Drink {
  id: string
  name: string
  category: Category
  /** singular unit: 'glass' | 'shot' | 'pint' | 'can' | 'jar' */
  unit: string
  /** base score 1-10 */
  sinfulness: number
  flavorText: string
  associatedSins: Sin[]
}

export interface Tier {
  id: TierId
  name: string
  /** verdict tier = highest tier whose minScore <= score */
  minScore: number
  benediction: string
  theme: 'radiance' | 'dusk' | 'ember' | 'hellfire'
}

export interface Verse {
  ref: string
  /** KJV text (public domain) */
  text: string
  tiers: TierId[]
  sins: Sin[]
  /** explanation template; placeholders {drink} {qty} {unit} */
  application: string
}
```

- [ ] **Step 3: Create `data/tiers.ts`**

```ts
import type { Tier } from '@/lib/types'

export const TIERS: Tier[] = [
  {
    id: 'blessed',
    name: 'BLESSED',
    minScore: 0,
    benediction: 'Go in peace, my child. Thy cup runneth over, but only slightly.',
    theme: 'radiance',
  },
  {
    id: 'caution',
    name: 'PROCEED WITH CAUTION',
    minScore: 5,
    benediction: 'The path narrows, my child. Walk it with care, and with a glass of water.',
    theme: 'dusk',
  },
  {
    id: 'flirting',
    name: 'FLIRTING WITH SIN',
    minScore: 13,
    benediction: 'Turn back, my child, whilst thy dignity yet remaineth.',
    theme: 'ember',
  },
  {
    id: 'repent',
    name: 'REPENT',
    minScore: 25,
    benediction: 'Fall to thy knees, my child. And not for the reason thou anticipatest.',
    theme: 'hellfire',
  },
]
```

- [ ] **Step 4: Create `data/drinks.ts`** (complete catalog)

```ts
import type { Drink } from '@/lib/types'

export const DRINKS: Drink[] = [
  // ---- wine ----
  {
    id: 'red-wine', name: 'Red Wine', category: 'wine', unit: 'glass', sinfulness: 2,
    flavorText: "the Apostle Paul's own prescription, in strict moderation",
    associatedSins: ['pride'],
  },
  {
    id: 'white-wine', name: 'White Wine', category: 'wine', unit: 'glass', sinfulness: 2,
    flavorText: 'acceptable, though the Lord knoweth it paireth with gossip',
    associatedSins: ['vanity'],
  },
  {
    id: 'rose', name: 'Rosé', category: 'wine', unit: 'glass', sinfulness: 3,
    flavorText: '"all day," sayeth no scripture',
    associatedSins: ['vanity', 'revelry'],
  },
  {
    id: 'champagne', name: 'Champagne', category: 'wine', unit: 'glass', sinfulness: 3,
    flavorText: 'for weddings, such as Cana; not for Tuesdays',
    associatedSins: ['pride', 'vanity'],
  },
  {
    id: 'boxed-wine', name: 'Boxed Wine', category: 'wine', unit: 'glass', sinfulness: 5,
    flavorText: 'wine that hath renounced even the dignity of a bottle',
    associatedSins: ['sloth', 'gluttony'],
  },
  // ---- beer ----
  {
    id: 'lager', name: 'Lager', category: 'beer', unit: 'pint', sinfulness: 3,
    flavorText: 'the beverage of the honest laborer, and of his fourth cousin at the cookout',
    associatedSins: ['sloth'],
  },
  {
    id: 'ipa', name: 'IPA', category: 'beer', unit: 'pint', sinfulness: 4,
    flavorText: 'bitterness of hops, and often of spirit — its drinkers must tell thee of it',
    associatedSins: ['pride'],
  },
  {
    id: 'stout', name: 'Stout', category: 'beer', unit: 'pint', sinfulness: 3,
    flavorText: 'a meal that hath forgotten its purpose',
    associatedSins: ['gluttony', 'sloth'],
  },
  {
    id: 'hard-cider', name: 'Hard Cider', category: 'beer', unit: 'pint', sinfulness: 3,
    flavorText: "the orchard's gentle mischief",
    associatedSins: ['sloth'],
  },
  // ---- spirits ----
  {
    id: 'tequila-shot', name: 'Tequila Shot', category: 'spirits', unit: 'shot', sinfulness: 7,
    flavorText: 'a known accomplice of poor decisions and lost sandals',
    associatedSins: ['revelry', 'lewdness'],
  },
  {
    id: 'whiskey', name: 'Whiskey', category: 'spirits', unit: 'glass', sinfulness: 5,
    flavorText: 'sipped slowly, in judgment of others — which is also a sin',
    associatedSins: ['pride', 'sloth'],
  },
  {
    id: 'vodka-shot', name: 'Vodka Shot', category: 'spirits', unit: 'shot', sinfulness: 6,
    flavorText: `the drink of those who claim they "can't even taste it"`,
    associatedSins: ['revelry', 'deception'],
  },
  {
    id: 'rum', name: 'Rum', category: 'spirits', unit: 'glass', sinfulness: 5,
    flavorText: "the sailor's shortcut to confession",
    associatedSins: ['revelry', 'gluttony'],
  },
  {
    id: 'gin', name: 'Gin', category: 'spirits', unit: 'glass', sinfulness: 4,
    flavorText: 'botanical, yet the juniper saveth not',
    associatedSins: ['vanity', 'sloth'],
  },
  // ---- cocktails ----
  {
    id: 'margarita', name: 'Margarita', category: 'cocktails', unit: 'glass', sinfulness: 6,
    flavorText: 'tequila wearing a disguise of salt and festivity',
    associatedSins: ['revelry', 'gluttony'],
  },
  {
    id: 'martini', name: 'Martini', category: 'cocktails', unit: 'glass', sinfulness: 5,
    flavorText: 'an olive doth not make it a vegetable',
    associatedSins: ['pride', 'vanity'],
  },
  {
    id: 'long-island', name: 'Long Island Iced Tea', category: 'cocktails', unit: 'glass', sinfulness: 8,
    flavorText: 'five liquors conspiring under the name of tea — deception most foul',
    associatedSins: ['revelry', 'lewdness', 'deception'],
  },
  {
    id: 'mimosa', name: 'Mimosa', category: 'cocktails', unit: 'glass', sinfulness: 4,
    flavorText: 'drunkenness disguised as brunch',
    associatedSins: ['sloth', 'deception'],
  },
  // ---- other ----
  {
    id: 'hard-seltzer', name: 'Hard Seltzer', category: 'other', unit: 'can', sinfulness: 4,
    flavorText: 'the Lord is not angry, merely confused',
    associatedSins: ['vanity', 'deception'],
  },
  {
    id: 'moonshine', name: 'Moonshine', category: 'other', unit: 'jar', sinfulness: 9,
    flavorText: 'brewed beyond the sight of God and the government alike',
    associatedSins: ['revelry', 'deception'],
  },
]
```

- [ ] **Step 5: Verify tests pass**

Run: `npm test -- tests/data.test.ts` → Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add lib/types.ts data/tiers.ts data/drinks.ts tests/data.test.ts
git commit -m "feat: domain types, verdict tiers, and drinks catalog"
```

---

### Task 3: KJV verse library with cross-reference tests

**Goal:** The full verse library (~28 KJV verses) tagged by tier and sin, each with an application template, plus tests proving every tier and every drink sin is covered.

**Files:**
- Create: `data/verses.ts`
- Test: `tests/verses.test.ts`

**Acceptance Criteria:**
- [ ] Every tier has ≥3 verses tagged to it
- [ ] Every sin used by any drink appears on ≥1 verse (no dead sin tags)
- [ ] Every application template's placeholders are limited to {drink}, {qty}, {unit}

**Verify:** `npm test -- tests/verses.test.ts` → all pass

**Steps:**

- [ ] **Step 1: Write failing tests `tests/verses.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { VERSES } from '@/data/verses'
import { DRINKS } from '@/data/drinks'
import { TIERS } from '@/data/tiers'

describe('verse library', () => {
  it('covers every tier with at least 3 verses', () => {
    for (const tier of TIERS) {
      const count = VERSES.filter(v => v.tiers.includes(tier.id)).length
      expect(count, `tier ${tier.id}`).toBeGreaterThanOrEqual(3)
    }
  })
  it('covers every sin referenced by any drink', () => {
    const drinkSins = new Set(DRINKS.flatMap(d => d.associatedSins))
    const verseSins = new Set(VERSES.flatMap(v => v.sins))
    for (const sin of drinkSins) {
      expect(verseSins.has(sin), `sin ${sin} has no verses`).toBe(true)
    }
  })
  it('uses only known placeholders in application templates', () => {
    for (const v of VERSES) {
      const placeholders = v.application.match(/\{[a-z]+\}/g) ?? []
      for (const p of placeholders) {
        expect(['{drink}', '{qty}', '{unit}']).toContain(p)
      }
      expect(v.application.length).toBeGreaterThan(20)
      expect(v.text.length).toBeGreaterThan(20)
    }
  })
})
```

Run: `npm test -- tests/verses.test.ts` → Expected: FAIL (module doesn't exist)

- [ ] **Step 2: Create `data/verses.ts`** (complete library; KJV is public domain)

```ts
import type { Verse } from '@/lib/types'

export const VERSES: Verse[] = [
  // ---- BLESSED ----
  {
    ref: '1 Timothy 5:23',
    text: 'Drink no longer water, but use a little wine for thy stomach’s sake and thine often infirmities.',
    tiers: ['blessed'], sins: [],
    application: 'A little {drink} for thy stomach’s sake is the very prescription of the Apostle Paul. The operative word, as ever, is “little.”',
  },
  {
    ref: 'Psalm 104:14-15',
    text: 'He causeth the grass to grow for the cattle, and herb for the service of man… and wine that maketh glad the heart of man.',
    tiers: ['blessed'], sins: [],
    application: 'Scripture counts wine among the gifts that gladden the heart of man. Thy {qty} {unit} of {drink}, taken gratefully, may gladden and not destroy.',
  },
  {
    ref: 'Ecclesiastes 9:7',
    text: 'Go thy way, eat thy bread with joy, and drink thy wine with a merry heart; for God now accepteth thy works.',
    tiers: ['blessed'], sins: [],
    application: 'The Preacher himself bids thee drink with a merry heart. Merriment, note well, is not measured in volume.',
  },
  {
    ref: 'John 2:10',
    text: 'Every man at the beginning doth set forth good wine… but thou hast kept the good wine until now.',
    tiers: ['blessed', 'caution'], sins: ['pride'],
    application: 'The Lord’s first miracle was excellent wine at a wedding feast. He made it good; He did not make it endless.',
  },
  {
    ref: '1 Corinthians 10:31',
    text: 'Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.',
    tiers: ['blessed', 'caution'], sins: ['vanity'],
    application: 'Whether ye eat or drink, do all to the glory of God. Ask honestly whom {qty} {unit} of {drink} glorifieth.',
  },
  // ---- CAUTION ----
  {
    ref: 'Proverbs 25:16',
    text: 'Hast thou found honey? eat so much as is sufficient for thee, lest thou be filled therewith, and vomit it.',
    tiers: ['caution', 'flirting'], sins: ['gluttony'],
    application: 'What is said of honey holdeth for {drink}: enough is a feast, and more is a purge.',
  },
  {
    ref: '1 Corinthians 6:12',
    text: 'All things are lawful unto me, but all things are not expedient: all things are lawful for me, but I will not be brought under the power of any.',
    tiers: ['caution'], sins: ['sloth', 'vanity'],
    application: 'Lawful, perhaps. Expedient? Consider whether {qty} {unit} of {drink} serveth thee, or thou it.',
  },
  {
    ref: 'Ephesians 5:15-16',
    text: 'See then that ye walk circumspectly, not as fools, but as wise, redeeming the time, because the days are evil.',
    tiers: ['caution'], sins: ['pride', 'vanity'],
    application: 'Walk circumspectly, as the wise. After {qty} {unit} of {drink}, walking of any kind becometh negotiable.',
  },
  {
    ref: '1 Peter 5:8',
    text: 'Be sober, be vigilant; because your adversary the devil, as a roaring lion, walketh about, seeking whom he may devour.',
    tiers: ['caution', 'flirting'], sins: ['revelry'],
    application: 'Be sober and vigilant, for the adversary prowleth — and he loveth an open tab.',
  },
  {
    ref: 'Proverbs 23:20-21',
    text: 'Be not among winebibbers; among riotous eaters of flesh: for the drunkard and the glutton shall come to poverty.',
    tiers: ['caution', 'flirting'], sins: ['gluttony', 'revelry'],
    application: 'Be not among winebibbers. At {qty} {unit} of {drink}, thou art not merely among them; thou art their captain.',
  },
  {
    ref: 'Romans 14:21',
    text: 'It is good neither to eat flesh, nor to drink wine, nor any thing whereby thy brother stumbleth, or is offended, or is made weak.',
    tiers: ['caution'], sins: ['pride'],
    application: 'Consider thy brother who stumbleth — likely because he matched thee {unit} for {unit}.',
  },
  // ---- FLIRTING WITH SIN ----
  {
    ref: 'Proverbs 20:1',
    text: 'Wine is a mocker, strong drink is raging: and whosoever is deceived thereby is not wise.',
    tiers: ['flirting', 'repent'], sins: ['deception', 'revelry'],
    application: 'Wine is a mocker and strong drink is raging. {drink} in this quantity intendeth to deceive thee, and thou art volunteering.',
  },
  {
    ref: 'Ephesians 5:18',
    text: 'And be not drunk with wine, wherein is excess; but be filled with the Spirit.',
    tiers: ['flirting', 'repent'], sins: ['revelry'],
    application: 'Be not drunk, wherein is excess. {qty} {unit} of {drink} is not a gray area; it is the illustration.',
  },
  {
    ref: 'Proverbs 23:29-30',
    text: 'Who hath woe? who hath sorrow? who hath contentions? who hath babbling? who hath wounds without cause? who hath redness of eyes? They that tarry long at the wine.',
    tiers: ['flirting', 'repent'], sins: ['sloth', 'gluttony'],
    application: 'Who hath woe? Who hath sorrow? Who hath redness of eyes? Thou shalt, by the bottom of {unit} number {qty}.',
  },
  {
    ref: 'Proverbs 23:31-32',
    text: 'Look not thou upon the wine when it is red, when it giveth his colour in the cup… At the last it biteth like a serpent, and stingeth like an adder.',
    tiers: ['flirting', 'repent'], sins: ['vanity', 'deception'],
    application: 'It sparkleth in the cup now; at the last it biteth like a serpent. The serpent is scheduled for tomorrow morning.',
  },
  {
    ref: 'Hosea 4:11',
    text: 'Whoredom and wine and new wine take away the heart.',
    tiers: ['flirting', 'repent'], sins: ['lewdness'],
    application: 'Wine taketh away the heart — and {qty} {unit} of {drink} cometh also for thy judgment, thy standards, and thy phone.',
  },
  {
    ref: 'Luke 21:34',
    text: 'And take heed to yourselves, lest at any time your hearts be overcharged with surfeiting, and drunkenness, and cares of this life.',
    tiers: ['flirting'], sins: ['gluttony', 'sloth'],
    application: 'Take heed lest thy heart be overcharged with surfeiting and drunkenness. Thy heart — and thy card left behind the bar.',
  },
  {
    ref: 'Proverbs 31:4-5',
    text: 'It is not for kings, O Lemuel, it is not for kings to drink wine; nor for princes strong drink: lest they drink, and forget the law.',
    tiers: ['flirting'], sins: ['pride', 'sloth'],
    application: 'It is not for kings to drink, lest they forget the law. Thou art not a king, yet thou hast laws to forget.',
  },
  {
    ref: 'Isaiah 28:7',
    text: 'But they also have erred through wine, and through strong drink are out of the way… they err in vision, they stumble in judgment.',
    tiers: ['flirting', 'repent'], sins: ['pride', 'deception'],
    application: 'Even priests and prophets erred through strong drink and stumbled in judgment. Thy odds with {qty} {unit} of {drink} are not better than a prophet’s.',
  },
  {
    ref: 'Proverbs 31:6-7',
    text: 'Give strong drink unto him that is ready to perish, and wine unto those that be of heavy hearts.',
    tiers: ['flirting'], sins: ['sloth'],
    application: 'Strong drink is scripture’s mercy for him that is ready to perish. Art thou perishing, or art thou merely at a party?',
  },
  {
    ref: 'Genesis 9:21',
    text: 'And he drank of the wine, and was drunken; and he was uncovered within his tent.',
    tiers: ['flirting', 'repent'], sins: ['lewdness', 'vanity'],
    application: 'Noah — righteous enough to be spared the flood — was one binge from a family scandal in a tent. Thou art not more righteous than Noah.',
  },
  // ---- REPENT ----
  {
    ref: 'Galatians 5:19-21',
    text: 'Now the works of the flesh are manifest, which are these; Adultery, fornication, uncleanness, lasciviousness… drunkenness, revellings, and such like.',
    tiers: ['repent'], sins: ['revelry', 'lewdness'],
    application: 'Drunkenness and revellings are named works of the flesh in the same breath as lasciviousness. {qty} {unit} of {drink} is how one list becometh an itinerary.',
  },
  {
    ref: '1 Peter 4:3',
    text: 'For the time past of our life may suffice us… when we walked in lasciviousness, lusts, excess of wine, revellings, banquetings.',
    tiers: ['repent'], sins: ['lewdness', 'revelry'],
    application: 'Lasciviousness, excess of wine, revellings, banquetings — Peter wrote it as a warning, not as thy plan for the evening.',
  },
  {
    ref: 'Isaiah 5:11',
    text: 'Woe unto them that rise up early in the morning, that they may follow strong drink; that continue until night, till wine inflame them!',
    tiers: ['repent'], sins: ['sloth', 'revelry'],
    application: '{drink} at this measure is not a beverage; it is a schedule. Woe unto them that keep it.',
  },
  {
    ref: 'Romans 13:13',
    text: 'Let us walk honestly, as in the day; not in rioting and drunkenness, not in chambering and wantonness, not in strife and envying.',
    tiers: ['repent'], sins: ['lewdness', 'revelry'],
    application: 'Not in rioting and drunkenness, not in chambering and wantonness — four words that describe precisely where {qty} {unit} of {drink} leadeth.',
  },
  {
    ref: '1 Corinthians 6:10',
    text: 'Nor thieves, nor covetous, nor drunkards, nor revilers, nor extortioners, shall inherit the kingdom of God.',
    tiers: ['repent'], sins: ['revelry'],
    application: 'Paul’s list of who inheriteth not the kingdom includeth drunkards by name. This is not a technicality to test with {qty} {unit} of {drink}.',
  },
  {
    ref: 'Habakkuk 2:15',
    text: 'Woe unto him that giveth his neighbour drink, that puttest thy bottle to him, and makest him drunken also!',
    tiers: ['repent'], sins: ['deception', 'revelry'],
    application: 'Woe unto him that giveth his neighbour drink. Yes, buying the round counteth.',
  },
  {
    ref: 'Joel 1:5',
    text: 'Awake, ye drunkards, and weep; and howl, all ye drinkers of wine.',
    tiers: ['repent'], sins: ['sloth', 'gluttony'],
    application: 'Awake, ye drunkards, and weep. The prophet Joel hath seen thy morning after {qty} {unit} of {drink}, and it involveth howling.',
  },
]
```

- [ ] **Step 3: Verify tests pass**

Run: `npm test -- tests/verses.test.ts` → Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add data/verses.ts tests/verses.test.ts
git commit -m "feat: KJV verse library with tier and sin tagging"
```

---

### Task 4: Verdict engine with unit tests

**Goal:** The pure, deterministic verdict engine: `(drinkId, qty) → Verdict | null`, including clamping, tier mapping, sin-weighted verse selection, and template rendering.

**Files:**
- Create: `lib/verdict.ts`
- Test: `tests/verdict.test.ts`

**Acceptance Criteria:**
- [ ] Canonical: `computeVerdict('red-wine', 1)` → BLESSED; `computeVerdict('tequila-shot', 5)` → REPENT
- [ ] Quantity clamped to 1–20; >20 sets `beyondReckoning: true` and judges as 20
- [ ] Unknown drink or non-integer qty → `null`
- [ ] Invariant: every drink × qty 1–20 yields 2–3 verses with rendered (placeholder-free) explanations
- [ ] Same inputs always produce identical output (deterministic)

**Verify:** `npm test -- tests/verdict.test.ts` → all pass

**Steps:**

- [ ] **Step 1: Write failing tests `tests/verdict.test.ts`**

```ts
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
```

Run: `npm test -- tests/verdict.test.ts` → Expected: FAIL (module doesn't exist)

- [ ] **Step 2: Create `lib/verdict.ts`**

```ts
import { DRINKS } from '@/data/drinks'
import { TIERS } from '@/data/tiers'
import { VERSES } from '@/data/verses'
import type { Drink, Tier, Verse } from './types'

export const MIN_QTY = 1
export const MAX_QTY = 20

export interface RenderedVerse {
  ref: string
  text: string
  explanation: string
}

export interface Verdict {
  drink: Drink
  qty: number
  /** true when the requested quantity exceeded MAX_QTY */
  beyondReckoning: boolean
  score: number
  tier: Tier
  verses: RenderedVerse[]
}

export function pluralUnit(unit: string, qty: number): string {
  if (qty === 1) return unit
  return unit === 'glass' ? 'glasses' : `${unit}s`
}

export function computeVerdict(drinkId: string, rawQty: number): Verdict | null {
  const drink = DRINKS.find(d => d.id === drinkId)
  if (!drink || !Number.isInteger(rawQty)) return null

  const beyondReckoning = rawQty > MAX_QTY
  const qty = Math.min(Math.max(rawQty, MIN_QTY), MAX_QTY)
  const score = drink.sinfulness * qty

  const tier = [...TIERS].reverse().find(t => score >= t.minScore)!
  const verses = selectVerses(tier, drink).map(v => ({
    ref: v.ref,
    text: v.text,
    explanation: renderApplication(v.application, drink, qty),
  }))

  return { drink, qty, beyondReckoning, score, tier, verses }
}

/** Verses for the tier, ranked by sin overlap with the drink; stable order. */
function selectVerses(tier: Tier, drink: Drink): Verse[] {
  const pool = VERSES
    .map((v, index) => ({ v, index }))
    .filter(({ v }) => v.tiers.includes(tier.id))
    .map(({ v, index }) => ({
      v,
      index,
      overlap: v.sins.filter(s => drink.associatedSins.includes(s)).length,
    }))
  pool.sort((a, b) => b.overlap - a.overlap || a.index - b.index)
  return pool.slice(0, 3).map(p => p.v)
}

function renderApplication(template: string, drink: Drink, qty: number): string {
  return template
    .replaceAll('{drink}', drink.name)
    .replaceAll('{qty}', String(qty))
    .replaceAll('{unit}', pluralUnit(drink.unit, qty))
}

export function shareText(verdict: Verdict): string {
  const { qty, drink, tier } = verdict
  return `Liquor2Lawd has judged my ${qty} ${pluralUnit(drink.unit, qty)} of ${drink.name}: ${tier.name} ⛪`
}
```

- [ ] **Step 3: Verify tests pass**

Run: `npm test -- tests/verdict.test.ts` → Expected: PASS (if the invariant test fails for some tier, add tier tags to verses in `data/verses.ts` — never weaken the test)

- [ ] **Step 4: Run the whole suite**

Run: `npm test` → Expected: all tests pass

- [ ] **Step 5: Commit**

```bash
git add lib/verdict.ts tests/verdict.test.ts
git commit -m "feat: deterministic verdict engine with verse selection"
```

---

### Task 5: Basilica theme — layout, fonts, global styles, seal

**Goal:** The site-wide Vatican look: fonts, palette, ornament classes, header with the Liquor2Lawd seal and tagline, footer — everything downstream pages compose from.

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css` (full replacement)
- Create: `components/Seal.tsx`
- Test: `tests/seal.test.tsx`

**Acceptance Criteria:**
- [ ] Cinzel (display) and EB Garamond (body) loaded via `next/font`
- [ ] Palette variables + ornament classes (`parchment-panel`, `stained-frame`, `gilt`, animations) defined once in globals.css
- [ ] Header shows seal + "Liquor2Lawd — In Vino Iudicium"; footer shows "Nihil obstat: absolutely nothing."
- [ ] `prefers-reduced-motion` disables all animations

**Verify:** `npm test -- tests/seal.test.tsx` passes; `npm run build` succeeds

**Steps:**

- [ ] **Step 1: Create `components/Seal.tsx`** (crest: crossed keys + chalice, pure SVG)

```tsx
export default function Seal({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Liquor2Lawd seal"
    >
      <circle cx="50" cy="50" r="47" fill="none" stroke="var(--gold)" strokeWidth="3" />
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--gold)" strokeWidth="1" />
      {/* crossed keys */}
      <g stroke="var(--gold)" strokeWidth="4" strokeLinecap="round">
        <line x1="28" y1="28" x2="72" y2="72" />
        <line x1="72" y1="28" x2="28" y2="72" />
      </g>
      <circle cx="28" cy="28" r="6" fill="none" stroke="var(--gold)" strokeWidth="3" />
      <circle cx="72" cy="28" r="6" fill="none" stroke="var(--gold)" strokeWidth="3" />
      {/* chalice */}
      <g fill="var(--gold)">
        <path d="M38 46 h24 a12 12 0 0 1 -24 0 z" />
        <rect x="48" y="58" width="4" height="12" />
        <rect x="42" y="70" width="16" height="4" rx="2" />
      </g>
    </svg>
  )
}
```

- [ ] **Step 2: Write render test `tests/seal.test.tsx`**

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Seal from '@/components/Seal'

describe('Seal', () => {
  it('renders the crest', () => {
    render(<Seal />)
    expect(screen.getByRole('img', { name: /liquor2lawd seal/i })).toBeDefined()
  })
})
```

Run: `npm test -- tests/seal.test.tsx` → Expected: PASS

- [ ] **Step 3: Replace `app/globals.css`**

```css
@import "tailwindcss";

:root {
  --sanctuary: #1a0710;      /* near-black burgundy */
  --cathedral: #2b1b3d;      /* deep purple */
  --gold: #c9a227;
  --gold-light: #e6c96b;
  --parchment: #f3e9d2;
  --ink: #2b2117;
  --hellfire: #ff4a1f;
  --radiance: #fff7e0;
}

body {
  background: radial-gradient(ellipse at 50% -20%, var(--cathedral) 0%, var(--sanctuary) 65%);
  color: var(--parchment);
  min-height: 100vh;
}

.font-display { font-family: var(--font-cinzel), serif; }
.font-body { font-family: var(--font-garamond), serif; }

.gilt {
  color: var(--gold-light);
  text-shadow: 0 0 18px rgba(201, 162, 39, 0.45);
}

.parchment-panel {
  background: var(--parchment);
  color: var(--ink);
  border: 3px double var(--gold);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5);
}

/* Illuminated drop cap for verse explanations */
.illuminated::first-letter {
  font-family: var(--font-cinzel), serif;
  font-size: 2.6em;
  line-height: 0.9;
  float: left;
  padding-right: 0.08em;
  color: #7a1f2b;
}

/* Stained-glass framing for drink cards */
.stained-frame {
  border: 3px solid var(--gold);
  border-radius: 1.5rem 1.5rem 0.25rem 0.25rem; /* arched window */
  background: linear-gradient(160deg, rgba(201, 162, 39, 0.12), rgba(43, 27, 61, 0.6));
  transition: box-shadow 150ms, transform 150ms;
}
.stained-frame:hover { transform: translateY(-2px); box-shadow: 0 0 22px rgba(201, 162, 39, 0.35); }
.stained-frame[aria-pressed="true"] {
  box-shadow: 0 0 26px rgba(230, 201, 107, 0.7);
  background: linear-gradient(160deg, rgba(201, 162, 39, 0.3), rgba(43, 27, 61, 0.7));
}

/* ---- Verdict reveal sequence ---- */
@keyframes flicker {
  0%, 100% { opacity: 0.85; } 40% { opacity: 1; } 60% { opacity: 0.7; }
}
.candle { animation: flicker 2.2s infinite; }

@keyframes rays-swell {
  from { opacity: 0; transform: scale(0.6); }
  to { opacity: 1; transform: scale(1); }
}
.rays { animation: rays-swell 1.6s ease-out both; animation-delay: 0.6s; }

@keyframes descend {
  from { opacity: 0; transform: translateY(-60px); letter-spacing: 0.4em; }
  to { opacity: 1; transform: translateY(0); letter-spacing: 0.12em; }
}
.tier-name { animation: descend 1.4s ease-out both; animation-delay: 1.2s; }

@keyframes tremble {
  0%, 100% { transform: translate(0, 0); }
  25% { transform: translate(-1px, 1px); }
  75% { transform: translate(1px, -1px); }
}
.theme-hellfire .tier-name {
  color: var(--hellfire);
  text-shadow: 0 0 24px rgba(255, 74, 31, 0.8);
  animation: descend 1.4s ease-out both, tremble 0.18s infinite 2.8s;
}
.theme-radiance .tier-name { color: var(--radiance); text-shadow: 0 0 28px rgba(255, 247, 224, 0.9); }
.theme-dusk .tier-name { color: var(--gold-light); }
.theme-ember .tier-name { color: #f0913d; text-shadow: 0 0 20px rgba(240, 145, 61, 0.6); }

@keyframes sermon-in {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
.sermon-card { animation: sermon-in 0.8s ease-out both; }
.sermon-card:nth-of-type(1) { animation-delay: 2.6s; }
.sermon-card:nth-of-type(2) { animation-delay: 3.4s; }
.sermon-card:nth-of-type(3) { animation-delay: 4.2s; }
.benediction { animation: sermon-in 0.8s ease-out both; animation-delay: 5s; }

.wax-seal {
  background: radial-gradient(circle at 35% 30%, #a83240, #6d1420 70%);
  border-radius: 9999px;
  border: 2px solid rgba(0, 0, 0, 0.25);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

@media (prefers-reduced-motion: reduce) {
  .candle, .rays, .tier-name, .sermon-card, .benediction, .theme-hellfire .tier-name {
    animation: none !important;
    opacity: 1;
    transform: none;
  }
}
```

- [ ] **Step 4: Replace `app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Cinzel, EB_Garamond } from 'next/font/google'
import Link from 'next/link'
import Seal from '@/components/Seal'
import './globals.css'

const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel' })
const garamond = EB_Garamond({ subsets: ['latin'], variable: '--font-garamond' })

export const metadata: Metadata = {
  title: 'Liquor2Lawd — In Vino Iudicium',
  description:
    'Confess what thou intendest to drink, and receive judgment from the scriptures.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${cinzel.variable} ${garamond.variable} font-body antialiased`}>
        <header className="flex flex-col items-center gap-2 pt-8 pb-4">
          <Link href="/" className="flex flex-col items-center gap-2">
            <Seal size={72} />
            <h1 className="font-display gilt text-3xl tracking-widest">LIQUOR2LAWD</h1>
            <p className="font-body italic text-sm opacity-80">In Vino Iudicium</p>
          </Link>
        </header>
        <main className="mx-auto max-w-3xl px-4 pb-16">{children}</main>
        <footer className="pb-8 text-center text-xs opacity-60">
          <p>Nihil obstat: absolutely nothing.</p>
          <p className="mt-1">All verses KJV. Drink responsibly, or at least repentantly.</p>
        </footer>
      </body>
    </html>
  )
}
```

- [ ] **Step 5: Verify**

Run: `npm test` → Expected: all pass
Run: `npm run build` → Expected: succeeds

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css components/Seal.tsx tests/seal.test.tsx
git commit -m "feat: basilica theme, fonts, seal, and verdict animations"
```

---

### Task 6: Confession booth home page

**Goal:** The `/` picker: category tabs → stained-glass drink cards → quantity stepper → FACE JUDGMENT link to the verdict URL.

**Files:**
- Modify: `app/page.tsx` (full replacement)
- Test: `tests/home.test.tsx`

**Acceptance Criteria:**
- [ ] All 5 categories selectable; cards show name + flavor text
- [ ] Quantity stepper bounded 1–20
- [ ] FACE JUDGMENT is disabled until a drink is chosen, then links to `/verdict/{drinkId}/{qty}`

**Verify:** `npm test -- tests/home.test.tsx` → all pass

**Steps:**

- [ ] **Step 1: Write failing test `tests/home.test.tsx`**

```tsx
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
    fireEvent.click(screen.getByRole('tab', { name: /spirits/i }))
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
})
```

Run: `npm test -- tests/home.test.tsx` → Expected: FAIL

- [ ] **Step 2: Replace `app/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { DRINKS } from '@/data/drinks'
import { MAX_QTY, MIN_QTY, pluralUnit } from '@/lib/verdict'
import type { Category } from '@/lib/types'

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'wine', label: 'Wine' },
  { id: 'beer', label: 'Beer' },
  { id: 'spirits', label: 'Spirits' },
  { id: 'cocktails', label: 'Cocktails' },
  { id: 'other', label: 'Other' },
]

export default function Home() {
  const [category, setCategory] = useState<Category>('wine')
  const [drinkId, setDrinkId] = useState<string | null>(null)
  const [qty, setQty] = useState(1)

  const drinks = DRINKS.filter(d => d.category === category)
  const selected = DRINKS.find(d => d.id === drinkId) ?? null

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="font-display text-center text-xl gilt">
        What dost thou intend to drink, my child?
      </h2>

      <div role="tablist" aria-label="Drink categories" className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === category}
            onClick={() => setCategory(c.id)}
            className={`font-display px-4 py-1 border rounded-full text-sm tracking-wide ${
              c.id === category
                ? 'border-[var(--gold)] gilt'
                : 'border-[var(--gold)]/30 opacity-70 hover:opacity-100'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3">
        {drinks.map(d => (
          <button
            key={d.id}
            aria-pressed={d.id === drinkId}
            onClick={() => setDrinkId(d.id)}
            className="stained-frame flex flex-col gap-2 p-4 text-left"
          >
            <span className="font-display tracking-wide">{d.name}</span>
            <span className="text-xs italic opacity-80">{d.flavorText}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <button
          aria-label="Decrease quantity"
          onClick={() => setQty(q => Math.max(MIN_QTY, q - 1))}
          className="stained-frame h-10 w-10 font-display text-xl"
        >
          −
        </button>
        <div className="text-center">
          <span className="font-display text-3xl gilt">{qty}</span>
          <p className="text-xs opacity-70">
            {selected ? pluralUnit(selected.unit, qty) : 'measure'}
          </p>
        </div>
        <button
          aria-label="Increase quantity"
          onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))}
          className="stained-frame h-10 w-10 font-display text-xl"
        >
          +
        </button>
      </div>

      {selected ? (
        <Link
          href={`/verdict/${selected.id}/${qty}`}
          className="font-display bg-gradient-to-b from-[#7a1f2b] to-[#4c0f18] border-2 border-[var(--gold)] gilt px-10 py-4 text-xl tracking-widest hover:brightness-125"
        >
          FACE JUDGMENT
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="font-display border-2 border-[var(--gold)]/30 px-10 py-4 text-xl tracking-widest opacity-40"
        >
          FACE JUDGMENT
        </span>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Verify**

Run: `npm test -- tests/home.test.tsx` → Expected: PASS
Run: `npm run dev`, open http://localhost:3000 → picker works, judgment link navigates

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx tests/home.test.tsx
git commit -m "feat: confession booth drink picker"
```

---

### Task 7: Verdict page with theatrical reveal and error handling

**Goal:** `/verdict/[drinkId]/[qty]` — server component validates params and runs the engine; `VerdictReveal` client component performs the staged sermon (candlelight → rays → tier descent → sermon cards → benediction) with optional synthesized organ chord; church-voiced 404.

**Files:**
- Create: `app/verdict/[drinkId]/[qty]/page.tsx`
- Create: `components/VerdictReveal.tsx`
- Create: `lib/organ.ts`
- Create: `app/not-found.tsx`
- Test: `tests/verdict-reveal.test.tsx`

**Acceptance Criteria:**
- [ ] Valid URL renders tier name, drink summary, 2–3 verses with explanations, benediction
- [ ] Non-numeric qty or unknown drink → 404 with "That libation is not known to the Church."
- [ ] qty > 20 renders the beyond-reckoning line
- [ ] Sound off by default; toggle plays a synthesized chord (no audio asset)

**Verify:** `npm test -- tests/verdict-reveal.test.tsx` passes; manual: `/verdict/tequila-shot/5` shows REPENT, `/verdict/absinthe/2` 404s

**Steps:**

- [ ] **Step 1: Write failing test `tests/verdict-reveal.test.tsx`**

```tsx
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
```

Run: `npm test -- tests/verdict-reveal.test.tsx` → Expected: FAIL

- [ ] **Step 2: Create `lib/organ.ts`** (synthesized chord, no asset)

```ts
export function playOrganChord() {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new Ctx()
  const now = ctx.currentTime
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.1, now + 0.4)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 4)
  gain.connect(ctx.destination)
  // C minor chord, cathedral register: C3, G3, C4, Eb4
  for (const freq of [130.81, 196.0, 261.63, 311.13]) {
    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = freq
    osc.connect(gain)
    osc.start(now)
    osc.stop(now + 4)
  }
}
```

- [ ] **Step 3: Create `components/VerdictReveal.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { playOrganChord } from '@/lib/organ'
import { pluralUnit, type Verdict } from '@/lib/verdict'
import ShareButton from '@/components/ShareButton'

export default function VerdictReveal({ verdict }: { verdict: Verdict }) {
  const { drink, qty, tier, verses, beyondReckoning } = verdict
  const [soundOn, setSoundOn] = useState(false)

  return (
    <div className={`theme-${tier.theme} flex flex-col items-center gap-8`}>
      <button
        onClick={() => {
          const next = !soundOn
          setSoundOn(next)
          if (next) playOrganChord()
        }}
        aria-pressed={soundOn}
        className="self-end text-xs opacity-60 hover:opacity-100"
      >
        🔔 sound {soundOn ? 'on' : 'off'}
      </button>

      <p className="candle text-4xl" aria-hidden="true">🕯️</p>

      <div className="rays text-center">
        <p className="text-sm uppercase tracking-[0.3em] opacity-70">
          Upon thy {qty} {pluralUnit(drink.unit, qty)} of {drink.name}
        </p>
        <p className="mt-1 text-sm italic opacity-70">{drink.flavorText}</p>
      </div>

      <h2 className="tier-name font-display text-5xl sm:text-6xl text-center">{tier.name}</h2>

      {beyondReckoning && (
        <p className="rays text-center italic opacity-80">
          Quantities above 20 are between thee and thy Maker. Thou art judged at the limit of
          mortal reckoning.
        </p>
      )}

      <section className="flex w-full flex-col gap-6" aria-label="Scriptural judgment">
        {verses.map(v => (
          <article key={v.ref} className="sermon-card parchment-panel p-6">
            <h3 className="font-display text-lg tracking-wide">{v.ref}</h3>
            <blockquote className="mt-2 italic">“{v.text}”</blockquote>
            <p className="illuminated mt-4">{v.explanation}</p>
          </article>
        ))}
      </section>

      <div className="benediction flex flex-col items-center gap-6 text-center">
        <p className="font-display gilt text-lg">{tier.benediction}</p>
        <ShareButton verdict={verdict} />
        <Link href="/" className="text-sm underline opacity-70 hover:opacity-100">
          Confess another libation
        </Link>
      </div>
    </div>
  )
}
```

Note: `ShareButton` is created in Task 8. To keep this task independently green, create a placeholder now:

```tsx
// components/ShareButton.tsx
'use client'

import type { Verdict } from '@/lib/verdict'

export default function ShareButton({ verdict }: { verdict: Verdict }) {
  void verdict
  return null // replaced with the real share flow in Task 8
}
```

- [ ] **Step 4: Create `app/verdict/[drinkId]/[qty]/page.tsx`**

```tsx
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { computeVerdict, shareText } from '@/lib/verdict'
import VerdictReveal from '@/components/VerdictReveal'

interface Props {
  params: Promise<{ drinkId: string; qty: string }>
}

function verdictFromParams(drinkId: string, qty: string) {
  if (!/^\d{1,4}$/.test(qty)) return null
  return computeVerdict(drinkId, parseInt(qty, 10))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { drinkId, qty } = await params
  const verdict = verdictFromParams(drinkId, qty)
  if (!verdict) return { title: 'Judgment not found — Liquor2Lawd' }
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
```

- [ ] **Step 5: Create `app/not-found.tsx`**

```tsx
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
```

- [ ] **Step 6: Verify**

Run: `npm test` → Expected: all pass
Run: `npm run dev` and check `/verdict/tequila-shot/5` (REPENT + tremble), `/verdict/red-wine/1` (BLESSED), `/verdict/absinthe/2` (404), `/verdict/red-wine/abc` (404), `/verdict/tequila-shot/99` (beyond-reckoning line)

- [ ] **Step 7: Commit**

```bash
git add app/verdict app/not-found.tsx components/VerdictReveal.tsx components/ShareButton.tsx lib/organ.ts tests/verdict-reveal.test.tsx
git commit -m "feat: verdict page with theatrical reveal and church-voiced 404"
```

---

### Task 8: Share button and OG share cards

**Goal:** Real share flow (native share → clipboard fallback → visible URL last resort) and a stained-glass OG image per verdict URL.

**Files:**
- Modify: `components/ShareButton.tsx` (replace placeholder)
- Create: `app/verdict/[drinkId]/[qty]/opengraph-image.tsx`
- Test: `tests/share.test.tsx`

**Acceptance Criteria:**
- [ ] With `navigator.share`: native share sheet gets title + text + URL
- [ ] Without it: URL copied to clipboard, button reads "Copied unto thy clipboard"
- [ ] If clipboard also fails: URL shown as selectable text (never a dead button)
- [ ] OG image renders tier name, drink + qty, and one verse ref at 1200×630

**Verify:** `npm test -- tests/share.test.tsx` passes; manual: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/verdict/tequila-shot/5/opengraph-image` → 200

**Steps:**

- [ ] **Step 1: Write failing test `tests/share.test.tsx`**

```tsx
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ShareButton from '@/components/ShareButton'
import { computeVerdict } from '@/lib/verdict'

const verdict = computeVerdict('tequila-shot', 5)!

afterEach(() => {
  vi.unstubAllGlobals()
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
  it('falls back to clipboard copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<ShareButton verdict={verdict} />)
    fireEvent.click(screen.getByRole('button', { name: /proclaim thy judgment/i }))
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce())
    expect(screen.getByText(/copied unto thy clipboard/i)).toBeDefined()
  })
  it('shows the raw URL when clipboard fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<ShareButton verdict={verdict} />)
    fireEvent.click(screen.getByRole('button', { name: /proclaim thy judgment/i }))
    await waitFor(() => expect(screen.getByText(/verdict\/tequila-shot\/5/)).toBeDefined())
  })
})
```

Run: `npm test -- tests/share.test.tsx` → Expected: FAIL (placeholder renders nothing)

- [ ] **Step 2: Replace `components/ShareButton.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { shareText, type Verdict } from '@/lib/verdict'

type State = 'idle' | 'copied' | 'manual'

export default function ShareButton({ verdict }: { verdict: Verdict }) {
  const [state, setState] = useState<State>('idle')
  const url =
    typeof window !== 'undefined'
      ? window.location.href
      : `/verdict/${verdict.drink.id}/${verdict.qty}`

  async function share() {
    const text = shareText(verdict)
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Liquor2Lawd', text, url })
        return
      } catch {
        // user dismissed the sheet, or share failed — fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      setState('copied')
    } catch {
      setState('manual')
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={share}
        className="wax-seal font-display px-8 py-4 text-sm tracking-widest text-[var(--parchment)]"
      >
        ✠ PROCLAIM THY JUDGMENT ✠
      </button>
      {state === 'copied' && <p className="text-xs opacity-80">Copied unto thy clipboard.</p>}
      {state === 'manual' && (
        <p className="select-all break-all text-xs opacity-80">{url}</p>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create `app/verdict/[drinkId]/[qty]/opengraph-image.tsx`**

```tsx
import { ImageResponse } from 'next/og'
import { computeVerdict } from '@/lib/verdict'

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
  const verdict = /^\d{1,4}$/.test(qty)
    ? computeVerdict(drinkId, parseInt(qty, 10))
    : null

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
```

- [ ] **Step 4: Verify**

Run: `npm test` → Expected: all pass
Run: `npm run dev`, then:
`curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/verdict/tequila-shot/5/opengraph-image` → Expected: `200`
`curl -sI http://localhost:3000/verdict/tequila-shot/5 | grep -i og:image` is not applicable (meta is in HTML): instead `curl -s http://localhost:3000/verdict/tequila-shot/5 | grep -o 'opengraph-image'` → Expected: at least one match

- [ ] **Step 5: Commit**

```bash
git add components/ShareButton.tsx app/verdict tests/share.test.tsx
git commit -m "feat: share flow and stained-glass OG cards"
```

---

### Task 9: Full verification pass

**Goal:** Everything green in one pass: lint, full test suite, production build, and a manual route checklist — the repo is deploy-ready for Vercel.

**Files:**
- Modify: only if fixes are needed

**Acceptance Criteria:**
- [ ] `npm run lint` → no errors
- [ ] `npm test` → all suites pass
- [ ] `npm run build` → succeeds
- [ ] Manual checklist below fully verified against `npm run dev`

**Verify:** the three commands above, plus the manual checklist

**Steps:**

- [ ] **Step 1: Run the gates**

```bash
npm run lint
npm test
npm run build
```

Expected: all succeed. Fix anything that fails before proceeding (and keep tests green).

- [ ] **Step 2: Manual route checklist (`npm run dev`)**

- `/` — pick each category once; cards render; FACE JUDGMENT disabled until selection
- `/verdict/red-wine/1` — BLESSED, radiance styling, wine-positive verses
- `/verdict/tequila-shot/5` — REPENT, hellfire tremble, lewdness/revelry verses
- `/verdict/tequila-shot/99` — beyond-reckoning line
- `/verdict/absinthe/2` and `/verdict/red-wine/abc` — church 404
- Sound toggle plays chord once turned on; page silent by default
- OS-level "reduce motion" on → no animations

- [ ] **Step 3: Commit any fixes**

```bash
git add -A
git commit -m "chore: verification pass fixes"
```

(Skip the commit if the tree is clean.)

- [ ] **Step 4: Deployment note**

Deployment to Vercel is a user decision — offer `vercel:deploy` (preview) when the user is ready; do not deploy unprompted.

---

## Self-Review Notes

- **Spec coverage:** content model (Tasks 2–3), engine + determinism (4), theme/theatrics (5, 7), confession booth (6), verdict route + 404/clamping (7), share + OG (8), testing (each task + 9). Out-of-scope items (LLM box, persistence) correctly absent.
- **Type consistency:** `computeVerdict`, `shareText`, `pluralUnit`, `MAX_QTY`/`MIN_QTY`, `Verdict`, `RenderedVerse` used identically across Tasks 4–8; `Tier.theme` values match the `theme-*` CSS classes in Task 5.
- **Ordering quirk:** Task 7 needs `ShareButton` to exist before Task 8 replaces it — handled with an explicit placeholder step inside Task 7.
