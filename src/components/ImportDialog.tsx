import {
  AlertCircle,
  Braces,
  CheckCircle2,
  FileCode2,
  FileJson,
  Upload,
} from 'lucide-react';
import { useRef, useState, type DragEvent } from 'react';
import { Modal } from './Modal';
import { cx } from './preview/m3';

interface ImportDialogProps {
  onClose: () => void;
  /** Returns an error message, or null when the import succeeded. */
  onImport: (text: string) => string | null;
}

const SAMPLE = `{
  "seed": "#00639B",
  "schemes": {
    "light": { "primary": "#00639B", "onPrimary": "#FFFFFF", "surface": "#F7F9FF" },
    "dark":  { "primary": "#8FCDFF", "onPrimary": "#003353", "surface": "#0F1418" }
  }
}`;

export function ImportDialog({ onClose, onImport }: ImportDialogProps) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 512_000) {
      setError('That file is larger than 500 KB. Paste just the scheme section instead.');
      return;
    }
    try {
      const content = await file.text();
      if (!content.trim()) {
        setError('That file is empty.');
        return;
      }
      setText(content);
      setFileName(file.name);
      setError(null);
    } catch {
      setError('Could not read that file. Try pasting its contents instead.');
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void loadFile(event.dataTransfer.files[0]);
  };

  const handleSubmit = () => {
    const message = onImport(text);
    if (message) {
      setError(message);
      return;
    }
    onClose();
  };

  return (
    <Modal
      eyebrow="Import"
      title="Bring your own Material tokens"
      onClose={onClose}
      wide
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!text.trim()}
            onClick={handleSubmit}
          >
            <Upload size={16} aria-hidden />
            Import tokens
          </button>
        </>
      }
    >
      <div
        className={cx('dropzone', dragging && 'is-dragging', fileName && 'has-file')}
        role="button"
        tabIndex={0}
        aria-label="Upload a JSON or CSS token file"
        onClick={() => fileRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <span className="dropzone__icon">
          {fileName ? (
            <CheckCircle2 size={22} aria-hidden />
          ) : (
            <Upload size={21} aria-hidden />
          )}
        </span>
        <div className="dropzone__copy">
          {fileName ? (
            <>
              <b>{fileName}</b>
              <span>Loaded — choose another file or import below.</span>
            </>
          ) : (
            <>
              <b>Drop a JSON or CSS file here</b>
              <span>or click to browse · max 500 KB</span>
            </>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.css,.txt,application/json,text/css"
          className="sr-only"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            void loadFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>

      <div className="import-or" aria-hidden>
        <span>or paste tokens</span>
      </div>

      <textarea
        className="import-textarea"
        aria-label="Paste Material token JSON or CSS"
        placeholder={SAMPLE}
        value={text}
        spellCheck={false}
        onChange={(event) => {
          setText(event.target.value);
          setFileName(null);
          if (error) setError(null);
        }}
        rows={9}
      />

      {error && (
        <div className="import-error" role="alert">
          <AlertCircle size={17} aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <ul className="import-formats">
        <li>
          <FileJson size={17} aria-hidden />
          <span className="import-format-copy">
            <b>Material theme JSON</b>
            <span>
              <code>schemes.light</code> / <code>schemes.dark</code>, flat role
              maps or nested token objects.
            </span>
          </span>
        </li>
        <li>
          <FileCode2 size={17} aria-hidden />
          <span className="import-format-copy">
            <b>CSS custom properties</b>
            <span>
              <code>--md-sys-color-primary</code> and friends, with an optional{' '}
              <code>[data-theme=&quot;dark&quot;]</code> block.
            </span>
          </span>
        </li>
        <li>
          <Braces size={17} aria-hidden />
          <span className="import-format-copy">
            <b>Just a seed</b>
            <span>
              <code>{'{ "seed": "#00639B" }'}</code> regenerates the full system
              from that color.
            </span>
          </span>
        </li>
      </ul>
      <p className="import-footnote">
        Missing roles are filled from your current seed. Importing replaces the
        schemes included in the file, and <b>Reset</b> in the builder restores
        the active scheme from the seed.
      </p>
    </Modal>
  );
}
