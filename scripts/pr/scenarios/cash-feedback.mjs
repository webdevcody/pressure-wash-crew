// Walkthrough for cash feedback: spray a stain on the house front while
// payouts come in (grime ticking into one running total, stains popping with
// sparkles and a climbing streak), the wallet counting up, then a spotless
// wall banner. Payouts go through the debug earn(), the same path the game
// uses, because the cloud's software GPU is too slow to clear stains live.
// Run: pnpm pr:capture --scenario scripts/pr/scenarios/cash-feedback.mjs
const Y = 1

export default async ({ page, sleep, pose, spray, startRun, debug }) => {
  await startRun()
  if (!debug) {
    await sleep(3000)
    return
  }
  const target = (await page.evaluate(() => window.__pwc.findStain('house-front', 1))) ?? [2.1, 0.9, -2.99]
  const from = [target[0], Y, target[2] + 2.4]
  await pose({ pos: from, lookAt: target })
  await sleep(600)
  const has = await page.evaluate(() => typeof window.__pwc.earn === 'function')

  const earn = (e) =>
    page.evaluate((e) => {
      const g = window.__pwc
      const s = g.runtime.surfaces.find((x) => x.def.id === 'house-front')
      const patch = e.patch ? Math.min(e.patch, s.patchCount) : undefined
      g.earn({ ...e, surface: s, patch, stain: patch ? s.patchType[patch] : undefined })
    }, e)

  await spray(true)
  // Grime ticks merge into one running total near the crosshair.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    await pose({ pos: from, lookAt: [target[0] + Math.cos(a) * 0.3, target[1] + Math.sin(a) * 0.2, target[2]] })
    if (has) await earn({ reason: 'grime', amount: 1, scaled: true, label: 'Grime' })
    await sleep(160)
  }
  // A run of stains: each one pops, sparkles, and the coin climbs.
  const stains = [
    ['Mildew', 12],
    ['Streak', 8],
    ['Stuck-on', 18],
    ['Oil stain', 30],
  ]
  for (let i = 0; i < stains.length; i++) {
    if (has) await earn({ reason: 'stain', amount: stains[i][1], label: stains[i][0], patch: i + 1 })
    await sleep(500)
    if (has) await earn({ reason: 'grime', amount: 2, scaled: true, label: 'Grime' })
    await sleep(300)
  }
  await spray(false)
  await sleep(1200)
  // A wall finished: the spotless banner (and the existing celebration).
  if (has) {
    await page.evaluate(() => window.__pwc.celebrate?.('house-front'))
    await earn({ reason: 'spotless', amount: 25, label: 'Front wall spotless' })
  }
  await sleep(2500)
}
