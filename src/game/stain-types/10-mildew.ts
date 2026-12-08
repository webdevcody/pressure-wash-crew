import type { StainDef } from '../stains'
import { hex } from '../stainPainter'

const MILDEW = hex('#4f6a2c')

/** Green patches low on walls and fences, and along a driveway edge. Soap loosens it. */
export default {
  id: 'mildew',
  name: 'Mildew',
  hardness: 0.25,
  soapedHardness: 0.1,
  pay: 6,
  light: true,
  scatter: {
    wall: (p) => {
      for (let i = p.count(1, 3); i > 0; i--) p.blob(p.between(0, p.W), p.between(0, p.H * 0.35), p.between(0.4, 1), MILDEW, 0.6)
    },
    fence: (p) => {
      for (let i = p.count(1, 3); i > 0; i--) p.blob(p.between(0, p.W), p.between(0, p.H * 0.3), p.between(0.3, 0.6), MILDEW, 0.6)
    },
    ground: (p) => {
      for (let i = p.count(1, 1); i > 0; i--) {
        p.blob(p.random() < 0.5 ? 0.15 : p.W - 0.15, p.between(0.5, p.H - 0.5), p.between(0.4, 0.7), MILDEW, 0.6)
      }
    },
  },
} satisfies StainDef
