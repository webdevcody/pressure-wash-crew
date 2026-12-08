import type { ItemModel } from './index'
import { box, cyl } from './parts'

/** Faster cleaning: a trigger gun. */
export default {
  match: (u) => (u.effects.multiply?.rate ?? 1) > 1,
  build: (b, at) => {
    box(b, at, 0, 0.03, 0, 0.5, 0.06, 0.3, '#37474f')
    box(b, at, -0.08, 0.2, 0, 0.07, 0.24, 0.08, '#fdd835', 0, 0, 0.25)
    box(b, at, 0.02, 0.3, 0, 0.26, 0.08, 0.09, '#212121')
    box(b, at, -0.02, 0.19, 0, 0.03, 0.08, 0.04, '#212121')
    cyl(b, at, 0.26, 0.3, 0, 0.035, 0.24, '#b0bec5', 'x')
  },
} satisfies ItemModel
