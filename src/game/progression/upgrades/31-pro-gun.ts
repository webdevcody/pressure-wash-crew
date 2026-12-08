import type { UpgradeDef } from '../upgrades'

export default {
  id: 'pro-gun',
  name: 'Pro trigger gun',
  section: 'wands',
  blurb: 'Better flow: cleans 15% faster',
  price: 200,
  effects: { multiply: { rate: 1.15 } },
} satisfies UpgradeDef
