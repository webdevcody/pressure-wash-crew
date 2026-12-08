import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { CityBuilder } from '../city/builder'
import { useGame } from '../../game/store'
import { useProgress } from '../../game/progression/progress'
import { LabelAtlas } from './labels'

/** Shared by every part of the lot: one vertex-colored material, one label atlas and its material. */
let shared: { solid: THREE.MeshLambertMaterial; inside: THREE.MeshLambertMaterial; atlas: LabelAtlas; labels: THREE.MeshLambertMaterial } | null = null

export function lotAssets() {
  if (!shared) {
    const atlas = new LabelAtlas(2048, 2048)
    shared = {
      solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
      // Interiors (store, van cargo) skip shadows and get a little fill light, like they're lit inside.
      inside: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#2a2925' }),
      atlas,
      labels: new THREE.MeshLambertMaterial({ map: atlas.texture }),
    }
  }
  return shared
}

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1)
const boxM = new THREE.Matrix4()

/** Axis-aligned box from corner to corner, all six faces (ceilings and roofs are seen from below). */
export function bx(b: CityBuilder, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: string) {
  boxM.makeScale(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  b.mesh(UNIT_BOX, boxM, color)
}

export function box3(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  return new THREE.Box3(new THREE.Vector3(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), new THREE.Vector3(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)))
}

/**
 * Run `fn` now and whenever the career (money, owned gear, finished jobs)
 * changes while the player is at the lot. Changes during a job (cash comes in
 * every stain) are batched into one call on the way back.
 */
export function useCareerEffect(fn: () => void) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    let dirty = false
    ref.current()
    const unP = useProgress.subscribe(() => {
      if (useGame.getState().phase === 'base') ref.current()
      else dirty = true
    })
    const unG = useGame.subscribe((s, prev) => {
      if (s.phase === 'base' && prev.phase !== 'base' && dirty) {
        dirty = false
        ref.current()
      }
    })
    return () => {
      unP()
      unG()
    }
  }, [])
}
