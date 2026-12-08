import './BaseScreen.css'
import { useState } from 'react'
import { formatMoney } from '../../game/progression/economy'
import { reputation, useProgress } from '../../game/progression/progress'
import { useGame } from '../../game/store'
import { lockPointer } from '../pointer'
import { SoundControl } from '../SoundControl'
import { HardwareStore } from './HardwareStore'
import { JobBoard } from './JobBoard'
import { VanGear } from './VanGear'

type Tab = 'jobs' | 'store' | 'van'

/**
 * Between jobs: the job board, the hardware store and what's in the van, as
 * menus. (The walkable van-and-store lot builds on the same pieces.)
 */
export function BaseScreen() {
  const [tab, setTab] = useState<Tab>('jobs')
  const money = useProgress((s) => s.money)
  const rep = reputation(useProgress())
  const startJob = useGame((s) => s.startJob)
  return (
    <div className="screen base-screen">
      <div className="panel base-panel">
        <div className="base-head">
          <h2>Pressure Wash Crew</h2>
          <div className="base-wallet">
            <span className="wallet-money" id="base-money">
              {formatMoney(money)}
            </span>
            <span className="wallet-rep">Reputation {rep}</span>
          </div>
        </div>
        <div className="base-tabs" role="tablist">
          <button role="tab" id="tab-jobs" className={tab === 'jobs' ? 'active' : 'secondary'} onClick={() => setTab('jobs')}>
            Job board
          </button>
          <button role="tab" id="tab-store" className={tab === 'store' ? 'active' : 'secondary'} onClick={() => setTab('store')}>
            Hardware store
          </button>
          <button role="tab" id="tab-van" className={tab === 'van' ? 'active' : 'secondary'} onClick={() => setTab('van')}>
            Van
          </button>
        </div>
        <div className="base-body">
          {tab === 'jobs' && (
            <JobBoard
              onStart={(job) => {
                startJob(job.id)
                lockPointer()
              }}
            />
          )}
          {tab === 'store' && <HardwareStore />}
          {tab === 'van' && <VanGear />}
        </div>
        <SoundControl />
      </div>
    </div>
  )
}
