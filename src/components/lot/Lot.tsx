import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { CityBuilder } from '../city/builder'
import { useGame } from '../../game/store'
import { runtime } from '../../game/runtime'
import { placeOf } from '../../game/places'
import { LOT } from '../../game/lot/layout'
import { interactableById, pick, useLot } from '../../game/lot/interact'
import { useYardTextures } from '../yard/yardMaterials'
import { bx, lotAssets } from './shared'
import { Store } from './Store'
import { Van } from './Van'
import { JobBoardPost } from './JobBoardPost'

const H = LOT.half
const S = LOT.store

/**
 * Home base between jobs (phase 'base'): the van in front of the hardware
 * store, on the yard's block of the city (the yard is hidden meanwhile, see
 * game/places.ts). Walk around, look at things to inspect them, press E to
 * use what you're looking at. The HTML side (wallet, look card, job board
 * panel) is components/base/BaseScreen.tsx.
 */
export function Lot() {
  const here = useGame((s) => placeOf(s.phase) === 'lot')

  // Arriving at the lot: stand at the spawn, facing the van.
  useEffect(
    () =>
      useGame.subscribe((s, prev) => {
        if (s.phase !== 'base' || prev.phase === 'base') return
        useLot.setState({ panel: null, focus: null })
        const b = runtime.player
        if (!b) return
        const [x, y, z] = LOT.spawn.pos
        const [lx, ly, lz] = LOT.spawn.lookAt
        b.setTranslation({ x, y, z }, true)
        b.setLinvel({ x: 0, y: 0, z: 0 }, true)
        runtime.look.yaw = Math.atan2(-(lx - x), -(lz - z))
        runtime.look.pitch = Math.atan2(ly - (y + 0.65), Math.hypot(lx - x, lz - z))
      }),
    [],
  )

  // E uses what you're looking at.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'KeyE' || e.repeat) return
      const lot = useLot.getState()
      if (useGame.getState().phase !== 'base' || lot.panel) return
      interactableById(lot.focus)?.use?.()
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [])

  return (
    <group name="lot" visible={here}>
      <Ground />
      <Store />
      <Van />
      <JobBoardPost />
      <LookProbe />
    </group>
  )
}

/** Asphalt, painted lines, the sidewalk, a low wall around three sides and planters along the street. */
function Ground() {
  const { solid } = lotAssets()
  const tex = useYardTextures()
  const built = useMemo(() => {
    const plane = new THREE.PlaneGeometry(H * 2, H * 2)
    plane.rotateX(-Math.PI / 2)
    const uv = plane.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 9, uv.getY(i) * 9)
    const b = new CityBuilder()
    // Sidewalk along the store front and a curb line
    bx(b, S.x0 - 0.4, 0, S.z1, S.x1 + 0.4, 0.012, S.z1 + 1.9, '#b9b4aa')
    bx(b, S.x0 - 0.4, 0, S.z1 + 1.9, S.x1 + 0.4, 0.016, S.z1 + 2.05, '#e0b43a')
    // Parking stalls (the van's, then a row to the right of the door)
    const line = (x: number, z0: number, z1: number) => bx(b, x - 0.06, 0, z0, x + 0.06, 0.014, z1, '#efefea')
    for (const x of [-8.1, -5.1]) line(x, -1.6, 6.2)
    for (let x = 2.4; x <= 12.5; x += 2.7) line(x, -2.4, 2.8)
    // Low wall on the sides and back
    const wall = (x0: number, z0: number, x1: number, z1: number) => {
      bx(b, x0, 0, z0, x1, 0.8, z1, '#9a948a')
      bx(b, x0 - 0.04, 0.8, z0 - 0.04, x1 + 0.04, 0.88, z1 + 0.04, '#b5afa4')
    }
    wall(-H + 0.1, -H + 0.1, -H + 0.4, H - 0.4)
    wall(H - 0.4, -H + 0.1, H - 0.1, H - 0.4)
    wall(-H + 0.1, -H + 0.1, H - 0.1, -H + 0.4)
    // Planters with shrubs along the street, a gap at the driveway
    const shrub = new THREE.IcosahedronGeometry(1, 1)
    const m = new THREE.Matrix4()
    for (let x = -H + 1.2; x < H - 1; x += 2.4) {
      if (Math.abs(x - 2.5) < 2.5) continue
      bx(b, x - 1.0, 0, H - 1.0, x + 1.0, 0.5, H - 0.3, '#8c8479')
      bx(b, x - 0.9, 0.5, H - 0.9, x + 0.9, 0.52, H - 0.4, '#4a3b2c')
      m.compose(new THREE.Vector3(x, 0.85, H - 0.65), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, x, 0)), new THREE.Vector3(0.85, 0.55, 0.45))
      b.mesh(shrub, m, x % 2 > 0 ? '#4f7a3a' : '#5d8a44')
    }
    shrub.dispose()
    // Pallets of bags by the store, and a lamp post
    for (const [px, pz] of [
      [-9.6, -3.6],
      [-3.4, -3.2],
    ]) {
      bx(b, px - 0.6, 0, pz - 0.5, px + 0.6, 0.14, pz + 0.5, '#9c7a52')
      for (let k = 0; k < 3; k++) bx(b, px - 0.55, 0.14 + k * 0.2, pz - 0.45, px + 0.55, 0.32 + k * 0.2, pz + 0.45, k % 2 ? '#d7ccb4' : '#e4dac3')
    }
    bx(b, 10.4, 0, 8.4, 10.6, 5.6, 8.6, '#4d5257')
    bx(b, 9.5, 5.5, 8.42, 10.6, 5.62, 8.58, '#4d5257')
    bx(b, 9.3, 5.36, 8.36, 9.9, 5.52, 8.64, '#e9e4d0')
    return { plane, props: b.build() }
  }, [])

  useEffect(
    () => () => {
      built.plane.dispose()
      built.props.dispose()
    },
    [built],
  )

  return (
    <>
      <mesh geometry={built.plane} receiveShadow>
        <meshLambertMaterial map={tex.concreteAlbedo} color="#7d7b78" />
      </mesh>
      <mesh geometry={built.props} material={solid} castShadow receiveShadow />
      <RigidBody type="fixed" colliders={false} userData={{ place: 'lot' }}>
        <CuboidCollider args={[20, 0.5, 20]} position={[0, -0.5, 0]} />
        {/* Invisible fence just inside the lot's edge, taller than a jump */}
        <CuboidCollider args={[0.2, 2, H]} position={[-H + 0.25, 2, 0]} />
        <CuboidCollider args={[0.2, 2, H]} position={[H - 0.25, 2, 0]} />
        <CuboidCollider args={[H, 2, 0.2]} position={[0, 2, -H + 0.25]} />
        <CuboidCollider args={[H, 2, 0.4]} position={[0, 2, H - 0.65]} />
      </RigidBody>
    </>
  )
}

const dir = new THREE.Vector3()
const center = new THREE.Vector3()
const size = new THREE.Vector3()

/** Every frame at the lot: what's under the crosshair, and an outline around it. No allocations. */
function LookProbe() {
  const camera = useThree((s) => s.camera)
  const outline = useRef<THREE.LineSegments>(null)
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), [])
  useEffect(() => () => edges.dispose(), [edges])

  useFrame(() => {
    const lot = useLot.getState()
    const o = outline.current
    if (useGame.getState().phase !== 'base' || lot.panel) {
      if (lot.focus !== null) lot.setFocus(null)
      if (o) o.visible = false
      return
    }
    camera.getWorldDirection(dir)
    const hit = pick(camera.position, dir)
    lot.setFocus(hit ? hit.id : null)
    if (!o) return
    o.visible = !!hit
    if (hit) {
      hit.box.getCenter(center)
      hit.box.getSize(size)
      o.position.copy(center)
      o.scale.set(size.x + 0.04, size.y + 0.04, size.z + 0.04)
    }
  })

  return (
    <lineSegments ref={outline} geometry={edges} visible={false}>
      <lineBasicMaterial color="#ffe082" />
    </lineSegments>
  )
}
