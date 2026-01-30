import type { Brand } from 'ts-brand';

/** An ISO 8601 formatted date string. */
export type ISODate = Brand<
  `${number}-${number}-${number}T${number}:${number}:${number}.${number}Z`,
  'iso-date'
>;
