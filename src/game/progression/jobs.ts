import { loadRegistry } from './registry'

/** A contract on the job board. */
export interface JobDef {
  id: string
  title: string
  /** Who hired you, shown on the job card. */
  client: string
  /** One line for the job card. */
  blurb: string
  /** Which property it's at. Only 'backyard' exists so far (src/game/level1.ts). */
  site: 'backyard'
  /** Difficulty, 1..5 stars. */
  difficulty: number
  /** Surface ids (from the site's level file) that are dirty; the rest start clean. */
  surfaces: string[] | 'all'
  /** Stain type ids (src/game/stain-types/) that appear, besides base grime. */
  stains: string[] | 'all'
  /** Multiplies how many patches of each stain are scattered. Default 1. */
  density?: number
  /** Paid on finishing, before ECONOMY.payScale. */
  fee: number
  /** Beat this (seconds) for the speed bonus. */
  parTime: number
  /** Reputation (different jobs finished) needed before it shows as open. */
  unlockRep: number
}

/** Every job, from src/game/progression/jobs/<nn>-<id>.ts, in file-name order. */
export const JOBS: JobDef[] = loadRegistry('jobs', import.meta.glob<{ default: JobDef }>('./jobs/*.ts', { eager: true }))

export function jobById(id: string | null | undefined): JobDef | undefined {
  return id ? JOBS.find((j) => j.id === id) : undefined
}

/** The job that covers the whole level: used by PR captures and as the fallback. */
export const FULL_JOB_ID = 'full-backyard'
