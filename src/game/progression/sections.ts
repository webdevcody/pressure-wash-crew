import { loadRegistry } from './registry'

/** A section of the hardware store; its items are the upgrades whose `section` names it. */
export interface SectionDef {
  id: string
  name: string
  /** Sign / accent color. */
  color: string
  blurb: string
}

/** Store sections, from src/game/progression/sections/<nn>-<id>.ts, in file-name order. */
export const SECTIONS: SectionDef[] = loadRegistry(
  'sections',
  import.meta.glob<{ default: SectionDef }>('./sections/*.ts', { eager: true }),
)
