// Walkthrough for the progression foundation: base screen -> job board ->
// take a job -> stains pay out as they're cleared -> payday -> buy boots in
// the hardware store (walkable lot) -> a harder job unlocks.
// Run: pnpm pr:capture --scenario scripts/pr/scenarios/progression.mjs
const Y = 0.85

export default async ({ page, sleep, pose, spray, debug }) => {
  await sleep(1000) // menu
  if (!debug || !(await page.evaluate(() => typeof window.__pwc.startJob === 'function'))) {
    // Builds before progression: just play the level.
    await page.click('#start-button')
    await sleep(3000)
    return
  }
  await page.click('#start-button')
  await sleep(1500)
  await openJobBoard()
  await page.click('#job-driveway-rinse')
  await sleep(800)
  await page.evaluate(() => window.__pwc.game.getState().setPaused(false))

  // Wash a mildew patch on the driveway edge until it pays.
  const mildew = await page.evaluate(() => window.__pwc.findStain('driveway', 1))
  const target = mildew ?? [7, 0, 1]
  const from = [target[0] + (target[0] > 7 ? -1.2 : 1.2), Y, target[2] + 1.5]
  await pose({ pos: from, lookAt: target })
  await sleep(500)
  await spray(true)
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 4
    await pose({ pos: from, lookAt: [target[0] + Math.cos(a) * 0.35, 0, target[2] + Math.sin(a) * 0.35 * (i / 40)] })
    await sleep(120)
  }
  await spray(false)
  await sleep(800)
  // Finish the rest instantly to show payday.
  await page.evaluate(() => window.__pwc.cleanAll())
  await sleep(3500)
  await page.click('#back-to-base')
  await sleep(1000)
  // Walk to the gear shelf and buy the work boots, then check the board.
  await lookAtItem('work-boots')
  await sleep(1200)
  await page.keyboard.press('KeyE')
  await sleep(1500)
  await openJobBoard()
  await sleep(2500)

  // At the lot (components/lot/): look at the job board and press E.
  async function openJobBoard() {
    if (await page.evaluate(() => !!document.querySelector('#job-driveway-rinse'))) return
    await pose({ pos: [-3.2, 1, 9.8], lookAt: [-3.2, 1.6, 7] })
    await sleep(400)
    await page.keyboard.press('KeyE')
    await sleep(1200)
  }
  // Stand in front of a store item (by upgrade id) and look at it.
  async function lookAtItem(id) {
    const box = await page.evaluate((i) => {
      const b = window.__pwc.lotBox?.(`store:${i}`)
      return b ? [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z] : null
    }, id)
    if (!box) return
    const c = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2]
    await pose({ pos: [c[0], 1, c[2] + 2.4], lookAt: c })
  }
}
