export const colors = {
  background: '#F1F5F8',
  heading: '#142B42',
  text: '#345063',
  primary: '#006A61',
  onPrimary: '#FFFFFF',
  surface: '#FFFFFF',
  tint: '#DDF2EE',
  border: '#748D9D',
  muted: '#476273',
  danger: '#A12732',
  dangerSurface: '#FFF1F2',
  deepTeal: '#123A49',
  heroText: '#CFE9E6',
  heroTitle: '#FFFFFF',
  softBorder: '#D4E1EA',
  input: '#F7FAFC',
} as const;

export type Palette = { [Name in keyof typeof colors]: string };
export const palettes: Record<'light' | 'dark', Palette> = {
  light: colors,
  dark: {
    background: '#0C1928',
    heading: '#F1F7FC',
    text: '#C4D6E3',
    primary: '#67E0CD',
    onPrimary: '#082C29',
    surface: '#152639',
    tint: '#173B43',
    border: '#7895A8',
    muted: '#A4BFCE',
    danger: '#FFB4BC',
    dangerSurface: '#48242E',
    deepTeal: '#123A49',
    heroText: '#CFE9E6',
    heroTitle: '#FFFFFF',
    softBorder: '#355268',
    input: '#101F30',
  },
};

export const typography = {
  title: { fontSize: 46, fontWeight: '800' },
  body: { fontSize: 18, fontWeight: '400' },
  heading: { fontSize: 32, fontWeight: '700' },
  copy: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 15, fontWeight: '600' },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  section: { fontSize: 20, fontWeight: '700' },
} as const;

export const spacing = {
  small: 8,
  large: 24,
  tiny: 4,
  medium: 16,
  extraLarge: 32,
} as const;

export const radius = { control: 12, panel: 24 } as const;
export const touchTarget = 48;
export const pageMaxWidth = 720;
export const cardShadow = {
  shadowColor: '#081828',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.07,
  shadowRadius: 6,
  elevation: 1,
} as const;
