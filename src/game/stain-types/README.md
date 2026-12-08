# Stain types

One file per stain type, `<nn>-<id>.ts`, default-exporting a `StainDef` (`src/game/stains.ts`). Files load in name order and a texel's stain is an index into that order, so keep existing numbers stable and add new types with a higher number.

- `00-grime.ts` is the base layer (`base: true`) under everything; it pays per square meter.
- Every other type draws **patches** in `scatter[kind]` (`wall`, `ground`, `fence`) with the `StainPainter` helpers (`blob`, `streak`, `splatter`, `disc`, `count`, `between`, `pick`). Each shape call is one patch, and each patch pays `pay` (times `ECONOMY.payScale`) when it's cleaned. Use `p.count(min, max)` for how many to place so a job's `density` scales it.
- `hardness` is what a tip's pressure must beat; `soapedHardness` is the hardness once soaped (set it lower to make soap help).
- A job only gets the stain types it lists (`stains` in `src/game/progression/jobs/`), and the job board checks automatically whether the player's gear can clean each one.
