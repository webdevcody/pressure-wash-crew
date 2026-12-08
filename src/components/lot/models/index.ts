import * as THREE from 'three'
import type { CityBuilder } from '../../city/builder'
import type { UpgradeDef } from '../../../game/progression/upgrades'
import { SECTIONS } from '../../../game/progression/sections'
import { box } from './parts'

/**
 * Display models for store items and van gear. Each file
 * `models/<nn>-<name>.ts` default-exports an ItemModel; the first one (in
 * file order) whose `match` accepts an upgrade draws it. Upgrades no model
 * matches show as a product box in their section's color, so new upgrades
 * always have something on the shelf.
 */
export interface ItemModel {
  match: (u: UpgradeDef) => boolean
  /** Add triangles in item-local space (see parts.ts), transformed by `at`. */
  build: (b: CityBuilder, at: THREE.Matrix4, u: UpgradeDef) => void
}

const files = import.meta.glob<{ default: ItemModel }>('./[0-9]*.ts', { eager: true })
const MODELS = Object.keys(files)
  .sort()
  .map((k) => files[k].default)

function productBox(b: CityBuilder, at: THREE.Matrix4, u: UpgradeDef) {
  const color = SECTIONS.find((s) => s.id === u.section)?.color ?? '#90a4ae'
  box(b, at, 0, 0.21, 0, 0.42, 0.42, 0.3, color)
  box(b, at, 0, 0.26, 0.151, 0.36, 0.1, 0.004, '#f5f5f0')
}

export function buildItemModel(b: CityBuilder, at: THREE.Matrix4, u: UpgradeDef) {
  const model = MODELS.find((mo) => mo.match(u))
  if (model) model.build(b, at, u)
  else productBox(b, at, u)
}
