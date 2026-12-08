import type { StainDef } from '../stains'
import { hex } from '../stainPainter'

const TAR = hex('#151515')
const GUM = hex('#c97a9a')
const PAINT = ['#c0392b', '#2e86c1', '#8e44ad', '#e67e22', '#16a085'].map(hex)

/** Paint splats on walls and fences, tar and gum on the ground. Needs a hard, narrow hit (0° tip). */
export default {
  id: 'stuck-on',
  name: 'Stuck-on spot',
  hardness: 0.9,
  soapedHardness: 0.9,
  pay: 12,
  scatter: {
    wall: (p) => {
      for (let i = p.count(2, 4); i > 0; i--) p.splatter(p.between(0.4, p.W - 0.4), p.between(0.4, p.H - 0.3), p.between(0.1, 0.18), p.pick(PAINT))
    },
    fence: (p) => {
      for (let i = p.count(1, 2); i > 0; i--) p.splatter(p.between(0.4, p.W - 0.4), p.between(0.3, p.H - 0.3), p.between(0.1, 0.16), p.pick(PAINT))
    },
    ground: (p) => {
      for (let i = p.count(3, 5); i > 0; i--) {
        p.splatter(p.between(0.3, p.W - 0.3), p.between(0.3, p.H - 0.3), p.between(0.08, 0.14), p.random() < 0.5 ? TAR : GUM)
      }
    },
  },
} satisfies StainDef
