// Walkthrough for the walkable lot between jobs: arrive at the van, look in
// the back, walk into the hardware store, inspect and buy an upgrade, see it
// in the van, open the job board and take a job.
// Run: pnpm pr:capture --scenario scripts/pr/scenarios/lot.mjs
export default async ({ page, sleep, pose, debug }) => {
  await sleep(1000) // menu
  await page.click('#start-button')
  if (!debug || !(await page.evaluate(() => window.__pwc.game.getState().phase === 'base'))) {
    await sleep(3000) // builds before the lot: whatever start shows
    return
  }
  await sleep(1500)
  // Glide between poses so the video reads as walking.
  let at = null
  const walk = async (pos, lookAt, steps = 24, ms = 60) => {
    const from = at ?? { pos, lookAt }
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const e = t * t * (3 - 2 * t)
      const lerp = (a, b) => a.map((v, k) => v + (b[k] - v) * e)
      await pose({ pos: lerp(from.pos, pos), lookAt: lerp(from.lookAt, lookAt) })
      await sleep(ms)
    }
    at = { pos, lookAt }
  }
  at = { pos: [1.5, 1, 12], lookAt: [-4.2, 1.3, 3.5] }
  await walk([-6.6, 1, 8.8], [-6.8, 1.3, 4.4])
  await sleep(1200)
  await walk([-6.6, 1, 8.4], [-7.3, 1.4, 4.8], 14) // an empty spot
  await sleep(1500)
  await walk([0, 1, 2], [0, 1.6, -6])
  await walk([0, 1, -6], [0, 1.4, -14])
  await sleep(1200)
  await walk([-7.2, 1, -11.4], [-8.6, 1.2, -14]) // the 2,800 PSI pump
  await sleep(1500)
  await page.evaluate(() => window.__pwc.giveMoney(300))
  await sleep(600)
  await page.keyboard.press('KeyE')
  await sleep(2000)
  await walk([0, 1, -6], [0, 1.6, 4])
  await walk([-6.6, 1, 8.6], [-6.9, 1.3, 4.6])
  await sleep(1500)
  await walk([-3.2, 1, 9.8], [-3.2, 1.6, 7])
  await sleep(800)
  await page.keyboard.press('KeyE')
  await sleep(2500)
  await page.click('#job-fence-refresh')
  await sleep(2500)
}
