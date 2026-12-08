import type { UpgradeDef } from '../upgrades'

export default {
  id: 'tip-pinpoint',
  name: '0° pinpoint tip',
  section: 'nozzles',
  blurb: 'Blasts stuck-on paint, tar and gum',
  price: 220,
  effects: { unlockNozzles: ['pinpoint'] },
} satisfies UpgradeDef
