export const ROLE_NAMES = [
  'primary',
  'onPrimary',
  'primaryContainer',
  'onPrimaryContainer',
  'inversePrimary',
  'primaryFixed',
  'primaryFixedDim',
  'onPrimaryFixed',
  'onPrimaryFixedVariant',
  'secondary',
  'onSecondary',
  'secondaryContainer',
  'onSecondaryContainer',
  'secondaryFixed',
  'secondaryFixedDim',
  'onSecondaryFixed',
  'onSecondaryFixedVariant',
  'tertiary',
  'onTertiary',
  'tertiaryContainer',
  'onTertiaryContainer',
  'tertiaryFixed',
  'tertiaryFixedDim',
  'onTertiaryFixed',
  'onTertiaryFixedVariant',
  'error',
  'onError',
  'errorContainer',
  'onErrorContainer',
  'background',
  'onBackground',
  'surface',
  'onSurface',
  'surfaceDim',
  'surfaceBright',
  'surfaceContainerLowest',
  'surfaceContainerLow',
  'surfaceContainer',
  'surfaceContainerHigh',
  'surfaceContainerHighest',
  'surfaceVariant',
  'onSurfaceVariant',
  'inverseSurface',
  'inverseOnSurface',
  'surfaceTint',
  'outline',
  'outlineVariant',
  'shadow',
  'scrim',
] as const;

export type RoleName = (typeof ROLE_NAMES)[number];
export type Roles = Record<RoleName, string>;
export type Mode = 'light' | 'dark';
export type Schemes = Record<Mode, Roles>;
export type PaletteKey =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'neutral'
  | 'neutralVariant'
  | 'error';

export interface RoleMeta {
  key: RoleName;
  label: string;
  description: string;
  palette: PaletteKey;
}

export type GroupId =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'error'
  | 'surface'
  | 'outline';

export interface RoleGroup {
  id: GroupId;
  label: string;
  roles: RoleName[];
}

const meta = (
  key: RoleName,
  label: string,
  description: string,
  palette: PaletteKey,
): RoleMeta => ({ key, label, description, palette });

export const ROLE_META: Record<RoleName, RoleMeta> = {
  primary: meta(
    'primary',
    'Primary',
    'High-emphasis fills, text and icons for the main action.',
    'primary',
  ),
  onPrimary: meta(
    'onPrimary',
    'On primary',
    'Text and icons placed on top of primary.',
    'primary',
  ),
  primaryContainer: meta(
    'primaryContainer',
    'Primary container',
    'Lower-emphasis fill for prominent highlights and selected content.',
    'primary',
  ),
  onPrimaryContainer: meta(
    'onPrimaryContainer',
    'On primary container',
    'Text and icons placed on top of primaryContainer.',
    'primary',
  ),
  inversePrimary: meta(
    'inversePrimary',
    'Inverse primary',
    'Primary accent used on top of inverseSurface.',
    'primary',
  ),
  primaryFixed: meta(
    'primaryFixed',
    'Primary fixed',
    'Primary fill that stays the same in light and dark schemes.',
    'primary',
  ),
  primaryFixedDim: meta(
    'primaryFixedDim',
    'Primary fixed dim',
    'A deeper fixed primary for active states and accents.',
    'primary',
  ),
  onPrimaryFixed: meta(
    'onPrimaryFixed',
    'On primary fixed',
    'Highest-emphasis content on primaryFixed and primaryFixedDim.',
    'primary',
  ),
  onPrimaryFixedVariant: meta(
    'onPrimaryFixedVariant',
    'On primary fixed variant',
    'Lower-emphasis content on primaryFixed and primaryFixedDim.',
    'primary',
  ),
  secondary: meta(
    'secondary',
    'Secondary',
    'A quieter accent for secondary actions and supporting controls.',
    'secondary',
  ),
  onSecondary: meta(
    'onSecondary',
    'On secondary',
    'Text and icons placed on top of secondary.',
    'secondary',
  ),
  secondaryContainer: meta(
    'secondaryContainer',
    'Secondary container',
    'Fill for selected states, chips, navigation indicators and tonal buttons.',
    'secondary',
  ),
  onSecondaryContainer: meta(
    'onSecondaryContainer',
    'On secondary container',
    'Text and icons placed on top of secondaryContainer.',
    'secondary',
  ),
  secondaryFixed: meta(
    'secondaryFixed',
    'Secondary fixed',
    'Secondary fill that stays the same in light and dark schemes.',
    'secondary',
  ),
  secondaryFixedDim: meta(
    'secondaryFixedDim',
    'Secondary fixed dim',
    'A deeper fixed secondary for active states and accents.',
    'secondary',
  ),
  onSecondaryFixed: meta(
    'onSecondaryFixed',
    'On secondary fixed',
    'Highest-emphasis content on secondaryFixed and secondaryFixedDim.',
    'secondary',
  ),
  onSecondaryFixedVariant: meta(
    'onSecondaryFixedVariant',
    'On secondary fixed variant',
    'Lower-emphasis content on secondaryFixed and secondaryFixedDim.',
    'secondary',
  ),
  tertiary: meta(
    'tertiary',
    'Tertiary',
    'A contrasting accent that balances primary and secondary.',
    'tertiary',
  ),
  onTertiary: meta(
    'onTertiary',
    'On tertiary',
    'Text and icons placed on top of tertiary.',
    'tertiary',
  ),
  tertiaryContainer: meta(
    'tertiaryContainer',
    'Tertiary container',
    'Fill for expressive highlights that contrast with primary.',
    'tertiary',
  ),
  onTertiaryContainer: meta(
    'onTertiaryContainer',
    'On tertiary container',
    'Text and icons placed on top of tertiaryContainer.',
    'tertiary',
  ),
  tertiaryFixed: meta(
    'tertiaryFixed',
    'Tertiary fixed',
    'Tertiary fill that stays the same in light and dark schemes.',
    'tertiary',
  ),
  tertiaryFixedDim: meta(
    'tertiaryFixedDim',
    'Tertiary fixed dim',
    'A deeper fixed tertiary for active states and accents.',
    'tertiary',
  ),
  onTertiaryFixed: meta(
    'onTertiaryFixed',
    'On tertiary fixed',
    'Highest-emphasis content on tertiaryFixed and tertiaryFixedDim.',
    'tertiary',
  ),
  onTertiaryFixedVariant: meta(
    'onTertiaryFixedVariant',
    'On tertiary fixed variant',
    'Lower-emphasis content on tertiaryFixed and tertiaryFixedDim.',
    'tertiary',
  ),
  error: meta(
    'error',
    'Error',
    'Attention and error states: invalid fields, destructive actions, alerts.',
    'error',
  ),
  onError: meta(
    'onError',
    'On error',
    'Text and icons placed on top of error.',
    'error',
  ),
  errorContainer: meta(
    'errorContainer',
    'Error container',
    'A softer error fill for banners and inline messages.',
    'error',
  ),
  onErrorContainer: meta(
    'onErrorContainer',
    'On error container',
    'Text and icons placed on top of errorContainer.',
    'error',
  ),
  background: meta(
    'background',
    'Background',
    'Legacy base layer behind all content. Prefer surface in new UIs.',
    'neutral',
  ),
  onBackground: meta(
    'onBackground',
    'On background',
    'Text and icons placed on top of background.',
    'neutral',
  ),
  surface: meta(
    'surface',
    'Surface',
    'Default background for screens, sheets and large containers.',
    'neutral',
  ),
  onSurface: meta(
    'onSurface',
    'On surface',
    'Highest-emphasis text and icons on top of surface.',
    'neutral',
  ),
  surfaceDim: meta(
    'surfaceDim',
    'Surface dim',
    'A dim surface for low-emphasis regions in light schemes.',
    'neutral',
  ),
  surfaceBright: meta(
    'surfaceBright',
    'Surface bright',
    'A bright surface for emphasis in dark schemes.',
    'neutral',
  ),
  surfaceContainerLowest: meta(
    'surfaceContainerLowest',
    'Surface container lowest',
    'Lowest-emphasis container; cards and sheets resting on surface.',
    'neutral',
  ),
  surfaceContainerLow: meta(
    'surfaceContainerLow',
    'Surface container low',
    'Low-emphasis container for cards and panels.',
    'neutral',
  ),
  surfaceContainer: meta(
    'surfaceContainer',
    'Surface container',
    'Default container for panels, app bars and navigation.',
    'neutral',
  ),
  surfaceContainerHigh: meta(
    'surfaceContainerHigh',
    'Surface container high',
    'High-emphasis container for menus, fields and dialogs.',
    'neutral',
  ),
  surfaceContainerHighest: meta(
    'surfaceContainerHighest',
    'Surface container highest',
    'Highest-emphasis container for chips, filled fields and nested cards.',
    'neutral',
  ),
  surfaceVariant: meta(
    'surfaceVariant',
    'Surface variant',
    'Legacy tonal surface, largely replaced by the surface containers.',
    'neutralVariant',
  ),
  onSurfaceVariant: meta(
    'onSurfaceVariant',
    'On surface variant',
    'Medium-emphasis text, icons, labels and supporting copy on surfaces.',
    'neutralVariant',
  ),
  inverseSurface: meta(
    'inverseSurface',
    'Inverse surface',
    'Inverse background used by snackbars and tooltips.',
    'neutral',
  ),
  inverseOnSurface: meta(
    'inverseOnSurface',
    'Inverse on surface',
    'Text and icons placed on top of inverseSurface.',
    'neutral',
  ),
  surfaceTint: meta(
    'surfaceTint',
    'Surface tint',
    'Tint applied to elevated surfaces. In Material 3 it equals primary.',
    'primary',
  ),
  outline: meta(
    'outline',
    'Outline',
    'Strong borders and dividers that need emphasis, such as focused fields.',
    'neutralVariant',
  ),
  outlineVariant: meta(
    'outlineVariant',
    'Outline variant',
    'Subtle borders, dividers and decorative outlines.',
    'neutralVariant',
  ),
  shadow: meta(
    'shadow',
    'Shadow',
    'Color of elevation shadows.',
    'neutral',
  ),
  scrim: meta(
    'scrim',
    'Scrim',
    'Dimming layer placed behind modal surfaces.',
    'neutral',
  ),
};

export const ROLE_GROUPS: RoleGroup[] = [
  {
    id: 'primary',
    label: 'Primary',
    roles: [
      'primary',
      'onPrimary',
      'primaryContainer',
      'onPrimaryContainer',
      'inversePrimary',
      'primaryFixed',
      'primaryFixedDim',
      'onPrimaryFixed',
      'onPrimaryFixedVariant',
    ],
  },
  {
    id: 'secondary',
    label: 'Secondary',
    roles: [
      'secondary',
      'onSecondary',
      'secondaryContainer',
      'onSecondaryContainer',
      'secondaryFixed',
      'secondaryFixedDim',
      'onSecondaryFixed',
      'onSecondaryFixedVariant',
    ],
  },
  {
    id: 'tertiary',
    label: 'Tertiary',
    roles: [
      'tertiary',
      'onTertiary',
      'tertiaryContainer',
      'onTertiaryContainer',
      'tertiaryFixed',
      'tertiaryFixedDim',
      'onTertiaryFixed',
      'onTertiaryFixedVariant',
    ],
  },
  {
    id: 'error',
    label: 'Error',
    roles: ['error', 'onError', 'errorContainer', 'onErrorContainer'],
  },
  {
    id: 'surface',
    label: 'Surface',
    roles: [
      'background',
      'onBackground',
      'surface',
      'onSurface',
      'surfaceDim',
      'surfaceBright',
      'surfaceContainerLowest',
      'surfaceContainerLow',
      'surfaceContainer',
      'surfaceContainerHigh',
      'surfaceContainerHighest',
      'surfaceVariant',
      'onSurfaceVariant',
      'inverseSurface',
      'inverseOnSurface',
      'surfaceTint',
    ],
  },
  {
    id: 'outline',
    label: 'Outline & overlays',
    roles: ['outline', 'outlineVariant', 'shadow', 'scrim'],
  },
];

/** A text or UI pairing, expressed as foreground on background. */
export interface RolePair {
  bg: RoleName;
  fg: RoleName;
  /** Minimum WCAG contrast ratio. Defaults to 4.5 for normal text. */
  min?: number;
  note?: string;
}

export const ROLE_PAIRS: RolePair[] = [
  { bg: 'primary', fg: 'onPrimary' },
  { bg: 'primaryContainer', fg: 'onPrimaryContainer' },
  { bg: 'secondary', fg: 'onSecondary' },
  { bg: 'secondaryContainer', fg: 'onSecondaryContainer' },
  { bg: 'tertiary', fg: 'onTertiary' },
  { bg: 'tertiaryContainer', fg: 'onTertiaryContainer' },
  { bg: 'error', fg: 'onError' },
  { bg: 'errorContainer', fg: 'onErrorContainer' },
  { bg: 'background', fg: 'onBackground' },
  { bg: 'surface', fg: 'onSurface' },
  { bg: 'surface', fg: 'onSurfaceVariant' },
  { bg: 'surface', fg: 'primary' },
  { bg: 'surface', fg: 'tertiary' },
  { bg: 'surface', fg: 'error' },
  { bg: 'surface', fg: 'outline', min: 3, note: 'Non-text contrast' },
  { bg: 'surfaceDim', fg: 'onSurface' },
  { bg: 'surfaceDim', fg: 'onSurfaceVariant' },
  { bg: 'surfaceBright', fg: 'onSurface' },
  { bg: 'surfaceBright', fg: 'onSurfaceVariant' },
  { bg: 'surfaceContainerLowest', fg: 'onSurface' },
  { bg: 'surfaceContainerLowest', fg: 'onSurfaceVariant' },
  { bg: 'surfaceContainerLow', fg: 'onSurface' },
  { bg: 'surfaceContainerLow', fg: 'onSurfaceVariant' },
  { bg: 'surfaceContainer', fg: 'onSurface' },
  { bg: 'surfaceContainer', fg: 'onSurfaceVariant' },
  { bg: 'surfaceContainerHigh', fg: 'onSurface' },
  { bg: 'surfaceContainerHigh', fg: 'onSurfaceVariant' },
  { bg: 'surfaceContainerHighest', fg: 'onSurface' },
  { bg: 'surfaceContainerHighest', fg: 'onSurfaceVariant' },
  { bg: 'surfaceVariant', fg: 'onSurfaceVariant' },
  { bg: 'surfaceVariant', fg: 'onSurface' },
  { bg: 'inverseSurface', fg: 'inverseOnSurface' },
  { bg: 'inverseSurface', fg: 'inversePrimary' },
  { bg: 'primaryFixed', fg: 'onPrimaryFixed' },
  { bg: 'primaryFixed', fg: 'onPrimaryFixedVariant' },
  { bg: 'primaryFixedDim', fg: 'onPrimaryFixed' },
  { bg: 'primaryFixedDim', fg: 'onPrimaryFixedVariant' },
  { bg: 'secondaryFixed', fg: 'onSecondaryFixed' },
  { bg: 'secondaryFixed', fg: 'onSecondaryFixedVariant' },
  { bg: 'secondaryFixedDim', fg: 'onSecondaryFixed' },
  { bg: 'secondaryFixedDim', fg: 'onSecondaryFixedVariant' },
  { bg: 'tertiaryFixed', fg: 'onTertiaryFixed' },
  { bg: 'tertiaryFixed', fg: 'onTertiaryFixedVariant' },
  { bg: 'tertiaryFixedDim', fg: 'onTertiaryFixed' },
  { bg: 'tertiaryFixedDim', fg: 'onTertiaryFixedVariant' },
];

export function pairsForRole(role: RoleName): RolePair[] {
  return ROLE_PAIRS.filter((pair) => pair.bg === role || pair.fg === role);
}

/** CSS custom property suffix: onPrimary -> on-primary */
export function kebab(role: string): string {
  return role.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function cssVarName(role: RoleName): string {
  return `--md-sys-color-${kebab(role)}`;
}

export function rolesToCssVariables(roles: Roles): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const role of ROLE_NAMES) {
    vars[cssVarName(role)] = roles[role];
  }
  return vars;
}

const ROLE_LOOKUP = new Map<string, RoleName>(
  ROLE_NAMES.map((role) => [role.toLowerCase(), role]),
);

/** Accepts role names in camelCase, kebab-case, snake_case or prefixed forms. */
export function roleFromKey(rawKey: string): RoleName | null {
  let key = rawKey.trim();
  if (!key) return null;
  key = key.replace(/^--/, '');
  key = key.replace(/^(md[-_.])?(sys[-_.])?(color[-_.])?/i, '');
  key = key.replace(/^(md[-_.])?ref[-_.]?palette[-_.]?/i, '');
  const camel = key
    .split(/[-_.\s]+/)
    .filter(Boolean)
    .map((part, index) =>
      index === 0
        ? part.toLowerCase()
        : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join('');
  return ROLE_LOOKUP.get(camel.toLowerCase()) ?? null;
}
