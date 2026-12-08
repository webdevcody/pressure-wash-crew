# Progression: money, jobs and upgrades

Everything here is data. Add content by adding a file; tune it by changing numbers.

| To add or change | Where |
| --- | --- |
| Global money rules (grime $/m², spotless bonus, speed bonus, `payScale`, `priceScale`) | `economy.ts` |
| A job | `jobs/<nn>-<id>.ts` (a `JobDef`, see `jobs.ts`) |
| An upgrade | `upgrades/<nn>-<id>.ts` (an `UpgradeDef`, see `upgrades.ts`) |
| A store section | `sections/<nn>-<id>.ts`; its items are the upgrades whose `section` names it. The walkable store gives it a shelf unit and sign by itself |
| How an upgrade looks on the shelf and in the van | `src/components/lot/models/<nn>-<name>.ts` (matched by effect; unmatched upgrades show as a box in the section color) |
| A stain type | `src/game/stain-types/<nn>-<id>.ts` (see the README there) |
| A new kind of upgrade effect | a key in `modifiers.ts`, then read `runtime.modifiers.<key>` where it applies |
| A new way to earn cash | call `earn()` from `earnings.ts` |
| How payouts look and sound (popups, wallet count, coin sounds, sparkles) | `src/effects/cash/config.ts` |

- **Progress** (`progress.ts`): a zustand store with money, owned upgrades and per-job records, saved to `localStorage` under `pwc.save.v1`. Unknown ids in a save are dropped on load, so renaming or deleting content never breaks a save. `?perf` (PR captures) and `?fresh` use a throwaway save.
- **Gear** (`gear.ts`): owned nozzles and the combined modifiers, kept in `runtime.modifiers` for per-frame code, plus `gearCheck(job)`, which works out from stain hardness and tip pressure whether the player can clean everything on a job. New stains and upgrades are checked automatically.
- **Earnings** (`earnings.ts`): `earn()` adds money and tells `onEarn` listeners (popups, sounds, the wallet). `payouts.ts` turns cleaned patches, grime and spotless surfaces into `earn()` calls each frame; job fee and speed bonus are paid when a job finishes.
- **Reputation** = number of different jobs finished; a job opens once reputation reaches its `unlockRep`.
