import type { UpgradeDef } from '../upgrades'

export default {
  id: 'pump-2800',
  name: '2,800 PSI pump',
  section: 'pumps',
  blurb: 'A real step up from the stock 2,000 PSI unit',
  price: 250,
  effects: { multiply: { pressure: 1.2, rate: 1.25 } },
} satisfies UpgradeDef
