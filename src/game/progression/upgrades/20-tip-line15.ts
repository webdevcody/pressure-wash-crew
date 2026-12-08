import type { UpgradeDef } from '../upgrades'

export default {
  id: 'tip-line15',
  name: '15° line tip',
  section: 'nozzles',
  blurb: 'Strips streaks and tire marks in one pass',
  price: 120,
  effects: { unlockNozzles: ['line15'] },
} satisfies UpgradeDef
