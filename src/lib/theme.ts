import {
  Hct,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeFruitSalad,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeRainbow,
  SchemeTonalSpot,
  SchemeVibrant,
  argbFromHex,
  hexFromArgb,
} from '@material/material-color-utilities';
import {
  ROLE_NAMES,
  type PaletteKey,
  type Roles,
  type Schemes,
} from './roles';

export type StyleId =
  | 'tonalSpot'
  | 'vibrant'
  | 'expressive'
  | 'content'
  | 'fidelity'
  | 'neutral'
  | 'monochrome'
  | 'rainbow'
  | 'fruitSalad';

type SchemeCtor = new (
  sourceColorHct: Hct,
  isDark: boolean,
  contrastLevel: number,
) => SchemeTonalSpot;

export interface StyleOption {
  id: StyleId;
  label: string;
  description: string;
  ctor: SchemeCtor;
}

export const STYLE_OPTIONS: StyleOption[] = [
  {
    id: 'tonalSpot',
    label: 'Tonal Spot',
    description: 'Material You’s signature balance of hue and chroma.',
    ctor: SchemeTonalSpot,
  },
  {
    id: 'vibrant',
    label: 'Vibrant',
    description: 'Higher chroma for bolder, energetic accents.',
    ctor: SchemeVibrant,
  },
  {
    id: 'expressive',
    label: 'Expressive',
    description: 'Shifted hues and lively tonal relationships.',
    ctor: SchemeExpressive,
  },
  {
    id: 'content',
    label: 'Content',
    description: 'Keeps the seed close to its original color.',
    ctor: SchemeContent,
  },
  {
    id: 'fidelity',
    label: 'Fidelity',
    description: 'The closest match to the seed across every surface.',
    ctor: SchemeFidelity,
  },
  {
    id: 'neutral',
    label: 'Neutral',
    description: 'Quiet, low-chroma tones for content-first interfaces.',
    ctor: SchemeNeutral,
  },
  {
    id: 'monochrome',
    label: 'Monochrome',
    description: 'A grayscale system that puts content in focus.',
    ctor: SchemeMonochrome,
  },
  {
    id: 'rainbow',
    label: 'Rainbow',
    description: 'Wide hue spread for playful, colorful products.',
    ctor: SchemeRainbow,
  },
  {
    id: 'fruitSalad',
    label: 'Fruit Salad',
    description: 'Playful analogous and complementary hue shifts.',
    ctor: SchemeFruitSalad,
  },
];

export const STYLE_BY_ID: Record<StyleId, StyleOption> = Object.fromEntries(
  STYLE_OPTIONS.map((option) => [option.id, option]),
) as Record<StyleId, StyleOption>;

export interface ContrastOption {
  label: string;
  shortLabel: string;
  value: number;
  description: string;
}

export const CONTRAST_OPTIONS: ContrastOption[] = [
  {
    label: 'Standard',
    shortLabel: 'Std',
    value: 0,
    description: 'The default Material 3 contrast.',
  },
  {
    label: 'Medium',
    shortLabel: 'Med',
    value: 0.5,
    description: 'Stronger separation for more legibility.',
  },
  {
    label: 'High',
    shortLabel: 'High',
    value: 1,
    description: 'Maximum contrast for accessibility needs.',
  },
];

export const DEFAULT_SEED = '#6750A4';
export const DEFAULT_STYLE: StyleId = 'tonalSpot';

export interface SeedPreset {
  name: string;
  hex: string;
}

export const SEED_PRESETS: SeedPreset[] = [
  { name: 'Indigo', hex: '#6750A4' },
  { name: 'Poppy', hex: '#C63F2A' },
  { name: 'Ocean', hex: '#00639B' },
  { name: 'Fern', hex: '#2C6A3F' },
  { name: 'Marigold', hex: '#936A00' },
  { name: 'Peony', hex: '#A43A66' },
  { name: 'Lagoon', hex: '#00696D' },
  { name: 'Cocoa', hex: '#7A5240' },
];

function schemeFor(
  seed: string,
  styleId: StyleId,
  contrast: number,
  isDark: boolean,
): SchemeTonalSpot {
  const option = STYLE_BY_ID[styleId] ?? STYLE_BY_ID.tonalSpot;
  const source = Hct.fromInt(argbFromHex(seed));
  return new option.ctor(source, isDark, contrast);
}

/** Generate every Material 3 color role for one appearance from an HCT seed. */
export function generateRoles(
  seed: string,
  styleId: StyleId,
  contrast: number,
  isDark: boolean,
): Roles {
  const scheme = schemeFor(seed, styleId, contrast, isDark);
  const record = scheme as unknown as Record<string, number>;
  const roles = {} as Roles;
  for (const role of ROLE_NAMES) {
    roles[role] = hexFromArgb(record[role]).toUpperCase();
  }
  return roles;
}

export function generateSchemes(
  seed: string,
  styleId: StyleId,
  contrast: number,
): Schemes {
  return {
    light: generateRoles(seed, styleId, contrast, false),
    dark: generateRoles(seed, styleId, contrast, true),
  };
}

export interface ToneSwatch {
  tone: number;
  hex: string;
}

const TONES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100];

/** Tonal palette used to generate a role, sampled at the M3 reference tones. */
export function getTonalPalette(
  seed: string,
  styleId: StyleId,
  isDark: boolean,
  contrast: number,
  key: PaletteKey,
): ToneSwatch[] {
  const scheme = schemeFor(seed, styleId, contrast, isDark);
  const palette =
    key === 'primary'
      ? scheme.primaryPalette
      : key === 'secondary'
        ? scheme.secondaryPalette
        : key === 'tertiary'
          ? scheme.tertiaryPalette
          : key === 'error'
            ? scheme.errorPalette
            : key === 'neutralVariant'
              ? scheme.neutralVariantPalette
              : scheme.neutralPalette;
  return TONES.map((tone) => ({
    tone,
    hex: hexFromArgb(palette.tone(tone)).toUpperCase(),
  }));
}

export function findStyle(styleId: string): StyleOption {
  return STYLE_BY_ID[styleId as StyleId] ?? STYLE_BY_ID.tonalSpot;
}
