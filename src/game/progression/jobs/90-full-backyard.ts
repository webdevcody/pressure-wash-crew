import type { JobDef } from '../jobs'

/** The whole level with every stain: the original game. PR captures use this job. */
export default {
  id: 'full-backyard',
  title: 'The full backyard',
  client: 'The Parks family, selling the house',
  blurb: 'Everything has to shine before the open house.',
  site: 'backyard',
  difficulty: 4,
  surfaces: 'all',
  stains: 'all',
  fee: 400,
  parTime: 480,
  unlockRep: 4,
} satisfies JobDef
