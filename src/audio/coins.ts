import { audio } from './engine'
import { noiseBuffer } from './synth'
import type { EarnEvent } from '../game/progression/earnings'
import { CASH_FEEDBACK, cashStyle } from '../effects/cash/config'
import { streakOf } from '../effects/cash/streak'

/**
 * Cash sounds, synthesized like everything else (no files). Each one is a
 * `schedule` function that works on any BaseAudioContext, so they also
 * render offline (src/dev/cashAudioPreview.ts). Which sound each payout
 * makes is set per reason in src/effects/cash/config.ts.
 *
 * In keeping with synth.ts: soft attacks, low-passed, nothing shrill.
 */

type Ctx = BaseAudioContext

export interface CashSoundOpts {
  /** Semitones up (streaks climb). */
  pitch: number
  /** A big payout: fuller, with a low body. */
  heavy: boolean
}

export type CashSound = (ctx: Ctx, out: AudioNode, t: number, o: CashSoundOpts) => void

/** Add a sound here and name it in a CashStyle to use it. */
export const CASH_SOUNDS: Record<string, CashSound> = {
  tick: scheduleCashTick,
  coin: scheduleCoin,
  register: scheduleRegister,
}

const semis = (n: number) => Math.pow(2, n / 12)

/** A small struck-metal tone: a sine plus a few inharmonic overtones that die faster. */
function chime(c: Ctx, out: AudioNode, freq: number, t: number, decay: number, level: number) {
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 6500
  lp.Q.value = 0.5
  lp.connect(out)
  const partials: [number, number, number][] = [
    // [frequency multiple, level, decay multiple]
    [1, 1, 1],
    [2, 0.22, 0.7],
    [2.76, 0.16, 0.45],
    [5.4, 0.06, 0.22],
  ]
  for (const [mult, amp, dm] of partials) {
    const osc = c.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq * mult
    const g = c.createGain()
    const d = decay * dm
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level * amp, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    osc.connect(g).connect(lp)
    osc.start(t)
    osc.stop(t + d + 0.02)
  }
}

/** A short filtered-noise rattle (coins touching, a drawer sliding). */
function rattle(c: Ctx, out: AudioNode, t: number, len: number, freq: number, level: number) {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, 'pink')
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = freq
  bp.Q.value = 1.1
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(level, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  src.connect(bp).connect(g).connect(out)
  src.start(t, Math.random() * 2)
  src.stop(t + len + 0.02)
}

/** A soft low body under big payouts. */
function thunk(c: Ctx, out: AudioNode, t: number, level: number) {
  const osc = c.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(190, t)
  osc.frequency.exponentialRampToValueAtTime(110, t + 0.1)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(level, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
  osc.connect(g).connect(out)
  osc.start(t)
  osc.stop(t + 0.16)
}

// B5 then E6: the classic two-note coin pickup, a fourth apart.
const COIN_LOW = 987.77
const COIN_HIGH = 1318.51

/** Stain cleared: "ka-ching", two bright coin notes. Heavy adds a low body and a rattle. */
export function scheduleCoin(c: Ctx, out: AudioNode, t: number, o: CashSoundOpts) {
  const k = semis(o.pitch)
  const level = o.heavy ? 0.24 : 0.18
  rattle(c, out, t, 0.03, 5200, level * 0.25)
  chime(c, out, COIN_LOW * k, t, 0.14, level * 0.8)
  chime(c, out, COIN_HIGH * k, t + 0.075, o.heavy ? 0.75 : 0.5, level)
  if (o.heavy) {
    thunk(c, out, t, 0.22)
    rattle(c, out, t + 0.07, 0.12, 3800, level * 0.3)
  }
}

/** Grime cash ticking in: a tiny, quiet single coin, slightly varied. */
export function scheduleCashTick(c: Ctx, out: AudioNode, t: number, o: CashSoundOpts) {
  const f = COIN_HIGH * semis(o.pitch + (Math.random() < 0.5 ? 0 : 2))
  chime(c, out, f, t, 0.09, 0.055)
}

/** Big money (a spotless wall, payday): a register "cha-ching" and a run of coins. */
export function scheduleRegister(c: Ctx, out: AudioNode, t: number, o: CashSoundOpts) {
  const k = semis(o.pitch)
  // "Cha": the drawer.
  rattle(c, out, t, 0.06, 2600, 0.14)
  rattle(c, out, t + 0.07, 0.09, 3400, 0.1)
  thunk(c, out, t + 0.02, 0.2)
  // "Ching": a bright bell pair.
  chime(c, out, COIN_HIGH * k, t + 0.1, 0.9, 0.2)
  chime(c, out, COIN_HIGH * 1.5 * k, t + 0.1, 1.1, 0.12)
  // Coins spilling in, climbing.
  const run = [0, 4, 7, 12]
  run.forEach((s, i) => chime(c, out, COIN_LOW * semis(s) * k, t + 0.24 + i * 0.065, 0.3, 0.09))
}

const lastPlayed: Record<string, number> = {}

/** Play the sound for a payout now (on the sfx bus). No-op until audio is unlocked. */
export function playCash(e: EarnEvent) {
  const { ctx, sfx } = audio
  if (!ctx || !sfx) return
  const style = cashStyle(e.reason)
  const fn = CASH_SOUNDS[style.sound]
  if (!fn) return
  const streak = streakOf(e)
  const now = ctx.currentTime
  const gap = CASH_FEEDBACK.sound.minGap[style.sound] ?? 0.05
  const prev = lastPlayed[style.sound]
  if (prev !== undefined && now - prev < gap) return
  lastPlayed[style.sound] = now
  const pitches = CASH_FEEDBACK.streak.pitches
  const pitch = streak > 0 ? pitches[Math.min(streak, pitches.length) - 1] : 0
  fn(ctx, sfx, now + 0.005 + (style.soundDelay ?? 0), { pitch, heavy: e.amount >= CASH_FEEDBACK.sound.heavyFrom })
}
