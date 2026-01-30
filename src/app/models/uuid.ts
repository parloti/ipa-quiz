import type { Brand } from 'ts-brand';

/** A universally unique identifier (UUID). */
export type UUID = Brand<
  `${string}-${string}-${string}-${string}-${string}`,
  'uuid'
>;
