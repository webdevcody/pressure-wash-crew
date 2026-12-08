import type { JobDef } from '../jobs'

export default {
  id: 'fence-refresh',
  title: 'Fence refresh',
  client: 'The Parks family',
  blurb: 'A grubby garden fence. Easy money to get started.',
  site: 'backyard',
  difficulty: 1,
  surfaces: ['fence'],
  stains: ['mildew'],
  fee: 60,
  parTime: 75,
  unlockRep: 0,
} satisfies JobDef
