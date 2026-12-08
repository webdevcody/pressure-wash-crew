import type { ComponentType } from 'react'

/**
 * Scene features that need physics (colliders, rigid bodies) mount here,
 * inside <Physics>: add src/scene/physics/<nn>-<feature>.tsx that
 * default-exports a component. Features without physics go in src/scene/.
 */
const files = import.meta.glob<{ default: ComponentType }>('./[0-9]*.tsx', { eager: true })
const features = Object.keys(files)
  .sort()
  .map((k) => ({ key: k, Feature: files[k].default }))

export function PhysicsFeatures() {
  return (
    <>
      {features.map(({ key, Feature }) => (
        <Feature key={key} />
      ))}
    </>
  )
}
