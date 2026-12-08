import { create } from 'zustand'
import { DEFAULT_NOZZLE, NOZZLES } from './nozzles'
import { runtime } from './runtime'
import { FULL_JOB_ID, jobById } from './progression/jobs'
import { useProgress } from './progression/progress'
import { ECONOMY } from './progression/economy'
import { earn, onEarn } from './progression/earnings'
// Keeps runtime.modifiers / runtime.ownedNozzles in step with the save.
import './progression/gear'

/**
 * - menu: title screen
 * - base: between jobs (job board, store, van)
 * - playing: on a job
 * - finished: job done, payday screen
 */
export type Phase = 'menu' | 'base' | 'playing' | 'finished'

/**
 * Seed for the stain layout. `?seed=N` pins it; `?perf` (PR captures) pins
 * it to 1 so before/after shots are comparable; otherwise random per run.
 */
function nextSeed(): number {
  try {
    const p = new URLSearchParams(window.location.search)
    const s = Number(p.get('seed'))
    if (p.has('seed') && Number.isFinite(s)) return s
    if (p.has('perf')) return 1
  } catch {
    /* no window: fall through */
  }
  return Math.floor(Math.random() * 2 ** 31)
}

/** What's under the crosshair, refreshed ~10x/sec for the HUD. */
export interface AimInfo {
  /** Stain type index, or -1 when aiming at nothing dirty. */
  stain: number
  /** Soap on that texel, 0..1 rounded to 0.1. */
  soap: number
  /** Further than the current nozzle reaches. */
  outOfRange: boolean
}

const NO_AIM: AimInfo = { stain: -1, soap: 0, outOfRange: false }

export interface SurfaceProgress {
  id: string
  name: string
  cleanFraction: number
}

interface GameState {
  phase: Phase
  /** Incremented on every new run so the level can reset its dirt. */
  runId: number
  /** Seconds elapsed in the current run (only counts while unpaused). */
  elapsed: number
  paused: boolean
  /** 0..1 of the job's washable area that is still dirty. */
  remaining: number
  surfaces: SurfaceProgress[]
  /** The job being played (or last played). */
  jobId: string
  /** Cash earned on this job, by EarnEvent reason (stain, grime, spotless, job, speed...). */
  ledger: Record<string, number>
  lastTime: number | null
  /** The last finish was the job's fastest. */
  newRecord: boolean
  /** The last finish was the job's first clear. */
  firstClear: boolean
  /** The last finish beat the job's par time. */
  beatPar: boolean
  spraying: boolean
  /** Seed of the current stain layout. */
  seed: number
  /** Index into NOZZLES. */
  nozzle: number
  /** Fan tips spray a vertical line instead of a horizontal one. */
  fanVertical: boolean
  aim: AimInfo

  /** Start a job from the job board. */
  startJob: (jobId: string) => void
  /** Replay the current job. */
  startRun: () => void
  /** Pay out the job and show the payday screen. */
  finishRun: () => void
  /** Between jobs: job board, store and van. */
  goToBase: () => void
  backToMenu: () => void
  setPaused: (p: boolean) => void
  addTime: (dt: number) => void
  setProgress: (remaining: number, surfaces: SurfaceProgress[]) => void
  setSpraying: (s: boolean) => void
  setNozzle: (i: number) => void
  /** Step through the nozzles the player owns. */
  cycleNozzle: (step: number) => void
  toggleFan: () => void
  setAim: (stain: number, soap: number, outOfRange: boolean) => void
}

export const useGame = create<GameState>((set, get) => ({
  phase: 'menu',
  runId: 0,
  elapsed: 0,
  paused: false,
  remaining: 1,
  surfaces: [],
  jobId: FULL_JOB_ID,
  ledger: {},
  lastTime: null,
  newRecord: false,
  firstClear: false,
  beatPar: false,
  spraying: false,
  seed: nextSeed(),
  nozzle: DEFAULT_NOZZLE,
  fanVertical: false,
  aim: NO_AIM,

  startJob: (jobId) =>
    set((s) => ({
      phase: 'playing',
      jobId: jobById(jobId) ? jobId : FULL_JOB_ID,
      runId: s.runId + 1,
      seed: nextSeed(),
      nozzle: runtime.ownedNozzles.includes(DEFAULT_NOZZLE) ? DEFAULT_NOZZLE : (runtime.ownedNozzles[0] ?? DEFAULT_NOZZLE),
      fanVertical: false,
      aim: NO_AIM,
      elapsed: 0,
      paused: false,
      remaining: 1,
      ledger: {},
      newRecord: false,
      spraying: false,
    })),

  startRun: () => get().startJob(get().jobId),

  finishRun: () => {
    const { elapsed, phase, jobId } = get()
    if (phase !== 'playing') return
    const job = jobById(jobId)
    let firstClear = false
    let newRecord = false
    let beatPar = false
    if (job) {
      const before = useProgress.getState().jobs[job.id]
      firstClear = !before || before.completions === 0
      earn({ reason: 'job', amount: job.fee * (firstClear ? 1 : ECONOMY.replayFeeFraction), label: job.title })
      beatPar = elapsed <= job.parTime
      if (beatPar) earn({ reason: 'speed', amount: job.fee * ECONOMY.speedBonus, label: 'Speed bonus' })
      newRecord = useProgress.getState().recordJob(job.id, elapsed).newBest
    }
    set({ phase: 'finished', lastTime: elapsed, newRecord, firstClear, beatPar, spraying: false, paused: false })
  },

  goToBase: () => set({ phase: 'base', paused: false, spraying: false }),
  backToMenu: () => set({ phase: 'menu', paused: false, spraying: false }),
  setPaused: (paused) => set({ paused, spraying: paused ? false : get().spraying }),
  addTime: (dt) => set((s) => ({ elapsed: s.elapsed + dt })),
  setProgress: (remaining, surfaces) => set({ remaining, surfaces }),
  setSpraying: (spraying) => set({ spraying }),
  setNozzle: (i) => set({ nozzle: ((i % NOZZLES.length) + NOZZLES.length) % NOZZLES.length }),
  cycleNozzle: (step) => {
    const owned = runtime.ownedNozzles
    if (owned.length === 0) return
    const at = owned.indexOf(get().nozzle)
    const next = at < 0 ? 0 : (((at + step) % owned.length) + owned.length) % owned.length
    get().setNozzle(owned[next])
  },
  toggleFan: () => set((s) => ({ fanVertical: !s.fanVertical })),
  setAim: (stain, soap, outOfRange) => {
    const a = get().aim
    if (a.stain === stain && a.soap === soap && a.outOfRange === outOfRange) return
    set({ aim: { stain, soap, outOfRange } })
  },
}))

// Tally this job's cash by reason for the payday screen.
onEarn((e) => {
  const g = useGame.getState()
  if (g.phase !== 'playing') return
  useGame.setState({ ledger: { ...g.ledger, [e.reason]: (g.ledger[e.reason] ?? 0) + e.amount } })
})

/** Run is complete once this fraction (or less) of the dirt remains. */
export const FINISH_THRESHOLD = 0.01

export function formatTime(t: number): string {
  const m = Math.floor(t / 60)
  const s = t - m * 60
  return `${m}:${s.toFixed(2).padStart(5, '0')}`
}
