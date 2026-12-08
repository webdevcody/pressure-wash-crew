import * as THREE from 'three'
import { create } from 'zustand'

/**
 * Things in the lot the player can look at and use: store items, van slots,
 * the job board. Each one registers a world box, a card (shown while looked
 * at) and an optional `use` (the E key). Boxes without a card are solid:
 * they block the look ray (van walls, so you can't inspect gear through them).
 */
export type CardTone = 'ok' | 'warn' | 'muted' | 'owned'

export interface LookCard {
  title: string
  /** Small line above the title (e.g. the store section). */
  kicker?: string
  /** Accent color for the kicker. */
  color?: string
  lines: string[]
  status?: { text: string; tone: CardTone }
  /** Key prompt, e.g. "Buy for $250". Shown with an E key cap when the thing has `use`. */
  action?: string
}

export interface Interactable {
  id: string
  box: THREE.Box3
  /** Max distance from the eye. */
  range: number
  card?: () => LookCard
  use?: () => void
}

const items: Interactable[] = []

/** Register; returns the unregister function (call it on unmount). */
export function addInteractable(i: Interactable): () => void {
  items.push(i)
  return () => {
    const k = items.indexOf(i)
    if (k >= 0) items.splice(k, 1)
  }
}

export function interactableById(id: string | null): Interactable | undefined {
  return id ? items.find((i) => i.id === id) : undefined
}

/** Distance along the ray to the box, or Infinity. Allocation-free slab test. */
function hitBox(o: THREE.Vector3, d: THREE.Vector3, b: THREE.Box3): number {
  let t0 = 0
  let t1 = Infinity
  for (let a = 0; a < 3; a++) {
    const oa = a === 0 ? o.x : a === 1 ? o.y : o.z
    const da = a === 0 ? d.x : a === 1 ? d.y : d.z
    const lo = a === 0 ? b.min.x : a === 1 ? b.min.y : b.min.z
    const hi = a === 0 ? b.max.x : a === 1 ? b.max.y : b.max.z
    if (Math.abs(da) < 1e-9) {
      if (oa < lo || oa > hi) return Infinity
      continue
    }
    let n = (lo - oa) / da
    let f = (hi - oa) / da
    if (n > f) {
      const t = n
      n = f
      f = t
    }
    if (n > t0) t0 = n
    if (f < t1) t1 = f
    if (t0 > t1) return Infinity
  }
  return t0
}

/** The nearest card-carrying thing the ray hits within its range, unless something solid is in front. */
export function pick(origin: THREE.Vector3, dir: THREE.Vector3): Interactable | null {
  let best: Interactable | null = null
  let bestT = Infinity
  let solidT = Infinity
  for (let k = 0; k < items.length; k++) {
    const i = items[k]
    const t = hitBox(origin, dir, i.box)
    if (t === Infinity) continue
    if (!i.card) {
      if (t < solidT) solidT = t
    } else if (t <= i.range && t < bestT) {
      best = i
      bestT = t
    }
  }
  return best && bestT < solidT ? best : null
}

export type LotPanel = 'jobs'

export interface Toast {
  text: string
  tone: CardTone
  /** Bumps on every toast so the same text shows again. */
  n: number
}

interface LotState {
  /** Id of the interactable under the crosshair. */
  focus: string | null
  /** An HTML panel opened from the lot (the job board), or null while walking. */
  panel: LotPanel | null
  toast: Toast | null
  setFocus: (id: string | null) => void
  openPanel: (p: LotPanel | null) => void
  say: (text: string, tone?: CardTone) => void
}

export const useLot = create<LotState>((set, get) => ({
  focus: null,
  panel: null,
  toast: null,
  setFocus: (focus) => {
    if (get().focus !== focus) set({ focus })
  },
  openPanel: (panel) => set({ panel }),
  say: (text, tone = 'ok') => set((s) => ({ toast: { text, tone, n: (s.toast?.n ?? 0) + 1 } })),
}))
