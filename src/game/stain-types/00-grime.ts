import type { StainDef } from '../stains'

/** Base layer: covers every surface, tinted by the surface's `dirt` color. Pays per square meter. */
export default {
  id: 'grime',
  name: 'Grime',
  hardness: 0.15,
  soapedHardness: 0.1,
  pay: 0,
  base: true,
  light: true,
} satisfies StainDef
