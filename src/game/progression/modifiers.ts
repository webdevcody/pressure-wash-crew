/**
 * What upgrades change. Each modifier is a multiplier, 1 by default; owned
 * upgrades multiply theirs together. To add a new kind of upgrade effect,
 * add a key here with its default, then read `runtime.modifiers.<key>` (or
 * `gearModifiers()`) where it applies.
 */
export interface Modifiers {
  /** Spray pressure (beats harder stains). */
  pressure: number
  /** Dirt removed per second. */
  rate: number
  /** How far the spray reaches. */
  reach: number
  /** Walk and run speed. */
  moveSpeed: number
  /** How fast soap goes on. */
  soapRate: number
}

export const DEFAULT_MODIFIERS: Readonly<Modifiers> = {
  pressure: 1,
  rate: 1,
  reach: 1,
  moveSpeed: 1,
  soapRate: 1,
}

/** Human-readable effect names for the store and van. */
export const MODIFIER_LABELS: Record<keyof Modifiers, string> = {
  pressure: 'pressure',
  rate: 'cleaning speed',
  reach: 'reach',
  moveSpeed: 'move speed',
  soapRate: 'soap speed',
}
