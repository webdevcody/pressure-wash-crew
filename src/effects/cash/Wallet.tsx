import { useEffect, useRef } from 'react'
import { onEarn } from '../../game/progression/earnings'
import { formatMoney } from '../../game/progression/economy'
import { useProgress } from '../../game/progression/progress'
import { CASH_FEEDBACK, cashScale, cashStyle } from './config'
import './Wallet.css'

/**
 * The player's cash, counting up (or down) to the real balance instead of
 * jumping, with a gold bump on every payout. Updated straight into the DOM
 * from its own requestAnimationFrame loop, which only runs while the number
 * is still moving: no React renders, nothing at all when idle.
 * Drop it anywhere that shows money.
 */
export function Wallet({ className = '', id }: { className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const cfg = CASH_FEEDBACK.wallet
    let shown = useProgress.getState().money
    let target = shown
    let written = NaN
    let raf = 0
    let last = 0
    let bump: Animation | null = null

    const write = () => {
      const r = Math.round(shown)
      if (r === written) return
      written = r
      el.textContent = formatMoney(r)
    }

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const gap = target - shown
      const move = Math.max(Math.abs(gap) * (1 - Math.exp(-dt * cfg.rate)), cfg.minPerSecond * dt)
      shown = Math.abs(gap) <= move ? target : shown + Math.sign(gap) * move
      write()
      raf = shown === target ? 0 : requestAnimationFrame(step)
    }

    write()
    const unsub = useProgress.subscribe((s) => {
      if (s.money === target) return
      target = s.money
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(step)
    })

    const off = onEarn((e) => {
      if (!cashStyle(e.reason).bumpWallet) return
      const s = 1 + cfg.bump * cashScale(e.amount) * (e.reason === 'grime' ? 0.35 : 1)
      bump?.cancel()
      bump = el.animate(
        [
          { transform: `scale(${s})`, color: '#ffe680', textShadow: '0 0 16px rgba(255, 213, 74, .95), 0 2px 4px rgba(0,0,0,.6)' },
          { transform: 'scale(1)' },
        ],
        { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' },
      )
    })

    return () => {
      unsub()
      off()
      bump?.cancel()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <div ref={ref} id={id} className={`wallet ${className}`} />
}
