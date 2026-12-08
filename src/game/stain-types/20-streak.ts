import type { StainDef } from '../stains'
import { hex } from '../stainPainter'

const RUST = hex('#8a4b1f')
const TIRE = hex('#2a2826')
const WATER_STREAK = hex('#5a4a32')

/** Rust drips on walls, water streaks on fences, tire marks on the ground. Best stripped with the 15° line. */
export default {
  id: 'streak',
  name: 'Streak',
  hardness: 0.55,
  soapedHardness: 0.55,
  pay: 8,
  scatter: {
    wall: (p) => {
      for (let i = p.count(3, 5); i > 0; i--) {
        const top = p.between(p.H * 0.55, p.H * 0.95)
        p.streak(p.between(0.3, p.W - 0.3), top, 0, -1, Math.min(top - 0.1, p.between(0.9, 2.2)), p.between(0.07, 0.12), true, RUST)
      }
    },
    fence: (p) => {
      for (let i = p.count(3, 6); i > 0; i--) {
        const top = p.between(p.H * 0.7, p.H)
        p.streak(p.between(0.2, p.W - 0.2), top, 0, -1, Math.min(top - 0.05, p.between(0.5, 1)), p.between(0.06, 0.1), true, WATER_STREAK)
      }
    },
    // A pair of tire marks running the length, sometimes two.
    ground: (p) => {
      for (let i = p.count(1, 2); i > 0; i--) {
        const cx = p.W / 2 + p.between(-0.25, 0.25)
        const gauge = p.between(0.7, 0.8)
        const y0 = p.between(0.2, 1.2)
        const len = p.between(3, p.H - y0 - 0.2)
        const curve = p.between(-0.15, 0.15)
        const width = p.between(0.12, 0.16)
        p.streak(cx - gauge, y0, curve, 1, len, width, false, TIRE)
        p.streak(cx + gauge, y0, curve, 1, len, width, false, TIRE)
      }
    },
  },
} satisfies StainDef
