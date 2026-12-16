import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileJson,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { copyText, downloadFile } from '../lib/clipboard';
import { Modal } from './Modal';
import { cx } from './preview/m3';

type ExportTab = 'json' | 'css';

interface ExportDialogProps {
  json: string;
  css: string;
  seed: string;
  onClose: () => void;
}

export function ExportDialog({ json, css, seed, onClose }: ExportDialogProps) {
  const [tab, setTab] = useState<ExportTab>('json');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const content = tab === 'json' ? json : css;

  useEffect(() => {
    setCopyState('idle');
  }, [tab]);

  useEffect(() => {
    setCopyState('idle');
  }, [json, css]);

  const stats = useMemo(() => {
    const bytes = new Blob([content]).size;
    const lines = content.split('\n').length;
    return `${lines} lines · ${bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`}`;
  }, [content]);

  const handleCopy = async () => {
    const ok = await copyText(content);
    setCopyState(ok ? 'copied' : 'failed');
    if (ok) {
      window.setTimeout(() => {
        setCopyState((current) => (current === 'copied' ? 'idle' : current));
      }, 1800);
    }
  };

  const handleDownload = () => {
    const base = `material-theme-${seed.replace('#', '').toLowerCase()}`;
    if (tab === 'json') {
      downloadFile(`${base}.json`, json, 'application/json');
    } else {
      downloadFile(`${base}.css`, css, 'text/css');
    }
  };

  return (
    <Modal
      eyebrow="Export"
      title="Take your tokens anywhere"
      onClose={onClose}
      wide
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn--tonal"
            onClick={() => void handleCopy()}
          >
            {copyState === 'copied' ? (
              <Check size={16} aria-hidden />
            ) : (
              <Copy size={16} aria-hidden />
            )}
            {copyState === 'copied'
              ? 'Copied'
              : copyState === 'failed'
                ? 'Copy failed — select the code'
                : 'Copy'}
          </button>
          <button type="button" className="btn btn--primary" onClick={handleDownload}>
            <Download size={16} aria-hidden />
            Download .{tab}
          </button>
        </>
      }
    >
      <div className="export-top">
        <div className="export-tabs" role="tablist" aria-label="Export format">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'json'}
            className={cx(tab === 'json' && 'is-active')}
            onClick={() => setTab('json')}
          >
            <FileJson size={16} aria-hidden /> JSON
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'css'}
            className={cx(tab === 'css' && 'is-active')}
            onClick={() => setTab('css')}
          >
            <FileCode2 size={16} aria-hidden /> CSS variables
          </button>
        </div>
        <span className="export-stats">{stats}</span>
      </div>

      <p className="export-hint">
        {tab === 'json'
          ? 'Seed, style, contrast and both complete schemes. Re-import it any time — this app also reads Material Theme Builder exports.'
          : 'Material’s --md-sys-color-* variables for light and dark. Set data-theme="dark" on any ancestor to switch schemes.'}
      </p>

      <pre className="export-code" tabIndex={0} aria-label={`${tab.toUpperCase()} export`}>
        <code>{content}</code>
      </pre>
    </Modal>
  );
}
