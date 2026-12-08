import { NOZZLES } from '../../../game/nozzles'
import type { ItemModel } from './index'
import { box, nozzleTip } from './parts'

/** Upgrades that add tips: the tip on a blister card, in its real color. */
export default {
  match: (u) => !!u.effects.unlockNozzles?.length,
  build: (b, at, u) => {
    const ids = u.effects.unlockNozzles ?? []
    box(b, at, 0, 0.23, -0.02, 0.34, 0.44, 0.02, '#f4f1ea')
    box(b, at, 0, 0.4, -0.005, 0.34, 0.08, 0.012, '#263238')
    ids.forEach((id, k) => {
      const n = NOZZLES.find((x) => x.id === id)
      nozzleTip(b, at, (k - (ids.length - 1) / 2) * 0.12, 0.2, 0.04, n?.color ?? '#9e9e9e', 1.5)
    })
  },
} satisfies ItemModel
