import { formatTime, useGame } from '../game/store'
import { jobById } from '../game/progression/jobs'
import { EARN_REASON_LABELS } from '../game/progression/earnings'
import { formatMoney } from '../game/progression/economy'
import { useProgress } from '../game/progression/progress'
import { MenuControls } from './ControlsHelp'
import { SoundControl } from './SoundControl'
import { lockPointer } from './pointer'

export function MenuScreen() {
  const goToBase = useGame((s) => s.goToBase)
  const money = useProgress((s) => s.money)
  const started = useProgress((s) => s.owned.length > 0 || Object.keys(s.jobs).length > 0 || s.money > 0)
  return (
    <div className="screen">
      <div className="panel">
        <h1>Pressure Wash Crew</h1>
        <p className="sub">Your own pressure washing business</p>
        <p>Take jobs, blast every stain clean, get paid, and upgrade your gear.</p>
        <MenuControls />
        <SoundControl />
        {started && <p className="best">Wallet: {formatMoney(money)}</p>}
        <button id="start-button" onClick={goToBase}>
          {started ? 'Back to work' : 'Start your business'}
        </button>
      </div>
    </div>
  )
}

export function PauseScreen() {
  const goToBase = useGame((s) => s.goToBase)
  return (
    <div className="screen clickable" onClick={lockPointer}>
      <div className="panel">
        <h2>Paused</h2>
        <p>Click to keep washing</p>
        <SoundControl />
        <button
          className="secondary"
          onClick={(e) => {
            e.stopPropagation()
            goToBase()
          }}
        >
          Quit job (no pay)
        </button>
      </div>
    </div>
  )
}

/** Payday: what this job paid, line by line. */
export function ScoreScreen() {
  const lastTime = useGame((s) => s.lastTime)
  const newRecord = useGame((s) => s.newRecord)
  const ledger = useGame((s) => s.ledger)
  const beatPar = useGame((s) => s.beatPar)
  const firstClear = useGame((s) => s.firstClear)
  const job = jobById(useGame((s) => s.jobId))
  const startRun = useGame((s) => s.startRun)
  const goToBase = useGame((s) => s.goToBase)
  const bestTime = useProgress((s) => (job ? (s.jobs[job.id]?.bestTime ?? null) : null))
  const money = useProgress((s) => s.money)

  // Known reasons in their order, then anything else a feature paid out.
  const reasons = [...Object.keys(EARN_REASON_LABELS), ...Object.keys(ledger).filter((r) => !(r in EARN_REASON_LABELS))]
  const lines = reasons.filter((r) => (ledger[r] ?? 0) > 0)
  const total = lines.reduce((sum, r) => sum + ledger[r], 0)

  return (
    <div className="screen">
      <div className="panel payday">
        <h2>Payday!</h2>
        {job && <p className="sub">{job.title} · {job.client}</p>}
        {firstClear && <div className="record">First clear: reputation +1</div>}
        {newRecord && !firstClear && <div className="record">New fastest time!</div>}
        {lines.map((r) => (
          <div key={r} className="score-row">
            <span>
              {EARN_REASON_LABELS[r] ?? r}
              {r === 'speed' && beatPar && job ? ` (under ${formatTime(job.parTime)})` : ''}
            </span>
            <strong>{formatMoney(ledger[r])}</strong>
          </div>
        ))}
        <div className="score-row total">
          <span>Total</span>
          <strong id="payday-total">{formatMoney(total)}</strong>
        </div>
        <div className="score-row">
          <span>Your time</span>
          <strong>{lastTime != null ? formatTime(lastTime) : '-'}</strong>
        </div>
        <div className="score-row">
          <span>Fastest time</span>
          <strong>{bestTime != null ? formatTime(bestTime) : '-'}</strong>
        </div>
        <p className="best">Wallet: {formatMoney(money)}</p>
        <div className="buttons">
          <button id="back-to-base" onClick={goToBase}>
            Back to the van
          </button>
          <button
            className="secondary"
            onClick={() => {
              startRun()
              lockPointer()
            }}
          >
            Do it again
          </button>
        </div>
      </div>
    </div>
  )
}
