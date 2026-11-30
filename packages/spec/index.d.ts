import type { components } from './generated/schema';

export type { components, operations, paths } from './generated/schema';

/** components['schemas'] の短縮形。例: Schemas['Post'] */
export type Schemas = components['schemas'];
