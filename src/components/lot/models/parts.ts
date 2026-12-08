import * as THREE from 'three'
import type { CityBuilder } from '../../city/builder'

/**
 * Building blocks for display models. Models are built once into merged,
 * vertex-colored geometry (CityBuilder), in item-local meters: the item
 * stands on y = 0, centered on x/z, facing +z, inside about 0.8 x 0.5 x 0.45.
 */
const BOX = new THREE.BoxGeometry(1, 1, 1)
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14)
const HEX = new THREE.CylinderGeometry(0.5, 0.5, 1, 6)
const m = new THREE.Matrix4()
const local = new THREE.Matrix4()
const q = new THREE.Quaternion()
const e = new THREE.Euler()
const p = new THREE.Vector3()
const s = new THREE.Vector3()

function add(b: CityBuilder, at: THREE.Matrix4, geo: THREE.BufferGeometry, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: string, rx = 0, ry = 0, rz = 0) {
  local.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz))
  b.mesh(geo, m.multiplyMatrices(at, local), color)
}

/** Box centered on (x, y, z). */
export function box(b: CityBuilder, at: THREE.Matrix4, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: string, rx = 0, ry = 0, rz = 0) {
  add(b, at, BOX, x, y, z, sx, sy, sz, color, rx, ry, rz)
}

/** Cylinder centered on (x, y, z), `d` across, `len` long along `axis`. */
export function cyl(b: CityBuilder, at: THREE.Matrix4, x: number, y: number, z: number, d: number, len: number, color: string, axis: 'x' | 'y' | 'z' = 'y', hex = false) {
  const rx = axis === 'z' ? Math.PI / 2 : 0
  const rz = axis === 'x' ? Math.PI / 2 : 0
  add(b, at, hex ? HEX : CYL, x, y, z, d, len, d, color, rx, 0, rz)
}

/** A pressure washer tip: brass-ish body with the real color-coded cap. `k` scales it. */
export function nozzleTip(b: CityBuilder, at: THREE.Matrix4, x: number, y: number, z: number, color: string, k = 1) {
  cyl(b, at, x, y, z, 0.07 * k, 0.1 * k, '#b0a68f', 'y', true)
  cyl(b, at, x, y + 0.085 * k, z, 0.09 * k, 0.07 * k, color, 'y', true)
  cyl(b, at, x, y - 0.075 * k, z, 0.045 * k, 0.05 * k, '#8d8778')
}
