import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { CityBuilder } from '../city/builder'
import { NOZZLES } from '../../game/nozzles'
import { assignVanSlots, CARGO, LOT, ownedTier, vanEntries, type VanEntry, type VanSlot } from '../../game/lot/layout'
import { addInteractable, type LookCard } from '../../game/lot/interact'
import { describeEffects } from '../../game/progression/describe'
import { formatMoney, priceOf } from '../../game/progression/economy'
import { ownedNozzles } from '../../game/progression/gear'
import { useProgress } from '../../game/progression/progress'
import { UPGRADES } from '../../game/progression/upgrades'
import { buildItemModel } from './models'
import { nozzleTip } from './models/parts'
import { fitText, QuadBatch } from './labels'
import { box3, bx, lotAssets, useCareerEffect } from './shared'
import { sectionOf } from './cards'

const V = LOT.van
const WHITE = '#f2f1ec'
const GLASS = '#22313c'
/** Rear doors swing open this far (radians). */
const DOOR_OPEN = (100 * Math.PI) / 180
const DOOR_W = 0.98
const SHELF_SCALE = 0.85
const PEG_SCALE = 2.6

/** Van-local hinge, door center and rotation for the left (-1) and right (+1) rear doors. */
function door(side: -1 | 1) {
  const theta = side < 0 ? -DOOR_OPEN : DOOR_OPEN
  const hx = side * 1.03
  const hz = CARGO.rear + 0.02
  // Direction from the hinge along the door (local +x for the left door, -x for the right).
  const dx = side < 0 ? Math.cos(theta) : -Math.cos(theta)
  const dz = side < 0 ? -Math.sin(theta) : Math.sin(theta)
  return { theta, cx: hx + dx * (DOOR_W / 2), cz: hz + dz * (DOOR_W / 2) }
}

/** World-space size of a slot's box (side shelves face ±x, so their footprint is swapped). */
function slotBox(s: VanSlot): THREE.Box3 {
  const x = V.x + s.x
  const z = V.z + s.z
  if (s.pegboard) return box3(x - 0.17, s.y - 0.22, z, x + 0.17, s.y + 0.22, z + 0.16)
  const along = 0.72
  const across = 0.42
  const sideways = Math.abs(Math.sin(s.rotY)) > 0.5
  const hx = (sideways ? across : along) / 2
  const hz = (sideways ? along : across) / 2
  return box3(x - hx, s.y, z - hz, x + hx, s.y + 0.4, z + hz)
}

/**
 * Cody's work van, parked rear-out with the doors open. Inside: a pegboard
 * of nozzle tips on the bulkhead and shelves of gear down both sides, one
 * spot per tip and per upgrade (vanEntries), so owned gear sits in its spot
 * and everything still in the store leaves an outlined gap.
 */
export function Van() {
  const { solid, inside: insideMat, atlas, labels } = lotAssets()
  const placed = useMemo(() => assignVanSlots(vanEntries()), [])

  const built = useMemo(() => {
    const shell = new CityBuilder()
    const inside = new CityBuilder()
    const q = new QuadBatch(atlas)
    const X = (x: number) => V.x + x
    const Z = (z: number) => V.z + z
    const b = (t: CityBuilder, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: string) => bx(t, X(x0), y0, Z(z0), X(x1), y1, Z(z1), c)
    const f = CARGO.front - 0.06

    // ---- body
    b(shell, -1.02, 0.32, -2.72, 1.02, 0.62, CARGO.rear, '#dedcd5')
    b(shell, -1.06, 0.62, f, -1.0, CARGO.roof + 0.08, CARGO.rear, WHITE)
    b(shell, 1.0, 0.62, f, 1.06, CARGO.roof + 0.08, CARGO.rear, WHITE)
    b(shell, -1.06, CARGO.roof, f, 1.06, CARGO.roof + 0.08, CARGO.rear, WHITE)
    b(shell, -1.0, 0.62, f, 1.0, CARGO.roof, CARGO.front, WHITE)
    // Cab and hood
    b(shell, -1.04, 0.32, -2.42, 1.04, 2.22, f, WHITE)
    b(shell, -1.02, 0.32, -2.75, 1.02, 1.12, -2.42, WHITE)
    b(shell, -0.96, 1.2, -2.45, 0.96, 2.08, -2.41, GLASS)
    for (const s of [-1, 1]) {
      b(shell, s * 1.04, 1.32, -2.3, s * 1.06, 2.0, -1.45, GLASS)
      // Mirror
      b(shell, s * 1.06, 1.55, -2.35, s * 1.2, 1.8, -2.28, '#2b2b2b')
      // Blue stripe down the side
      b(shell, s * 1.06, 0.95, -2.42, s * 1.075, 1.15, CARGO.rear, '#1565c0')
    }
    b(shell, -0.8, 0.45, -2.78, 0.8, 0.95, -2.74, '#30343a')
    for (const s of [-1, 1]) b(shell, s * 0.82, 0.8, -2.78, s * 0.6, 0.98, -2.74, '#fff7d6')
    b(shell, -1.04, 0.28, -2.86, 1.04, 0.5, -2.72, '#3c3c3c')
    b(shell, -1.04, 0.28, CARGO.rear, 1.04, 0.5, CARGO.rear + 0.14, '#3c3c3c')
    // Rear door frame
    for (const s of [-1, 1]) b(shell, s * 1.06, 0.62, CARGO.rear - 0.06, s * 0.98, CARGO.roof + 0.08, CARGO.rear + 0.02, '#d9d8d2')
    for (const s of [-1, 1]) b(shell, s * 1.07, 0.6, CARGO.rear - 0.3, s * 1.0, 0.75, CARGO.rear, '#c62828')
    // Wheels
    const wheel = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 16)
    const hub = new THREE.CylinderGeometry(0.17, 0.17, 0.27, 10)
    const m = new THREE.Matrix4()
    const rot = new THREE.Matrix4().makeRotationZ(Math.PI / 2)
    for (const s of [-1, 1])
      for (const wz of [-1.9, 1.85]) {
        m.makeTranslation(X(s * 0.93), 0.38, Z(wz)).multiply(rot)
        shell.mesh(wheel, m, '#1d1d1d')
        shell.mesh(hub, m, '#9e9e9e')
      }
    wheel.dispose()
    hub.dispose()
    // Open rear doors, each with a window
    for (const s of [-1, 1] as const) {
      const d = door(s)
      shell.box(X(d.cx), 0.62, Z(d.cz), DOOR_W, CARGO.roof - 0.62, 0.05, WHITE, d.theta)
      shell.box(X(d.cx), 1.72, Z(d.cz), 0.62, 0.48, 0.06, GLASS, d.theta)
    }

    // ---- cargo interior (lit evenly)
    const L = 0.012
    b(inside, -1.0, CARGO.floor - 0.06, CARGO.front, 1.0, CARGO.floor, CARGO.rear, '#6e7a80')
    b(inside, -1.0, CARGO.floor, CARGO.front, -1.0 + L, CARGO.roof, CARGO.rear - 0.06, '#d2d6d8')
    b(inside, 1.0 - L, CARGO.floor, CARGO.front, 1.0, CARGO.roof, CARGO.rear - 0.06, '#d2d6d8')
    b(inside, -1.0, CARGO.roof - L, CARGO.front, 1.0, CARGO.roof, CARGO.rear - 0.06, '#e3e5e6')
    b(inside, -0.95, 0.95, CARGO.front, 0.95, 2.25, CARGO.front + 0.03, '#c9a47a')
    b(inside, -0.3, CARGO.roof - 0.03, 0.2, 0.3, CARGO.roof - L, 1.6, '#fffbe6')
    for (const s of [-1, 1]) {
      for (const y of [1.2, 1.78]) b(inside, s * 0.99, y - 0.03, -0.35, s * 0.48, y, 2.45, '#8d969b')
      for (const z of [-0.35, 2.4]) b(inside, s * 0.99, CARGO.floor, z, s * 0.94, 2.1, z + 0.05, '#6b7378')
    }

    // Logo on both sides
    const logo = atlas.alloc(1024, 224)
    atlas.draw(logo, (c, w, h) => {
      c.fillStyle = WHITE
      c.fillRect(0, 0, w, h)
      // Water drop
      c.fillStyle = '#1e88e5'
      c.beginPath()
      c.moveTo(110, 26)
      c.bezierCurveTo(150, 90, 178, 120, 178, 150)
      c.arc(110, 150, 68, 0, Math.PI)
      c.bezierCurveTo(42, 120, 70, 90, 110, 26)
      c.fill()
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.arc(88, 152, 16, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#0d47a1'
      fitText(c, 'PRESSURE WASH', 610, 82, 780, 104, 900)
      c.fillStyle = '#1565c0'
      fitText(c, 'CREW', 610, 170, 780, 92, 900)
    })
    q.quad(X(-1.078), 1.78, Z(0.8), -Math.PI / 2, 2.9, 0.64, logo)
    q.quad(X(1.078), 1.78, Z(0.8), Math.PI / 2, 2.9, 0.64, logo)
    const plate = atlas.alloc(256, 112)
    atlas.draw(plate, (c, w, h) => {
      c.fillStyle = '#f7f3e3'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#1a3d7c'
      fitText(c, 'PWC 4EVR', w / 2, h / 2 + 4, w - 30, 64, 900)
    })
    q.quad(X(0), 0.39, Z(CARGO.rear + 0.145), 0, 0.42, 0.18, plate)

    return { shell: shell.build(), inside: inside.build(), labels: q.build() }
  }, [atlas])

  useEffect(
    () => () => {
      built.shell.dispose()
      built.inside.dispose()
      built.labels.dispose()
    },
    [built],
  )

  // Gear in its spots and outlines for the empty ones, rebuilt when ownership changes.
  const [gear, setGear] = useState<{ owned: THREE.BufferGeometry; empty: THREE.BufferGeometry } | null>(null)
  useCareerEffect(() => {
    const owned = useProgress.getState().owned
    setGear((prev) => {
      if (prev && prev.owned.userData.key === owned.join()) return prev
      // The effect below disposes the old geometry once this one is shown.
      const next = buildGear(placed, owned)
      next.owned.userData.key = owned.join()
      return next
    })
  })
  useEffect(
    () => () => {
      gear?.owned.dispose()
      gear?.empty.dispose()
    },
    [gear],
  )

  // Look at a spot for what's in it (or what goes there). The van's walls block the look ray.
  useEffect(() => {
    const off: (() => void)[] = []
    for (const { entry, slot } of placed) off.push(addInteractable({ id: `van:${entry.id}`, box: slotBox(slot), range: LOT.lookRange + 1.5, card: () => vanCard(entry) }))
    const X = V.x
    const Z = V.z
    for (const bxs of [
      box3(X - 1.07, 0.3, Z - 2.8, X - 0.995, CARGO.roof + 0.1, Z + CARGO.rear),
      box3(X + 0.995, 0.3, Z - 2.8, X + 1.07, CARGO.roof + 0.1, Z + CARGO.rear),
      box3(X - 1.07, CARGO.roof - 0.01, Z - 2.8, X + 1.07, CARGO.roof + 0.1, Z + CARGO.rear),
      box3(X - 1.07, 0, Z - 2.8, X + 1.07, CARGO.floor - 0.03, Z + CARGO.rear),
      box3(X - 1.07, 0, Z - 2.8, X + 1.07, CARGO.roof + 0.1, Z + CARGO.front - 0.02),
    ])
      off.push(addInteractable({ id: `van-wall:${off.length}`, box: bxs, range: 0 }))
    return () => off.forEach((f) => f())
  }, [placed])

  const doors = useMemo(() => [door(-1), door(1)], [])

  return (
    <group name="van">
      <mesh geometry={built.shell} material={solid} castShadow receiveShadow />
      <mesh geometry={built.inside} material={insideMat} />
      <mesh geometry={built.labels} material={labels} />
      {gear && <mesh geometry={gear.owned} material={insideMat} />}
      {gear && (
        <lineSegments geometry={gear.empty}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.55} />
        </lineSegments>
      )}
      <RigidBody type="fixed" colliders={false} userData={{ place: 'lot' }} position={[V.x, 0, V.z]}>
        <CuboidCollider args={[1.07, 1.25, 2.8]} position={[0, 1.25, 0]} />
        {doors.map((d, i) => (
          <CuboidCollider key={i} args={[DOOR_W / 2, 0.95, 0.04]} position={[d.cx, 1.5, d.cz]} rotation={[0, d.theta, 0]} />
        ))}
      </RigidBody>
    </group>
  )
}

const EDGES = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1))

function buildGear(placed: { entry: VanEntry; slot: VanSlot }[], owned: readonly string[]) {
  const b = new CityBuilder()
  const lines: number[] = []
  const tips = ownedNozzles(owned)
  const at = new THREE.Matrix4()
  const r = new THREE.Matrix4()
  const sc = new THREE.Matrix4()
  const e = EDGES.getAttribute('position')
  const p = new THREE.Vector3()
  const outline = (box: THREE.Box3) => {
    const c = box.getCenter(new THREE.Vector3())
    const s = box.getSize(new THREE.Vector3())
    for (let i = 0; i < e.count; i++) {
      p.fromBufferAttribute(e, i).multiply(s).add(c)
      lines.push(p.x, p.y, p.z)
    }
  }
  for (const { entry, slot } of placed) {
    const x = V.x + slot.x
    const z = V.z + slot.z
    if (entry.kind === 'nozzle') {
      if (!tips.includes(entry.nozzle)) {
        outline(slotBox(slot))
        continue
      }
      at.makeTranslation(x, slot.y, z)
      b.box(x, slot.y + 0.12, z, 0.03, 0.03, 0.12, '#90a4ae')
      nozzleTip(b, at, 0, -0.02, 0.1, NOZZLES[entry.nozzle].color, PEG_SCALE)
      continue
    }
    const tier = ownedTier(entry.chain, owned)
    if (!tier) {
      outline(slotBox(slot))
      continue
    }
    at.makeTranslation(x, slot.y, z).multiply(r.makeRotationY(slot.rotY)).multiply(sc.makeScale(SHELF_SCALE, SHELF_SCALE, SHELF_SCALE))
    buildItemModel(b, at, tier)
  }
  const empty = new THREE.BufferGeometry()
  empty.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3))
  return { owned: b.build(), empty }
}

/** What a van spot's card says: the gear in it, or what goes there and where to buy it. */
function vanCard(entry: VanEntry): LookCard {
  const owned = useProgress.getState().owned
  if (entry.kind === 'nozzle') {
    const n = NOZZLES[entry.nozzle]
    const title = n.soap ? `${n.name} tip` : `${n.label} ${n.name} tip`
    if (ownedNozzles(owned).includes(entry.nozzle)) return { kicker: 'In your van', title, lines: [n.blurb], status: { text: 'On your gun: Q/E to switch on a job', tone: 'owned' } }
    const seller = UPGRADES.find((u) => u.effects.unlockNozzles?.includes(n.id))
    return {
      kicker: 'Empty hook',
      title,
      lines: [n.blurb],
      status: { text: seller ? `Sold at the store: ${seller.name}, ${formatMoney(priceOf(seller.price))}` : 'Not sold yet', tone: 'muted' },
    }
  }
  const tier = ownedTier(entry.chain, owned)
  const next = entry.chain.find((u) => !owned.includes(u.id) && (!tier || entry.chain.indexOf(u) > entry.chain.indexOf(tier)))
  const section = sectionOf(entry.chain[0])
  if (tier) {
    return {
      kicker: 'In your van',
      color: section?.color,
      title: tier.name,
      lines: [describeEffects(tier)].filter(Boolean),
      status: next ? { text: `Upgrade: ${next.name} in ${section?.name ?? 'the store'}`, tone: 'muted' } : { text: 'Top of the line', tone: 'owned' },
    }
  }
  return {
    kicker: 'Empty spot',
    color: section?.color,
    title: entry.chain[0].name,
    lines: [entry.chain[0].blurb],
    status: { text: `Sold in ${section?.name ?? 'the store'}, ${formatMoney(priceOf(entry.chain[0].price))}`, tone: 'muted' },
  }
}
