import type { EarnReason } from '../../game/progression/earnings'

/**
 * How earning cash looks and sounds: every number for the popups, the
 * counting wallet, the coin sounds and the sparkles lives here, so the
 * feel can be tuned without touching the effects.
 *
 * - A new way to earn (a new `earn()` reason) gets DEFAULT_CASH_STYLE until
 *   it has an entry in CASH_STYLES.
 * - A new stain type needs nothing: its popup, sound and sparkle scale with
 *   its `pay`.
 * - A new sound: add it to CASH_SOUNDS in src/audio/coins.ts and name it in
 *   a style.
 */

export const CASH_FEEDBACK = {
  popup: {
    /** Seconds a popup floats before it's gone. */
    life: 1.5,
    /** Pixels it rises over its life. */
    rise: 70,
    /** Most popups on screen at once (oldest is reused). */
    pool: 14,
    /** Where popups appear, relative to the crosshair, in px; cycled so a burst fans out. */
    spots: [
      [-62, -46],
      [58, -58],
      [-34, -86],
      [74, -24],
      [-84, -16],
      [30, -100],
    ] as [number, number][],
    /** A merged popup (grime) stays up this long after its last tick, in seconds. */
    mergeHold: 0.9,
  },
  /**
   * Popups, wallet bumps and sparkles grow with the amount: the scale for
   * the highest `from` the amount reaches (dollars, after payScale).
   */
  sizeTiers: [
    { from: 0, scale: 1 },
    { from: 10, scale: 1.2 },
    { from: 25, scale: 1.45 },
    { from: 60, scale: 1.75 },
  ],
  wallet: {
    /** Fraction of the gap closed per second (higher = snappier count). */
    rate: 5,
    /** Never counts slower than this, in dollars per second. */
    minPerSecond: 24,
    /** Extra wallet scale on a bump, times the size tier. */
    bump: 0.12,
  },
  streak: {
    /** Stains cleared within this many seconds of each other build a streak. */
    window: 1.6,
    /** Semitones up for each step of a streak (coins climb a major pentatonic). */
    pitches: [0, 2, 4, 7, 9, 12, 14, 16, 19],
    /** Popup scale added per streak step, and the cap. */
    popupGrow: 0.05,
    popupGrowMax: 0.3,
  },
  sound: {
    /** Coins at or above this many dollars get a heavier sound. */
    heavyFrom: 25,
    /** Same-sound plays closer together than this merge into one, in seconds. */
    minGap: { tick: 0.11, coin: 0.05, register: 0.25 } as Record<string, number>,
  },
  sparkle: {
    /** Sparkles per square meter of the cleared patch, before the size tier. */
    perSquareMeter: 60,
    min: 10,
    max: 48,
    /** Seconds each sparkle lives (+/- 30%). */
    life: 0.9,
    /** World size of a sparkle, in meters. */
    size: 0.11,
    color: '#ffd54a',
  },
}

export interface CashStyle {
  /**
   * 'pop': its own popup per payout. 'merge': one running total near the
   * crosshair that ticks up while payouts keep coming (frequent small cash).
   * 'banner': a big centered popup. 'none': no popup.
   */
  popup: 'pop' | 'merge' | 'banner' | 'none'
  /** Show the event's label under the amount. */
  showLabel: boolean
  /** Text color of the amount. */
  color: string
  /** A sound from CASH_SOUNDS (src/audio/coins.ts), or 'none'. */
  sound: string
  /** Seconds to wait before the sound (e.g. to land after another chime). */
  soundDelay?: number
  /** Counts toward the streak (rising coin pitch, growing popups). */
  streak: boolean
  /** Sparkles burst from the cleared patch (needs `surface` and `patch` on the event). */
  sparkle: boolean
  /** Bump the HUD wallet when it pays. */
  bumpWallet: boolean
}

export const DEFAULT_CASH_STYLE: CashStyle = {
  popup: 'pop',
  showLabel: true,
  color: '#ffd54a',
  sound: 'coin',
  streak: false,
  sparkle: false,
  bumpWallet: true,
}

/** Per `earn()` reason. Unlisted reasons use DEFAULT_CASH_STYLE. */
export const CASH_STYLES: Partial<Record<EarnReason, Partial<CashStyle>>> = {
  stain: { popup: 'pop', sound: 'coin', streak: true, sparkle: true },
  grime: { popup: 'merge', showLabel: false, color: '#b8f5a0', sound: 'tick', bumpWallet: true },
  // The wall-finished chime plays at the same moment; the register lands after it.
  spotless: { popup: 'banner', color: '#7ee787', sound: 'register', soundDelay: 0.32 },
  // Paid on the payday screen, where the HUD is gone: sound only.
  job: { popup: 'none', sound: 'register' },
  speed: { popup: 'none', sound: 'register', soundDelay: 0.2 },
}

const resolved = new Map<string, CashStyle>()

/** The full style for a reason (cached; safe to call per event). */
export function cashStyle(reason: EarnReason): CashStyle {
  let s = resolved.get(reason)
  if (!s) resolved.set(reason, (s = { ...DEFAULT_CASH_STYLE, ...CASH_STYLES[reason] }))
  return s
}

/** Size tier scale for an amount (see CASH_FEEDBACK.sizeTiers). */
export function cashScale(amount: number): number {
  let scale = 1
  for (const t of CASH_FEEDBACK.sizeTiers) if (amount >= t.from) scale = t.scale
  return scale
}
