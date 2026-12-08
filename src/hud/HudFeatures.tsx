import type { ComponentType } from 'react'

/**
 * Self-contained HUD features (overlays shown only while a job is running)
 * mount here instead of being imported into Hud.tsx: add
 * src/hud/<nn>-<feature>.tsx that default-exports a component. Mounted
 * inside the HUD's full-screen, click-through layer, in file-name order.
 */
const files = import.meta.glob<{ default: ComponentType }>('./[0-9]*.tsx', { eager: true })
const features = Object.keys(files)
  .sort()
  .map((k) => ({ key: k, Feature: files[k].default }))

export function HudFeatures() {
  return (
    <>
      {features.map(({ key, Feature }) => (
        <Feature key={key} />
      ))}
    </>
  )
}
