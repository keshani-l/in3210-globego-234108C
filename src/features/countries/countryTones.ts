import type { ScrapbookTone } from '../../shared/theme/tokens';

const regionTones: Readonly<Partial<Record<string, ScrapbookTone>>> = {
  Africa: 'yellow',
  Americas: 'coral',
  Antarctic: 'paper',
  Asia: 'pink',
  Europe: 'lavender',
  Oceania: 'tint',
};

export function regionTone(region?: string): ScrapbookTone {
  return (region && regionTones[region]) || 'paper';
}
