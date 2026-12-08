import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGame } from '../game/store'
import { drainPayouts, installSpotlessBonus, resetPayouts } from '../game/progression/payouts'

/** Pays for cleaning each frame while a job runs (see game/progression/payouts.ts). */
export function Payouts() {
  const runId = useGame((s) => s.runId)
  useEffect(installSpotlessBonus, [])
  useEffect(() => resetPayouts(), [runId])
  useFrame(() => {
    const g = useGame.getState()
    if (g.phase === 'playing') drainPayouts()
  })
  return null
}
