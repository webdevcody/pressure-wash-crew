import { create } from 'zustand'
import { ECONOMY, priceOf } from './economy'
import { JOBS, type JobDef } from './jobs'
import { UPGRADES, type UpgradeDef } from './upgrades'

/**
 * The player's career: money, owned upgrades and per-job records. Saved to
 * localStorage; see README.md in this folder.
 */

export interface JobRecord {
  /** Times finished. */
  completions: number
  /** Fastest finish in seconds. */
  bestTime: number | null
}

interface SaveV1 {
  version: 1
  money: number
  owned: string[]
  jobs: Record<string, JobRecord>
}

const SAVE_KEY = 'pwc.save.v1'

const params = (() => {
  try {
    return new URLSearchParams(window.location.search)
  } catch {
    return new URLSearchParams()
  }
})()
/** PR captures (`?perf`) and `?fresh` play on a throwaway save that is never written. */
const throwaway = params.has('perf') || params.has('fresh')

function emptySave(): SaveV1 {
  // Captures compare against builds from before progression existed, which
  // had every nozzle: give the throwaway capture save every tip (but no
  // power upgrades, so cleaning speed matches).
  const owned = params.has('perf') ? UPGRADES.filter((u) => u.effects.unlockNozzles && !u.effects.multiply).map((u) => u.id) : []
  return { version: 1, money: ECONOMY.startingMoney, owned, jobs: {} }
}

/** Load the save, dropping anything that no longer exists (renamed or removed content). */
function load(): SaveV1 {
  if (throwaway) return emptySave()
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return emptySave()
    const s = JSON.parse(raw) as Partial<SaveV1>
    const owned = Array.isArray(s.owned) ? s.owned.filter((id) => UPGRADES.some((u) => u.id === id)) : []
    const jobs: Record<string, JobRecord> = {}
    for (const j of JOBS) {
      const r = s.jobs?.[j.id]
      if (r && typeof r.completions === 'number') jobs[j.id] = { completions: r.completions, bestTime: r.bestTime ?? null }
    }
    const money = typeof s.money === 'number' && Number.isFinite(s.money) ? s.money : ECONOMY.startingMoney
    return { version: 1, money, owned, jobs }
  } catch {
    return emptySave()
  }
}

export type BuyResult = 'ok' | 'owned' | 'needs' | 'poor' | 'unknown'

interface ProgressState {
  money: number
  owned: string[]
  jobs: Record<string, JobRecord>

  addMoney: (amount: number) => void
  /** Buy an upgrade if it's affordable and its prerequisites are owned. */
  buy: (upgradeId: string) => BuyResult
  /** Record a finished job. Returns whether it was the first clear and a new best time. */
  recordJob: (jobId: string, time: number) => { firstClear: boolean; newBest: boolean }
  /** Wipe the save (back to a new career). */
  reset: () => void
}

export const useProgress = create<ProgressState>((set, get) => ({
  ...load(),

  addMoney: (amount) => set((s) => ({ money: s.money + amount })),

  buy: (id) => {
    const u = UPGRADES.find((x) => x.id === id)
    if (!u) return 'unknown'
    const status = upgradeStatus(u, get())
    if (status !== 'available') return status === 'owned' ? 'owned' : status === 'needs' ? 'needs' : 'poor'
    set((s) => ({ money: s.money - priceOf(u.price), owned: [...s.owned, u.id] }))
    saveNow()
    return 'ok'
  },

  recordJob: (jobId, time) => {
    const prev = get().jobs[jobId]
    const firstClear = !prev || prev.completions === 0
    const newBest = prev?.bestTime == null || time < prev.bestTime
    set((s) => ({
      jobs: {
        ...s.jobs,
        [jobId]: { completions: (prev?.completions ?? 0) + 1, bestTime: newBest ? time : (prev?.bestTime ?? null) },
      },
    }))
    saveNow()
    return { firstClear, newBest }
  },

  reset: () => {
    set({ ...emptySave() })
    saveNow()
  },
}))

type Career = Pick<ProgressState, 'money' | 'owned' | 'jobs'>

/** Reputation = how many different jobs have been finished. */
export function reputation(s: Career = useProgress.getState()): number {
  let n = 0
  for (const id in s.jobs) if (s.jobs[id].completions > 0) n++
  return n
}

export function isOwned(upgradeId: string, s: Career = useProgress.getState()): boolean {
  return s.owned.includes(upgradeId)
}

/** Whether a job is open on the board yet (reputation). */
export function isJobOpen(job: JobDef, s: Career = useProgress.getState()): boolean {
  return reputation(s) >= job.unlockRep
}

export type UpgradeStatus = 'owned' | 'needs' | 'poor' | 'available'

/** Owned, missing a prerequisite, too expensive, or ready to buy. */
export function upgradeStatus(u: UpgradeDef, s: Career = useProgress.getState()): UpgradeStatus {
  if (s.owned.includes(u.id)) return 'owned'
  if (u.requires?.some((r) => !s.owned.includes(r))) return 'needs'
  if (s.money < priceOf(u.price)) return 'poor'
  return 'available'
}

// ---- persistence

function saveNow() {
  if (throwaway) return
  const { money, owned, jobs } = useProgress.getState()
  const data: SaveV1 = { version: 1, money, owned, jobs }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
  } catch {
    /* storage unavailable: progress just won't persist */
  }
}

// Money changes often (every stain), so batch those writes.
let pending: number | undefined
useProgress.subscribe(() => {
  if (pending !== undefined) return
  pending = window.setTimeout(() => {
    pending = undefined
    saveNow()
  }, 1000)
})
window.addEventListener('beforeunload', saveNow)
