import type { UpgradeDef } from '../upgrades'

export default {
  id: 'tip-soap',
  name: 'Soap nozzle',
  section: 'nozzles',
  blurb: 'Loosens oil so any tip can rinse it',
  price: 180,
  effects: { unlockNozzles: ['soap'] },
} satisfies UpgradeDef
