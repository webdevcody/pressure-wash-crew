import { NOZZLES } from '../nozzles'
import { runtime } from '../runtime'
import { STAINS, cleaningPower, stainIndex } from '../stains'
import type { JobDef } from './jobs'
import { DEFAULT_MODIFIERS, type Modifiers } from './modifiers'
import { useProgress } from './progress'
import { UPGRADES, type UpgradeDef } from './upgrades'

/**
 * What the player's owned gear adds up to: which nozzles are on the gun and
 * the combined modifiers. Kept current in `runtime.modifiers` and
 * `runtime.ownedNozzles` for per-frame code.
 */

/** Indices into NOZZLES the player can use, in NOZZLES order. */
export function ownedNozzles(owned: readonly string[] = useProgress.getState().owned): number[] {
  const unlocked = new Set<string>()
  for (const u of ownedUpgrades(owned)) for (const id of u.effects.unlockNozzles ?? []) unlocked.add(id)
  const out: number[] = []
  NOZZLES.forEach((n, i) => {
    if (n.starter || unlocked.has(n.id)) out.push(i)
  })
  return out
}

/** All owned upgrades' multipliers, combined. */
export function gearModifiers(owned: readonly string[] = useProgress.getState().owned): Modifiers {
  const m: Modifiers = { ...DEFAULT_MODIFIERS }
  for (const u of ownedUpgrades(owned)) {
    const mul = u.effects.multiply
    if (!mul) continue
    for (const k of Object.keys(mul) as (keyof Modifiers)[]) m[k] *= mul[k] ?? 1
  }
  return m
}

/** Owned upgrades that are in effect (an owned upgrade's `replaces` target is left out). */
export function ownedUpgrades(owned: readonly string[] = useProgress.getState().owned): UpgradeDef[] {
  const replaced = new Set(UPGRADES.filter((u) => owned.includes(u.id) && u.replaces).map((u) => u.replaces))
  return UPGRADES.filter((u) => owned.includes(u.id) && !replaced.has(u.id))
}

/** A tip counts as able to clean a stain at this cleaning power or more (same bar as the HUD hint). */
const CAN_CLEAN = 0.5

/**
 * Can this kit clean stain type `t`? Either a tip beats its hardness, or the
 * soap tip loosens it enough for a tip to rinse it.
 */
export function canCleanStain(t: number, nozzles: readonly number[], mods: Modifiers): boolean {
  const s = STAINS[t]
  const hasSoap = nozzles.some((i) => NOZZLES[i].soap)
  const hardness = hasSoap ? Math.min(s.hardness, s.soapedHardness) : s.hardness
  return nozzles.some((i) => !NOZZLES[i].soap && cleaningPower(NOZZLES[i].pressure * mods.pressure, hardness) >= CAN_CLEAN)
}

/** Stain indices a job scatters (always including the base layer). */
export function jobStains(job: JobDef): number[] {
  if (job.stains === 'all') return STAINS.map((_, i) => i)
  const out = [0]
  for (const id of job.stains) {
    const i = stainIndex(id)
    if (i < 0) console.warn(`job "${job.id}": unknown stain "${id}"`)
    else if (!out.includes(i)) out.push(i)
  }
  return out
}

export interface GearCheck {
  ok: boolean
  /** Stain indices the current kit can't clean. */
  missing: number[]
  /** Upgrades not yet owned that would each fix at least one missing stain. */
  suggestions: UpgradeDef[]
}

/** Whether the owned gear can clean everything on a job, and what to buy if not. */
export function gearCheck(job: JobDef, owned: readonly string[] = useProgress.getState().owned): GearCheck {
  const nozzles = ownedNozzles(owned)
  const mods = gearModifiers(owned)
  const missing = jobStains(job).filter((t) => !canCleanStain(t, nozzles, mods))
  if (missing.length === 0) return { ok: true, missing, suggestions: [] }
  const suggestions = UPGRADES.filter((u) => {
    if (owned.includes(u.id)) return false
    const withIt = [...owned, ...(u.requires ?? []), u.id]
    const n = ownedNozzles(withIt)
    const m = gearModifiers(withIt)
    return missing.some((t) => canCleanStain(t, n, m))
  })
  return { ok: false, missing, suggestions }
}

/** Refresh runtime.modifiers / runtime.ownedNozzles from the save. Called on every ownership change. */
function syncRuntime(owned: readonly string[]) {
  Object.assign(runtime.modifiers, gearModifiers(owned))
  runtime.ownedNozzles = ownedNozzles(owned)
}

syncRuntime(useProgress.getState().owned)
useProgress.subscribe((s, prev) => {
  if (s.owned !== prev.owned) syncRuntime(s.owned)
})
