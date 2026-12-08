/**
 * Content registries: each kind of content (jobs, upgrades, store sections)
 * is a folder of small files, one per entry, loaded with import.meta.glob and
 * sorted by file name. Adding content means adding a file, never editing a
 * shared list.
 */
export function loadRegistry<T extends { id: string }>(kind: string, files: Record<string, { default: T }>): T[] {
  const list = Object.keys(files)
    .sort()
    .map((k) => files[k].default)
  const seen = new Set<string>()
  for (const item of list) {
    if (seen.has(item.id)) throw new Error(`${kind}: duplicate id "${item.id}"`)
    seen.add(item.id)
  }
  return list
}

/** Lookup by id for a registry list. */
export function byId<T extends { id: string }>(list: T[]): ReadonlyMap<string, T> {
  return new Map(list.map((x) => [x.id, x]))
}
