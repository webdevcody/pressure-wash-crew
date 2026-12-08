import { NOZZLES } from '../../game/nozzles'
import { describeEffects } from '../../game/progression/describe'
import { gearModifiers, ownedNozzles, ownedUpgrades } from '../../game/progression/gear'
import { MODIFIER_LABELS, type Modifiers } from '../../game/progression/modifiers'
import { useProgress } from '../../game/progression/progress'

/** What's in the van: tips on the gun, owned upgrades, and the combined bonuses. */
export function VanGear() {
  const owned = useProgress((s) => s.owned)
  const mods = gearModifiers(owned)
  const tips = ownedNozzles(owned)
  const bonuses = (Object.keys(mods) as (keyof Modifiers)[]).filter((k) => Math.abs(mods[k] - 1) > 0.001)
  return (
    <div className="van">
      <h3>Tips on the gun</h3>
      <div className="van-tips">
        {tips.map((i) => (
          <span key={i} className="van-tip">
            <span className="tip" style={{ background: NOZZLES[i].color }} /> {NOZZLES[i].label} {NOZZLES[i].name}
          </span>
        ))}
      </div>
      <h3>Gear</h3>
      {owned.length === 0 ? (
        <p className="store-blurb">Just the stock 2,000 PSI pump. The hardware store has upgrades.</p>
      ) : (
        <ul className="van-gear">
          {ownedUpgrades(owned).map((u) => (
            <li key={u.id}>
              <strong>{u.name}</strong> <span>{describeEffects(u)}</span>
            </li>
          ))}
        </ul>
      )}
      {bonuses.length > 0 && (
        <p className="van-bonus">
          {bonuses.map((k) => `${MODIFIER_LABELS[k]} x${mods[k].toFixed(2)}`).join(' · ')}
        </p>
      )}
    </div>
  )
}
