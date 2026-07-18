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
