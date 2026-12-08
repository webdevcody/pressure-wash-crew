import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { CityBuilder } from '../city/builder'
import { LOT, SHELF, storeBays } from '../../game/lot/layout'
import { addInteractable } from '../../game/lot/interact'
import { formatMoney, priceOf } from '../../game/progression/economy'
import { upgradeStatus, useProgress } from '../../game/progression/progress'
import { buildItemModel } from './models'
import { fitText, QuadBatch, roundRect, type Region } from './labels'
import { box3, bx, lotAssets, useCareerEffect } from './shared'
import { buyFromStore, upgradeCard } from './cards'

const S = LOT.store
const BRICK = '#a4533f'
const TRIM = '#efe6d2'
const LINING = '#efe9dc'
const STORE_NAME = 'Main Street Hardware'

/**
 * The hardware store: a brick building at the back of the lot with one
 * shelf unit per store section (SECTIONS), each under a hanging sign in the
 * section's color, holding that section's upgrades with price tags. Look at
 * an item for its card; E buys it. Static: two merged meshes, one label mesh.
 */
export function Store() {
  const { solid, inside: insideMat, atlas, labels } = lotAssets()
  const bays = useMemo(() => storeBays(), [])

  const built = useMemo(() => {
    const shell = new CityBuilder()
    const inside = new CityBuilder()
    const q = new QuadBatch(atlas)
    const w = S.wall
    const dl = S.doorX - S.doorWidth / 2
    const dr = S.doorX + S.doorWidth / 2

    // ---- shell (casts and receives shadows)
    bx(shell, S.x0, 0, S.z0, S.x1, S.height, S.z0 + w, BRICK)
    bx(shell, S.x0, 0, S.z0, S.x0 + w, S.height, S.z1, BRICK)
    bx(shell, S.x1 - w, 0, S.z0, S.x1, S.height, S.z1, BRICK)
    bx(shell, S.x0, 0, S.z1 - w, dl, S.height, S.z1, BRICK)
    bx(shell, dr, 0, S.z1 - w, S.x1, S.height, S.z1, BRICK)
    bx(shell, dl, S.doorHeight, S.z1 - w, dr, S.height, S.z1, BRICK)
    // Roof, cornice and the sign band above the entrance
    bx(shell, S.x0 - 0.15, S.height, S.z0 - 0.15, S.x1 + 0.15, S.height + 0.3, S.z1 + 0.15, '#6d6a66')
    bx(shell, S.x0 - 0.2, S.height + 0.3, S.z1 - 0.1, S.x1 + 0.2, S.height + 1.5, S.z1 + 0.2, TRIM)
    bx(shell, S.x0 - 0.25, S.height + 1.5, S.z1 - 0.15, S.x1 + 0.25, S.height + 1.62, S.z1 + 0.25, '#2e5e3a')
    // Base course and corner trim
    bx(shell, S.x0 - 0.04, 0, S.z1 - 0.02, dl, 0.45, S.z1 + 0.04, '#7b7268')
    bx(shell, dr, 0, S.z1 - 0.02, S.x1 + 0.04, 0.45, S.z1 + 0.04, '#7b7268')
    // Shop windows either side of the door
    for (const [a, b] of [
      [S.x0 + 1.2, dl - 1.0],
      [dr + 1.0, S.x1 - 1.2],
    ]) {
      bx(shell, a - 0.12, 0.9, S.z1 - 0.02, b + 0.12, 2.75, S.z1 + 0.06, TRIM)
      bx(shell, a, 1.0, S.z1, b, 2.65, S.z1 + 0.08, '#1d3447')
      for (let x = a + 2; x < b - 0.5; x += 2) bx(shell, x - 0.05, 1.0, S.z1, x + 0.05, 2.65, S.z1 + 0.1, TRIM)
      // Inside face of the glass
      bx(inside, a, 1.0, S.z1 - w - 0.03, b, 2.65, S.z1 - w - 0.01, '#9fb8c8')
    }
    // Door frame
    bx(shell, dl - 0.15, 0, S.z1 - 0.02, dl, S.doorHeight + 0.15, S.z1 + 0.08, TRIM)
    bx(shell, dr, 0, S.z1 - 0.02, dr + 0.15, S.doorHeight + 0.15, S.z1 + 0.08, TRIM)
    bx(shell, dl - 0.15, S.doorHeight, S.z1 - 0.02, dr + 0.15, S.doorHeight + 0.15, S.z1 + 0.08, TRIM)
    // Striped awning over the front
    const stripe = 0.6
    for (let x = S.x0 + 0.8, k = 0; x < S.x1 - 0.8 - 1e-6; x += stripe, k++) {
      bx(shell, x, 3.05, S.z1 + 0.02, Math.min(x + stripe, S.x1 - 0.8), 3.17, S.z1 + 1.25, k % 2 ? '#f4efe2' : '#2e7d4f')
    }

    // ---- inside (lit evenly: no shadows from the roof)
    bx(inside, S.x0 + w, 0, S.z0 + w, S.x1 - w, 0.02, S.z1 - w, '#d9d3c4')
    bx(inside, dl, 0, S.z1 - w, dr, 0.02, S.z1 + 0.1, '#bdb6a8')
    // Wall linings, ceiling and lights
    const L = 0.012
    bx(inside, S.x0 + w, 0, S.z0 + w, S.x1 - w, S.height, S.z0 + w + L, LINING)
    bx(inside, S.x0 + w, 0, S.z0 + w, S.x0 + w + L, S.height, S.z1 - w, LINING)
    bx(inside, S.x1 - w - L, 0, S.z0 + w, S.x1 - w, S.height, S.z1 - w, LINING)
    bx(inside, S.x0 + w, 0, S.z1 - w - L, dl, S.height, S.z1 - w, LINING)
    bx(inside, dr, 0, S.z1 - w - L, S.x1 - w, S.height, S.z1 - w, LINING)
    bx(inside, dl, S.doorHeight, S.z1 - w - L, dr, S.height, S.z1 - w, LINING)
    // Baseboards
    bx(inside, S.x0 + w, 0, S.z0 + w, S.x1 - w, 0.12, S.z0 + w + 0.03, '#8d8579')
    bx(inside, S.x0 + w, 0, S.z0 + w, S.x0 + w + 0.03, 0.12, S.z1 - w, '#8d8579')
    bx(inside, S.x1 - w - 0.03, 0, S.z0 + w, S.x1 - w, 0.12, S.z1 - w, '#8d8579')
    bx(inside, S.x0 + w, S.height - 0.03, S.z0 + w, S.x1 - w, S.height, S.z1 - w, '#f4f1ea')
    for (let x = S.x0 + 2.5; x < S.x1 - 1.5; x += 4) {
      for (let z = S.z0 + 2; z < S.z1 - 1; z += 3) bx(inside, x - 0.9, S.height - 0.05, z - 0.25, x + 0.9, S.height - 0.03, z + 0.25, '#ffffff')
    }
    // Checkout counter by the door
    bx(inside, 5.2, 0, S.z1 - 2.1, 8.6, 1.0, S.z1 - 1.4, '#7a5534')
    bx(inside, 5.1, 1.0, S.z1 - 2.15, 8.7, 1.05, S.z1 - 1.35, '#3e2c1e')
    bx(inside, 7.6, 1.05, S.z1 - 1.95, 8.2, 1.35, S.z1 - 1.6, '#37474f')
    bx(inside, 7.65, 1.35, S.z1 - 1.95, 8.15, 1.6, S.z1 - 1.85, '#263238')

    // Store sign on the band above the entrance
    const signR = atlas.alloc(1536, 160)
    atlas.draw(signR, (c, cw, ch) => {
      c.fillStyle = '#2e5e3a'
      c.fillRect(0, 0, cw, ch)
      c.fillStyle = TRIM
      fitText(c, STORE_NAME.toUpperCase(), cw / 2, ch / 2 + 4, cw - 80, 112, 900)
    })
    q.quad(0, S.height + 0.9, S.z1 + 0.21, 0, 13.5, 1.4, signR)
    const openR = atlas.alloc(256, 112)
    atlas.draw(openR, (c, cw, ch) => {
      c.fillStyle = '#1d3447'
      c.fillRect(0, 0, cw, ch)
      c.strokeStyle = '#ff7043'
      c.lineWidth = 6
      roundRect(c, 10, 10, cw - 20, ch - 20, 18)
      c.stroke()
      c.fillStyle = '#ffab91'
      fitText(c, 'OPEN', cw / 2, ch / 2 + 2, cw - 60, 64, 900)
    })
    q.quad(dr + 1.6, 2.2, S.z1 + 0.09, 0, 0.9, 0.4, openR)

    // ---- shelves, signs and items, one bay per section
    const at = new THREE.Matrix4()
    const scale = new THREE.Matrix4().makeScale(SHELF.itemScale, SHELF.itemScale, SHELF.itemScale)
    const tags: { region: Region; u: (typeof bays)[number]['items'][number]['upgrade'] }[] = []
    for (const bay of bays) {
      const { x0, x1, z } = bay
      const d = SHELF.depth
      const color = bay.section.color
      bx(inside, x0, 0, z - d / 2, x1, 0.12, z + d / 2, '#5d5650')
      bx(inside, x0, 0, z - d / 2, x1, SHELF.height, z - d / 2 + 0.04, '#c9a47a')
      for (const x of [x0, x1 - 0.05]) bx(inside, x, 0, z - d / 2, x + 0.05, SHELF.height, z + d / 2, '#9aa4aa')
      for (const y of SHELF.levels) bx(inside, x0, y - 0.03, z - d / 2, x1, y, z + d / 2, '#9aa3a8')
      bx(inside, x0, SHELF.height, z - d / 2, x1, SHELF.height + 0.16, z + d / 2, color)
      // Colored floor strip in front of the bay
      bx(inside, x0, 0.02, z + d / 2 + 0.1, x1, 0.026, z + d / 2 + 1.1, tint(color, 0.55))
      // Hanging sign
      const sy = 3.35
      const sz = z + d / 2 + 0.9
      const sw = Math.min(3.4, x1 - x0 - 0.3)
      bx(inside, (x0 + x1) / 2 - sw / 2 + 0.2, sy + 0.4, sz - 0.01, (x0 + x1) / 2 - sw / 2 + 0.24, S.height, sz + 0.01, '#555')
      bx(inside, (x0 + x1) / 2 + sw / 2 - 0.24, sy + 0.4, sz - 0.01, (x0 + x1) / 2 + sw / 2 - 0.2, S.height, sz + 0.01, '#555')
      bx(inside, (x0 + x1) / 2 - sw / 2, sy - 0.4, sz - 0.03, (x0 + x1) / 2 + sw / 2, sy + 0.4, sz + 0.03, color)
      const signRegion = atlas.alloc(640, 150)
      atlas.draw(signRegion, (c, cw, ch) => {
        c.fillStyle = color
        c.fillRect(0, 0, cw, ch)
        c.fillStyle = '#ffffff'
        c.fillRect(10, 10, cw - 20, ch - 20)
        c.fillStyle = '#1b1b1b'
        fitText(c, bay.section.name.toUpperCase(), cw / 2, ch / 2 + 3, cw - 60, 92, 900)
      })
      q.quad((x0 + x1) / 2, sy, sz + 0.032, 0, sw - 0.12, 0.68, signRegion)
      q.quad((x0 + x1) / 2, sy, sz - 0.032, Math.PI, sw - 0.12, 0.68, signRegion)

      for (const it of bay.items) {
        at.makeTranslation(it.x, it.y, it.z).multiply(scale)
        buildItemModel(inside, at, it.upgrade)
        const region = atlas.alloc(288, 96)
        tags.push({ region, u: it.upgrade })
        q.quad(it.x, it.y - 0.11, z + d / 2 + 0.008, 0, 0.62, 0.2, region)
      }
    }

    return { shell: shell.build(), inside: inside.build(), labels: q.build(), tags }
  }, [atlas, bays])

  useEffect(
    () => () => {
      built.shell.dispose()
      built.inside.dispose()
      built.labels.dispose()
    },
    [built],
  )

  // Price tags follow money and ownership.
  useCareerEffect(() => {
    const career = useProgress.getState()
    for (const { region, u } of built.tags) {
      const status = upgradeStatus(u, career)
      atlas.draw(region, (c, cw, ch) => drawTag(c, cw, ch, status, priceOf(u.price)))
    }
  })

  // Look at an item to inspect it; E buys. The walls block the look ray from outside.
  useEffect(() => {
    const off: (() => void)[] = []
    const [iw, ih, idp] = SHELF.itemSize
    for (const bay of bays)
      for (const it of bay.items) {
        off.push(
          addInteractable({
            id: `store:${it.upgrade.id}`,
            box: box3(it.x - iw / 2, it.y, it.z - idp / 2, it.x + iw / 2, it.y + ih, it.z + idp / 2),
            range: LOT.lookRange,
            card: () => upgradeCard(it.upgrade),
            use: () => buyFromStore(it.upgrade),
          }),
        )
      }
    const w = S.wall
    const dl = S.doorX - S.doorWidth / 2
    const dr = S.doorX + S.doorWidth / 2
    for (const b of [
      box3(S.x0, 0, S.z0, S.x1, S.height, S.z0 + w),
      box3(S.x0, 0, S.z0, S.x0 + w, S.height, S.z1),
      box3(S.x1 - w, 0, S.z0, S.x1, S.height, S.z1),
      box3(S.x0, 0, S.z1 - w, dl, S.height, S.z1),
      box3(dr, 0, S.z1 - w, S.x1, S.height, S.z1),
      box3(dl, S.doorHeight, S.z1 - w, dr, S.height, S.z1),
    ])
      off.push(addInteractable({ id: `store-wall:${off.length}`, box: b, range: 0 }))
    return () => off.forEach((f) => f())
  }, [bays])

  const w = S.wall
  const dl = S.doorX - S.doorWidth / 2
  const dr = S.doorX + S.doorWidth / 2
  const cuboid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, key: string) => (
    <CuboidCollider key={key} args={[(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2]} position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} />
  )

  return (
    <group name="hardware-store">
      <mesh geometry={built.shell} material={solid} castShadow receiveShadow />
      <mesh geometry={built.inside} material={insideMat} />
      <mesh geometry={built.labels} material={labels} />
      <RigidBody type="fixed" colliders={false} userData={{ place: 'lot' }}>
        {cuboid(S.x0, 0, S.z0, S.x1, S.height, S.z0 + w, 'back')}
        {cuboid(S.x0, 0, S.z0, S.x0 + w, S.height, S.z1, 'west')}
        {cuboid(S.x1 - w, 0, S.z0, S.x1, S.height, S.z1, 'east')}
        {cuboid(S.x0, 0, S.z1 - w, dl, S.height, S.z1, 'front-l')}
        {cuboid(dr, 0, S.z1 - w, S.x1, S.height, S.z1, 'front-r')}
        {cuboid(dl, S.doorHeight, S.z1 - w, dr, S.height, S.z1, 'header')}
        {cuboid(5.1, 0, S.z1 - 2.15, 8.7, 1.05, S.z1 - 1.35, 'counter')}
        {bays.map((b, i) => cuboid(b.x0, 0, b.z - SHELF.depth / 2, b.x1, SHELF.height, b.z + SHELF.depth / 2, `bay-${i}`))}
      </RigidBody>
    </group>
  )
}

/** A color mixed toward white. */
function tint(color: string, k: number): string {
  return '#' + new THREE.Color(color).lerp(new THREE.Color('#ffffff'), k).getHexString()
}

function drawTag(c: CanvasRenderingContext2D, w: number, h: number, status: string, price: number) {
  const bg = status === 'owned' ? '#2e7d32' : status === 'available' ? '#fff3c4' : status === 'poor' ? '#ffffff' : '#cfd3d6'
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  c.fillStyle = status === 'owned' ? '#ffffff' : status === 'poor' ? '#b23b2e' : '#1b1b1b'
  const text = status === 'owned' ? 'IN YOUR VAN' : status === 'needs' ? `LOCKED · ${formatMoney(price)}` : formatMoney(price)
  fitText(c, text, w / 2, h / 2 + 3, w - 24, status === 'owned' || status === 'needs' ? 46 : 70, 900)
}
