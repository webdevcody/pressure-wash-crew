import { useEffect, useMemo } from 'react'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { CityBuilder } from '../city/builder'
import { LOT } from '../../game/lot/layout'
import { addInteractable, useLot } from '../../game/lot/interact'
import { JOBS } from '../../game/progression/jobs'
import { formatMoney, payout } from '../../game/progression/economy'
import { gearCheck } from '../../game/progression/gear'
import { isJobOpen, useProgress } from '../../game/progression/progress'
import { fitText, QuadBatch, roundRect, type Region } from './labels'
import { box3, bx, lotAssets, useCareerEffect } from './shared'

const B = LOT.board
const NOTES = { cols: 3, rows: 2, w: 0.56, h: 0.44 }

/**
 * A notice board on a post by the van, pinned with a note per job (JOBS),
 * so new jobs show up on it. Look at it and press E to open the job board.
 */
export function JobBoardPost() {
  const { solid, atlas, labels } = lotAssets()

  const built = useMemo(() => {
    const b = new CityBuilder()
    const q = new QuadBatch(atlas)
    const { x, z } = B
    for (const s of [-1, 1]) bx(b, x + s * 1.05 - 0.07, 0, z - 0.07, x + s * 1.05 + 0.07, 2.55, z + 0.07, '#6d4c33')
    bx(b, x - 1.0, 0.95, z - 0.05, x + 1.0, 2.2, z + 0.03, '#a8784c')
    bx(b, x - 0.94, 1.0, z + 0.03, x + 0.94, 2.15, z + 0.05, '#c79c69')
    bx(b, x - 1.2, 2.55, z - 0.3, x + 1.2, 2.65, z + 0.3, '#3e5f46')
    const title = atlas.alloc(512, 112)
    atlas.draw(title, (c, w, h) => {
      c.fillStyle = '#3e5f46'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f4efe2'
      fitText(c, 'JOB BOARD', w / 2, h / 2 + 3, w - 40, 76, 900)
    })
    q.quad(x, 2.38, z + 0.075, 0, 1.4, 0.3, title)
    bx(b, x - 0.72, 2.22, z + 0.02, x + 0.72, 2.54, z + 0.07, '#3e5f46')
    const notes: { region: Region; job: (typeof JOBS)[number] }[] = []
    JOBS.slice(0, NOTES.cols * NOTES.rows).forEach((job, i) => {
      const col = i % NOTES.cols
      const row = Math.floor(i / NOTES.cols)
      const region = atlas.alloc(320, 252)
      notes.push({ region, job })
      const nx = x + (col - (NOTES.cols - 1) / 2) * 0.6
      const ny = 1.85 - row * 0.5
      q.quad(nx, ny, z + 0.056 + i * 0.0005, 0, NOTES.w, NOTES.h, region)
    })
    return { geo: b.build(), labels: q.build(), notes }
  }, [atlas])

  useEffect(
    () => () => {
      built.geo.dispose()
      built.labels.dispose()
    },
    [built],
  )

  // Notes show each job's state: open, needs gear, locked, or done.
  useCareerEffect(() => {
    const career = useProgress.getState()
    for (const { region, job } of built.notes) {
      const open = isJobOpen(job, career)
      const ready = open && gearCheck(job, career.owned).ok
      const done = (career.jobs[job.id]?.completions ?? 0) > 0
      atlas.draw(region, (c, w, h) => {
        c.fillStyle = !open ? '#c9c4b8' : done ? '#e3f4d7' : ready ? '#fffbea' : '#fde8cf'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#d84343'
        c.beginPath()
        c.arc(w / 2, 20, 11, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#1b1b1b'
        fitText(c, job.title, w / 2, 64, w - 30, 38, 800)
        c.fillStyle = open ? '#e0a100' : '#8a857a'
        fitText(c, '★'.repeat(job.difficulty) + '☆'.repeat(Math.max(0, 5 - job.difficulty)), w / 2, 112, w - 40, 40, 400)
        c.fillStyle = open ? '#2e7d32' : '#6d6a63'
        fitText(c, `${formatMoney(payout(job.fee))}+`, w / 2, 162, w - 40, 44, 900)
        c.fillStyle = '#4a4740'
        const note = !open ? 'LOCKED' : done ? 'DONE ✓' : ready ? 'OPEN' : 'NEEDS GEAR'
        roundRect(c, 40, 196, w - 80, 40, 8)
        c.fill()
        c.fillStyle = '#ffffff'
        fitText(c, note, w / 2, 217, w - 100, 26, 800)
      })
    }
  })

  useEffect(
    () =>
      addInteractable({
        id: 'job-board',
        box: box3(B.x - 1.05, 0.95, B.z - 0.15, B.x + 1.05, 2.6, B.z + 0.15),
        range: LOT.lookRange + 1,
        card: () => {
          const career = useProgress.getState()
          const open = JOBS.filter((j) => isJobOpen(j, career))
          const ready = open.filter((j) => gearCheck(j, career.owned).ok)
          return {
            kicker: 'Work',
            title: 'Job board',
            lines: [`${open.length} of ${JOBS.length} jobs open`, ready.length < open.length ? `${open.length - ready.length} need gear from the store` : 'Your gear handles every open job'],
            action: 'See the jobs',
          }
        },
        use: () => useLot.getState().openPanel('jobs'),
      }),
    [],
  )

  return (
    <group name="job-board">
      <mesh geometry={built.geo} material={solid} castShadow receiveShadow />
      <mesh geometry={built.labels} material={labels} />
      <RigidBody type="fixed" colliders={false} userData={{ place: 'lot' }}>
        <CuboidCollider args={[1.12, 1.3, 0.1]} position={[B.x, 1.3, B.z]} />
      </RigidBody>
    </group>
  )
}
