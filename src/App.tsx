import { Check } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';
import { BuilderPanel } from './components/BuilderPanel';
import { ExportDialog } from './components/ExportDialog';
import { ImportDialog } from './components/ImportDialog';
import { TopBar } from './components/TopBar';
import { TokenInspector } from './components/TokenInspector';
import {
  PREVIEW_TABS,
  Preview,
  type PreviewTab,
} from './components/preview/Preview';
import { cx } from './components/preview/m3';
import { normalizeHex } from './lib/color';
import {
  mergeImportedRoles,
  parseImport,
  serializeCss,
  stringifyThemeJson,
} from './lib/io';
import {
  ROLE_NAMES,
  rolesToCssVariables,
  type Mode,
  type RoleName,
  type Roles,
  type Schemes,
} from './lib/roles';
import {
  CONTRAST_OPTIONS,
  DEFAULT_SEED,
  DEFAULT_STYLE,
  STYLE_OPTIONS,
  findStyle,
  generateRoles,
  generateSchemes,
  type StyleId,
} from './lib/theme';

type ModalKind = 'import' | 'export' | null;

interface ThemeState {
  seed: string;
  styleId: StyleId;
  contrast: number;
  schemes: Schemes;
  overrides: Record<Mode, RoleName[]>;
}

interface InitialState {
  theme: ThemeState;
  mode: Mode;
  tab: PreviewTab;
  selectedRole: RoleName;
}

const STORAGE_KEY = 'material-gallery:state:v1';
const VALID_TABS: PreviewTab[] = ['showcase', 'components', 'mobile'];
const VALID_ROLES = new Set<string>(ROLE_NAMES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readRoles(input: unknown, fallback: Roles): Roles {
  const result = { ...fallback };
  if (!isRecord(input)) return result;
  for (const role of ROLE_NAMES) {
    const raw = input[role];
    const value = normalizeHex(typeof raw === 'string' ? raw : '');
    if (value) result[role] = value;
  }
  return result;
}

function readOverrides(input: unknown): RoleName[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const result: RoleName[] = [];
  for (const item of input) {
    if (typeof item === 'string' && VALID_ROLES.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item as RoleName);
    }
  }
  return result;
}

function defaultTheme(): ThemeState {
  return {
    seed: DEFAULT_SEED,
    styleId: DEFAULT_STYLE,
    contrast: 0,
    schemes: generateSchemes(DEFAULT_SEED, DEFAULT_STYLE, 0),
    overrides: { light: [], dark: [] },
  };
}

function loadInitialState(): InitialState {
  const fallback: InitialState = {
    theme: defaultTheme(),
    mode: 'light',
    tab: 'showcase',
    selectedRole: 'primary',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return fallback;

    const seed = normalizeHex(typeof data.seed === 'string' ? data.seed : '') ?? fallback.theme.seed;
    const styleId = STYLE_OPTIONS.some((option) => option.id === data.styleId)
      ? (data.styleId as StyleId)
      : DEFAULT_STYLE;
    const contrast = CONTRAST_OPTIONS.some((option) => option.value === data.contrast)
      ? (data.contrast as number)
      : 0;
    const generated = generateSchemes(seed, styleId, contrast);
    const storedSchemes = isRecord(data.schemes) ? data.schemes : {};
    const storedOverrides = isRecord(data.overrides) ? data.overrides : {};

    const schemes: Schemes = {
      light: readRoles(storedSchemes.light, generated.light),
      dark: readRoles(storedSchemes.dark, generated.dark),
    };

    return {
      theme: {
        seed,
        styleId,
        contrast,
        schemes,
        overrides: {
          light: readOverrides(storedOverrides.light),
          dark: readOverrides(storedOverrides.dark),
        },
      },
      mode: data.mode === 'dark' ? 'dark' : 'light',
      tab: VALID_TABS.includes(data.tab as PreviewTab)
        ? (data.tab as PreviewTab)
        : 'showcase',
      selectedRole:
        typeof data.selectedRole === 'string' && VALID_ROLES.has(data.selectedRole)
          ? (data.selectedRole as RoleName)
          : 'primary',
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [initial] = useState(loadInitialState);
  const [theme, setTheme] = useState<ThemeState>(initial.theme);
  const [mode, setMode] = useState<Mode>(initial.mode);
  const [tab, setTab] = useState<PreviewTab>(initial.tab);
  const [selectedRole, setSelectedRole] = useState<RoleName>(initial.selectedRole);
  const [traceEnabled, setTraceEnabled] = useState(false);
  const [usageCount, setUsageCount] = useState(0);
  const [modal, setModal] = useState<ModalKind>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  const roles = theme.schemes[mode];
  const overrides = theme.overrides[mode];
  const style = findStyle(theme.styleId);
  const isCustom = overrides.includes(selectedRole);
  const tabLabel = PREVIEW_TABS.find((item) => item.id === tab)?.label ?? 'preview';

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist the theme and workspace preferences locally.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          ...theme,
          mode,
          tab,
          selectedRole,
        }),
      );
    } catch {
      // Storage can be unavailable in private modes; the app still works in memory.
    }
  }, [theme, mode, tab, selectedRole]);

  const handleSeedChange = useCallback(
    (seed: string) => {
      setTheme((previous) => {
        if (previous.seed === seed && previous.overrides.light.length === 0 && previous.overrides.dark.length === 0) {
          return previous;
        }
        return {
          ...previous,
          seed,
          schemes: generateSchemes(seed, previous.styleId, previous.contrast),
          overrides: { light: [], dark: [] },
        };
      });
    },
    [],
  );

  const handleStyleChange = useCallback(
    (styleId: StyleId) => {
      setTheme((previous) => ({
        ...previous,
        styleId,
        schemes: generateSchemes(previous.seed, styleId, previous.contrast),
        overrides: { light: [], dark: [] },
      }));
    },
    [],
  );

  const handleContrastChange = useCallback(
    (contrast: number) => {
      setTheme((previous) => ({
        ...previous,
        contrast,
        schemes: generateSchemes(previous.seed, previous.styleId, contrast),
        overrides: { light: [], dark: [] },
      }));
    },
    [],
  );

  const handleEditRole = useCallback(
    (role: RoleName, hex: string) => {
      const normalized = normalizeHex(hex);
      if (!normalized) return;
      setTheme((previous) => {
        if (previous.schemes[mode][role] === normalized) return previous;
        const usedOverrides = previous.overrides[mode];
        return {
          ...previous,
          schemes: {
            ...previous.schemes,
            [mode]: { ...previous.schemes[mode], [role]: normalized },
          },
          overrides: {
            ...previous.overrides,
            [mode]: usedOverrides.includes(role)
              ? usedOverrides
              : [...usedOverrides, role],
          },
        };
      });
    },
    [mode],
  );

  const handleRevert = useCallback(() => {
    setTheme((previous) => {
      const generated = generateRoles(
        previous.seed,
        previous.styleId,
        previous.contrast,
        mode === 'dark',
      );
      return {
        ...previous,
        schemes: { ...previous.schemes, [mode]: generated },
        overrides: { ...previous.overrides, [mode]: [] },
      };
    });
    showToast(`${mode === 'light' ? 'Light' : 'Dark'} roles reset to the seed palette`);
  }, [mode, showToast]);

  const handleImport = useCallback(
    (text: string): string | null => {
      let result;
      try {
        result = parseImport(text);
      } catch (error) {
        return (error as Error).message;
      }

      const importedSeed = result.seed;
      const nextStyle = result.style ?? theme.styleId;
      const nextContrast = result.contrast ?? theme.contrast;
      const fallbackBase = importedSeed ?? theme.seed;
      const generated = generateSchemes(fallbackBase, nextStyle, nextContrast);

      // Seed-only document: regenerate everything from it.
      if (!result.light && !result.dark) {
        if (!importedSeed) return 'No Material color roles were found in that document.';
        setTheme((previous) => ({
          ...previous,
          seed: importedSeed,
          styleId: nextStyle,
          contrast: nextContrast,
          schemes: generateSchemes(importedSeed, nextStyle, nextContrast),
          overrides: { light: [], dark: [] },
        }));
        setSelectedRole('primary');
        showToast(`Seed ${importedSeed} imported — 49 light + 49 dark roles generated`);
        return null;
      }

      const nextSchemes: Schemes = {
        light: theme.schemes.light,
        dark: theme.schemes.dark,
      };
      const fallbackOverrides: Record<Mode, RoleName[]> = {
        light: [],
        dark: [],
      };
      if (result.light) {
        nextSchemes.light = mergeImportedRoles(generated.light, result.light);
      } else if (importedSeed) {
        nextSchemes.light = generated.light;
      } else {
        fallbackOverrides.light = theme.overrides.light;
      }
      if (result.dark) {
        nextSchemes.dark = mergeImportedRoles(generated.dark, result.dark);
      } else if (importedSeed) {
        nextSchemes.dark = generated.dark;
      } else {
        fallbackOverrides.dark = theme.overrides.dark;
      }

      const nextTheme: ThemeState = {
        ...theme,
        seed: importedSeed ?? theme.seed,
        styleId: nextStyle,
        contrast: nextContrast,
        schemes: nextSchemes,
        overrides: {
          light: result.light ? [...ROLE_NAMES] : fallbackOverrides.light,
          dark: result.dark ? [...ROLE_NAMES] : fallbackOverrides.dark,
        },
      };
      setTheme(nextTheme);

      const parts: string[] = [];
      if (result.light) parts.push('light');
      if (result.dark) parts.push('dark');
      const modeWord = parts.length === 2 ? 'light + dark schemes' : `${parts[0]} scheme`;
      showToast(`Imported ${modeWord} · ${result.totalFound} roles read from ${result.source.toUpperCase()}`);
      return null;
    },
    [theme, showToast],
  );

  const handleSelectRole = useCallback((role: RoleName) => {
    setSelectedRole(role);
    if (window.matchMedia('(max-width: 1220px)').matches) {
      setSidebarOpen(false);
      setInspectorOpen(true);
    }
  }, []);

  const handleTabChange = useCallback((next: PreviewTab) => {
    setTab(next);
  }, []);

  const openSidebar = useCallback(() => {
    setSidebarOpen(true);
    setInspectorOpen(false);
  }, []);
  const openInspector = useCallback(() => {
    setInspectorOpen(true);
    setSidebarOpen(false);
  }, []);
  const closePanels = useCallback(() => {
    setSidebarOpen(false);
    setInspectorOpen(false);
  }, []);

  const handleModeChange = useCallback((next: Mode) => {
    setMode(next);
  }, []);

  const exportJson = useMemo(
    () =>
      stringifyThemeJson({
        seed: theme.seed,
        style: theme.styleId,
        contrast: theme.contrast,
        schemes: theme.schemes,
      }),
    [theme],
  );
  const exportCss = useMemo(
    () => serializeCss(theme.schemes, { seed: theme.seed, style: style.label }),
    [theme.schemes, theme.seed, style.label],
  );

  const appStyle = useMemo(
    () =>
      ({
        ...rolesToCssVariables(roles),
        colorScheme: mode,
      }) as CSSProperties,
    [roles, mode],
  );

  return (
    <div className={cx('app', mode === 'dark' && 'is-dark')} style={appStyle}>
      <TopBar
        seed={theme.seed}
        styleLabel={style.label}
        mode={mode}
        onModeChange={handleModeChange}
        onOpenSidebar={openSidebar}
        onOpenImport={() => setModal('import')}
        onOpenExport={() => setModal('export')}
      />

      <div className="workspace">
        <BuilderPanel
          seed={theme.seed}
          styleId={theme.styleId}
          contrast={theme.contrast}
          mode={mode}
          roles={roles}
          overrides={overrides}
          selectedRole={selectedRole}
          open={sidebarOpen}
          onSeedChange={handleSeedChange}
          onStyleChange={handleStyleChange}
          onContrastChange={handleContrastChange}
          onEditRole={handleEditRole}
          onRevert={handleRevert}
          onSelectRole={handleSelectRole}
          onClose={() => setSidebarOpen(false)}
        />

        <Preview
          tab={tab}
          onTabChange={handleTabChange}
          selectedRole={selectedRole}
          traceEnabled={traceEnabled}
          onStopTrace={() => setTraceEnabled(false)}
          usageCount={usageCount}
          onUsageChange={setUsageCount}
          onOpenInspector={openInspector}
        />

        <TokenInspector
          selectedRole={selectedRole}
          roles={roles}
          mode={mode}
          seed={theme.seed}
          styleId={theme.styleId}
          contrast={theme.contrast}
          isCustom={isCustom}
          open={inspectorOpen}
          traceEnabled={traceEnabled}
          usageCount={usageCount}
          tabLabel={tabLabel}
          onEditRole={handleEditRole}
          onToggleTrace={() => setTraceEnabled((current) => !current)}
          onClose={() => setInspectorOpen(false)}
        />
      </div>

      {(sidebarOpen || inspectorOpen) && (
        <button
          type="button"
          className="panel-scrim"
          aria-label="Close side panel"
          onClick={closePanels}
        />
      )}

      {modal === 'import' && (
        <ImportDialog onClose={() => setModal(null)} onImport={handleImport} />
      )}
      {modal === 'export' && (
        <ExportDialog
          json={exportJson}
          css={exportCss}
          seed={theme.seed}
          onClose={() => setModal(null)}
        />
      )}

      <div
        className={cx('toast', toast && 'is-visible')}
        role="status"
        aria-live="polite"
      >
        <span className="toast__icon">
          <Check size={14} strokeWidth={3} aria-hidden />
        </span>
        <span>{toast?.message ?? ''}</span>
      </div>
    </div>
  );
}
