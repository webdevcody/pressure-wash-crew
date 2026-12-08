import type { UpgradeDef } from '../upgrades'

export default {
  id: 'pump-3600',
  name: '3,600 PSI pro pump',
  section: 'pumps',
  blurb: 'Contractor grade. Strips almost anything',
  price: 700,
  requires: ['pump-2800'],
  replaces: 'pump-2800',
  // Replaces the 2,800's multipliers, so these are totals over the stock pump.
  effects: { multiply: { pressure: 1.4, rate: 1.6 } },
} satisfies UpgradeDef
