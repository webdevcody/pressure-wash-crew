import type { Phase } from './store'

/**
 * Where in the world the player is. The yard (job site) and the lot (van and
 * hardware store, between jobs) share the same spot in the city, so only one
 * is shown and solid at a time.
 *
 * - Scene: a place's root group sets `visible={placeOf(phase) === '<place>'}`.
 * - Physics: fixed rigid bodies say where they belong with
 *   `userData={{ place: '<place>' }}`; untagged ones are the yard. The place
 *   gate (src/scene/physics/10-place-gate.tsx) enables only the current
 *   place's bodies.
 *
 * A new place: add it to Place, map phases to it here, tag its bodies.
 */
export type Place = 'yard' | 'lot'

export const DEFAULT_PLACE: Place = 'yard'

export function placeOf(phase: Phase): Place {
  return phase === 'base' ? 'lot' : 'yard'
}

/** The place a rigid body's userData names (untagged bodies are the yard). */
export function bodyPlace(userData: unknown): Place {
  const p = (userData as { place?: Place } | undefined)?.place
  return p ?? DEFAULT_PLACE
}
