/** Lock the mouse to the canvas for mouse look. */
export function lockPointer() {
  const canvas = document.querySelector('canvas')
  // requestPointerLock can reject (e.g. headless or user gesture rules); the
  // game still runs, mouse look just won't work until the player clicks.
  try {
    const r = canvas?.requestPointerLock() as unknown
    if (r instanceof Promise) r.catch(() => {})
  } catch {
    /* ignore */
  }
}
