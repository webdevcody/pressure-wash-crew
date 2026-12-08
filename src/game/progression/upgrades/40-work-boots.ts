import type { UpgradeDef } from '../upgrades'

export default {
  id: 'work-boots',
  name: 'Work boots',
  section: 'gear',
  blurb: 'Walk and run 20% faster',
  price: 90,
  effects: { multiply: { moveSpeed: 1.2 } },
} satisfies UpgradeDef
