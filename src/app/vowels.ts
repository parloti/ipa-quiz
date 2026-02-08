import { identity } from 'ts-brand';

import type { Letter, VowelEntity, VowelId } from './models';

const vowelList: Omit<VowelEntity, 'id' | 'letter'>[] = [
  {
    name: 'Close front unrounded',
    symbols: [{ code: '0069', name: 'Latin Small Letter I' }],
  },
  {
    name: 'Close front rounded',
    symbols: [{ code: '0079', name: 'Latin Small Letter Y' }],
  },
  {
    name: 'Close central unrounded',
    symbols: [{ code: '0268', name: 'Latin Small Letter I with Stroke' }],
  },
  {
    name: 'Close central rounded',
    symbols: [{ code: '0289', name: 'Latin Small Letter U Bar' }],
  },
  {
    name: 'Close back unrounded',
    symbols: [{ code: '026f', name: 'Latin Small Letter Turned M' }],
  },
  {
    name: 'Close back rounded',
    symbols: [{ code: '0075', name: 'Latin Small Letter U' }],
  },
  {
    name: 'Near-close near-front unrounded',
    symbols: [{ code: '026a', name: 'Latin Letter Small Capital I' }],
  },
  {
    name: 'Near-close near-front rounded',
    symbols: [{ code: '028f', name: 'Latin Letter Small Capital Y' }],
  },
  {
    name: 'Near-close near-back rounded',
    symbols: [{ code: '028a', name: 'Latin Small Letter Upsilon' }],
  },
  {
    name: 'Close-mid front unrounded',
    symbols: [{ code: '0065', name: 'Latin Small Letter E' }],
  },
  {
    name: 'Close-mid front rounded',
    symbols: [{ code: '00f8', name: 'Latin Small Letter O with Stroke' }],
  },
  {
    name: 'Close-mid central unrounded',
    symbols: [{ code: '0258', name: 'Latin Small Letter Reversed E' }],
  },
  {
    name: 'Close-mid central rounded',
    symbols: [{ code: '0275', name: 'Latin Small Letter Barred O' }],
  },
  {
    name: 'Close-mid back unrounded',
    symbols: [{ code: '0264', name: 'Latin Small Letter Rams Horn' }],
  },
  {
    name: 'Close-mid back rounded',
    symbols: [{ code: '006f', name: 'Latin Small Letter O' }],
  },
  {
    name: 'Mid front unrounded',
    symbols: [
      { code: '0065', name: 'Latin Small Letter E' },
      { code: '031e', name: 'Combining Down Tack Below' },
    ],
  },
  {
    name: 'Mid front rounded',
    symbols: [
      { code: '00f8', name: 'Latin Small Letter O with Stroke' },
      { code: '031e', name: 'Combining Down Tack Below' },
    ],
  },
  {
    name: 'Mid central',
    symbols: [{ code: '0259', name: 'Latin Small Letter Schwa' }],
  },
  {
    name: 'Mid back unrounded',
    symbols: [
      { code: '0264', name: 'Latin Small Letter Rams Horn' },
      { code: '031e', name: 'Combining Down Tack Below' },
    ],
  },
  {
    name: 'Mid back rounded',
    symbols: [
      { code: '006f', name: 'Latin Small Letter O' },
      { code: '031e', name: 'Combining Down Tack Below' },
    ],
  },
  {
    name: 'Open-mid front unrounded',
    symbols: [{ code: '025b', name: 'Latin Small Letter Open E' }],
  },
  {
    name: 'Open-mid front rounded',
    symbols: [{ code: '0153', name: 'Latin Small Ligature Oe' }],
  },
  {
    name: 'Open-mid central unrounded',
    symbols: [{ code: '025c', name: 'Latin Small Letter Reversed Open E' }],
  },
  {
    name: 'Open-mid central rounded',
    symbols: [
      { code: '025e', name: 'Latin Small Letter Closed Reversed Open E' },
    ],
  },
  {
    name: 'Open-mid back unrounded',
    symbols: [{ code: '028c', name: 'Latin Small Letter Turned V' }],
  },
  {
    name: 'Open-mid back rounded',
    symbols: [{ code: '0254', name: 'Latin Small Letter Open O' }],
  },
  {
    name: 'Near-open front unrounded',
    symbols: [{ code: '00e6', name: 'Latin Small Letter Ae' }],
  },
  {
    name: 'Near-open central',
    symbols: [{ code: '0250', name: 'Latin Small Letter Turned A' }],
  },
  {
    name: 'Open front unrounded',
    symbols: [{ code: '0061', name: 'Latin Small Letter A' }],
  },
  {
    name: 'Open front rounded',
    symbols: [{ code: '0276', name: 'Latin Letter Small Capital Oe' }],
  },
  {
    name: 'Open central unrounded',
    symbols: [{ code: '00e4', name: 'Latin Small Letter A with Diaeresis' }],
  },
  {
    name: 'Open back unrounded',
    symbols: [{ code: '0251', name: 'Latin Small Letter Alpha' }],
  },
  {
    name: 'Open back rounded',
    symbols: [{ code: '0252', name: 'Latin Small Letter Turned Alpha' }],
  },
];

const vowelRecord: Record<VowelId, VowelEntity> = {};

for (const entry of vowelList) {
  const codes = entry.symbols.map(({ code }) => code);
  const id = identity<VowelId>(codes.join('-'));
  const letter = String.fromCodePoint(
    ...codes.map(code => Number.parseInt(code, 16)),
  ) as Letter;

  vowelRecord[id] = { ...entry, id, letter };
}

export const vowels: Record<VowelId, VowelEntity> = vowelRecord;
