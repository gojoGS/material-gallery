import {
  Blocks,
  Check,
  LayoutDashboard,
  ScanEye,
  Smartphone,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { kebab, type RoleName } from '../../lib/roles';
import { ComponentsPreview } from './ComponentsPreview';
import { MobilePreview } from './MobilePreview';
import { ShowcasePreview } from './ShowcasePreview';
import { cx } from './m3';

export type PreviewTab = 'showcase' | 'components' | 'mobile';

export const PREVIEW_TABS: Array<{
  id: PreviewTab;
  label: string;
  icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}> = [
  { id: 'showcase', label: 'Showcase', icon: LayoutDashboard },
  { id: 'components', label: 'Components', icon: Blocks },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
];

interface PreviewProps {
  tab: PreviewTab;
  onTabChange: (tab: PreviewTab) => void;
  selectedRole: RoleName;
  traceEnabled: boolean;
  onStopTrace: () => void;
  usageCount: number;
  onUsageChange: (count: number) => void;
  onOpenInspector: () => void;
}

export function Preview({
  tab,
  onTabChange,
  selectedRole,
  traceEnabled,
  onStopTrace,
  usageCount,
  onUsageChange,
  onOpenInspector,
}: PreviewProps) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState<{ id: number; message: string } | null>(null);

  const notify = useCallback((message: string) => {
    setNotice({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    setNotice(null);
  }, [tab]);

  // Trace: outline every element that uses the selected role and dim the rest.
  useEffect(() => {
    const root = previewRef.current;
    if (!root) return;

    const applyTrace = () => {
      const nodes = Array.from(
        root.querySelectorAll<HTMLElement>('[data-tokens]'),
      );
      const target = kebab(selectedRole);
      const hits = nodes.filter((node) => {
        const tokens = (node.dataset.tokens ?? '').split(/\s+/);
        return tokens.includes(target) || tokens.includes(selectedRole);
      });
      onUsageChange(hits.length);

      for (const node of Array.from(
        root.querySelectorAll<HTMLElement>('.trace-hit, .trace-dim'),
      )) {
        node.classList.remove('trace-hit', 'trace-dim');
      }
      if (!traceEnabled) return;

      const hitSet = new Set(hits);
      const keep = new Set<HTMLElement>();
      for (const hit of hits) {
        let parent = hit.parentElement;
        while (parent && parent !== root) {
          keep.add(parent);
          parent = parent.parentElement;
        }
        for (const descendant of Array.from(
          hit.querySelectorAll<HTMLElement>('[data-tokens]'),
        )) {
          keep.add(descendant);
        }
      }

      for (const hit of hits) hit.classList.add('trace-hit');
      for (const node of nodes) {
        if (!hitSet.has(node) && !keep.has(node)) node.classList.add('trace-dim');
      }
    };

    applyTrace();
    const observer = new MutationObserver(applyTrace);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-tokens'],
    });
    return () => observer.disconnect();
  }, [selectedRole, traceEnabled, onUsageChange]);

  const renderTab = () => {
    if (tab === 'components') return <ComponentsPreview onNotify={notify} />;
    if (tab === 'mobile') return <MobilePreview />;
    return <ShowcasePreview onNotify={notify} />;
  };

  return (
    <main className="main">
      <div className="preview-toolbar">
        <div className="preview-tabs" role="tablist" aria-label="Preview mode">
          {PREVIEW_TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={cx('preview-tab', active && 'is-active')}
                onClick={() => onTabChange(item.id)}
              >
                <Icon size={16} aria-hidden />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="preview-toolbar__right">
          {traceEnabled ? (
            <span className="trace-chip" role="status">
              <ScanEye size={15} aria-hidden />
              <span>
                Tracing <code>{selectedRole}</code> · {usageCount}
              </span>
              <button
                type="button"
                aria-label="Stop tracing"
                title="Stop tracing"
                onClick={onStopTrace}
              >
                <X size={14} aria-hidden />
              </button>
            </span>
          ) : (
            <span className="live-chip">
              <i aria-hidden /> Live preview
            </span>
          )}
          <button
            type="button"
            className="toolbar-inspect-btn"
            onClick={onOpenInspector}
          >
            <SlidersHorizontal size={15} aria-hidden /> Inspect
          </button>
        </div>
      </div>

      <div className="preview-scroll">
        {traceEnabled && (
          <div className="trace-bar" role="status" data-tokens="inverse-surface inverse-on-surface">
            <span className="trace-bar__icon">
              <ScanEye size={16} aria-hidden />
            </span>
            <span className="trace-bar__copy">
              <b>Showing where {selectedRole} is used</b>
              <span>
                {usageCount === 0
                  ? `No elements in this view use ${selectedRole}.`
                  : `${usageCount} element${usageCount === 1 ? '' : 's'} highlighted · everything else is dimmed.`}
              </span>
            </span>
            <button type="button" onClick={onStopTrace}>
              Stop tracing
            </button>
          </div>
        )}

        <div
          ref={previewRef}
          className={cx('preview-stage', `preview-stage--${tab}`)}
          role="tabpanel"
          aria-label={`${PREVIEW_TABS.find((item) => item.id === tab)?.label} preview`}
        >
          <div key={tab} className="stage-enter">
            {renderTab()}
          </div>
        </div>
      </div>

      <div
        className={cx('preview-snackbar', notice && 'is-visible')}
        role="status"
        aria-live="polite"
        data-tokens="inverse-surface inverse-on-surface"
      >
        <span className="preview-snackbar__icon" data-tokens="inverse-primary">
          <Check size={15} strokeWidth={3} aria-hidden />
        </span>
        <span>{notice?.message ?? ''}</span>
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => setNotice(null)}
          data-tokens="inverse-on-surface"
        >
          <X size={15} aria-hidden />
        </button>
      </div>
    </main>
  );
}
