import './NozzleHud.css'
import { NOZZLES } from '../game/nozzles'
import { useMemo } from 'react'
import { STAINS, cleaningPower } from '../game/stains'
import { useGame } from '../game/store'
import { useProgress } from '../game/progression/progress'
import { gearModifiers, ownedNozzles } from '../game/progression/gear'

/** Indices of the nozzles the player owns, re-rendering when that changes. */
function useOwnedNozzles(): number[] {
  const owned = useProgress((s) => s.owned)
  return useMemo(() => ownedNozzles(owned), [owned])
}

/** Crosshair shaped like the current nozzle's spray. */
export function Crosshair() {
  const spraying = useGame((s) => s.spraying)
  const nozzle = NOZZLES[useGame((s) => s.nozzle)]
  const vertical = useGame((s) => s.fanVertical)
  const shape = nozzle.soap ? 'soap' : nozzle.shape === 'fan' ? `fan ${vertical ? 'vertical' : ''}` : nozzle.shape
  return <div className={`crosshair ${shape} ${nozzle.id} ${spraying ? 'spraying' : ''}`} />
}

/** Row of tips at the bottom of the screen, with the active one lit. */
export function NozzlePicker() {
  const current = useGame((s) => s.nozzle)
  const vertical = useGame((s) => s.fanVertical)
  const owned = useOwnedNozzles()
  const n = NOZZLES[current]
  return (
    <div className="nozzle-picker">
      <div className="nozzle-row">
        <kbd>Q</kbd>
        {owned.map((i) => NOZZLES[i]).map((t, k) => (
          <div key={t.id} className={`nozzle-chip ${owned[k] === current ? 'active' : ''}`}>
            <span className="tip" style={{ background: t.color }} />
            <span className="nozzle-label">{t.label}</span>
            <span className="nozzle-name">{t.name}</span>
          </div>
        ))}
        <kbd>E</kbd>
      </div>
      <div className="nozzle-blurb">
        {n.blurb}
        {n.shape === 'fan' && (
          <span className="fan-dir">
            {' '}
            · <kbd>R</kbd> line is {vertical ? 'vertical' : 'horizontal'}
          </span>
        )}
      </div>
    </div>
  )
}

/** Names the stain under the crosshair and says when the tip is wrong for it. */
export function AimHint() {
  const aim = useGame((s) => s.aim)
  const nozzleIndex = useGame((s) => s.nozzle)
  const ownedIds = useProgress((s) => s.owned)
  const kit = useOwnedNozzles()
  const pressureMul = useMemo(() => gearModifiers(ownedIds).pressure, [ownedIds])
  if (aim.stain < 0) return null
  const stain = STAINS[aim.stain]
  const n = NOZZLES[nozzleIndex]
  const soapHelps = stain.soapedHardness < stain.hardness
  const hardness = stain.hardness + (stain.soapedHardness - stain.hardness) * aim.soap

  let text: string = stain.name
  let tone = ''
  if (aim.outOfRange) {
    text = `${stain.name} · out of range for ${n.label}, move closer`
    tone = 'warn'
  } else if (n.soap) {
    if (!soapHelps) {
      text = `${stain.name} · soap won't loosen this`
      tone = 'warn'
    } else if (aim.soap >= 0.8) {
      text = `${stain.name} · soaped! Switch tips and rinse`
      tone = 'good'
    } else {
      text = `${stain.name} · soaping…`
    }
  } else if (cleaningPower(n.pressure * pressureMul, hardness) < 0.5) {
    tone = 'warn'
    const hasSoap = kit.some((i) => NOZZLES[i].soap)
    if (soapHelps && hasSoap && aim.soap < 0.8 && cleaningPower(n.pressure * pressureMul, stain.soapedHardness) >= 0.5) {
      text = `${stain.name} · too greasy, soap it first`
    } else {
      // Gentlest owned tip that can still handle it.
      const fit = kit
        .map((i) => NOZZLES[i])
        .filter((t) => !t.soap && cleaningPower(t.pressure * pressureMul, hardness) >= 0.5)
        .sort((a, b) => a.pressure - b.pressure)[0]
      text = fit
        ? `${stain.name} · too tough for ${n.label}, try ${fit.label} ${fit.name}`
        : soapHelps && hasSoap
          ? `${stain.name} · too tough, soap it first`
          : `${stain.name} · too tough for your gear, the hardware store can help`
    }
  } else if (stain.light && n.pressure >= 0.75) {
    text = `${stain.name} · a wider tip cleans this faster`
  } else {
    tone = 'good'
  }

  return <div className={`aim-hint ${tone}`}>{text}</div>
}
