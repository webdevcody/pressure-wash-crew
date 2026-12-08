import * as THREE from 'three'
import type { RapierRigidBody } from '@react-three/rapier'
import type { WashSurface } from './washSurface'
import { DEFAULT_MODIFIERS, type Modifiers } from './progression/modifiers'

/**
 * Mutable, per-frame game data that should not trigger React renders.
 * Components write here; useFrame loops read from here.
 */
export const runtime = {
  surfaces: [] as WashSurface[],
  /** Everything the spray can hit (washables + blockers, so walls occlude). */
  raycastTargets: [] as THREE.Object3D[],
  look: { yaw: 0, pitch: 0 },
  keys: new Set<string>(),
  /** The player's physics body, once mounted. */
  player: null as RapierRigidBody | null,
  /** World position of the gun's nozzle tip, updated every frame before the spray runs. */
  nozzleWorld: new THREE.Vector3(),
  /** The nozzle tip mesh on the gun (own material, so its color can follow the nozzle). */
  nozzleTip: null as THREE.Mesh | null,
  /** True while the player is standing on something (ground probe hit this frame). */
  grounded: false,
  /** Increments each time a jump actually starts. */
  jumpCount: 0,
  /** Owned upgrades' combined multipliers (kept current by progression/gear.ts). */
  modifiers: { ...DEFAULT_MODIFIERS } as Modifiers,
  /** Indices into NOZZLES the player owns, in order (kept current by progression/gear.ts). */
  ownedNozzles: [] as number[],
}

export function totalRemaining(): number {
  let total = 0
  let clean = 0
  for (const s of runtime.surfaces) {
    total += s.total
    clean += s.cleanCount
  }
  return total === 0 ? 1 : 1 - clean / total
}
