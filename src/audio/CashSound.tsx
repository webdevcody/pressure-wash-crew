import { useEffect } from 'react'
import { onEarn } from '../game/progression/earnings'
import { playCash } from './coins'

/** Plays a coin sound for every payout (see coins.ts and effects/cash/config.ts). */
export function CashSound() {
  useEffect(() => onEarn(playCash), [])
  return null
}
