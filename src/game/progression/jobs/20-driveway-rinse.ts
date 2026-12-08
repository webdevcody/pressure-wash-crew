import type { JobDef } from '../jobs'

export default {
  id: 'driveway-rinse',
  title: 'Driveway rinse',
  client: 'Mr. Okafor',
  blurb: 'Dusty concrete and a bit of mildew along the edge.',
  site: 'backyard',
  difficulty: 1,
  surfaces: ['driveway'],
  stains: ['mildew'],
  fee: 80,
  parTime: 90,
  unlockRep: 0,
} satisfies JobDef
