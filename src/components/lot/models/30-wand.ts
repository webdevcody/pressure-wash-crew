import type { ItemModel } from './index'
import { box, cyl } from './parts'

/** More reach: an extension wand on a display stand. */
export default {
  match: (u) => (u.effects.multiply?.reach ?? 1) > 1,
  build: (b, at) => {
    for (const x of [-0.28, 0.28]) box(b, at, x, 0.07, 0, 0.04, 0.14, 0.12, '#546e7a')
    cyl(b, at, 0, 0.15, 0, 0.03, 0.82, '#b0bec5', 'x')
    cyl(b, at, -0.41, 0.15, 0, 0.05, 0.06, '#424242', 'x')
    cyl(b, at, 0.39, 0.15, 0, 0.045, 0.08, '#fdd835', 'x')
  },
} satisfies ItemModel
