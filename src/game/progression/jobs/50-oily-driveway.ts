import type { JobDef } from '../jobs'

export default {
  id: 'oily-driveway',
  title: 'Oily driveway',
  client: 'Mr. Okafor, again',
  blurb: 'His old truck leaks. Tire marks, tar and oil puddles.',
  site: 'backyard',
  difficulty: 3,
  surfaces: ['driveway'],
  stains: ['mildew', 'streak', 'stuck-on', 'oil'],
  density: 1.3,
  fee: 240,
  parTime: 180,
  unlockRep: 3,
} satisfies JobDef
