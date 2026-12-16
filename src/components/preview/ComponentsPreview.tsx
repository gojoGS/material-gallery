import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Bell,
  Bluetooth,
  Bookmark,
  CheckCircle2,
  Cloud,
  Copy,
  Heart,
  Home,
  Info,
  Mail,
  Palette,
  Pencil,
  Plus,
  Search,
  Share2,
  Sparkles,
  Star,
  Trash2,
  User,
  Wifi,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  DemoLabel,
  M3Badge,
  M3Button,
  M3Checkbox,
  M3Chip,
  M3CircularProgress,
  M3IconButton,
  M3LinearProgress,
  M3Radio,
  M3Slider,
  M3Switch,
  M3TextField,
} from './m3';

const ALL_FILTERS = ['Design', 'Motion', 'Brand', 'Research', 'Prototype'];
const SUGGESTIONS = ['Assign to…', 'Add reminder', 'Share draft'];

interface ComponentsPreviewProps {
  onNotify: (message: string) => void;
}

export function ComponentsPreview({ onNotify }: ComponentsPreviewProps) {
  const [switches, setSwitches] = useState({ wifi: true, bluetooth: false, saver: false });
  const [checks, setChecks] = useState({ sync: true, offline: false });
  const [radio, setRadio] = useState('card');
  const [volume, setVolume] = useState(64);
  const [email, setEmail] = useState('maya@lumen.app');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<string[]>(['Design', 'Motion']);
  const [inputChips, setInputChips] = useState(['aurora', 'studio']);
  const [period, setPeriod] = useState('Month');
  const [tab, setTab] = useState('Overview');
  const [navItem, setNavItem] = useState('Home');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const emailInvalid = email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) dialog.showModal();
    if (!dialogOpen && dialog.open) dialog.close();
  }, [dialogOpen]);

  const toggleFilter = (name: string) => {
    setFilters((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );
  };

  return (
    <div className="kit">
      <header className="kit-head">
        <p className="kit-eyebrow" data-tokens="primary">
          Component lab
        </p>
        <h1 data-tokens="on-surface">
          Every role, on the components it was designed for.
        </h1>
        <p data-tokens="on-surface-variant">
          Tap, toggle and type. Every control below is painted only with the
          tokens in the active scheme.
        </p>
      </header>

      <div className="kit-grid">
        {/* Buttons ------------------------------------------------------ */}
        <section
          className="kit-card kit-wide"
          data-tokens="surface-container-low outline-variant"
          aria-label="Buttons"
        >
          <DemoLabel hint="Primary · secondary · surface · error">Buttons</DemoLabel>
          <div className="kit-button-row">
            <M3Button
              variant="filled"
              icon={<Plus size={18} aria-hidden />}
              onClick={() => onNotify('Filled button pressed')}
            >
              Filled
            </M3Button>
            <M3Button
              variant="tonal"
              icon={<Heart size={17} aria-hidden />}
              onClick={() => onNotify('Added to favourites')}
            >
              Tonal
            </M3Button>
            <M3Button
              variant="elevated"
              icon={<Star size={17} aria-hidden />}
              onClick={() => onNotify('Elevated button pressed')}
            >
              Elevated
            </M3Button>
            <M3Button
              variant="outlined"
              onClick={() => onNotify('Outlined button pressed')}
            >
              Outlined
            </M3Button>
            <M3Button variant="text" onClick={() => onNotify('Text button pressed')}>
              Text
            </M3Button>
            <M3Button
              variant="danger"
              icon={<Trash2 size={17} aria-hidden />}
              onClick={() => onNotify('Delete is a demo — nothing was removed')}
            >
              Delete
            </M3Button>
          </div>

          <div className="kit-divider" data-tokens="outline-variant" />

          <div className="kit-button-row kit-button-row--secondary">
            <div className="kit-icon-group">
              <M3IconButton label="Standard icon button" variant="standard">
                <Bookmark size={20} aria-hidden />
              </M3IconButton>
              <M3IconButton label="Filled icon button" variant="filled">
                <Heart size={20} aria-hidden />
              </M3IconButton>
              <M3IconButton label="Tonal icon button" variant="tonal">
                <Share2 size={19} aria-hidden />
              </M3IconButton>
              <M3IconButton label="Outlined icon button" variant="outlined">
                <Bell size={19} aria-hidden />
              </M3IconButton>
            </div>
            <div className="kit-fab-group">
              <button
                type="button"
                className="m3-fab m3-fab--small"
                aria-label="Edit"
                onClick={() => onNotify('Small FAB pressed')}
                data-tokens="secondary-container on-secondary-container shadow"
              >
                <Pencil size={20} aria-hidden />
              </button>
              <button
                type="button"
                className="m3-fab"
                aria-label="Add"
                onClick={() => onNotify('FAB pressed')}
                data-tokens="primary-container on-primary-container shadow"
              >
                <Plus size={24} aria-hidden />
              </button>
              <button
                type="button"
                className="m3-fab m3-fab--extended"
                onClick={() => onNotify('New note')}
                data-tokens="primary-container on-primary-container shadow"
              >
                <Pencil size={19} aria-hidden /> New note
              </button>
            </div>
          </div>
        </section>

        {/* Selection controls ------------------------------------------- */}
        <section
          className="kit-card"
          data-tokens="surface-container-low outline-variant"
          aria-label="Selection controls"
        >
          <DemoLabel hint="Interactive">Selection controls</DemoLabel>
          <div className="kit-stack">
            {(
              [
                ['wifi', 'Wi-Fi', 'Connected to Studio-5G', <Wifi key="i" size={18} />],
                ['bluetooth', 'Bluetooth', 'No devices nearby', <Bluetooth key="i" size={18} />],
                ['saver', 'Battery saver', 'Limit background activity', <BatteryCharging key="i" size={18} />],
              ] as const
            ).map(([key, title, subtitle, icon]) => (
              <div className="kit-switch-row" key={key}>
                <span className="kit-lead-icon" data-tokens="surface-container-high on-surface-variant">
                  {icon}
                </span>
                <div className="kit-row-copy">
                  <b data-tokens="on-surface">{title}</b>
                  <span data-tokens="on-surface-variant">{subtitle}</span>
                </div>
                <M3Switch
                  checked={switches[key]}
                  onChange={(next) => setSwitches((s) => ({ ...s, [key]: next }))}
                  label={title}
                />
              </div>
            ))}

            <div className="kit-divider" data-tokens="outline-variant" />

            <div className="kit-inline-options">
              <span className="kit-option">
                <M3Checkbox
                  checked={checks.sync}
                  onChange={(next) => setChecks((c) => ({ ...c, sync: next }))}
                  label="Sync across devices"
                />
                <span data-tokens="on-surface">Sync across devices</span>
              </span>
              <span className="kit-option">
                <M3Checkbox
                  checked={checks.offline}
                  onChange={(next) => setChecks((c) => ({ ...c, offline: next }))}
                  label="Offline mode"
                />
                <span data-tokens="on-surface">Offline mode</span>
              </span>
            </div>

            <div className="kit-inline-options" role="radiogroup" aria-label="Payment method">
              {(
                [
                  ['card', 'Card'],
                  ['bank', 'Bank'],
                  ['transfer', 'Transfer'],
                ] as const
              ).map(([value, label]) => (
                <span className="kit-option" key={value}>
                  <M3Radio
                    checked={radio === value}
                    onSelect={() => setRadio(value)}
                    label={label}
                  />
                  <span data-tokens="on-surface">{label}</span>
                </span>
              ))}
            </div>

            <div className="kit-slider-block">
              <div className="kit-slider-head">
                <span data-tokens="on-surface">Media volume</span>
                <b data-tokens="primary">{volume}%</b>
              </div>
              <M3Slider value={volume} onChange={setVolume} label="Media volume" />
            </div>
          </div>
        </section>

        {/* Text fields -------------------------------------------------- */}
        <section
          className="kit-card"
          data-tokens="surface-container-low outline-variant"
          aria-label="Text fields"
        >
          <DemoLabel hint="Outlined & filled">Text fields</DemoLabel>
          <div className="kit-stack kit-stack--fields">
            <M3TextField
              label="Email address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              leadingIcon={<Mail size={18} aria-hidden />}
              trailingIcon={
                email && !emailInvalid ? (
                  <CheckCircle2 size={18} aria-hidden className="kit-field-ok" />
                ) : undefined
              }
              isError={emailInvalid}
              supportingText={
                emailInvalid
                  ? 'Enter a complete email address.'
                  : 'Used for receipts and account alerts.'
              }
            />
            <M3TextField
              label="Search projects"
              variant="filled"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              leadingIcon={<Search size={19} aria-hidden />}
              supportingText="Filled fields sit on surfaceContainerHighest."
            />
            <p className="kit-caption" data-tokens="on-surface-variant">
              Outlined fields use outline for the resting border and primary
              when focused. Errors switch to error / onErrorContainer.
            </p>
          </div>
        </section>

        {/* Chips -------------------------------------------------------- */}
        <section
          className="kit-card kit-wide"
          data-tokens="surface-container-low outline-variant"
          aria-label="Chips"
        >
          <DemoLabel hint="Filter · input · suggestion">Chips</DemoLabel>
          <div className="kit-chip-rows">
            <div className="kit-chip-row">
              {ALL_FILTERS.map((name) => (
                <M3Chip
                  key={name}
                  selected={filters.includes(name)}
                  onClick={() => toggleFilter(name)}
                >
                  {name}
                </M3Chip>
              ))}
            </div>
            <div className="kit-chip-row">
              {inputChips.length === 0 && (
                <span className="kit-caption" data-tokens="on-surface-variant">
                  No filters yet — pick one above.
                </span>
              )}
              {inputChips.map((name) => (
                <M3Chip
                  key={name}
                  selected
                  icon={<Palette size={15} aria-hidden />}
                  onRemove={() =>
                    setInputChips((current) => current.filter((item) => item !== name))
                  }
                >
                  {name}
                </M3Chip>
              ))}
            </div>
            <div className="kit-chip-row">
              {SUGGESTIONS.map((label) => (
                <M3Chip
                  key={label}
                  icon={<Plus size={16} aria-hidden />}
                  onClick={() => onNotify(`Suggestion “${label}” chosen`)}
                  tokens="on-surface-variant outline-variant"
                >
                  {label}
                </M3Chip>
              ))}
            </div>
          </div>
        </section>

        {/* Cards -------------------------------------------------------- */}
        <section className="kit-section" aria-label="Cards">
          <article
            className="m3-card m3-card--elevated"
            data-tokens="surface-container-low on-surface shadow"
          >
            <span className="m3-card__icon tone-primary" data-tokens="primary-container on-primary-container">
              <Sparkles size={20} aria-hidden />
            </span>
            <p className="m3-card__eyebrow" data-tokens="on-surface-variant">
              Elevated · surfaceContainerLow
            </p>
            <h3 data-tokens="on-surface">Brand refresh</h3>
            <p data-tokens="on-surface-variant">
              Rests above the surface with a soft shadow and low-emphasis fill.
            </p>
            <M3Button
              variant="text"
              onClick={() => onNotify('Opened “Brand refresh”')}
            >
              Open <ArrowRight size={16} aria-hidden />
            </M3Button>
          </article>
          <article
            className="m3-card m3-card--filled"
            data-tokens="surface-container-highest on-surface"
          >
            <span className="m3-card__icon tone-tertiary" data-tokens="tertiary-container on-tertiary-container">
              <Palette size={20} aria-hidden />
            </span>
            <p className="m3-card__eyebrow" data-tokens="on-surface-variant">
              Filled · surfaceContainerHighest
            </p>
            <h3 data-tokens="on-surface">Field notes</h3>
            <p data-tokens="on-surface-variant">
              The highest-emphasis container, useful for dense utility content.
            </p>
            <M3Button
              variant="text"
              onClick={() => onNotify('Opened “Field notes”')}
            >
              Open <ArrowRight size={16} aria-hidden />
            </M3Button>
          </article>
          <article
            className="m3-card m3-card--outlined"
            data-tokens="surface on-surface outline-variant"
          >
            <span className="m3-card__icon tone-secondary" data-tokens="secondary-container on-secondary-container">
              <Bookmark size={20} aria-hidden />
            </span>
            <p className="m3-card__eyebrow" data-tokens="on-surface-variant">
              Outlined · surface
            </p>
            <h3 data-tokens="on-surface">Reading list</h3>
            <p data-tokens="on-surface-variant">
              A clean surface with an outlineVariant border for medium emphasis.
            </p>
            <M3Button
              variant="text"
              onClick={() => onNotify('Opened “Reading list”')}
            >
              Open <ArrowRight size={16} aria-hidden />
            </M3Button>
          </article>
        </section>

        {/* Surfaces & role atlas ---------------------------------------- */}
        <section
          className="kit-card kit-wide"
          data-tokens="surface-container-low outline-variant"
          aria-label="Surfaces, utilities and fixed roles"
        >
          <DemoLabel hint="Every remaining role, in its intended place">
            Surfaces, utilities & fixed roles
          </DemoLabel>

          <div className="kit-atlas-block">
            <span className="kit-mini-label">
              Surface ladder <em>onSurface steps up through the containers</em>
            </span>
            <div className="atlas-ladder">
              {(
                [
                  ['surfaceContainerLowest', 'Lowest'],
                  ['surfaceContainerLow', 'Low'],
                  ['surfaceContainer', 'Container'],
                  ['surfaceContainerHigh', 'High'],
                  ['surfaceContainerHighest', 'Highest'],
                ] as const
              ).map(([role, label]) => (
                <div
                  key={role}
                  className={`atlas-step atlas-step--${role}`}
                  data-tokens={`${role.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()} on-surface`}
                >
                  <b>{label}</b>
                  <code>{role.replace(/([a-z0-9])([A-Z])/g, '$1\u200B$2')}</code>
                </div>
              ))}
              <div
                className="atlas-step atlas-step--surface"
                data-tokens="surface on-surface"
              >
                <b>Surface</b>
                <code>surface</code>
              </div>
              <div
                className="atlas-step atlas-step--dim"
                data-tokens="surface-dim on-surface"
              >
                <b>Dim</b>
                <code>surfaceDim</code>
              </div>
              <div
                className="atlas-step atlas-step--bright"
                data-tokens="surface-bright on-surface"
              >
                <b>Bright</b>
                <code>surfaceBright</code>
              </div>
              <div
                className="atlas-step atlas-step--background"
                data-tokens="background on-background"
              >
                <b>Background</b>
                <code>background</code>
              </div>
              <div
                className="atlas-step atlas-step--variant"
                data-tokens="surface-variant on-surface-variant"
              >
                <b>Variant</b>
                <code>surfaceVariant</code>
              </div>
              <div
                className="atlas-step atlas-step--tint"
                data-tokens="surface surface-tint on-surface"
              >
                <b>Tint</b>
                <code>surfaceTint</code>
              </div>
            </div>
          </div>

          <div className="kit-atlas-grid">
            <div className="atlas-panel">
              <span className="kit-mini-label">
                Inverse <em>snackbars, tooltips and their actions</em>
              </span>
              <div
                className="atlas-inverse"
                data-tokens="inverse-surface inverse-on-surface inverse-primary"
              >
                <div>
                  <b data-tokens="inverse-on-surface">Message sent</b>
                  <span data-tokens="inverse-on-surface">
                    inverseOnSurface on inverseSurface
                  </span>
                </div>
                <span className="atlas-inverse-action" data-tokens="inverse-primary">
                  Undo
                </span>
              </div>
              <div className="atlas-utility-row">
                <div className="atlas-rule" data-tokens="surface outline on-surface">
                  <i aria-hidden />
                  <span>
                    <code>outline</code>
                    strong borders
                  </span>
                </div>
                <div
                  className="atlas-rule atlas-rule--variant"
                  data-tokens="surface outline-variant on-surface"
                >
                  <i aria-hidden />
                  <span>
                    <code>outlineVariant</code>
                    subtle dividers
                  </span>
                </div>
              </div>
            </div>

            <div className="atlas-panel">
              <span className="kit-mini-label">
                Overlays <em>scrim, surfaceTint and shadow</em>
              </span>
              <div className="atlas-overlays">
                <div
                  className="atlas-overlay-tile atlas-overlay-tile--scrim"
                  data-tokens="scrim surface-container-high on-surface"
                >
                  <span className="atlas-overlay-veil" aria-hidden />
                  <span className="atlas-overlay-label atlas-overlay-label--pill">
                    <b>Scrim</b>
                    <code>46% veil</code>
                  </span>
                </div>
                <div
                  className="atlas-overlay-tile atlas-overlay-tile--tint"
                  data-tokens="surface surface-tint on-surface"
                >
                  <span className="atlas-overlay-label atlas-overlay-label--pill">
                    <b>Tint</b>
                    <code>16% blend</code>
                  </span>
                </div>
                <div
                  className="atlas-overlay-tile atlas-overlay-tile--shadow"
                  data-tokens="surface-container-low shadow on-surface"
                >
                  <span className="atlas-overlay-label atlas-overlay-label--pill">
                    <b>Shadow</b>
                    <code>elevation</code>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="kit-atlas-block kit-atlas-block--last">
            <span className="kit-mini-label">
              Fixed accents <em>identical in light and dark schemes</em>
            </span>
            <div className="atlas-fixed">
              {(
                [
                  ['primary', 'Primary'],
                  ['secondary', 'Secondary'],
                  ['tertiary', 'Tertiary'],
                ] as const
              ).map(([tone, title]) => (
                <div
                  key={tone}
                  className={`atlas-fixed-card atlas-fixed-card--${tone}`}
                  data-tokens={`${tone}-fixed on-${tone}-fixed ${tone}-fixed-dim`}
                >
                  <div className="atlas-fixed-head">
                    <b data-tokens={`on-${tone}-fixed`}>{title} fixed</b>
                    <code data-tokens={`on-${tone}-fixed`}>
                      {tone}Fixed · stays put
                    </code>
                  </div>
                  <span
                    className={`atlas-fixed-chip atlas-fixed-chip--${tone}`}
                    data-tokens={`${tone}-fixed-dim on-${tone}-fixed`}
                  >
                    {tone}FixedDim
                  </span>
                  <p data-tokens={`on-${tone}-fixed-variant`}>
                    Supporting copy uses on{title}FixedVariant.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Navigation --------------------------------------------------- */}
        <section
          className="kit-card kit-wide"
          data-tokens="surface-container-low outline-variant"
          aria-label="Navigation"
        >
          <DemoLabel hint="Interactive">Navigation</DemoLabel>
          <div className="kit-nav-grid">
            <div className="kit-nav-col">
              <span className="kit-mini-label" data-tokens="on-surface-variant">
                Segmented button
              </span>
              <div
                className="m3-segmented"
                role="group"
                aria-label="Reporting period"
                data-tokens="outline on-surface"
              >
                {['Day', 'Week', 'Month', 'Year'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={period === item ? 'is-selected' : undefined}
                    aria-pressed={period === item}
                    onClick={() => setPeriod(item)}
                    data-tokens={
                      period === item
                        ? 'secondary-container on-secondary-container'
                        : 'on-surface'
                    }
                  >
                    {period === item && <CheckCircle2 size={15} aria-hidden />}
                    {item}
                  </button>
                ))}
              </div>

              <span className="kit-mini-label kit-mini-label--spaced" data-tokens="on-surface-variant">
                Primary tabs
              </span>
              <div
                className="m3-tabs"
                role="tablist"
                aria-label="Project views"
                data-tokens="outline-variant"
              >
                {['Overview', 'Details', 'Activity'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={tab === item}
                    className={tab === item ? 'is-active' : undefined}
                    onClick={() => setTab(item)}
                    data-tokens={
                      tab === item ? 'primary on-surface' : 'on-surface-variant'
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
              <p className="kit-tab-panel" data-tokens="on-surface-variant">
                <b data-tokens="on-surface">{tab}</b> · {period.toLowerCase()}ly
                view · the indicator uses <code>primary</code>.
              </p>
            </div>

            <div className="kit-nav-col">
              <span className="kit-mini-label" data-tokens="on-surface-variant">
                Navigation bar
              </span>
              <div className="kit-nav-demo">
                <div
                  className="m3-navbar"
                  role="tablist"
                  aria-label="Demo app sections"
                  data-tokens="surface-container on-surface-variant"
                >
                  {(
                    [
                      ['Home', <Home key="i" size={20} />],
                      ['Search', <Search key="i" size={20} />],
                      ['Saved', <Bookmark key="i" size={20} />],
                      ['Profile', <User key="i" size={20} />],
                    ] as const
                  ).map(([label, icon]) => (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={navItem === label}
                      className={navItem === label ? 'is-active' : undefined}
                      onClick={() => setNavItem(label)}
                      data-tokens={
                        navItem === label
                          ? 'secondary-container on-secondary-container'
                          : 'on-surface-variant'
                      }
                    >
                      <span className="m3-navbar__pill">{icon}</span>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <p className="kit-caption" data-tokens="on-surface-variant">
                The active pill is secondaryContainer with an onSecondaryContainer
                icon; labels stay onSurfaceVariant.
              </p>
            </div>
          </div>
        </section>

        {/* Feedback ----------------------------------------------------- */}
        <section
          className="kit-card kit-wide"
          data-tokens="surface-container-low outline-variant"
          aria-label="Feedback and overlays"
        >
          <DemoLabel hint="Banner · progress · badges · dialog">Feedback & overlays</DemoLabel>
          <div className="kit-feedback-grid">
            <div className="kit-feedback-col">
              {bannerOpen ? (
                <div
                  className="m3-banner"
                  role="status"
                  data-tokens="tertiary-container on-tertiary-container"
                >
                  <Info size={20} aria-hidden />
                  <div>
                    <b data-tokens="on-tertiary-container">Your trial ends in 4 days.</b>
                    <span data-tokens="on-tertiary-container">
                      Keep your saved themes and exports after upgrading.
                    </span>
                  </div>
                  <div className="m3-banner__actions">
                    <M3Button
                      variant="text"
                      tokens="on-tertiary-container"
                      onClick={() => onNotify('Upgrade flow is a demo')}
                    >
                      Manage
                    </M3Button>
                    <M3IconButton
                      label="Dismiss banner"
                      variant="standard"
                      tokens="on-tertiary-container"
                      onClick={() => setBannerOpen(false)}
                    >
                      <Plus size={18} aria-hidden className="kit-rotate-45" />
                    </M3IconButton>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="kit-restore-banner"
                  onClick={() => setBannerOpen(true)}
                  data-tokens="on-surface-variant outline-variant"
                >
                  <Plus size={16} aria-hidden /> Show banner again
                </button>
              )}

              <div className="kit-progress-row">
                <span data-tokens="on-surface">Storage</span>
                <M3LinearProgress value={64} />
                <b data-tokens="on-surface-variant">64%</b>
              </div>
              <div className="kit-progress-row">
                <span data-tokens="on-surface">Profile</span>
                <M3LinearProgress value={82} />
                <b data-tokens="on-surface-variant">82%</b>
              </div>
              <div
                className="m3-error-note"
                role="alert"
                data-tokens="error-container on-error-container"
              >
                <AlertTriangle size={17} aria-hidden />
                <span>
                  <b data-tokens="on-error-container">Payment method declined.</b>
                  <span data-tokens="on-error-container">
                    Update your card to keep your plan active.
                  </span>
                </span>
              </div>
            </div>

            <div className="kit-feedback-col kit-feedback-col--center">
              <div className="kit-ring-summary">
                <M3CircularProgress value={72} size={58} />
                <div>
                  <b data-tokens="on-surface">72%</b>
                  <span data-tokens="on-surface-variant">Weekly goal</span>
                </div>
              </div>
              <div className="kit-badge-row">
                <span className="kit-badge-anchor">
                  <M3IconButton label="Notifications" variant="tonal">
                    <Bell size={19} aria-hidden />
                  </M3IconButton>
                  <M3Badge count={4} />
                </span>
                <span className="kit-badge-anchor">
                  <M3IconButton label="Messages" variant="outlined">
                    <Mail size={19} aria-hidden />
                  </M3IconButton>
                  <M3Badge count={2} />
                </span>
                <span className="kit-caption" data-tokens="on-surface-variant">
                  Badges use error / onError.
                </span>
              </div>
              <div className="kit-overlay-actions">
                <M3Button
                  variant="tonal"
                  icon={<Sparkles size={17} aria-hidden />}
                  onClick={() => setDialogOpen(true)}
                >
                  Open dialog
                </M3Button>
                <span className="kit-tooltip-wrap">
                  <span className="m3-tooltip" role="tooltip" data-tokens="inverse-surface inverse-on-surface">
                    Saved just now
                  </span>
                  <M3Button
                    variant="outlined"
                    icon={<Cloud size={17} aria-hidden />}
                    onClick={() => onNotify('All changes saved locally')}
                  >
                    Save
                  </M3Button>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Menu + list -------------------------------------------------- */}
        <section
          className="kit-card"
          data-tokens="surface-container-low outline-variant"
          aria-label="Menu"
        >
          <DemoLabel hint="surfaceContainerHigh">Menu</DemoLabel>
          <div
            className="m3-menu"
            role="menu"
            aria-label="Project actions"
            data-tokens="surface-container-high on-surface outline-variant shadow"
          >
            {[
              ['Rename', <Pencil key="i" size={17} />],
              ['Duplicate', <Copy key="i" size={17} />],
              ['Share', <Share2 key="i" size={17} />],
            ].map(([label, icon]) => (
              <button
                key={label as string}
                type="button"
                role="menuitem"
                onClick={() => onNotify(`Menu: ${label}`)}
                data-tokens="surface-container-high on-surface"
              >
                <span data-tokens="on-surface-variant">{icon}</span>
                {label}
              </button>
            ))}
            <div className="m3-divider" data-tokens="outline-variant" />
            <button
              type="button"
              role="menuitem"
              className="is-danger"
              onClick={() => onNotify('Menu: Delete (demo only)')}
              data-tokens="surface-container-high error"
            >
              <span data-tokens="error">
                <Trash2 size={17} />
              </span>
              Delete project
            </button>
          </div>
        </section>

        <section
          className="kit-card"
          data-tokens="surface-container-low outline-variant"
          aria-label="List items"
        >
          <DemoLabel hint="surface · avatars">List items</DemoLabel>
          <ul className="m3-list">
            {[
              ['MC', 'Maya Chen', 'Product designer', 'primary'],
              ['AL', 'Arjun Lal', 'Motion designer', 'secondary'],
              ['JT', 'June Tanaka', 'Brand strategist', 'tertiary'],
            ].map(([initials, name, role, tone]) => (
              <li key={name} data-tokens="surface on-surface">
                <span
                  className={`m3-avatar tone-${tone}`}
                  data-tokens={`${tone}-container on-${tone}-container`}
                >
                  {initials}
                </span>
                <div className="kit-row-copy">
                  <b data-tokens="on-surface">{name}</b>
                  <span data-tokens="on-surface-variant">{role}</span>
                </div>
                <span className="m3-list__meta" data-tokens="on-surface-variant">
                  Active
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Dialog ------------------------------------------------------- */}
      <dialog
        ref={dialogRef}
        className="m3-dialog"
        aria-labelledby="kit-dialog-title"
        onClose={() => setDialogOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setDialogOpen(false);
        }}
        data-tokens="surface-container-high on-surface"
      >
        <div className="m3-dialog__inner">
          <span
            className="m3-dialog__icon tone-secondary"
            data-tokens="secondary-container on-secondary-container"
          >
            <Sparkles size={22} aria-hidden />
          </span>
          <h2 id="kit-dialog-title" data-tokens="on-surface">
            Publish this theme?
          </h2>
          <p data-tokens="on-surface-variant">
            Your 49 color roles and both schemes will be available to everyone
            in the workspace. You can still edit tokens afterward.
          </p>
          <div className="m3-dialog__actions">
            <M3Button variant="text" onClick={() => setDialogOpen(false)}>
              Cancel
            </M3Button>
            <M3Button
              variant="filled"
              onClick={() => {
                setDialogOpen(false);
                onNotify('Theme published to the workspace');
              }}
            >
              Publish
            </M3Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
