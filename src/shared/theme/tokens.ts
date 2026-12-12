import { Platform } from 'react-native';

export const colors = {
  background: '#FFF9F3',
  heading: '#263238',
  text: '#45504D',
  primary: '#12695E',
  onPrimary: '#FFFFFF',
  surface: '#FFFCF8',
  tint: '#DDF2E8',
  border: '#82776B',
  muted: '#605A54',
  danger: '#9D302D',
  dangerSurface: '#FDE9E5',
  softBorder: '#E6D7CB',
  input: '#FFFDF9',
  paper: '#FFF0DF',
  coral: '#FFD4C6',
  coralInk: '#963F37',
  pink: '#F9DCE7',
  yellow: '#FFE7A6',
  lavender: '#E9E0F8',
} as const;

export type Palette = { [Name in keyof typeof colors]: string };
export const palettes: Record<'light' | 'dark', Palette> = {
  light: colors,
  dark: {
    background: '#202524',
    heading: '#FBF0E5',
    text: '#E3D6C8',
    primary: '#9ADCCB',
    onPrimary: '#172D29',
    surface: '#2D3331',
    tint: '#344D45',
    border: '#9D9285',
    muted: '#CCC0B2',
    danger: '#FFB8AF',
    dangerSurface: '#513630',
    softBorder: '#60584F',
    input: '#262C2A',
    paper: '#37332D',
    coral: '#503831',
    coralInk: '#FFB7A6',
    pink: '#503746',
    yellow: '#4B402A',
    lavender: '#43394F',
  },
};

export type ScrapbookTone = 'tint' | 'coral' | 'pink' | 'yellow' | 'lavender' | 'paper';

const editorial = { fontFamily: Platform.OS === 'android' ? 'serif' : 'Georgia', fontWeight: '700' } as const;

export const typography = {
  title: { ...editorial, fontSize: 42, lineHeight: 48, letterSpacing: -1 },
  body: { fontSize: 18, fontWeight: '400' },
  heading: { ...editorial, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  copy: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 15, fontWeight: '600' },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  section: { ...editorial, fontSize: 21, lineHeight: 27 },
} as const;

export const spacing = {
  small: 8,
  large: 24,
  tiny: 4,
  medium: 16,
  extraLarge: 32,
} as const;

export const radius = { control: 16, panel: 24, pill: 50 } as const;
export const touchTarget = 48;
export const pageMaxWidth = 800;
export const cardShadow = {
  shadowColor: '#49352A',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.10,
  shadowRadius: 6,
  elevation: 1,
} as const;
