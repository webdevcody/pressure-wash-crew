import type { ItemModel } from './index'
import { box } from './parts'

/** Faster walking: a pair of work boots. */
export default {
  match: (u) => (u.effects.multiply?.moveSpeed ?? 1) > 1,
  build: (b, at) => {
    for (const x of [-0.12, 0.12]) {
      box(b, at, x, 0.03, 0.03, 0.14, 0.06, 0.32, '#3e2723')
      box(b, at, x, 0.1, 0.08, 0.13, 0.09, 0.2, '#8d6e63')
      box(b, at, x, 0.22, -0.04, 0.13, 0.3, 0.13, '#8d6e63')
      box(b, at, x, 0.36, -0.04, 0.135, 0.03, 0.135, '#fbc02d')
    }
  },
} satisfies ItemModel
