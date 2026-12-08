import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { useGame } from '../../game/store'
import { bodyPlace, placeOf, type Place } from '../../game/places'

/**
 * Only the current place's fixed bodies are solid (see game/places.ts). Runs
 * synchronously on every phase change, so a teleport in the same tick lands
 * on the right colliders, and re-applies when bodies are added. Per frame:
 * one integer compare.
 */
function PlaceGate() {
  const { world } = useRapier()
  const applied = useRef<{ place: Place | null; bodies: number }>({ place: null, bodies: -1 })

  useEffect(() => {
    const apply = (place: Place) => {
      world.forEachRigidBody((b) => {
        if (!b.isFixed()) return
        const on = bodyPlace(b.userData) === place
        if (b.isEnabled() !== on) b.setEnabled(on)
      })
      applied.current = { place, bodies: world.bodies.len() }
    }
    apply(placeOf(useGame.getState().phase))
    return useGame.subscribe((s, prev) => {
      if (placeOf(s.phase) !== placeOf(prev.phase)) apply(placeOf(s.phase))
    })
  }, [world])

  useFrame(() => {
    const a = applied.current
    if (a.place === null || world.bodies.len() === a.bodies) return
    // Bodies were added or removed (a place mounted later): gate them too.
    const place = a.place
    world.forEachRigidBody((b) => {
      if (!b.isFixed()) return
      const on = bodyPlace(b.userData) === place
      if (b.isEnabled() !== on) b.setEnabled(on)
    })
    a.bodies = world.bodies.len()
  })

  return null
}

export default PlaceGate
