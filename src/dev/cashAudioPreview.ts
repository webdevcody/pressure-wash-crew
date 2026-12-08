import { scheduleCashTick, scheduleCoin, scheduleRegister } from '../audio/coins'
import { CASH_FEEDBACK } from '../effects/cash/config'

/**
 * Renders the cash sounds offline for listening without playing:
 *
 *   0-1.5 s grime ticks · 1.8 s coin · 2.6 s heavy coin
 *   3.6-5.2 s a six-stain streak (climbing) · 6 s register (spotless / payday)
 *
 * In the browser console of `pnpm dev`:
 *   (await import('/src/dev/cashAudioPreview.ts')).playCashPreview()
 * Not imported by the game, so it never ships in the bundle.
 */
function schedule(ctx: BaseAudioContext, out: AudioNode, t0: number) {
  const light = { pitch: 0, heavy: false }
  for (let t = 0.1; t < 1.5; t += 0.13) scheduleCashTick(ctx, out, t0 + t, light)
  scheduleCoin(ctx, out, t0 + 1.8, light)
  scheduleCoin(ctx, out, t0 + 2.6, { pitch: 0, heavy: true })
  CASH_FEEDBACK.streak.pitches.slice(0, 6).forEach((pitch, i) => scheduleCoin(ctx, out, t0 + 3.6 + i * 0.3, { pitch, heavy: false }))
  scheduleRegister(ctx, out, t0 + 6, light)
}

/** The preview as stereo samples (same mix level as the game's default volume). */
export async function renderCashPreview(seconds = 8) {
  const rate = 44100
  const ctx = new OfflineAudioContext(2, rate * seconds, rate)
  const master = ctx.createGain()
  master.gain.value = 0.49
  master.connect(ctx.destination)
  schedule(ctx, master, 0)
  const buf = await ctx.startRendering()
  return { sampleRate: rate, left: Array.from(buf.getChannelData(0)), right: Array.from(buf.getChannelData(1)) }
}

/** Play the preview live (needs a click on the page first to unlock audio). */
export function playCashPreview() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0.49
  master.connect(ctx.destination)
  schedule(ctx, master, ctx.currentTime + 0.05)
}
