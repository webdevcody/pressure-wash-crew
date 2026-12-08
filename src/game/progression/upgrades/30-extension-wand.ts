import type { UpgradeDef } from '../upgrades'

export default {
  id: 'extension-wand',
  name: 'Extension wand',
  section: 'wands',
  blurb: 'Reach 35% further',
  price: 150,
  effects: { multiply: { reach: 1.35 } },
} satisfies UpgradeDef
