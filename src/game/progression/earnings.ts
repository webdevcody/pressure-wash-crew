import type { WashSurface } from '../washSurface'
import { payout } from './economy'
import { useProgress } from './progress'

/**
 * Every bit of cash goes through `earn()`: it adds the money and tells
 * `onEarn` listeners, which is how popups, sounds and the wallet react
 * without touching the washer. Add a new way to earn by calling `earn()`.
 */

/** Built-in reasons; any other string works too (shown under "Other" on the payday screen). */
export type EarnReason = 'stain' | 'grime' | 'spotless' | 'job' | 'speed' | (string & {})

export interface EarnEvent {
  reason: EarnReason
  /** Dollars, after ECONOMY.payScale. */
  amount: number
  /** Short popup text, e.g. "Oil stain". */
  label: string
  /** Where it came from, when it's on a surface (for world-space effects). */
  surface?: WashSurface
  /** Patch id on that surface (stain payouts). */
  patch?: number
  /** Stain type index (stain payouts). */
  stain?: number
}

type Listener = (e: EarnEvent) => void
const listeners = new Set<Listener>()

/** Subscribe to every payout. Returns an unsubscribe. */
export function onEarn(fn: Listener): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/**
 * Pay the player. `amount` is before payScale (pass `scaled: true` if it
 * already went through `payout()`). Returns the dollars paid.
 */
export function earn(e: Omit<EarnEvent, 'amount'> & { amount: number; scaled?: boolean }): number {
  const amount = e.scaled ? Math.round(e.amount) : payout(e.amount)
  if (amount <= 0) return 0
  useProgress.getState().addMoney(amount)
  const event: EarnEvent = { reason: e.reason, amount, label: e.label, surface: e.surface, patch: e.patch, stain: e.stain }
  for (const fn of listeners) fn(event)
  return amount
}

/** Payday screen line for each reason, in display order. Unlisted reasons show under their own name. */
export const EARN_REASON_LABELS: Record<string, string> = {
  stain: 'Stains cleared',
  grime: 'Grime washed off',
  spotless: 'Spotless surfaces',
  job: 'Job fee',
  speed: 'Speed bonus',
}
