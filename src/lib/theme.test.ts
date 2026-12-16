import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  contrastVerdict,
  hctOf,
  hexToRgb,
  makeAccessible,
  normalizeHex,
  readableOn,
  relativeLuminance,
} from './color';
import { ROLE_NAMES } from './roles';
import {
  CONTRAST_OPTIONS,
  DEFAULT_SEED,
  SEED_PRESETS,
  STYLE_OPTIONS,
  generateRoles,
  generateSchemes,
  getTonalPalette,
} from './theme';

describe('color utilities', () => {
  it('normalizes hex, shorthand, alpha and rgb() inputs', () => {
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('6750a4')).toBe('#6750A4');
    expect(normalizeHex('#6750A4FF')).toBe('#6750A4');
    expect(normalizeHex('rgb(103, 80, 164)')).toBe('#6750A4');
    expect(normalizeHex('rgba(103 80 164 / 50%)')).toBe('#6750A4');
    expect(normalizeHex('not-a-color')).toBeNull();
    expect(normalizeHex('')).toBeNull();
  });

  it('computes WCAG contrast for black and white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#6750A4', '#6750A4')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBe(0);
    expect(hexToRgb('#6750A4')).toEqual({ r: 103, g: 80, b: 164 });
  });

  it('classifies contrast verdicts for text and UI pairs', () => {
    expect(contrastVerdict(8.2)).toEqual({ pass: true, label: 'AAA' });
    expect(contrastVerdict(4.8)).toEqual({ pass: true, label: 'AA' });
    expect(contrastVerdict(3.2)).toEqual({ pass: false, label: 'Fail' });
    expect(contrastVerdict(3.2, 3)).toEqual({ pass: true, label: 'UI 3:1' });
    expect(contrastVerdict(4.8, 3)).toEqual({ pass: true, label: 'AA' });
  });

  it('picks a readable foreground for any background', () => {
    for (const bg of ['#6750A4', '#FFFF00', '#000000', '#777777', '#EADDFF']) {
      expect(contrastRatio(readableOn(bg), bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('nudges a failing foreground along its HCT tone axis until it passes', () => {
    const fg = '#8A8A8A';
    const bg = '#9A9A9A';
    expect(contrastRatio(fg, bg)).toBeLessThan(4.5);
    const fixed = makeAccessible(fg, bg, 4.5);
    expect(contrastRatio(fixed, bg)).toBeGreaterThanOrEqual(4.5);
    const fixedUi = makeAccessible('#777777', '#888888', 3);
    expect(contrastRatio(fixedUi, '#888888')).toBeGreaterThanOrEqual(3);
    // Already passing colors are returned untouched.
    expect(makeAccessible('#000000', '#FFFFFF', 4.5)).toBe('#000000');
  });

  it('reports HCT metadata', () => {
    const hct = hctOf('#6750A4');
    expect(hct.hue).toBeGreaterThan(250);
    expect(hct.hue).toBeLessThan(300);
    expect(hct.chroma).toBeGreaterThan(30);
    expect(hct.tone).toBeGreaterThan(30);
    expect(hct.tone).toBeLessThan(60);
  });
});

describe('Material 3 seed generation', () => {
  it('generates all 49 roles for light and dark', () => {
    const schemes = generateSchemes(DEFAULT_SEED, 'tonalSpot', 0);
    for (const mode of ['light', 'dark'] as const) {
      expect(Object.keys(schemes[mode])).toEqual([...ROLE_NAMES]);
      for (const role of ROLE_NAMES) {
        expect(schemes[mode][role]).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
    expect(schemes.light.primary).toBe('#65558F');
    expect(schemes.dark.primary).toBe('#CFBDFE');
    expect(schemes.light.surfaceTint).toBe(schemes.light.primary);
  });

  it('is deterministic and respects light versus dark roles', () => {
    const a = generateSchemes('#00639B', 'vibrant', 0);
    const b = generateSchemes('#00639B', 'vibrant', 0);
    expect(a).toEqual(b);
    expect(a.light.surface).not.toBe(a.dark.surface);
    const c = generateSchemes('#C63F2A', 'vibrant', 0);
    expect(c.light.primary).not.toBe(a.light.primary);
  });

  it('meets AA contrast on core pairs across every style and scheme', () => {
    const pairs: Array<[string, string]> = [
      ['primary', 'onPrimary'],
      ['primaryContainer', 'onPrimaryContainer'],
      ['secondary', 'onSecondary'],
      ['secondaryContainer', 'onSecondaryContainer'],
      ['tertiary', 'onTertiary'],
      ['tertiaryContainer', 'onTertiaryContainer'],
      ['error', 'onError'],
      ['errorContainer', 'onErrorContainer'],
      ['surface', 'onSurface'],
      ['surface', 'onSurfaceVariant'],
      ['surfaceContainerHighest', 'onSurfaceVariant'],
      ['inverseSurface', 'inverseOnSurface'],
      ['inverseSurface', 'inversePrimary'],
      ['primaryFixed', 'onPrimaryFixed'],
      ['primaryFixedDim', 'onPrimaryFixedVariant'],
    ];
    for (const style of STYLE_OPTIONS) {
      for (const contrast of CONTRAST_OPTIONS) {
        for (const isDark of [false, true]) {
          const roles = generateRoles(DEFAULT_SEED, style.id, contrast.value, isDark);
          for (const [bg, fg] of pairs) {
            const ratio = contrastRatio(
              roles[bg as keyof typeof roles],
              roles[fg as keyof typeof roles],
            );
            expect(
              ratio,
              `${style.id} ${contrast.label} ${isDark ? 'dark' : 'light'} ${fg} on ${bg}`,
            ).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  it('increases separation at higher contrast levels', () => {
    const standard = generateRoles(DEFAULT_SEED, 'tonalSpot', 0, false);
    const high = generateRoles(DEFAULT_SEED, 'tonalSpot', 1, false);
    const ratio = (r: typeof standard) =>
      contrastRatio(r.surface, r.onSurfaceVariant);
    expect(ratio(high)).toBeGreaterThan(ratio(standard));
  });

  it('works for every curated preset without throwing', () => {
    for (const preset of SEED_PRESETS) {
      const schemes = generateSchemes(preset.hex, 'tonalSpot', 0);
      expect(schemes.light.primary).toMatch(/^#[0-9A-F]{6}$/);
      expect(contrastRatio(schemes.light.primary, schemes.light.onPrimary)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(schemes.dark.surface, schemes.dark.onSurface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('samples tonal palettes with increasing tones', () => {
    const palette = getTonalPalette(DEFAULT_SEED, 'tonalSpot', false, 0, 'primary');
    expect(palette).toHaveLength(13);
    expect(palette[0].tone).toBe(0);
    expect(palette[palette.length - 1].tone).toBe(100);
    const lum = palette.map((swatch) => relativeLuminance(swatch.hex));
    for (let i = 1; i < lum.length; i += 1) {
      expect(lum[i]).toBeGreaterThan(lum[i - 1]);
    }
    expect(palette.find((s) => s.tone === 40)?.hex).toBe('#65558F');
  });
});
