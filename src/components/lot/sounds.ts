import { audio } from '../../audio/engine'

/** A cash-register "ka-ching" for a purchase: a soft click then two bright bell notes. Safe before audio is unlocked. */
export function playPurchase() {
  const { ctx, sfx } = audio
  if (!ctx || !sfx) return
  const t = ctx.currentTime + 0.01
  const bell = (freq: number, at: number, level: number) => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'triangle'
    o.frequency.value = freq
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(level, at + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5)
    o.connect(g).connect(sfx)
    o.start(at)
    o.stop(at + 0.55)
  }
  const click = ctx.createOscillator()
  const cg = ctx.createGain()
  click.type = 'square'
  click.frequency.value = 180
  cg.gain.setValueAtTime(0.12, t)
  cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
  click.connect(cg).connect(sfx)
  click.start(t)
  click.stop(t + 0.05)
  bell(1568, t + 0.06, 0.18)
  bell(2093, t + 0.14, 0.16)
}
