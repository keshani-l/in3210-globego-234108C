import { expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';

import { CountryRegionFilter } from '../CountryFilters';
import { regions } from '../countryDiscovery';

jest.mock('react-native', () => jest.requireActual('react-native-web'));
jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../../../shared/theme/ThemeProvider', () => {
  const { palettes } = jest.requireActual<typeof import('../../../shared/theme/tokens')>('../../../shared/theme/tokens');
  return {
    createThemedStyles: (create: (colors: typeof palettes.light) => unknown) => () => ({
      colors: palettes.light,
      styles: create(palettes.light),
    }),
  };
});

const { renderToStaticMarkup } = jest.requireActual<{
  renderToStaticMarkup: (element: ReactNode) => string;
}>('react-dom/server');

test('announces the active region as pressed in the rendered web filter', () => {
  const html = renderToStaticMarkup(<CountryRegionFilter region="Asia" onChange={jest.fn()} />);
  for (const region of regions) {
    expect(html).toContain('aria-label="Filter by ' + region + '"');
  }
  const asia = html.match(/<[^<>]+aria-label="Filter by Asia"[^<>]*>/)?.[0];
  const europe = html.match(/<[^<>]+aria-label="Filter by Europe"[^<>]*>/)?.[0];

  expect(asia).toContain('aria-pressed="true"');
  expect(europe).toContain('aria-pressed="false"');
});
