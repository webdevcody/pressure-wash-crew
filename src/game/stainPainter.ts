/**
 * Drawing helpers that stain-type files (src/game/stain-types/) use to
 * scatter their patches over a surface's dirt mask. Every shape call is one
 * "patch": it gets its own patch id, so the game can tell when that patch is
 * fully cleaned and pay for it (see WashSurface and progression/payouts.ts).
 */

export type SurfaceKind = 'wall' | 'ground' | 'fence'

export type RGB = [number, number, number]

/** What the layout writes into. Coordinates are texels; `tpm` is texels per meter. */
export interface StainCanvas {
  w: number
  h: number
  tpm: number
  /** Stain type per texel (index into STAINS). */
  stain: Uint8Array
  /** Patch id per texel; 0 = base layer (no patch). */
  patch: Uint16Array
  /** Stain color per texel, RGB 0..255. */
  rgb: Uint8Array
  /** Smooth value noise in 0..1. */
  noise: (x: number, y: number) => number
}

/** Most patches one surface can hold; extra shapes join the last patch. */
export const MAX_PATCHES = 1024

/**
 * Passed to a stain type's `scatter` function. Sizes and positions are in
 * meters from the surface's bottom-left; `W` x `H` is the surface size.
 */
export class StainPainter {
  /** Surface size in meters. */
  W = 0
  H = 0
  /** Stain type being drawn (set by the layout before each scatter call). */
  type = 0
  /** Multiplies how many patches `count()` returns (the job's stain density). */
  density = 1
  /** Number of patch ids handed out so far (ids are 1..patches). */
  patches = 0
  private patchId = 0
  private c!: StainCanvas
  private rand: () => number = Math.random

  /** Point the painter at a canvas for one layout. */
  begin(c: StainCanvas, rand: () => number, density: number) {
    this.c = c
    this.rand = rand
    this.density = density
    this.W = c.w / c.tpm
    this.H = c.h / c.tpm
    this.patches = 0
  }

  /** Uniform random number in [a, b). */
  between(a: number, b: number) {
    return a + this.rand() * (b - a)
  }

  /** Random 0..1 (seeded per run). */
  random() {
    return this.rand()
  }

  /** Random pick from a list. */
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rand() * list.length)]
  }

  /** How many patches to place: min..max, scaled by the job's density. */
  count(min: number, max: number) {
    const n = min + Math.floor(this.rand() * (max - min + 1))
    return Math.round(n * this.density)
  }

  /** Start a new patch: everything drawn until the next call pays out together. */
  newPatch() {
    if (this.patches < MAX_PATCHES - 1) this.patches++
    this.patchId = this.patches
  }

  /** Irregular round patch (mildew, oil). Darker toward the middle. */
  blob(cxm: number, cym: number, radiusM: number, rgb: RGB, warp: number) {
    this.newPatch()
    const { w, h, tpm, noise } = this.c
    const cx = cxm * tpm
    const cy = cym * tpm
    const r = radiusM * tpm
    const nx = this.rand() * 200
    const ny = this.rand() * 200
    const ext = r * (1 + warp)
    const x0 = Math.max(0, Math.floor(cx - ext))
    const x1 = Math.min(w - 1, Math.ceil(cx + ext))
    const y0 = Math.max(0, Math.floor(cy - ext))
    const y1 = Math.min(h - 1, Math.ceil(cy + ext))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx
        const dy = y + 0.5 - cy
        const n = noise((x / tpm) * 3 + nx, (y / tpm) * 3 + ny)
        const d = Math.sqrt(dx * dx + dy * dy) / r + warp * (n - 0.5)
        if (d >= 1) continue
        this.set(y * w + x, rgb, 0.7 + 0.35 * d + 0.2 * (noise((x / tpm) * 9 + nx, (y / tpm) * 9 + ny) - 0.5))
      }
    }
  }

  /**
   * A line of stain from (xm, ym) heading up (dirY 1) or down (dirY -1) for
   * `lengthM` meters. `bend` curves it sideways (meters at the end); `taper`
   * thins it out toward the end like a drip.
   */
  streak(xm: number, ym: number, bend: number, dirY: number, lengthM: number, widthM: number, taper: boolean, rgb: RGB) {
    this.newPatch()
    const { tpm } = this.c
    const steps = Math.max(2, Math.ceil(lengthM * tpm * 2))
    const phase = this.rand() * 6.28
    const freq = 2 + this.rand() * 3
    const wobble = 0.015 + this.rand() * 0.02
    for (let s = 0; s <= steps; s++) {
      const t = s / steps
      const along = t * lengthM
      const side = bend * t * t + Math.sin(phase + along * freq) * wobble
      const half = (widthM / 2) * (taper ? 1 - 0.6 * t : 1)
      this.disc((xm + side) * tpm, (ym + along * dirY) * tpm, half * tpm, rgb, 0.85 + 0.25 * t)
    }
  }

  /** A main spot with smaller drops flung around it (paint, tar, gum). */
  splatter(cxm: number, cym: number, radiusM: number, rgb: RGB) {
    this.newPatch()
    const { tpm } = this.c
    this.disc(cxm * tpm, cym * tpm, radiusM * tpm, rgb, 1)
    for (let i = 5 + Math.floor(this.rand() * 5); i > 0; i--) {
      const a = this.rand() * Math.PI * 2
      const d = radiusM + this.rand() * 0.35
      this.disc((cxm + Math.cos(a) * d) * tpm, (cym + Math.sin(a) * d) * tpm, (0.025 + this.rand() * 0.05) * tpm, rgb, 1)
    }
  }

  /** Filled circle in texel units, part of the current patch. */
  disc(cx: number, cy: number, r: number, rgb: RGB, shade: number) {
    const { w, h } = this.c
    const rr = Math.max(0.7, r)
    const x0 = Math.max(0, Math.floor(cx - rr))
    const x1 = Math.min(w - 1, Math.ceil(cx + rr))
    const y0 = Math.max(0, Math.floor(cy - rr))
    const y1 = Math.min(h - 1, Math.ceil(cy + rr))
    const r2 = rr * rr
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx
        if (dx * dx + dy * dy > r2) continue
        this.set(y * w + x, rgb, shade)
      }
    }
  }

  /** Paint one texel with the current stain type and patch. */
  set(i: number, rgb: RGB, shade: number) {
    const c = this.c
    c.stain[i] = this.type
    c.patch[i] = this.patchId
    const o = i * 3
    c.rgb[o] = clamp255(rgb[0] * shade)
    c.rgb[o + 1] = clamp255(rgb[1] * shade)
    c.rgb[o + 2] = clamp255(rgb[2] * shade)
  }

  /** Paint one texel as base layer (no patch). */
  setBase(i: number, rgb: RGB, shade: number) {
    this.patchId = 0
    this.set(i, rgb, shade)
  }
}

export function hex(s: string): RGB {
  const n = parseInt(s.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function clamp255(v: number) {
  return v < 0 ? 0 : v > 255 ? 255 : v
}
