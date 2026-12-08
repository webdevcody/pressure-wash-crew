/**
 * Stain types, loaded from src/game/stain-types/<nn>-<id>.ts (one file per
 * stain, in file-name order), and the layout that scatters them over a
 * washable surface.
 *
 * Every texel of a surface has one stain type. Each type has a hardness
 * (0..1+) that a nozzle's pressure must beat to clean it at full speed, so
 * different stains reward different tips. The first type is the base layer
 * (grime) that covers everything; the others are drawn on top as patches,
 * and each patch pays out when it's fully cleaned.
 *
 * To add a stain type, add a file to src/game/stain-types/ (see the README
 * there). Jobs list which stain ids they use (src/game/progression/jobs/).
 */
import { StainPainter, type RGB, type StainCanvas, type SurfaceKind } from './stainPainter'

export type { SurfaceKind, StainCanvas } from './stainPainter'

export interface StainDef {
  id: string
  /** Shown in the HUD aim hint and on the job board. */
  name: string
  hardness: number
  /** Hardness once fully soaped. Same as `hardness` when soap doesn't help. */
  soapedHardness: number
  /**
   * Cash for clearing one patch, before ECONOMY.payScale. The base layer
   * pays per square meter instead (ECONOMY.grimePerSquareMeter).
   */
  pay: number
  /** The base layer under every other stain. Exactly one type sets this. */
  base?: boolean
  /** Light dirt: the HUD suggests a wider tip when you hit it with a narrow one. */
  light?: boolean
  /** Scatter this stain's patches on a surface of each kind it appears on. */
  scatter?: Partial<Record<SurfaceKind, (p: StainPainter) => void>>
}

const files = import.meta.glob<{ default: StainDef }>('./stain-types/*.ts', { eager: true })

/** Every stain type; a texel's stain value is an index into this list. */
export const STAINS: StainDef[] = Object.keys(files)
  .sort()
  .map((k) => files[k].default)

if (!STAINS[0]?.base || STAINS.some((s, i) => i > 0 && s.base)) {
  throw new Error('stain-types: the first file (and only that one) must be the base layer (base: true)')
}
if (STAINS.length > 255) throw new Error('stain-types: at most 255 stain types')

/** The base layer's index (always 0). */
export const BASE_STAIN = 0

export const HARDNESS = Float32Array.from(STAINS.map((s) => s.hardness))
export const SOAPED_HARDNESS = Float32Array.from(STAINS.map((s) => s.soapedHardness))

/** Index of a stain id, or -1. */
export function stainIndex(id: string): number {
  return STAINS.findIndex((s) => s.id === id)
}

/**
 * How well a spray of `pressure` cleans a stain of `hardness` (0..1).
 * Full speed at or above the hardness, then drops off fast: 0.1 short is
 * about a sixth of the speed, 0.17 short does nothing.
 */
export function cleaningPower(pressure: number, hardness: number): number {
  if (pressure >= hardness) return 1
  const m = 1 - (hardness - pressure) * 6
  return m <= 0 ? 0 : m * m
}

export interface LayoutOptions {
  /** Stain indices allowed to appear (the base layer always does). Null = all. */
  allowed: ReadonlySet<number> | null
  /** Multiplies how many patches each stain scatters. */
  density: number
}

const painter = new StainPainter()

/**
 * Fill the whole canvas with base grime (tinted by `dirt`), then let every
 * allowed stain type scatter its patches for this surface kind, in registry
 * order. Deterministic for a given `rand`. Returns the number of patches.
 */
export function layoutStains(c: StainCanvas, kind: SurfaceKind, dirt: RGB, rand: () => number, opts: LayoutOptions): number {
  const { w, h, tpm, noise } = c
  painter.begin(c, rand, opts.density)
  painter.type = BASE_STAIN
  const ox = rand() * 200
  const oy = rand() * 200
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const mx = x / tpm + ox
      const my = y / tpm + oy
      let g = 0.5 * noise(mx * 0.8, my * 0.8) + 0.3 * noise(mx * 2.5, my * 2.5) + 0.2 * noise(mx * 7, my * 7)
      g += 0.25 * noise(mx * 6, my * 0.4) // vertical drips
      g = g < 0 ? 0 : g > 1 ? 1 : g
      painter.setBase(y * w + x, dirt, 0.6 + 0.55 * g)
    }
  }

  for (let t = 1; t < STAINS.length; t++) {
    const scatter = STAINS[t].scatter?.[kind]
    if (!scatter || (opts.allowed && !opts.allowed.has(t))) continue
    painter.type = t
    scatter(painter)
  }
  return painter.patches
}
