import type { JobDef } from '../jobs'

export default {
  id: 'siding-wash',
  title: 'Siding wash',
  client: 'The Parks family',
  blurb: 'Rust drips down the siding. Needs a stronger hit than the cone.',
  site: 'backyard',
  difficulty: 2,
  surfaces: ['house-front', 'house-east'],
  stains: ['mildew', 'streak'],
  fee: 150,
  parTime: 240,
  unlockRep: 1,
} satisfies JobDef
