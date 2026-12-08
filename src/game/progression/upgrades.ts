import type { Modifiers } from './modifiers'
import { loadRegistry } from './registry'
import { SECTIONS } from './sections'

export interface UpgradeEffects {
  /** Multipliers applied while owned (see modifiers.ts). */
  multiply?: Partial<Modifiers>
  /** Nozzle ids (src/game/nozzles.ts) this upgrade adds to the gun. */
  unlockNozzles?: string[]
}

/** Something you can buy in the hardware store. */
export interface UpgradeDef {
  id: string
  name: string
  /** Store section id (src/game/progression/sections/). */
  section: string
  /** One line for the store tag. */
  blurb: string
  /** Base price in dollars, before ECONOMY.priceScale. */
  price: number
  /** Upgrade ids that must be owned first (e.g. the previous pump tier). */
  requires?: string[]
  /**
   * An upgrade this one replaces (the previous pump tier): once both are
   * owned, only this one's effects count and the van shows only this one.
   */
  replaces?: string
  effects: UpgradeEffects
}

/** Every upgrade, from src/game/progression/upgrades/<nn>-<id>.ts, in file-name order. */
export const UPGRADES: UpgradeDef[] = loadRegistry(
  'upgrades',
  import.meta.glob<{ default: UpgradeDef }>('./upgrades/*.ts', { eager: true }),
)

for (const u of UPGRADES) {
  if (!SECTIONS.some((s) => s.id === u.section)) console.warn(`upgrade "${u.id}": unknown section "${u.section}"`)
}

/** Upgrades in a store section, in file-name order. */
export function upgradesIn(sectionId: string): UpgradeDef[] {
  return UPGRADES.filter((u) => u.section === sectionId)
}
