import { describeEffects } from '../../game/progression/describe'
import { formatMoney, priceOf } from '../../game/progression/economy'
import { upgradeStatus, useProgress } from '../../game/progression/progress'
import { SECTIONS } from '../../game/progression/sections'
import { UPGRADES, type UpgradeDef } from '../../game/progression/upgrades'
import type { LookCard } from '../../game/lot/interact'
import { useLot } from '../../game/lot/interact'
import { playPurchase } from './sounds'

export function sectionOf(u: UpgradeDef) {
  return SECTIONS.find((s) => s.id === u.section)
}

function needsNames(u: UpgradeDef, owned: readonly string[]): string {
  return (u.requires ?? [])
    .filter((r) => !owned.includes(r))
    .map((r) => UPGRADES.find((x) => x.id === r)?.name ?? r)
    .join(' and ')
}

/** What a store item's card says: blurb, effects, and whether you can buy it. */
export function upgradeCard(u: UpgradeDef): LookCard {
  const career = useProgress.getState()
  const status = upgradeStatus(u, career)
  const price = priceOf(u.price)
  const section = sectionOf(u)
  const card: LookCard = {
    kicker: section?.name,
    color: section?.color,
    title: u.name,
    lines: [u.blurb, describeEffects(u)].filter(Boolean),
  }
  if (status === 'owned') card.status = { text: 'In your van', tone: 'owned' }
  else if (status === 'needs') card.status = { text: `Needs the ${needsNames(u, career.owned)} first`, tone: 'muted' }
  else if (status === 'poor') card.status = { text: `${formatMoney(price)} · you need ${formatMoney(price - career.money)} more`, tone: 'warn' }
  else card.action = `Buy for ${formatMoney(price)}`
  return card
}

/** E on a store item: buy it, and say what happened. */
export function buyFromStore(u: UpgradeDef) {
  const career = useProgress.getState()
  const result = career.buy(u.id)
  const say = useLot.getState().say
  if (result === 'ok') {
    playPurchase()
    say(`Bought the ${u.name}. It's in your van.`, 'owned')
  } else if (result === 'poor') say(`You need ${formatMoney(priceOf(u.price) - career.money)} more for the ${u.name}.`, 'warn')
  else if (result === 'needs') say(`Get the ${needsNames(u, career.owned)} first.`, 'muted')
  else if (result === 'owned') say(`The ${u.name} is already in your van.`, 'muted')
}
