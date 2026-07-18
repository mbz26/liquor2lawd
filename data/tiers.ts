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
