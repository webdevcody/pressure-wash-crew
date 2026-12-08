import type { ControlHelp } from '../game/controlsHelp'

/** Between jobs, at the van and the hardware store. */
export default {
  menu: [[{ keys: ['E'], action: 'at the van: buy or use what you look at' }]],
  tip: 'Between jobs, walk the hardware store for upgrades and check the job board by your van.',
} satisfies ControlHelp
