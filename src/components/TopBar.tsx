import { Download, Moon, PanelLeft, Sun, Upload } from 'lucide-react';
import type { Mode } from '../lib/roles';
import { cx } from './preview/m3';

interface TopBarProps {
  seed: string;
  styleLabel: string;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onOpenSidebar: () => void;
  onOpenImport: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  seed,
  styleLabel,
  mode,
  onModeChange,
  onOpenSidebar,
  onOpenImport,
  onOpenExport,
}: TopBarProps) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar-menu-btn"
        aria-label="Open theme builder"
        onClick={onOpenSidebar}
      >
        <PanelLeft size={19} aria-hidden />
      </button>

      <div className="brand">
        <span className="brand-mark" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="brand-copy">
          <span className="brand-name">Material Gallery</span>
          <span className="brand-sub">Token studio</span>
        </span>
      </div>

      <div className="topbar-context" title="Current seed, scheme style and coverage">
        <span
          className="topbar-seed"
          style={{ background: seed }}
          aria-hidden
        />
        <code className="topbar-seed-hex">{seed}</code>
        <span className="topbar-dot" aria-hidden />
        <span>{styleLabel}</span>
        <span className="topbar-dot topbar-context__extra" aria-hidden />
        <span className="topbar-context__extra">49 roles · 2 schemes</span>
      </div>

      <div className="topbar-actions">
        <div className="mode-toggle" role="group" aria-label="Preview appearance">
          <button
            type="button"
            className={cx(mode === 'light' && 'is-active')}
            aria-pressed={mode === 'light'}
            aria-label="Light appearance"
            title="Light appearance"
            onClick={() => onModeChange('light')}
          >
            <Sun size={15} aria-hidden />
            <span>Light</span>
          </button>
          <button
            type="button"
            className={cx(mode === 'dark' && 'is-active')}
            aria-pressed={mode === 'dark'}
            aria-label="Dark appearance"
            title="Dark appearance"
            onClick={() => onModeChange('dark')}
          >
            <Moon size={15} aria-hidden />
            <span>Dark</span>
          </button>
        </div>

        <span className="topbar-divider" aria-hidden />

        <button
          type="button"
          className="btn btn--ghost"
          aria-label="Import tokens"
          title="Import tokens"
          onClick={onOpenImport}
        >
          <Upload size={16} aria-hidden />
          <span>Import</span>
        </button>
        <button
          type="button"
          className="btn btn--primary"
          aria-label="Export tokens"
          title="Export tokens"
          onClick={onOpenExport}
        >
          <Download size={16} aria-hidden />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
