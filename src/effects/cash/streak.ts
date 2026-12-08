import type { EarnEvent } from '../../game/progression/earnings'
import { CASH_FEEDBACK, cashStyle } from './config'

/**
 * Stains cleared in quick succession build a streak; popups and coin sounds
 * read it to grow and climb in pitch. Feedback only: a streak pays nothing
 * extra. Several listeners ask about the same event, so the answer is cached
 * per event and the order they subscribe in doesn't matter.
 */

let lastEvent: EarnEvent | null = null
let count = 0
let lastAt = -Infinity

/** Streak length including this event (0 for reasons that don't streak). */
export function streakOf(e: EarnEvent): number {
  if (e === lastEvent) return cashStyle(e.reason).streak ? count : 0
  lastEvent = e
  if (!cashStyle(e.reason).streak) return 0
  const now = performance.now() / 1000
  count = now - lastAt <= CASH_FEEDBACK.streak.window ? count + 1 : 1
  lastAt = now
  return count
}
