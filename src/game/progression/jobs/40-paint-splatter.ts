import type { JobDef } from '../jobs'

export default {
  id: 'paint-splatter',
  title: 'Paint splatter cleanup',
  client: 'Rosa, after the kids’ art day',
  blurb: 'Dried paint all over the house front and fence.',
  site: 'backyard',
  difficulty: 3,
  surfaces: ['house-front', 'fence'],
  stains: ['mildew', 'streak', 'stuck-on'],
  density: 1.5,
  fee: 220,
  parTime: 240,
  unlockRep: 2,
} satisfies JobDef
