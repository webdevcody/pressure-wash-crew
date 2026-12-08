import { useEffect, useRef } from 'react'
import { onEarn, type EarnEvent } from '../../game/progression/earnings'
import { formatMoney } from '../../game/progression/economy'
import { CASH_FEEDBACK, cashScale, cashStyle } from './config'
import { streakOf } from './streak'
import './CashPopups.css'

/*
 * "+$12" popups around the crosshair whenever cash comes in. Built once as a
 * small pool of DOM nodes and animated with the Web Animations API, so there
 * is no React render and no per-frame script: work happens only when a
 * payout arrives. Look and timing are in config.ts.
 */

interface Popup {
  el: HTMLDivElement
  amt: HTMLSpanElement
  label: HTMLSpanElement
  anim: Animation | null
}

/** A running total for 'merge' reasons (grime): one popup that ticks up. */
interface Merged extends Popup {
  total: number
}

function makePopup(parent: HTMLElement, className: string): Popup {
  const el = document.createElement('div')
  el.className = `cash-pop ${className}`
  const amt = document.createElement('span')
  amt.className = 'cash-amt'
  const label = document.createElement('span')
  label.className = 'cash-label'
  el.append(amt, label)
  parent.append(el)
  return { el, amt, label, anim: null }
}

function fill(p: Popup, e: EarnEvent, amount: number, showLabel: boolean, color: string) {
  p.amt.textContent = `+${formatMoney(amount)}`
  p.amt.style.color = color
  p.label.textContent = showLabel ? e.label : ''
  p.label.style.display = showLabel && e.label ? '' : 'none'
}

const at = (x: number, y: number, s: number) => `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${s})`

export function CashPopups() {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    const cfg = CASH_FEEDBACK.popup
    const pool: Popup[] = []
    for (let i = 0; i < cfg.pool; i++) pool.push(makePopup(layer, ''))
    const merged = new Map<string, Merged>()
    let next = 0
    let spot = 0

    const pop = (e: EarnEvent, banner: boolean) => {
      const style = cashStyle(e.reason)
      const p = pool[next]
      next = (next + 1) % pool.length
      p.anim?.cancel()
      fill(p, e, e.amount, style.showLabel, style.color)
      p.el.className = banner ? 'cash-pop cash-banner' : 'cash-pop'

      const streak = streakOf(e)
      const grow = Math.min(CASH_FEEDBACK.streak.popupGrowMax, Math.max(0, streak - 1) * CASH_FEEDBACK.streak.popupGrow)
      const s = cashScale(e.amount) * (1 + grow) * (banner ? 1.3 : 1)
      let x = 0
      let y = -175
      if (!banner) {
        const sp = cfg.spots[spot]
        spot = (spot + 1) % cfg.spots.length
        x = sp[0] + (Math.random() - 0.5) * 16
        y = sp[1] + (Math.random() - 0.5) * 10
      }
      const rise = banner ? cfg.rise * 0.5 : cfg.rise
      p.anim = p.el.animate(
        [
          { transform: at(x, y + 10, s * 0.3), opacity: 0 },
          { transform: at(x, y, s * 1.3), opacity: 1, offset: 0.08 },
          { transform: at(x, y - 4, s), opacity: 1, offset: 0.18 },
          { transform: at(x, y - rise * 0.6, s), opacity: 1, offset: 0.7 },
          { transform: at(x, y - rise, s * 0.9), opacity: 0 },
        ],
        { duration: cfg.life * 1000 * (banner ? 1.5 : 1), easing: 'ease-out', fill: 'forwards' },
      )
    }

    const tick = (e: EarnEvent) => {
      const style = cashStyle(e.reason)
      let m = merged.get(e.reason)
      if (!m) {
        m = { ...makePopup(layer, 'cash-merged'), total: 0 }
        merged.set(e.reason, m)
      }
      const live = m.anim?.playState === 'running'
      m.anim?.cancel()
      m.total = live ? m.total + e.amount : e.amount
      fill(m, e, m.total, style.showLabel, style.color)
      // Below and right of the crosshair, out of the way of stain popups.
      const x = 46
      const y = 30
      const hold = cfg.mergeHold * 1000
      const fade = 350
      m.anim = m.el.animate(
        [
          { transform: at(x, y, live ? 1.18 : 0.6), opacity: 1 },
          { transform: at(x, y, 1), opacity: 1, offset: 120 / (hold + fade) },
          { transform: at(x, y, 1), opacity: 1, offset: hold / (hold + fade) },
          { transform: at(x, y - 12, 0.95), opacity: 0 },
        ],
        { duration: hold + fade, easing: 'ease-out', fill: 'forwards' },
      )
    }

    const off = onEarn((e) => {
      const kind = cashStyle(e.reason).popup
      if (kind === 'pop') pop(e, false)
      else if (kind === 'banner') pop(e, true)
      else if (kind === 'merge') tick(e)
    })
    return () => {
      off()
      for (const p of pool) p.anim?.cancel()
      for (const m of merged.values()) m.anim?.cancel()
      layer.replaceChildren()
    }
  }, [])

  return <div ref={layerRef} className="cash-layer" aria-hidden="true" />
}
