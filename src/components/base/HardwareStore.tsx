import { formatMoney, priceOf } from '../../game/progression/economy'
import { describeEffects } from '../../game/progression/describe'
import { upgradeStatus, useProgress } from '../../game/progression/progress'
import { SECTIONS } from '../../game/progression/sections'
import { UPGRADES, upgradesIn } from '../../game/progression/upgrades'

/** The store as a list: one block per section, one row per upgrade. (The walkable store replaces this.) */
export function HardwareStore() {
  const career = useProgress()
  const buy = useProgress((s) => s.buy)
  return (
    <div className="store">
      {SECTIONS.map((section) => (
        <section key={section.id} className="store-section" style={{ borderColor: section.color }}>
          <h3 style={{ color: section.color }}>{section.name}</h3>
          <p className="store-blurb">{section.blurb}</p>
          {upgradesIn(section.id).map((u) => {
            const status = upgradeStatus(u, career)
            const needs = u.requires?.filter((r) => !career.owned.includes(r)).map((r) => UPGRADES.find((x) => x.id === r)?.name ?? r)
            return (
              <div key={u.id} className={`store-item ${status}`}>
                <div className="store-item-text">
                  <strong>{u.name}</strong>
                  <span>{u.blurb}</span>
                  <span className="store-effects">{describeEffects(u)}</span>
                </div>
                {status === 'owned' ? (
                  <span className="store-owned">In the van</span>
                ) : (
                  <button id={`buy-${u.id}`} disabled={status !== 'available'} onClick={() => buy(u.id)} title={status === 'needs' ? `Needs ${needs?.join(', ')}` : undefined}>
                    {status === 'needs' ? `Needs ${needs?.join(', ')}` : `Buy ${formatMoney(priceOf(u.price))}`}
                  </button>
                )}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
