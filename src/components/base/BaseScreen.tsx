import './BaseScreen.css'
import { useEffect, useState } from 'react'
import { formatMoney } from '../../game/progression/economy'
import { reputation, useProgress } from '../../game/progression/progress'
import { useGame } from '../../game/store'
import { interactableById, useLot, type LookCard } from '../../game/lot/interact'
import { lockPointer } from '../pointer'
import { SoundControl } from '../SoundControl'
import { JobBoard } from './JobBoard'

/**
 * The HTML side of the lot between jobs (the 3D side is components/lot/):
 * wallet, crosshair, the card for whatever you're looking at, toasts, and
 * the job board panel opened from the board by the van.
 */
export function BaseScreen() {
  const panel = useLot((s) => s.panel)
  const locked = usePointerLocked()

  // Arriving here follows a click, so the mouse can be captured right away.
  useEffect(() => {
    lockPointer()
  }, [])

  // Click the world to capture the mouse again.
  useEffect(() => {
    const down = (e: MouseEvent) => {
      if (useLot.getState().panel || document.pointerLockElement) return
      if ((e.target as Element | null)?.closest?.('.lot-panel, button, a, input, label')) return
      lockPointer()
    }
    window.addEventListener('mousedown', down)
    return () => window.removeEventListener('mousedown', down)
  }, [])

  // A panel needs the mouse; Esc closes it.
  useEffect(() => {
    if (!panel) return
    document.exitPointerLock?.()
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') useLot.getState().openPanel(null)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [panel])

  return (
    <div className="lot-hud">
      {!panel && <div className="crosshair" />}
      {!panel && <Wallet />}
      {!panel && <FocusCard />}
      <Toast />
      {!panel && (
        <div className={`lot-hint ${locked ? '' : 'unlocked'}`}>
          {locked ? (
            <>
              <kbd>WASD</kbd> walk · <kbd>E</kbd> buy / use · <kbd>Esc</kbd> free the mouse
            </>
          ) : (
            <>Click to look around · look at the van, the store shelves or the job board</>
          )}
        </div>
      )}
      {panel === 'jobs' && <JobsPanel />}
    </div>
  )
}

function usePointerLocked() {
  const [locked, setLocked] = useState(() => document.pointerLockElement != null)
  useEffect(() => {
    const on = () => setLocked(document.pointerLockElement != null)
    document.addEventListener('pointerlockchange', on)
    return () => document.removeEventListener('pointerlockchange', on)
  }, [])
  return locked
}

function Wallet() {
  const money = useProgress((s) => s.money)
  const rep = reputation(useProgress())
  return (
    <div className="lot-wallet">
      <span className="wallet-money" id="base-money">
        {formatMoney(money)}
      </span>
      <span className="wallet-rep">Reputation {rep}</span>
    </div>
  )
}

/** The card for what's under the crosshair; recomputed when the career changes (money, gear). */
function FocusCard() {
  const focus = useLot((s) => s.focus)
  useProgress()
  const it = interactableById(focus)
  const card: LookCard | undefined = it?.card?.()
  if (!it || !card) return null
  return (
    <div className="look-card" id="look-card">
      {card.kicker && (
        <div className="look-kicker" style={card.color ? { color: card.color } : undefined}>
          {card.kicker}
        </div>
      )}
      <div className="look-title">{card.title}</div>
      {card.lines.map((l, i) => (
        <div key={i} className={i === 1 ? 'look-effects' : 'look-line'}>
          {l}
        </div>
      ))}
      {card.status && <div className={`look-status ${card.status.tone}`}>{card.status.text}</div>}
      {card.action && it.use && (
        <div className="look-action">
          <kbd>E</kbd> {card.action}
        </div>
      )}
    </div>
  )
}

function Toast() {
  const toast = useLot((s) => s.toast)
  const [shown, setShown] = useState<number | null>(null)
  useEffect(() => {
    if (!toast) return
    setShown(toast.n)
    const t = window.setTimeout(() => setShown(null), 2600)
    return () => window.clearTimeout(t)
  }, [toast])
  if (!toast || shown !== toast.n) return null
  return (
    <div key={toast.n} className={`lot-toast ${toast.tone}`} id="lot-toast">
      {toast.text}
    </div>
  )
}

function JobsPanel() {
  const startJob = useGame((s) => s.startJob)
  const close = () => {
    useLot.getState().openPanel(null)
    lockPointer()
  }
  return (
    <div className="lot-panel-backdrop">
      <div className="panel lot-panel">
        <div className="base-head">
          <h2>Job board</h2>
          <Wallet />
        </div>
        <div className="base-body">
          <JobBoard
            onStart={(job) => {
              useLot.getState().openPanel(null)
              startJob(job.id)
              lockPointer()
            }}
          />
        </div>
        <div className="buttons">
          <button className="secondary" id="close-jobs" onClick={close}>
            Back to the lot (Esc)
          </button>
        </div>
        <SoundControl />
      </div>
    </div>
  )
}
