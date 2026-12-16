import { normalizeHex } from './color';
import {
  ROLE_NAMES,
  cssVarName,
  roleFromKey,
  type Mode,
  type RoleName,
  type Roles,
  type Schemes,
} from './roles';
import { CONTRAST_OPTIONS, STYLE_OPTIONS, type StyleId } from './theme';

export interface ThemeExportInput {
  seed: string;
  style: StyleId;
  contrast: number;
  schemes: Schemes;
}

export interface ImportResult {
  light?: Partial<Roles>;
  dark?: Partial<Roles>;
  /** Seed found in the document. When no roles are found this is a seed-only import. */
  seed?: string;
  /** Builder settings found in a Material Gallery export. */
  style?: StyleId;
  contrast?: number;
  source: 'json' | 'css';
  totalFound: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/* ------------------------------------------------------------------ */
/* Export                                                             */
/* ------------------------------------------------------------------ */

export function stringifyThemeJson({ seed, style, contrast, schemes }: ThemeExportInput): string {
  return JSON.stringify(
    {
      format: 'material-gallery',
      version: 1,
      seed,
      style,
      contrast,
      schemes: {
        light: schemes.light,
        dark: schemes.dark,
      },
    },
    null,
    2,
  );
}

export function serializeCss(
  schemes: Schemes,
  meta?: { seed?: string; style?: string },
): string {
  const lines: string[] = [
    '/* Material 3 color tokens',
    meta?.seed
      ? `   Seed ${meta.seed}${meta.style ? ` · ${meta.style}` : ''}`
      : '   Generated with Material Gallery',
    '   Pair each `on-*` role with the surface it was designed for. */',
    '',
    ':root,',
    '[data-theme="light"] {',
  ];
  for (const role of ROLE_NAMES) {
    lines.push(`  ${cssVarName(role)}: ${schemes.light[role]};`);
  }
  lines.push('}', '', '[data-theme="dark"] {');
  for (const role of ROLE_NAMES) {
    lines.push(`  ${cssVarName(role)}: ${schemes.dark[role]};`);
  }
  lines.push('}', '');
  return lines.join('\n');
}

/* ------------------------------------------------------------------ */
/* Import: shared helpers                                             */
/* ------------------------------------------------------------------ */

function colorFromUnknown(value: unknown, depth = 0): string | null {
  if (depth > 4) return null;
  if (typeof value === 'string') return normalizeHex(value);
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    return `#${(value & 0xffffff).toString(16).padStart(6, '0')}`.toUpperCase();
  }
  if (isRecord(value)) {
    for (const key of ['$value', 'value', 'hex', 'color']) {
      if (key in value) {
        const found = colorFromUnknown(value[key], depth + 1);
        if (found) return found;
      }
    }
  }
  return null;
}

function flattenRoles(
  input: unknown,
  out: Partial<Roles> = {},
  depth = 0,
): Partial<Roles> {
  if (!isRecord(input) || depth > 8) return out;
  for (const [key, value] of Object.entries(input)) {
    const role = roleFromKey(key);
    if (role) {
      const color = colorFromUnknown(value);
      if (color) {
        if (!(role in out)) out[role] = color;
        continue;
      }
    }
    if (isRecord(value)) flattenRoles(value, out, depth + 1);
  }
  return out;
}

function countRoles(partial: Partial<Roles> | undefined): number {
  if (!partial) return 0;
  return ROLE_NAMES.filter((role) => Boolean(partial[role])).length;
}

const FLAT_SKIP_KEYS = new Set([
  'schemes',
  'palettes',
  'corecolors',
  'extendedcolors',
  'seed',
  'source',
  'sourcecolor',
  'description',
  'format',
  'version',
  'style',
  'contrast',
  'name',
  'author',
  'meta',
  'metadata',
  'mode',
  'appearance',
  'isdark',
]);

function flattenFlatRoot(input: Record<string, unknown>): Partial<Roles> {
  const filtered: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (!FLAT_SKIP_KEYS.has(key.toLowerCase())) filtered[key] = value;
  }
  return flattenRoles(filtered);
}

/* ------------------------------------------------------------------ */
/* Import: JSON                                                       */
/* ------------------------------------------------------------------ */

function pickSeed(obj: Record<string, unknown>): string | undefined {
  for (const key of ['seed', 'source', 'sourceColor']) {
    const candidate = colorFromUnknown(obj[key]);
    if (candidate) return candidate;
  }
  if (isRecord(obj.coreColors)) {
    const candidate = colorFromUnknown(obj.coreColors.primary);
    if (candidate) return candidate;
  }
  return undefined;
}

function findNamedScheme(
  root: Record<string, unknown>,
  mode: Mode,
): unknown {
  const holders = [root.schemes, root];
  const keys = mode === 'light' ? ['light', 'Light', 'LIGHT'] : ['dark', 'Dark', 'DARK'];
  for (const holder of holders) {
    if (!isRecord(holder)) continue;
    for (const key of keys) {
      if (holder[key] !== undefined) return holder[key];
    }
  }
  return undefined;
}

function parseJsonImport(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error(
      `That doesn’t look like valid JSON: ${(error as Error).message}`,
    );
  }
  if (!isRecord(parsed)) {
    throw new Error('Expected a JSON object containing Material color roles.');
  }

  const seed = pickSeed(parsed);
  const style = STYLE_OPTIONS.some((option) => option.id === parsed.style)
    ? (parsed.style as StyleId)
    : undefined;
  const contrast = CONTRAST_OPTIONS.some(
    (option) => option.value === parsed.contrast,
  )
    ? (parsed.contrast as number)
    : undefined;
  const builderMeta = {
    ...(style ? { style } : {}),
    ...(contrast !== undefined ? { contrast } : {}),
  };
  let light: Partial<Roles> = {};
  let dark: Partial<Roles> = {};

  // Unwrap a possible { theme: { ... } } wrapper.
  let root = parsed;
  if (!findNamedScheme(root, 'light') && !findNamedScheme(root, 'dark')) {
    for (const wrapperKey of ['theme', 'tokens', 'data']) {
      const wrapped = parsed[wrapperKey];
      if (isRecord(wrapped) && (findNamedScheme(wrapped, 'light') || findNamedScheme(wrapped, 'dark'))) {
        root = wrapped;
        break;
      }
    }
  }

  const lightNode = findNamedScheme(root, 'light');
  const darkNode = findNamedScheme(root, 'dark');
  if (isRecord(lightNode)) light = flattenRoles(lightNode);
  if (isRecord(darkNode)) dark = flattenRoles(darkNode);

  if (countRoles(light) === 0 && countRoles(dark) === 0) {
    const flat = flattenFlatRoot(root);
    const modeHint = String(root.mode ?? root.appearance ?? '').toLowerCase();
    const isDark = root.isDark === true || modeHint === 'dark';
    if (isDark) dark = flat;
    else light = flat;
  }

  const totalFound = countRoles(light) + countRoles(dark);
  if (totalFound === 0) {
    if (seed) {
      return { seed, ...builderMeta, source: 'json', totalFound: 0 };
    }
    throw new Error(
      'No Material color roles were found. Include `primary`, `onPrimary`, `surface` and friends, either flat or under `schemes.light` / `schemes.dark`.',
    );
  }

  return {
    ...(countRoles(light) > 0 ? { light } : {}),
    ...(countRoles(dark) > 0 ? { dark } : {}),
    ...(seed ? { seed } : {}),
    ...builderMeta,
    source: 'json',
    totalFound,
  };
}

/* ------------------------------------------------------------------ */
/* Import: CSS                                                        */
/* ------------------------------------------------------------------ */

interface CssFrame {
  prelude: string;
  parentPreludes: string[];
  contentStart: number;
  hasChild: boolean;
}

interface CssBlock {
  selector: string;
  body: string;
}

function collectCssBlocks(css: string): CssBlock[] {
  const blocks: CssBlock[] = [];
  const stack: CssFrame[] = [];
  let prelude = '';
  let i = 0;

  while (i < css.length) {
    const ch = css[i];
    if (ch === '{') {
      const parent = stack[stack.length - 1];
      if (parent) parent.hasChild = true;
      stack.push({
        prelude: prelude.trim(),
        parentPreludes: stack.map((frame) => frame.prelude),
        contentStart: i + 1,
        hasChild: false,
      });
      prelude = '';
    } else if (ch === '}') {
      const frame = stack.pop();
      if (frame && !frame.hasChild) {
        const body = css.slice(frame.contentStart, i);
        const selector = [...frame.parentPreludes, frame.prelude]
          .filter(Boolean)
          .join(' ');
        if (body.includes('--')) blocks.push({ selector, body });
      }
      prelude = '';
    } else if (ch === ';') {
      prelude = '';
    } else {
      prelude += ch;
    }
    i += 1;
  }
  return blocks;
}

function classifySelector(selector: string): Mode | 'global' {
  const s = selector.toLowerCase();
  if (
    /prefers-color-scheme\s*:\s*dark|data-theme\s*=\s*["']?dark|data-mode\s*=\s*["']?dark|\.theme-dark\b|\.scheme-dark\b|\.dark\b|(^|[\s,])dark($|[\s,.:#\[])/.test(
      s,
    )
  ) {
    return 'dark';
  }
  if (
    /prefers-color-scheme\s*:\s*light|data-theme\s*=\s*["']?light|data-mode\s*=\s*["']?light|\.theme-light\b|\.scheme-light\b|\.light\b|(^|[\s,])light($|[\s,.:#\[])/.test(
      s,
    )
  ) {
    return 'light';
  }
  return 'global';
}

function parseDeclarations(body: string): Record<string, string> {
  const vars: Record<string, string> = {};
  const declRe = /(--[\w-]+)\s*:\s*([^;]+)/g;
  let match: RegExpExecArray | null;
  while ((match = declRe.exec(body))) {
    vars[match[1]] = match[2].trim();
  }
  return vars;
}

function resolveCssValue(
  rawValue: string,
  scope: Record<string, string>,
  depth = 0,
): string | null {
  if (depth > 12) return null;
  const cleaned = rawValue.replace(/!important\s*$/i, '').trim();
  const direct = normalizeHex(cleaned);
  if (direct) return direct;

  const varMatch = cleaned.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/);
  if (varMatch) {
    const [, name, fallback] = varMatch;
    if (name in scope) {
      const resolved = resolveCssValue(scope[name], scope, depth + 1);
      if (resolved) return resolved;
    }
    if (fallback) return resolveCssValue(fallback, scope, depth + 1);
  }
  return null;
}

const ROOT_SELECTOR =
  /(^|,)\s*(:root|html|body|\*|:host)\s*(,|$)/i;

function parseCssImport(text: string): ImportResult {
  const css = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = collectCssBlocks(css);
  const light: Partial<Roles> = {};
  const dark: Partial<Roles> = {};
  const baseVars: Record<string, string> = {};

  // Pass 1: collect reference variables that scoped blocks (for example a
  // `.dark` block) may resolve through var(--palette-…).
  for (const block of blocks) {
    const scopeKind = classifySelector(block.selector);
    if (scopeKind === 'global' || scopeKind === 'light') {
      Object.assign(baseVars, parseDeclarations(block.body));
    }
  }

  for (const block of blocks) {
    const scopeKind = classifySelector(block.selector);
    const vars = parseDeclarations(block.body);
    const scope: Record<string, string> = {
      ...baseVars,
      ...vars,
    };

    const target: Partial<Roles> = scopeKind === 'dark' ? dark : light;
    let isRootBlock = false;
    try {
      isRootBlock = ROOT_SELECTOR.test(block.selector.trim());
    } catch {
      isRootBlock = false;
    }

    for (const [prop, raw] of Object.entries(vars)) {
      const role = roleFromKey(prop);
      if (!role) continue;
      if (scopeKind === 'global' && !isRootBlock && blocks.length > 0) {
        // A bare class such as `.my-theme { --md-sys-color-primary: ... }`
        // is treated as light, which is the common default.
      }
      const color = resolveCssValue(raw, scope);
      if (color) target[role] = color;
    }
  }

  // Flat declaration list without any blocks.
  if (blocks.length === 0 && css.includes('--')) {
    const vars = parseDeclarations(css);
    for (const [prop, raw] of Object.entries(vars)) {
      const role = roleFromKey(prop);
      if (!role) continue;
      const color = resolveCssValue(raw, vars);
      if (color) light[role] = color;
    }
  }

  const totalFound = countRoles(light) + countRoles(dark);
  if (totalFound === 0) {
    throw new Error(
      'No Material color roles were found in that CSS. Use custom properties such as `--md-sys-color-primary: #6750A4;`, optionally inside `[data-theme="dark"]`.',
    );
  }

  return {
    ...(countRoles(light) > 0 ? { light } : {}),
    ...(countRoles(dark) > 0 ? { dark } : {}),
    source: 'css',
    totalFound,
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                         */
/* ------------------------------------------------------------------ */

export function parseImport(text: string): ImportResult {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Paste some JSON or CSS first.');
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return parseJsonImport(trimmed);
  }
  return parseCssImport(trimmed);
}

/** Merge imported partial roles over a generated fallback. */
export function mergeImportedRoles(
  fallback: Roles,
  imported: Partial<Roles> | undefined,
): Roles {
  if (!imported) return { ...fallback };
  const merged = { ...fallback };
  for (const role of ROLE_NAMES) {
    const value = imported[role as RoleName];
    if (value) {
      merged[role as RoleName] = normalizeHex(value) ?? fallback[role as RoleName];
    }
  }
  return merged;
}

export function missingRoles(imported: Partial<Roles> | undefined): RoleName[] {
  if (!imported) return [...ROLE_NAMES];
  return ROLE_NAMES.filter((role) => !imported[role]);
}
