import {
  Check,
  ChevronDown,
  Pipette,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { normalizeHex, randomSeed, readableOn } from '../lib/color';
import {
  ROLE_GROUPS,
  ROLE_META,
  type Mode,
  type RoleName,
  type Roles,
} from '../lib/roles';
import {
  CONTRAST_OPTIONS,
  SEED_PRESETS,
  STYLE_BY_ID,
  STYLE_OPTIONS,
  type StyleId,
} from '../lib/theme';
import { cx } from './preview/m3';

interface BuilderPanelProps {
  seed: string;
  styleId: StyleId;
  contrast: number;
  mode: Mode;
  roles: Roles;
  overrides: RoleName[];
  selectedRole: RoleName;
  open: boolean;
  onSeedChange: (hex: string) => void;
  onStyleChange: (styleId: StyleId) => void;
  onContrastChange: (contrast: number) => void;
  onEditRole: (role: RoleName, hex: string) => void;
  onRevert: () => void;
  onSelectRole: (role: RoleName) => void;
  onClose: () => void;
}

function HexInput({
  value,
  label,
  onCommit,
}: {
  value: string;
  label: string;
  onCommit: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(value.replace('#', ''));

  useEffect(() => {
    setDraft(value.replace('#', ''));
  }, [value]);

  const commit = (raw: string) => {
    const normalized = normalizeHex(raw);
    if (normalized) {
      if (normalized !== value.toUpperCase()) onCommit(normalized);
      setDraft(normalized.slice(1));
    } else {
      setDraft(value.replace('#', ''));
    }
  };

  return (
    <span className="role-hex-wrap">
      <span aria-hidden>#</span>
      <input
        className="role-hex"
        aria-label={`${label} hex value`}
        value={draft}
        spellCheck={false}
        autoComplete="off"
        maxLength={7}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          const raw = event.target.value.replace('#', '').replace(/[^0-9a-f]/gi, '');
          setDraft(raw.toUpperCase());
          if (raw.length === 6) {
            const normalized = normalizeHex(raw);
            if (normalized && normalized !== value.toUpperCase()) onCommit(normalized);
          }
        }}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
          if (event.key === 'Escape') {
            setDraft(value.replace('#', ''));
            event.currentTarget.blur();
          }
        }}
      />
    </span>
  );
}

function SeedInput({
  seed,
  onSeedChange,
}: {
  seed: string;
  onSeedChange: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(seed.replace('#', ''));

  useEffect(() => {
    setDraft(seed.replace('#', ''));
  }, [seed]);

  const commit = (raw: string) => {
    const normalized = normalizeHex(raw);
    if (normalized) {
      if (normalized !== seed.toUpperCase()) onSeedChange(normalized);
      setDraft(normalized.slice(1));
    } else {
      setDraft(seed.replace('#', ''));
    }
  };

  return (
    <div className="seed-row">
      <label
        className="seed-swatch"
        style={{ background: seed, color: readableOn(seed) }}
        title="Pick a seed color"
      >
        <input
          type="color"
          value={(normalizeHex(seed) ?? '#6750A4').toLowerCase()}
          onChange={(event) => {
            const next = normalizeHex(event.target.value);
            if (next) onSeedChange(next);
          }}
          aria-label="Pick seed color"
        />
        <Pipette size={20} aria-hidden />
      </label>

      <div className="seed-input-wrap">
        <span className="seed-hash" aria-hidden>
          #
        </span>
        <input
          className="seed-input"
          aria-label="Seed color hex"
          value={draft}
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const raw = event.target.value.replace('#', '').replace(/[^0-9a-f]/gi, '');
            setDraft(raw.toUpperCase());
            if (raw.length === 6) {
              const normalized = normalizeHex(raw);
              if (normalized && normalized !== seed.toUpperCase()) onSeedChange(normalized);
            }
          }}
          onBlur={(event) => commit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
            if (event.key === 'Escape') {
              setDraft(seed.replace('#', ''));
              event.currentTarget.blur();
            }
          }}
        />
      </div>

      <button
        type="button"
        className="seed-random"
        aria-label="Try a random seed color"
        title="Surprise me with a random seed"
        onClick={() => {
          const next = randomSeed();
          onSeedChange(next);
        }}
      >
        <Shuffle size={17} aria-hidden />
      </button>
    </div>
  );
}

export function BuilderPanel({
  seed,
  styleId,
  contrast,
  mode,
  roles,
  overrides,
  selectedRole,
  open,
  onSeedChange,
  onStyleChange,
  onContrastChange,
  onEditRole,
  onRevert,
  onSelectRole,
  onClose,
}: BuilderPanelProps) {
  const [query, setQuery] = useState('');
  const customSet = useMemo(() => new Set(overrides), [overrides]);
  const style = STYLE_BY_ID[styleId] ?? STYLE_BY_ID.tonalSpot;
  const contrastOption =
    CONTRAST_OPTIONS.find((option) => option.value === contrast) ?? CONTRAST_OPTIONS[0];
  const normalizedQuery = query.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    const groups = ROLE_GROUPS.map((group) => ({
      ...group,
      roles: group.roles.filter((role) => {
        if (!normalizedQuery) return true;
        const meta = ROLE_META[role];
        return (
          role.toLowerCase().includes(normalizedQuery) ||
          meta.label.toLowerCase().includes(normalizedQuery) ||
          meta.description.toLowerCase().includes(normalizedQuery)
        );
      }),
    })).filter((group) => group.roles.length > 0);
    return groups;
  }, [normalizedQuery]);

  const resultCount = filteredGroups.reduce(
    (total, group) => total + group.roles.length,
    0,
  );

  return (
    <aside
      className={cx('sidebar', open && 'is-open')}
      aria-label="Theme builder"
    >
      <div className="sidebar-mobile-head">
        <span>Theme builder</span>
        <button type="button" aria-label="Close theme builder" onClick={onClose}>
          <X size={18} aria-hidden />
        </button>
      </div>

      <section className="builder" aria-labelledby="builder-title">
        <div className="builder-heading">
          <div>
            <span className="eyebrow">One color, a whole system</span>
            <h2 id="builder-title">Seed color</h2>
          </div>
          <span
            className="hct-badge"
            title="Hue, Chroma, Tone — the perceptual color space behind Material 3"
          >
            HCT
          </span>
        </div>
        <p className="section-lede">
          49 roles across light and dark, generated with Material’s tonal
          palettes. Fine-tune any token below.
        </p>

        <SeedInput seed={seed} onSeedChange={onSeedChange} />

        <div className="preset-row" role="group" aria-label="Seed presets">
          {SEED_PRESETS.map((preset) => {
            const active = preset.hex.toUpperCase() === seed.toUpperCase();
            return (
              <button
                key={preset.name}
                type="button"
                className={cx('preset-swatch', active && 'is-active')}
                style={{ background: preset.hex, color: readableOn(preset.hex) }}
                aria-label={`Use ${preset.name} seed ${preset.hex}`}
                aria-pressed={active}
                title={`${preset.name} · ${preset.hex}`}
                onClick={() => onSeedChange(preset.hex)}
              >
                {active && <Check size={14} strokeWidth={3} aria-hidden />}
              </button>
            );
          })}
        </div>

        <label className="select-field">
          <span className="field-label">Scheme style</span>
          <select
            value={styleId}
            onChange={(event) => onStyleChange(event.target.value as StyleId)}
          >
            {STYLE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={17} aria-hidden className="select-chevron" />
        </label>
        <p className="style-hint">
          <Sparkles size={13} aria-hidden />
          <span>{style.description}</span>
        </p>

        <div className="contrast-field">
          <div className="contrast-head">
            <span className="field-label">Contrast level</span>
            <span className="contrast-value">{contrastOption.label}</span>
          </div>
          <div className="segmented" role="group" aria-label="Contrast level">
            {CONTRAST_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cx(option.value === contrast && 'is-active')}
                aria-pressed={option.value === contrast}
                title={option.description}
                onClick={() => onContrastChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="roles" aria-labelledby="roles-title">
        <div className="roles-head">
          <div className="roles-title-wrap">
            <h2 id="roles-title" className="eyebrow">
              Color roles
            </h2>
            <span className="count-badge" aria-label={`${resultCount} roles shown`}>
              {normalizedQuery ? `${resultCount}/49` : '49'}
            </span>
          </div>
          {overrides.length > 0 ? (
            <button
              type="button"
              className="reset-link"
              onClick={onRevert}
              title="Restore every role from the current seed"
            >
              <RotateCcw size={13} aria-hidden />
              Reset {overrides.length}
            </button>
          ) : (
            <span className="synced-badge">
              <i aria-hidden /> Synced to seed
            </span>
          )}
        </div>

        <div className="search-box">
          <Search size={16} aria-hidden className="search-icon" />
          <input
            type="search"
            value={query}
            placeholder="Search 49 roles…"
            aria-label="Search color roles"
            spellCheck={false}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('');
            }}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear role search"
              onClick={() => setQuery('')}
            >
              <X size={14} aria-hidden />
            </button>
          )}
        </div>

        <div className="role-list">
          {filteredGroups.length === 0 && (
            <div className="role-empty">
              <div className="role-empty__icon">
                <Search size={19} aria-hidden />
              </div>
              <b>No roles match “{query.trim()}”</b>
              <span>Try “container”, “outline” or “onSurface”.</span>
              <button type="button" className="btn btn--tonal btn--sm" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          )}

          {filteredGroups.map((group) => (
            <div className="role-group" key={group.id}>
              <div className="role-group-head">
                <span className={`group-dot group-dot--${group.id}`} aria-hidden />
                <span>{group.label}</span>
                <i aria-hidden />
                <span className="role-group-count">{group.roles.length}</span>
              </div>
              {group.roles.map((role) => {
                const meta = ROLE_META[role];
                const color = roles[role];
                const selected = role === selectedRole;
                const custom = customSet.has(role);
                return (
                  <div
                    key={role}
                    className={cx(
                      'role-row',
                      selected && 'is-selected',
                      custom && 'is-custom',
                    )}
                  >
                    <label
                      className="role-swatch"
                      style={{ background: color }}
                      title={`Pick a color for ${role}`}
                    >
                      <input
                        type="color"
                        value={color.toLowerCase()}
                        aria-label={`Pick color for ${role}`}
                        onChange={(event) => {
                          const next = normalizeHex(event.target.value);
                          if (next) onEditRole(role, next);
                        }}
                      />
                      {custom && <i className="role-custom-dot" aria-hidden />}
                    </label>
                    <button
                      type="button"
                      className="role-id"
                      aria-pressed={selected}
                      title={meta.description}
                      onClick={() => onSelectRole(role)}
                    >
                      <span className="role-key">{role}</span>
                      <span className="role-label">{meta.label}</span>
                    </button>
                    <HexInput
                      value={color}
                      label={role}
                      onCommit={(hex) => onEditRole(role, hex)}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <p className="roles-foot">
          Editing in the <b>{mode === 'light' ? 'light' : 'dark'}</b> scheme.
          Switch appearance in the top bar to edit the other.
        </p>
      </section>
    </aside>
  );
}
