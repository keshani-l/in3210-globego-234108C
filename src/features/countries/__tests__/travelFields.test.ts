import { describe, expect, test } from '@jest/globals';

import { parseCountryDetails } from '../countryData';

const base = {
  cca3: 'LKA',
  name: { common: 'Sri Lanka' },
  capital: ['Sri Jayawardenepura Kotte'],
};

describe('travel information from country details', () => {
  test('parses optional calling code, driving side, and neighbours', () => {
    const result = parseCountryDetails({
      ...base,
      borders: ['IND'],
      idd: { root: '+9', suffixes: ['4'] },
      car: { side: 'left' },
    }, 'LKA');
    expect(result).toMatchObject({
      callingCodes: ['+94'],
      drivingSide: 'left',
      borders: ['IND'],
    });
  });

  test.each([[undefined], [[]], [[null, ' ']]])('uses the root when no usable suffix exists (%j)', (suffixes) => {
    expect(parseCountryDetails({ ...base, idd: { root: '+94', suffixes } }, 'LKA')?.callingCodes).toEqual(['+94']);
  });

  test('keeps older cached responses valid when travel fields are absent', () => {
    const result = parseCountryDetails(base, 'LKA');
    expect(result?.borders).toBeUndefined();
    expect(result?.callingCodes).toBeUndefined();
    expect(result?.drivingSide).toBeUndefined();
  });

  test('ignores malformed optional travel information', () => {
    const result = parseCountryDetails({
      ...base, borders: [123], idd: { root: null, suffixes: null }, car: { side: 'unknown' },
    }, 'LKA');
    expect(result?.borders).toBeUndefined();
    expect(result?.callingCodes).toBeUndefined();
    expect(result?.drivingSide).toBeUndefined();
  });
});
