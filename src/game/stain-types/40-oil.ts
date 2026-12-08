import type { StainDef } from '../stains'
import { hex } from '../stainPainter'

const OIL = hex('#1f1b17')

/** Oil puddles on the ground. Too greasy for water alone: soap it, then rinse with any tip. */
export default {
  id: 'oil',
  name: 'Oil stain',
  hardness: 1.2,
  soapedHardness: 0.15,
  pay: 15,
  scatter: {
    ground: (p) => {
      for (let i = p.count(2, 3); i > 0; i--) p.blob(p.between(0.6, p.W - 0.6), p.between(1, p.H - 1), p.between(0.3, 0.5), OIL, 0.5)
    },
  },
} satisfies StainDef
