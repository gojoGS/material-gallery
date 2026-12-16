import {
  Check,
  Copy,
  ScanEye,
  WandSparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { copyText } from '../lib/clipboard';
import {
  contrastRatio,
  contrastVerdict,
  hexToHsl,
  hexToRgb,
  hctOf,
  makeAccessible,
  readableOn,
} from '../lib/color';
import {
  ROLE_GROUPS,
  ROLE_META,
  cssVarName,
  pairsForRole,
  type Mode,
  type RoleName,
  type Roles,
} from '../lib/roles';
import {
  getTonalPalette,
  type StyleId,
} from '../lib/theme';
import { cx } from './preview/m3';

interface TokenInspectorProps {
  selectedRole: RoleName;
  roles: Roles;
  mode: Mode;
  seed: string;
  styleId: StyleId;
  contrast: number;
  isCustom: boolean;
  open: boolean;
  traceEnabled: boolean;
  usageCount: number;
  tabLabel: string;
  onEditRole: (role: RoleName, hex: string) => void;
  onToggleTrace: () => void;
  onClose: () => void;
}

const NO_PAIR_NOTE: Partial<Record<RoleName, string>> = {
  surfaceTint:
    'surfaceTint echoes primary and is blended into elevated surfaces by elevation level. It is never used for text.',
  shadow:
    'shadow only sits behind elevated components; it is never paired with text.',
  scrim:
    'scrim dims the content behind modal surfaces. It is not a text pairing.',
};

const PALETTE_LABEL: Record<string, string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  tertiary: 'Tertiary',
  error: 'Error',
  neutral: 'Neutral',
  neutralVariant: 'Neutral variant',
};

export function TokenInspector({
  selectedRole,
  roles,
  mode,
  seed,
  styleId,
  contrast,
  isCustom,
  open,
  traceEnabled,
  usageCount,
  tabLabel,
  onEditRole,
  onToggleTrace,
  onClose,
}: TokenInspectorProps) {
  const [copied, setCopied] = useState<'hex' | 'var' | null>(null);
  const meta = ROLE_META[selectedRole];
  const color = roles[selectedRole];
  const hct = useMemo(() => hctOf(color), [color]);
  const rgb = useMemo(() => hexToRgb(color), [color]);
  const hsl = useMemo(() => hexToHsl(color), [color]);
  const pairs = useMemo(() => pairsForRole(selectedRole), [selectedRole]);
  const groupLabel =
    ROLE_GROUPS.find((group) => group.roles.includes(selectedRole))?.label ?? '';
  const palette = useMemo(
    () =>
      getTonalPalette(seed, styleId, mode === 'dark', contrast, meta.palette),
    [seed, styleId, mode, contrast, meta.palette],
  );
  const exactTone = palette.findIndex(
    (swatch) => swatch.hex === color.toUpperCase(),
  );
  const currentToneIndex =
    exactTone >= 0
      ? exactTone
      : palette.reduce(
          (best, swatch, index) =>
            Math.abs(swatch.tone - hct.tone) <
            Math.abs(palette[best].tone - hct.tone)
              ? index
              : best,
          0,
        );

  useEffect(() => {
    setCopied(null);
  }, [selectedRole, color]);

  const handleCopy = async (kind: 'hex' | 'var', text: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(kind);
    window.setTimeout(() => {
      setCopied((current) => (current === kind ? null : current));
    }, 1600);
  };

  const usageSentence = traceEnabled
    ? usageCount > 0
      ? `Highlighting ${usageCount} element${usageCount === 1 ? '' : 's'} in ${tabLabel}.`
      : `No elements in ${tabLabel} use this role.`
    : usageCount > 0
      ? `${usageCount} element${usageCount === 1 ? '' : 's'} use this role in ${tabLabel}.`
      : `Not used in ${tabLabel}. Try another preview.`;

  return (
    <aside
      className={cx('inspector', open && 'is-open')}
      aria-label="Token inspector"
    >
      <div className="inspector-head">
        <span className="eyebrow">Inspector</span>
        <button
          type="button"
          className="inspector-close"
          aria-label="Close inspector"
          onClick={onClose}
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      <div className="inspector-scroll">
        <div
          className="token-hero"
          style={{ background: color, color: readableOn(color) }}
        >
          <div className="token-hero__top">
            <span className="token-hero__name">{meta.label}</span>
            <button
              type="button"
              className="token-hero__copy"
              aria-label={copied === 'hex' ? 'Hex copied' : 'Copy hex value'}
              title={copied === 'hex' ? 'Copied!' : 'Copy hex value'}
              onClick={() => handleCopy('hex', color)}
            >
              {copied === 'hex' ? (
                <Check size={16} aria-hidden />
              ) : (
                <Copy size={15} aria-hidden />
              )}
            </button>
          </div>
          <div className="token-hero__bottom">
            <code className="token-hero__hex">{color}</code>
            <span className="token-hero__mode">{mode} scheme</span>
          </div>
        </div>

        <div className="token-title-row">
          <h2>{selectedRole}</h2>
          {isCustom && <span className="meta-pill meta-pill--custom">Custom</span>}
        </div>
        <p className="token-desc">{meta.description}</p>
        <div className="meta-row">
          <span className="meta-pill">{groupLabel}</span>
          <span className="meta-pill">{PALETTE_LABEL[meta.palette]} palette</span>
        </div>

        <div className={cx('trace-card', traceEnabled && 'is-on')}>
          <span className="trace-card__icon">
            <ScanEye size={18} aria-hidden />
          </span>
          <div className="trace-card__copy">
            <b>Trace in preview</b>
            <span>{usageSentence}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={traceEnabled}
            aria-label={`Trace ${selectedRole} in preview`}
            className={cx('ui-switch', traceEnabled && 'is-on')}
            onClick={onToggleTrace}
          >
            <span />
          </button>
        </div>

        <section className="inspector-section" aria-label="Color science">
          <div className="mini-heading">
            <span>Color science</span>
            <span className="mini-heading__hint">HCT</span>
          </div>
          <div className="science-grid">
            <div>
              <span>Hue</span>
              <b>{hct.hue}°</b>
            </div>
            <div>
              <span>Chroma</span>
              <b>{hct.chroma}</b>
            </div>
            <div>
              <span>Tone</span>
              <b>{hct.tone}</b>
            </div>
          </div>
          <div className="science-lines">
            <span>
              RGB <b>{rgb.r}, {rgb.g}, {rgb.b}</b>
            </span>
            <span>
              HSL <b>{hsl.h}°, {hsl.s}%, {hsl.l}%</b>
            </span>
          </div>
          <div className="var-line">
            <code>{`${cssVarName(selectedRole)}: ${color};`}</code>
            <button
              type="button"
              aria-label={copied === 'var' ? 'CSS declaration copied' : 'Copy CSS declaration'}
              title={copied === 'var' ? 'Copied!' : 'Copy CSS declaration'}
              onClick={() =>
                handleCopy('var', `${cssVarName(selectedRole)}: ${color};`)
              }
            >
              {copied === 'var' ? (
                <Check size={14} aria-hidden />
              ) : (
                <Copy size={13} aria-hidden />
              )}
            </button>
          </div>
        </section>

        <section className="inspector-section" aria-label="Contrast pairs">
          <div className="mini-heading">
            <span>Contrast pairs</span>
            <span className="mini-heading__hint">WCAG 2.1</span>
          </div>
          {pairs.length === 0 ? (
            <p className="pair-note">
              {NO_PAIR_NOTE[selectedRole] ??
                'This role has no fixed text pairing.'}
            </p>
          ) : (
            <div className="pair-list">
              {pairs.map((pair) => {
                const fg = roles[pair.fg];
                const bg = roles[pair.bg];
                const min = pair.min ?? 4.5;
                const ratio = contrastRatio(fg, bg);
                const verdict = contrastVerdict(ratio, min);
                return (
                  <div className="pair-row" key={`${pair.fg}-${pair.bg}`}>
                    <span
                      className="pair-sample"
                      style={{ background: bg, color: fg }}
                      aria-hidden
                    >
                      Aa
                    </span>
                    <div className="pair-info">
                      <div className="pair-names">
                        <code>{pair.fg}</code>
                        <span>on</span>
                        <code>{pair.bg}</code>
                      </div>
                      <div className="pair-meta">
                        <span
                          className={cx(
                            'contrast-badge',
                            verdict.pass ? 'is-pass' : 'is-fail',
                          )}
                        >
                          {verdict.label}
                        </span>
                        <span className="pair-ratio">
                          {ratio.toFixed(2)}:1
                        </span>
                        {pair.note && <span className="pair-note-inline">{pair.note}</span>}
                      </div>
                    </div>
                    {!verdict.pass && (
                      <button
                        type="button"
                        className="fix-btn"
                        title={`Nudge ${pair.fg} along its tone axis to reach ${min}:1 on ${pair.bg}`}
                        onClick={() =>
                          onEditRole(pair.fg, makeAccessible(fg, bg, min))
                        }
                      >
                        <WandSparkles size={14} aria-hidden />
                        Fix
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="inspector-section" aria-label="Tonal palette">
          <div className="mini-heading">
            <span>Tonal palette</span>
            <span className="mini-heading__hint">
              {PALETTE_LABEL[meta.palette]}
            </span>
          </div>
          <div className="tone-strip" role="group" aria-label="Palette tones">
            {palette.map((swatch, index) => (
              <button
                key={swatch.tone}
                type="button"
                className={cx('tone-swatch', index === currentToneIndex && 'is-current')}
                style={{ background: swatch.hex }}
                title={`Tone ${swatch.tone} · ${swatch.hex} — click to apply to ${selectedRole}`}
                aria-label={`Set ${selectedRole} to tone ${swatch.tone}, ${swatch.hex}`}
                onClick={() => onEditRole(selectedRole, swatch.hex)}
              />
            ))}
          </div>
          <div className="tone-scale" aria-hidden>
            <span>0</span>
            <span>20</span>
            <span>40</span>
            <span>60</span>
            <span>80</span>
            <span>100</span>
          </div>
          <p className="tone-caption">
            Seed palette for {mode} mode. Click a tone to apply it to{' '}
            <code>{selectedRole}</code>.
          </p>
        </section>
      </div>
    </aside>
  );
}
