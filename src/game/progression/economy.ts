/**
 * Every money number in one place. Per-item numbers live with the item
 * (a stain's `pay`, a job's `fee`, an upgrade's `price`); these are the
 * global rules and the two dials that scale everything.
 *
 * To make the game longer: raise `priceScale` (everything costs more) or
 * lower `payScale` (everything pays less), and add jobs and upgrades.
 */
export const ECONOMY = {
  /** Multiplies every payout: stain patches, grime, bonuses, job fees. */
  payScale: 1,
  /** Multiplies every upgrade price. */
  priceScale: 1,
  /** Cash a new save starts with. */
  startingMoney: 0,
  /** Base grime pays this per square meter cleaned. */
  grimePerSquareMeter: 4,
  /** Grime cash is paid out in chunks of at least this many dollars (fewer, bigger popups). */
  grimePayoutStep: 1,
  /** Bonus when a surface is 100% clean. */
  spotlessBonus: 25,
  /** Speed bonus, as a fraction of the job fee, when you beat the job's par time. */
  speedBonus: 0.25,
  /** Replaying a job you already finished pays this fraction of its fee. */
  replayFeeFraction: 1,
}

/** A payout after `payScale`, in whole dollars. */
export function payout(amount: number): number {
  return Math.round(amount * ECONOMY.payScale)
}

/** An upgrade price after `priceScale`, in whole dollars. */
export function priceOf(basePrice: number): number {
  return Math.round(basePrice * ECONOMY.priceScale)
}

export function formatMoney(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`
}
