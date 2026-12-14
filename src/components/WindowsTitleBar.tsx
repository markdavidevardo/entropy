import { useEffect, useState } from 'react';
import { BookmarkPlus, Check, Copy, Minus, Redo2, Square, Tag, Undo2, X } from 'lucide-react';
import { Button } from './ui/Button';

declare global {
  interface Window {
    electronAPI?: {
      saveFile?: (name: string, data: ArrayBuffer) => Promise<boolean>;
      minimize: () => void;
      toggleMaximize: () => void;
      close: () => void;
      openExternal?: (url: string) => void;
      copyText?: (text: string) => void;
      onCopyScreen?: (cb: () => void) => () => void;
      onMaximizedChange: (cb: (maximized: boolean) => void) => () => void;
    };
  }
}

interface WindowsTitleBarProps {
  onUndo: () => void;
  onRedo: () => void;
  undoLabel?: string;
  redoLabel?: string;
  entryLabel: string;
  onChangeLabel: (label: string) => void;
  onSave: () => void;
  canSave: boolean;
  saveSuccess: string | null;
  hideTools?: boolean;
}

export function WindowsTitleBar({
  onUndo, onRedo, undoLabel, redoLabel, entryLabel, onChangeLabel, onSave, canSave, saveSuccess, hideTools,
}: WindowsTitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const api = window.electronAPI;
  useEffect(() => api?.onMaximizedChange(setIsMaximized), [api]);

  return (
    <header className="window-bar title-drag">
      <div className="window-brand" title="Author: Mark David Evardo">
        <svg viewBox="0 0 512 512" role="img" aria-label="Entropy"><path fill="currentColor" d="M64 64H448V148H152V214H64Z M64 298H152V364H448V448H64Z" /><path fill="#2563eb" d="M216 214H448V298H216Z" /></svg>
        <span>Entropy</span>
      </div>

      <div className="comparison-tools title-drag-zone">
        {!hideTools && (
          <>
            <div className="undo-tools">
              <Button className="icon-button" onClick={onUndo} disabled={!undoLabel} title={undoLabel ? `Undo: ${undoLabel} (Ctrl+Z)` : 'Nothing to undo'} aria-label="Undo">
                <Undo2 size={19} />
              </Button>
              <Button className="icon-button" onClick={onRedo} disabled={!redoLabel} title={redoLabel ? `Redo: ${redoLabel} (Ctrl+Y)` : 'Nothing to redo'} aria-label="Redo">
                <Redo2 size={19} />
              </Button>
            </div>
            <div className="comparison-name">
              <Tag size={17} />
              <input aria-label="Comparison name" value={entryLabel} onChange={e => onChangeLabel(e.target.value)} placeholder="Name this comparison" />
            </div>
            <Button className="save-comparison" disabled={!canSave} onClick={onSave}>
              {saveSuccess ? <Check size={17} /> : <BookmarkPlus size={17} />}
              <span>{saveSuccess || 'Save to History'}</span>
            </Button>
          </>
        )}
      </div>

      {api && (
        <div className="window-tools title-no-drag">
          <Button className="window-control" title="Minimize" aria-label="Minimize" onClick={() => api.minimize()}>
            <Minus size={17} />
          </Button>
          <Button className="window-control" title={isMaximized ? 'Restore' : 'Maximize'} aria-label={isMaximized ? 'Restore' : 'Maximize'} onClick={() => api.toggleMaximize()}>
            {isMaximized ? <Copy size={14} /> : <Square size={14} />}
          </Button>
          <Button className="window-control close-window" title="Close" aria-label="Close" onClick={() => api.close()}>
            <X size={18} />
          </Button>
        </div>
      )}
    </header>
  );
}
