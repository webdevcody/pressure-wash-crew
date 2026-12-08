import { STAINS } from '../../game/stains'
import { JOBS, type JobDef } from '../../game/progression/jobs'
import { formatMoney, payout } from '../../game/progression/economy'
import { gearCheck, jobStains } from '../../game/progression/gear'
import { isJobOpen, reputation, useProgress } from '../../game/progression/progress'
import { formatTime } from '../../game/store'

export function Stars({ n, max = 5 }: { n: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${n} of ${max} stars`}>
      {'★'.repeat(n)}
      <span className="stars-off">{'★'.repeat(Math.max(0, max - n))}</span>
    </span>
  )
}

/** Every job in the registry as a card: pay, difficulty, gear check, and a start button. */
export function JobBoard({ onStart }: { onStart: (job: JobDef) => void }) {
  // Re-render on any career change (money, owned gear, finished jobs).
  const career = useProgress()
  const rep = reputation(career)
  return (
    <div className="job-board">
      {JOBS.map((job) => {
        const open = isJobOpen(job, career)
        const check = gearCheck(job, career.owned)
        const record = career.jobs[job.id]
        const stains = jobStains(job)
          .map((t) => STAINS[t].name)
          .join(', ')
        return (
          <div key={job.id} className={`job-card ${open ? '' : 'locked'}`}>
            <div className="job-head">
              <h3>{job.title}</h3>
              <Stars n={job.difficulty} />
            </div>
            <div className="job-client">{job.client}</div>
            <p className="job-blurb">{job.blurb}</p>
            <div className="job-facts">
              <span>
                Pay <strong>{formatMoney(payout(job.fee))}</strong> + stains
              </span>
              <span>Par {formatTime(job.parTime)}</span>
              {record?.bestTime != null && <span>Best {formatTime(record.bestTime)}</span>}
            </div>
            <div className="job-stains">{stains}</div>
            {!open ? (
              <div className="job-note">
                Finish {job.unlockRep - rep} more different job{job.unlockRep - rep === 1 ? '' : 's'} to unlock
              </div>
            ) : !check.ok ? (
              <div className="job-note warn">
                Your gear can't clean {check.missing.map((t) => STAINS[t].name).join(', ')} yet.
                {check.suggestions.length > 0 && <> Try: {check.suggestions.map((u) => u.name).join(' or ')}.</>}
              </div>
            ) : null}
            <button id={`job-${job.id}`} disabled={!open || !check.ok} onClick={() => onStart(job)}>
              {record?.completions ? 'Do it again' : 'Take the job'}
            </button>
          </div>
        )
      })}
    </div>
  )
}
