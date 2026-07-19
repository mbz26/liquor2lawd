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
  /** explanation template; placeholders {drink} {qty} {unit} — note {unit} is substituted ALREADY PLURALIZED when qty > 1, so avoid idioms that need a singular unit */
  application: string
}
