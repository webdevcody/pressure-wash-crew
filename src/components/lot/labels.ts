import * as THREE from 'three'

/**
 * All text in the lot (store sign, section signs, price tags, the van's
 * logo, job notes) is drawn into one canvas atlas and shown on quads merged
 * per part, so text costs one texture and a few draw calls however many
 * items the registries hold.
 */
export interface Region {
  x: number
  y: number
  w: number
  h: number
}

const PAD = 4

export class LabelAtlas {
  readonly canvas: HTMLCanvasElement
  readonly ctx: CanvasRenderingContext2D
  readonly texture: THREE.CanvasTexture
  private cx = PAD
  private cy = PAD
  private rowH = 0

  constructor(
    readonly width = 2048,
    readonly height = 2048,
  ) {
    this.canvas = document.createElement('canvas')
    this.canvas.width = width
    this.canvas.height = height
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 8
  }

  /** Reserve a w x h pixel area (shelf packing, left to right, top to bottom). */
  alloc(w: number, h: number): Region {
    if (this.cx + w + PAD > this.width) {
      this.cx = PAD
      this.cy += this.rowH + PAD
      this.rowH = 0
    }
    if (this.cy + h + PAD > this.height) {
      console.warn('lot label atlas is full; text will overlap')
      this.cy = PAD
    }
    const r = { x: this.cx, y: this.cy, w, h }
    this.cx += w + PAD
    this.rowH = Math.max(this.rowH, h)
    return r
  }

  /** Draw into a region (origin at its top-left), then mark the texture for upload. */
  draw(r: Region, fn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
    const c = this.ctx
    c.save()
    c.beginPath()
    c.rect(r.x, r.y, r.w, r.h)
    c.clip()
    c.translate(r.x, r.y)
    c.clearRect(0, 0, r.w, r.h)
    fn(c, r.w, r.h)
    c.restore()
    this.texture.needsUpdate = true
  }

  dispose() {
    this.texture.dispose()
  }
}

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

/** Fill text at the largest size up to `size` that fits `maxW`. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  weight = 800,
  align: CanvasTextAlign = 'center',
) {
  let s = size
  ctx.font = `${weight} ${s}px ${FONT}`
  while (s > 8 && ctx.measureText(text).width > maxW) {
    s -= 2
    ctx.font = `${weight} ${s}px ${FONT}`
  }
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * Collects textured quads (one per label) into one geometry. A quad faces
 * `rotY` (0 = +z) and shows a region of the atlas.
 */
export class QuadBatch {
  private pos: number[] = []
  private nrm: number[] = []
  private uv: number[] = []

  constructor(private atlas: LabelAtlas) {}

  quad(cx: number, cy: number, cz: number, rotY: number, w: number, h: number, r: Region) {
    const fx = Math.sin(rotY)
    const fz = Math.cos(rotY)
    const rx = Math.cos(rotY) * (w / 2)
    const rz = -Math.sin(rotY) * (w / 2)
    const hy = h / 2
    const W = this.atlas.width
    const H = this.atlas.height
    const u0 = r.x / W
    const u1 = (r.x + r.w) / W
    const v0 = 1 - (r.y + r.h) / H
    const v1 = 1 - r.y / H
    // bottom-left, bottom-right, top-right, top-left
    const P = [
      [cx - rx, cy - hy, cz - rz, u0, v0],
      [cx + rx, cy - hy, cz + rz, u1, v0],
      [cx + rx, cy + hy, cz + rz, u1, v1],
      [cx - rx, cy + hy, cz - rz, u0, v1],
    ]
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const p = P[k]
      this.pos.push(p[0], p[1], p[2])
      this.nrm.push(fx, 0, fz)
      this.uv.push(p[3], p[4])
    }
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.computeBoundingSphere()
    return g
  }
}
