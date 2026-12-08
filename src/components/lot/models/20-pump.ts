import type { ItemModel } from './index'
import { box, cyl } from './parts'

/** More pressure: a wheeled gas pressure washer, bigger engine for bigger multipliers. */
export default {
  match: (u) => (u.effects.multiply?.pressure ?? 1) > 1,
  build: (b, at, u) => {
    const k = Math.min(1.15, 0.85 + ((u.effects.multiply?.pressure ?? 1) - 1) * 0.75)
    box(b, at, 0, 0.09, 0, 0.62, 0.04, 0.34, '#37474f')
    for (const x of [-0.24, 0.24]) cyl(b, at, x, 0.09, 0.18, 0.18, 0.06, '#212121', 'z')
    box(b, at, -0.05, 0.11 + 0.13 * k, 0, 0.3 * k, 0.26 * k, 0.26 * k, '#c62828')
    box(b, at, -0.05, 0.12 + 0.26 * k, 0, 0.22 * k, 0.05, 0.2 * k, '#263238')
    cyl(b, at, 0.2, 0.2, 0, 0.12, 0.2, '#cfd8dc', 'x')
    box(b, at, 0.29, 0.32, 0, 0.03, 0.42, 0.03, '#455a64', 0, 0, -0.3)
    cyl(b, at, -0.22, 0.32, 0, 0.12, 0.08, '#fbc02d', 'y')
  },
} satisfies ItemModel
