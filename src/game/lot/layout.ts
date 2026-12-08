import { NOZZLES } from '../nozzles'
import { SECTIONS, type SectionDef } from '../progression/sections'
import { UPGRADES, upgradesIn, type UpgradeDef } from '../progression/upgrades'

/**
 * The lot between jobs: the work van parked in front of the hardware store,
 * on the same city block as the yard (see game/places.ts). All positions are
 * world meters; +z points at the street, the store is at the back (-z).
 *
 * Everything the store and van show comes from the registries (SECTIONS,
 * UPGRADES, NOZZLES), so new content gets a spot here without edits.
 */
export const LOT = {
  /** Half-size of the lot (matches the yard and the hole in the city ground). */
  half: 15.2,
  spawn: { pos: [1.5, 1, 12] as [number, number, number], lookAt: [-4.2, 1.3, 3.5] as [number, number, number] },
  store: {
    x0: -11,
    x1: 11,
    z0: -14.6,
    z1: -4.6,
    height: 4.4,
    wall: 0.3,
    doorX: 0,
    doorWidth: 3.2,
    doorHeight: 3,
  },
  /** Van center on the ground; its rear doors face +z. */
  van: { x: -6.6, z: 3.2 },
  /** Job board post. */
  board: { x: -3.2, z: 7.0 },
  /** How far away the player can look at a store item or van slot to inspect it. */
  lookRange: 4.5,
}

/** Shelf units: board heights (first filled first), depth, height, and room per item. */
export const SHELF = {
  levels: [0.95, 1.75, 0.2],
  depth: 0.72,
  height: 2.6,
  /** Room along the shelf per item. */
  slot: 1.35,
  /** Display models are built ~0.8 x 0.5 x 0.45 m and shown this much bigger. */
  itemScale: 1.45,
  /** The look-at box around an item. */
  itemSize: [1.15, 0.75, 0.66] as const,
}
/** Sections per row of shelving; more sections add a freestanding row in front. */
const SECTIONS_PER_ROW = 5

export interface StoreItemSlot {
  upgrade: UpgradeDef
  /** Bottom center of the item on its shelf board. */
  x: number
  y: number
  z: number
}

export interface StoreBay {
  section: SectionDef
  /** Shelf unit extent along x, and its center depth. Items face +z. */
  x0: number
  x1: number
  z: number
  items: StoreItemSlot[]
}

/** One shelf unit per store section, left to right in file order, with its items placed on the boards. */
export function storeBays(sections: SectionDef[] = SECTIONS, itemsOf: (id: string) => UpgradeDef[] = upgradesIn): StoreBay[] {
  const s = LOT.store
  const ix0 = s.x0 + s.wall + 0.35
  const ix1 = s.x1 - s.wall - 0.35
  const rows = Math.max(1, Math.ceil(sections.length / SECTIONS_PER_ROW))
  const bays: StoreBay[] = []
  for (let row = 0; row < rows; row++) {
    const inRow = sections.slice(row * SECTIONS_PER_ROW, (row + 1) * SECTIONS_PER_ROW)
    const bayW = (ix1 - ix0) / inRow.length
    // Row 0 against the back wall, later rows freestanding toward the door.
    const z = s.z0 + s.wall + SHELF.depth / 2 + row * 3.6
    inRow.forEach((section, i) => {
      const x0 = ix0 + i * bayW + 0.2
      const x1 = ix0 + (i + 1) * bayW - 0.2
      const cols = Math.max(1, Math.floor((x1 - x0) / SHELF.slot))
      const items: StoreItemSlot[] = []
      const list = itemsOf(section.id)
      const capacity = cols * SHELF.levels.length
      if (list.length > capacity) console.warn(`store section "${section.id}": ${list.length} items, room for ${capacity}`)
      for (let level = 0; level < SHELF.levels.length; level++) {
        const onLevel = list.slice(level * cols, (level + 1) * cols)
        const cx = (x0 + x1) / 2
        onLevel.forEach((upgrade, k) => {
          items.push({ upgrade, x: cx + (k - (onLevel.length - 1) / 2) * SHELF.slot, y: SHELF.levels[level], z: z + 0.04 })
        })
      }
      bays.push({ section, x0, x1, z, items })
    })
  }
  return bays
}

// ---------------------------------------------------------------------------
// The van

/** Something with a spot in the van: a nozzle tip, or an upgrade (a chain of tiers shares one spot). */
export type VanEntry = { id: string; kind: 'nozzle'; nozzle: number } | { id: string; kind: 'upgrade'; chain: UpgradeDef[] }

/** Upgrades that only add nozzle tips show as their tip on the pegboard, not as a separate item. */
export function isTipOnly(u: UpgradeDef): boolean {
  return !!u.effects.unlockNozzles?.length && !u.effects.multiply
}

/** Every nozzle tip, then every upgrade chain (an upgrade and the tiers that replace it), in registry order. */
export function vanEntries(): VanEntry[] {
  const out: VanEntry[] = NOZZLES.map((_, i) => ({ id: `nozzle:${NOZZLES[i].id}`, kind: 'nozzle' as const, nozzle: i }))
  const byId = new Map(UPGRADES.map((u) => [u.id, u]))
  const rootOf = (u: UpgradeDef): UpgradeDef => {
    let r = u
    for (let guard = 0; r.replaces && byId.has(r.replaces) && guard < 32; guard++) r = byId.get(r.replaces)!
    return r
  }
  const chains = new Map<string, UpgradeDef[]>()
  for (const u of UPGRADES) {
    if (isTipOnly(u)) continue
    const root = rootOf(u).id
    if (!chains.has(root)) chains.set(root, [])
    chains.get(root)!.push(u)
  }
  for (const [root, chain] of chains) out.push({ id: `upgrade:${root}`, kind: 'upgrade', chain })
  return out
}

/** The tier of a chain the player has in the van (the last owned one), if any. */
export function ownedTier(chain: UpgradeDef[], owned: readonly string[]): UpgradeDef | null {
  for (let i = chain.length - 1; i >= 0; i--) if (owned.includes(chain[i].id)) return chain[i]
  return null
}

/** The van's cargo interior in van-local meters (rear opening at +z). */
export const CARGO = { halfWidth: 1.0, floor: 0.62, roof: 2.42, front: -1.15, rear: 2.7 }

export interface VanSlot {
  /** Van-local bottom center. */
  x: number
  y: number
  z: number
  /** Facing (rotation about y): 0 = toward the rear doors. */
  rotY: number
  /** Pegboard hooks hold tips; shelves hold everything. */
  pegboard: boolean
}

/** Pegboard hooks on the bulkhead, then shelf spots from the doors inward. */
export function vanSlots(): VanSlot[] {
  const out: VanSlot[] = []
  for (const y of [1.8, 1.3]) for (const x of [-0.55, 0, 0.55]) out.push({ x, y, z: CARGO.front + 0.06, rotY: 0, pegboard: true })
  for (const z of [1.95, 1.05, 0.15])
    for (const y of [1.2, CARGO.floor, 1.78])
      for (const side of [-1, 1]) out.push({ x: side * 0.72, y, z, rotY: (-side * Math.PI) / 2, pegboard: false })
  return out
}

/** Which slot each van entry gets: tips on the pegboard first (overflowing onto shelves), gear on the shelves. */
export function assignVanSlots(entries: VanEntry[], slots: VanSlot[] = vanSlots()): { entry: VanEntry; slot: VanSlot }[] {
  const free = [...slots]
  const take = (peg: boolean) => {
    let i = free.findIndex((s) => s.pegboard === peg)
    if (i < 0) i = free.findIndex((s) => !s.pegboard)
    return i < 0 ? null : free.splice(i, 1)[0]
  }
  const out: { entry: VanEntry; slot: VanSlot }[] = []
  for (const entry of entries) {
    const slot = take(entry.kind === 'nozzle')
    if (!slot) {
      console.warn(`van: no room for "${entry.id}" (add slots in game/lot/layout.ts)`)
      continue
    }
    out.push({ entry, slot })
  }
  return out
}
