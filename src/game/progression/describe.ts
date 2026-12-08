import { NOZZLES } from '../nozzles'
import { MODIFIER_LABELS, type Modifiers } from './modifiers'
import type { UpgradeDef } from './upgrades'

/** "+20% pressure, +25% cleaning speed" / "Adds the 15° Line tip". */
export function describeEffects(u: UpgradeDef): string {
  const parts: string[] = []
  for (const id of u.effects.unlockNozzles ?? []) {
    const n = NOZZLES.find((x) => x.id === id)
    if (n) parts.push(n.soap ? `Adds the ${n.name.toLowerCase()} tip` : `Adds the ${n.label} ${n.name} tip`)
  }
  const mul = u.effects.multiply ?? {}
  for (const k of Object.keys(mul) as (keyof Modifiers)[]) {
    const pct = Math.round(((mul[k] ?? 1) - 1) * 100)
    if (pct !== 0) parts.push(`${pct > 0 ? '+' : ''}${pct}% ${MODIFIER_LABELS[k]}`)
  }
  return parts.join(', ')
}
