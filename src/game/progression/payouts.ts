import { runtime } from '../runtime'
import { STAINS } from '../stains'
import { TEXELS_PER_METER, type WashSurface } from '../washSurface'
import { onSurfaceCleaned } from '../surfaceEvents'
import { ECONOMY, payout } from './economy'
import { earn } from './earnings'

/**
 * Turns cleaning into cash, once per frame while a job is running:
 * - each stain patch pays its stain type's `pay` the moment it's cleared;
 * - base grime pays ECONOMY.grimePerSquareMeter, paid out in whole dollars;
 * - a surface hitting 100% pays ECONOMY.spotlessBonus.
 * The job fee and speed bonus are paid by the store's finishRun.
 */

const TEXEL_AREA = 1 / (TEXELS_PER_METER * TEXELS_PER_METER)
let grimeOwed = 0

function payPatch(surface: WashSurface, patch: number) {
  const t = surface.patchType[patch]
  const stain = STAINS[t]
  earn({ reason: 'stain', amount: stain.pay, label: stain.name, surface, patch, stain: t })
}

/** Call once per frame while playing. Allocation-free unless something pays. */
export function drainPayouts() {
  const surfaces = runtime.surfaces
  let texels = 0
  for (let i = 0; i < surfaces.length; i++) {
    surfaces[i].takeClearedPatches(payPatch)
    texels += surfaces[i].takeBaseCleaned()
  }
  if (texels === 0) return
  grimeOwed += texels * TEXEL_AREA * ECONOMY.grimePerSquareMeter * ECONOMY.payScale
  const step = Math.max(1, ECONOMY.grimePayoutStep)
  if (grimeOwed >= step) {
    const whole = Math.floor(grimeOwed)
    grimeOwed -= whole
    earn({ reason: 'grime', amount: whole, scaled: true, label: 'Grime' })
  }
}

/** Forget partial grime cash (new job). */
export function resetPayouts() {
  grimeOwed = 0
  for (const s of runtime.surfaces) {
    s.takeClearedPatches(() => {})
    s.takeBaseCleaned()
  }
}

/** Pay the spotless bonus when a surface is finished. Returns an unsubscribe. */
export function installSpotlessBonus(): () => void {
  return onSurfaceCleaned((s) => {
    earn({ reason: 'spotless', amount: ECONOMY.spotlessBonus, label: `${s.def.name} spotless`, surface: s })
  })
}

export { payout }
