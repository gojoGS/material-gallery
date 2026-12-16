import { describe, expect, it } from 'vitest';
import {
  mergeImportedRoles,
  missingRoles,
  parseImport,
  serializeCss,
  stringifyThemeJson,
} from './io';
import { ROLE_NAMES, cssVarName, roleFromKey } from './roles';
import { DEFAULT_SEED, generateSchemes } from './theme';

const schemes = generateSchemes(DEFAULT_SEED, 'tonalSpot', 0);

describe('role key parsing', () => {
  it('understands camelCase, kebab-case, snake_case and prefixes', () => {
    expect(roleFromKey('onPrimary')).toBe('onPrimary');
    expect(roleFromKey('on-primary')).toBe('onPrimary');
    expect(roleFromKey('on_primary')).toBe('onPrimary');
    expect(roleFromKey('surface-container-highest')).toBe('surfaceContainerHighest');
    expect(roleFromKey('--md-sys-color-on-primary-fixed-variant')).toBe('onPrimaryFixedVariant');
    expect(roleFromKey('md.sys.color.primary-container')).toBe('primaryContainer');
    expect(roleFromKey('not-a-role')).toBeNull();
  });
});

describe('JSON export / import', () => {
  it('round-trips the complete theme export', () => {
    const json = stringifyThemeJson({
      seed: DEFAULT_SEED,
      style: 'tonalSpot',
      contrast: 0,
      schemes,
    });
    const parsed = JSON.parse(json);
    expect(parsed.format).toBe('material-gallery');
    expect(parsed.schemes.light.primary).toBe(schemes.light.primary);

    const result = parseImport(json);
    expect(result.source).toBe('json');
    expect(result.seed).toBe(DEFAULT_SEED);
    expect(result.style).toBe('tonalSpot');
    expect(result.contrast).toBe(0);
    expect(result.light).toEqual(schemes.light);
    expect(result.dark).toEqual(schemes.dark);
    expect(result.totalFound).toBe(ROLE_NAMES.length * 2);
  });

  it('round-trips non-default builder settings and ignores unknown ones', () => {
    const result = parseImport(
      JSON.stringify({
        seed: '#00639B',
        style: 'expressive',
        contrast: 1,
        schemes: { light: { primary: '#112233' } },
      }),
    );
    expect(result.style).toBe('expressive');
    expect(result.contrast).toBe(1);

    const unknown = parseImport(
      JSON.stringify({
        seed: '#00639B',
        style: 'ultra-wild',
        contrast: -1,
        light: { primary: '#112233' },
      }),
    );
    expect(unknown.style).toBeUndefined();
    expect(unknown.contrast).toBeUndefined();
  });

  it('accepts a flat role map as a light scheme', () => {
    const result = parseImport(
      JSON.stringify({ primary: '#112233', onPrimary: '#ffffff', tertiary: 'rgb(1, 2, 3)' }),
    );
    expect(result.light).toEqual({
      primary: '#112233',
      onPrimary: '#FFFFFF',
      tertiary: '#010203',
    });
    expect(result.dark).toBeUndefined();
    expect(result.seed).toBeUndefined();
  });

  it('routes a flat dark document via mode hints', () => {
    const result = parseImport(
      JSON.stringify({ mode: 'dark', primary: '#AABBCC', surface: '#111111' }),
    );
    expect(result.dark).toEqual({ primary: '#AABBCC', surface: '#111111' });
    expect(result.light).toBeUndefined();
  });

  it('reads Material Theme Builder style documents with coreColors and palettes', () => {
    const doc = {
      description: 'Material Theme Builder export',
      seed: '#00639B',
      coreColors: { primary: '#00639B', secondary: '#4E616D' },
      schemes: {
        light: { primary: '#00639B', onPrimary: '#FFFFFF', surface: '#F7F9FF' },
        dark: { primary: '#8FCDFF', onPrimary: '#003353', surface: '#0F1418' },
      },
      palettes: {
        primary: { '0': '#000000', '10': '#001D33', '40': '#00639B' },
      },
    };
    const result = parseImport(JSON.stringify(doc));
    expect(result.seed).toBe('#00639B');
    expect(result.light).toEqual({
      primary: '#00639B',
      onPrimary: '#FFFFFF',
      surface: '#F7F9FF',
    });
    expect(result.dark).toEqual({
      primary: '#8FCDFF',
      onPrimary: '#003353',
      surface: '#0F1418',
    });
  });

  it('reads nested token objects with value leaves', () => {
    const result = parseImport(
      JSON.stringify({
        tokens: {
          sys: {
            color: {
              primary: { $value: '#123456', $type: 'color' },
              'on-primary': { value: '#fff' },
            },
          },
        },
      }),
    );
    expect(result.light).toEqual({ primary: '#123456', onPrimary: '#FFFFFF' });
  });

  it('reads seed-only documents', () => {
    const result = parseImport(JSON.stringify({ seed: '#00639B' }));
    expect(result.seed).toBe('#00639B');
    expect(result.totalFound).toBe(0);
    expect(result.light).toBeUndefined();
    expect(result.dark).toBeUndefined();
  });

  it('rejects unusable JSON with a descriptive message', () => {
    expect(() => parseImport('{ nope')).toThrow(/valid JSON/i);
    expect(() => parseImport('{"hello":"world"}')).toThrow(/No Material color roles/i);
    expect(() => parseImport('[]')).toThrow(/Expected a JSON object/i);
  });

  it('does not confuse coreColors.primary for a scheme role', () => {
    const result = parseImport(
      JSON.stringify({ coreColors: { primary: '#00639B' } }),
    );
    // No schemes and no seed key: only coreColors exists, so it is seed-only.
    expect(result.seed).toBe('#00639B');
    expect(result.light).toBeUndefined();
  });
});

describe('CSS export / import', () => {
  it('round-trips the CSS variable export', () => {
    const css = serializeCss(schemes, { seed: DEFAULT_SEED, style: 'Tonal Spot' });
    expect(css).toContain(':root,');
    expect(css).toContain(`--md-sys-color-${ROLE_NAMES[0].replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`);
    expect(css).toContain('[data-theme="dark"]');

    const result = parseImport(css);
    expect(result.source).toBe('css');
    expect(result.light).toEqual(schemes.light);
    expect(result.dark).toEqual(schemes.dark);
    expect(result.totalFound).toBe(ROLE_NAMES.length * 2);
  });

  it('reads :root and .dark blocks, resolving var() chains', () => {
    const css = `
      :root {
        --md-ref-palette-primary-40: #6750A4;
        --md-ref-palette-primary-100: #FFFFFF;
        --md-sys-color-primary: var(--md-ref-palette-primary-40);
        --md-sys-color-on-primary: var(--md-ref-palette-primary-100);
        --md-sys-color-surface: #FEF7FF;
      }
      .dark {
        --md-sys-color-primary: #D0BCFF;
        --md-sys-color-on-primary: #381E72;
        --md-sys-color-surface: rgb(20, 18, 24);
      }
    `;
    const result = parseImport(css);
    expect(result.light).toEqual({
      primary: '#6750A4',
      onPrimary: '#FFFFFF',
      surface: '#FEF7FF',
    });
    expect(result.dark).toEqual({
      primary: '#D0BCFF',
      onPrimary: '#381E72',
      surface: '#141218',
    });
  });

  it('reads prefers-color-scheme dark blocks and fallback var values', () => {
    const css = `
      :root { --md-sys-color-primary: #123456; }
      @media (prefers-color-scheme: dark) {
        :root {
          --md-sys-color-primary: #ABCDEF;
          --md-sys-color-surface: var(--missing, #101010);
        }
      }
    `;
    const result = parseImport(css);
    expect(result.light).toEqual({ primary: '#123456' });
    expect(result.dark).toEqual({ primary: '#ABCDEF', surface: '#101010' });
  });

  it('reads plain kebab-case variables and flat declarations', () => {
    expect(parseImport(':root { --on-surface-variant: #49454E; --surface-tint: #65558F; }').light).toEqual({
      onSurfaceVariant: '#49454E',
      surfaceTint: '#65558F',
    });
    expect(parseImport('--primary: #336699; --surface: #fafafa; color: red;').light).toEqual({
      primary: '#336699',
      surface: '#FAFAFA',
    });
  });

  it('throws when no tokens are found', () => {
    expect(() => parseImport('body { color: red; }')).toThrow(/No Material color roles/i);
    expect(() => parseImport('   ')).toThrow(/Paste some JSON or CSS/i);
  });
});

describe('import merging', () => {
  it('fills missing roles from the fallback and reports them', () => {
    const imported = { primary: '#112233', surface: '#FFFFFF', custom: '#000000' } as never;
    const merged = mergeImportedRoles(schemes.light, imported);
    expect(merged.primary).toBe('#112233');
    expect(merged.surface).toBe('#FFFFFF');
    expect(merged.secondary).toBe(schemes.light.secondary);
    expect((merged as unknown as Record<string, string>).custom).toBeUndefined();
    expect(missingRoles(imported)).toHaveLength(ROLE_NAMES.length - 2);
  });

  it('normalizes each generated role CSS variable name', () => {
    expect(cssVarName('onPrimaryContainer')).toBe('--md-sys-color-on-primary-container');
    expect(cssVarName('surfaceContainerHighest')).toBe('--md-sys-color-surface-container-highest');
  });
});
