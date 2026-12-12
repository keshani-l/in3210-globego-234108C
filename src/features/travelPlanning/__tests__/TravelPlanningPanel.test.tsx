import { expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';

import { signedIn } from '../../auth/authSlice';
import { TravelPlanningPanel } from '../TravelPlanningPanel';
import { restoredTravelPlanning, saveTravelNote, travelPlanningReducer } from '../travelPlanningSlice';

let mockPlanning = travelPlanningReducer(undefined, { type: 'init' });

jest.mock('react-native', () => jest.requireActual('react-native-web'));
jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../../../app/store', () => ({
  useAppDispatch: () => jest.fn(),
  useAppSelector: (select: (state: { travelPlanning: typeof mockPlanning }) => unknown) =>
    select({ travelPlanning: mockPlanning }),
}));
jest.mock('../../../shared/theme/ThemeProvider', () => {
  const { palettes } = jest.requireActual<typeof import('../../../shared/theme/tokens')>('../../../shared/theme/tokens');
  return {
    createThemedStyles: (create: (colors: typeof palettes.light) => unknown) => () => ({
      colors: palettes.light, styles: create(palettes.light),
    }),
  };
});

const { renderToStaticMarkup } = jest.requireActual<{ renderToStaticMarkup: (node: ReactNode) => string }>('react-dom/server');

test('renders only the selected country and account note, including after save and deletion', () => {
  const render = (code: string) => renderToStaticMarkup(<TravelPlanningPanel code={code} />);
  const signIn = (id: number) => {
    mockPlanning = travelPlanningReducer(mockPlanning, signedIn({
      user: { id, username: 'demo', firstName: 'Demo', lastName: 'User', email: 'demo@example.com' },
      expiresAt: 1000,
    }));
  };
  const restore = (notes: Record<string, string>) => {
    mockPlanning = travelPlanningReducer(mockPlanning, restoredTravelPlanning({
      session: mockPlanning.session, visited: [], notes, recovered: false,
    }));
  };

  signIn(1);
  expect(render('LKA')).not.toContain('<textarea');
  restore({ LKA: 'Sigiriya', FRA: 'Paris' });
  const saved = render('LKA');
  expect(saved).toMatch(/<textarea[^>]*>Sigiriya<\/textarea>/);
  expect(saved).toContain('8/500 characters');
  expect(saved).toContain('aria-label="Delete travel note"');
  expect(render('FRA')).toMatch(/<textarea[^>]*>Paris<\/textarea>/);
  mockPlanning = travelPlanningReducer(mockPlanning, saveTravelNote({ code: 'LKA', text: '  Galle  ' }));
  expect(render('LKA')).toMatch(/<textarea[^>]*>Galle<\/textarea>/);
  mockPlanning = travelPlanningReducer(mockPlanning, saveTravelNote({ code: 'LKA', text: '' }));
  expect(render('LKA')).not.toContain('Delete travel note');

  signIn(2);
  expect(render('FRA')).not.toContain('<textarea');
  restore({ FRA: 'Lyon' });
  expect(render('FRA')).toMatch(/<textarea[^>]*>Lyon<\/textarea>/);
  expect(render('FRA')).not.toContain('Paris');
});
