import type { UpgradeDef } from '../upgrades'

export default {
  id: 'degreaser',
  name: 'Degreaser concentrate',
  section: 'gear',
  blurb: 'Soap goes on twice as fast',
  price: 160,
  requires: ['tip-soap'],
  effects: { multiply: { soapRate: 2 } },
} satisfies UpgradeDef
