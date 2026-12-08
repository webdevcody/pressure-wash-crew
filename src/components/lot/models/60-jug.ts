import type { ItemModel } from './index'
import { box, cyl } from './parts'

/** Faster soap: a jug of concentrate. */
export default {
  match: (u) => (u.effects.multiply?.soapRate ?? 1) > 1,
  build: (b, at) => {
    box(b, at, 0, 0.17, 0, 0.26, 0.34, 0.18, '#43a047')
    box(b, at, 0, 0.2, 0.091, 0.2, 0.14, 0.004, '#f1f8e9')
    box(b, at, 0.07, 0.38, 0, 0.1, 0.05, 0.06, '#43a047')
    cyl(b, at, -0.06, 0.38, 0, 0.07, 0.06, '#fdd835')
  },
} satisfies ItemModel
