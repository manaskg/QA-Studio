import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ChevronDown,
  Download,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { CopyButton } from '../../components/ui/CopyButton';
import type { PanRecord } from '../../types/qa';

interface PanSectionProps {
  history: PanRecord[];
  activePan: PanRecord | null;
  loadingHistory: boolean;
  loadError: boolean;
  generating: boolean;
  onRetryLoad: () => void;
  onGeneratePan: (fifthChar?: string, initialNote?: string) => Promise<void>;
  onUpdateNote: (id: string, note: string) => Promise<boolean>;
  onArchivePan: (id: string) => Promise<void>;
  onCopied: (label: string) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

interface HistoryRowProps {
  item: PanRecord;
  onUpdateNote: (id: string, note: string) => Promise<boolean>;
  onArchive: (id: string) => Promise<void>;
  onCopied: (label: string) => void;
}

function PanHistoryRow({ item, onUpdateNote, onArchive, onCopied }: HistoryRowProps) {
  const [draftNote, setDraftNote] = useState(item.note);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraftNote(item.note);
  }, [item.note]);

  const commitNote = async () => {
    const trimmed = draftNote.trim();
    if (trimmed === item.note) return;
    setSaving(true);
    try {
      const ok = await onUpdateNote(item.id, trimmed);
      if (ok) {
        setSaved(true);
        window.setTimeout(() => setSaved(false), 1200);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="anim-row flex flex-col gap-2 border-b border-neutral-100 px-4 py-2.5 transition-colors last:border-b-0 sm:flex-row sm:items-center sm:gap-3 hover:bg-neutral-50/70 dark:border-neutral-800/70 dark:hover:bg-neutral-800/30">
      <div className="flex items-center justify-between gap-2 sm:w-44 sm:shrink-0">
        <span className="font-mono text-[13px] font-medium tracking-wider text-neutral-900 dark:text-neutral-100">
          {item.pan_number}
        </span>
        <CopyButton
          value={item.pan_number}
          size="sm"
          variant="ghost"
          iconOnly
          onCopied={() => onCopied('PAN')}
        />
      </div>

      <div className="relative flex-1">
        <input
          type="text"
          value={draftNote}
          onChange={(e) => setDraftNote(e.target.value)}
          onBlur={commitNote}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          placeholder="Add note..."
          className="h-7 w-full rounded-md border border-transparent bg-transparent px-2 pr-14 text-xs text-neutral-700 placeholder:text-neutral-400 transition-colors hover:bg-neutral-100/70 focus:border-neutral-300 focus:bg-white focus:outline-none dark:text-neutral-200 dark:placeholder:text-neutral-500 dark:hover:bg-neutral-800/50 dark:focus:border-neutral-600 dark:focus:bg-neutral-950"
        />
        {(saving || saved) && (
          <span
            className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-medium ${
              saving ? 'text-neutral-400' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {saving ? 'Saving' : 'Saved'}
          </span>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 sm:w-24 sm:shrink-0">
        <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
          {formatTimestamp(item.created_at)}
        </span>
        <button
          type="button"
          onClick={() => onArchive(item.id)}
          title="Archive"
          aria-label="Archive"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
        >
          <Archive className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function PanSection({
  history,
  activePan,
  loadingHistory,
  loadError,
  generating,
  onRetryLoad,
  onGeneratePan,
  onUpdateNote,
  onArchivePan,
  onCopied,
}: PanSectionProps) {
  const [fifthChar, setFifthChar] = useState('');
  const [fifthOpen, setFifthOpen] = useState(false);
  const fifthMenuRef = useRef<HTMLDivElement>(null);
  const [activeNote, setActiveNote] = useState('');
  const [savingActive, setSavingActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!fifthOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (fifthMenuRef.current && !fifthMenuRef.current.contains(event.target as Node)) {
        setFifthOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFifthOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [fifthOpen]);

  useEffect(() => {
    setActiveNote(activePan?.note ?? '');
  }, [activePan?.id, activePan?.note]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (row) =>
        row.pan_number.toLowerCase().includes(q) || row.note.toLowerCase().includes(q)
    );
  }, [history, searchQuery]);

  const handleSaveActiveNote = async () => {
    if (!activePan) return;
    const trimmed = activeNote.trim();
    if (trimmed === activePan.note) return;
    setSavingActive(true);
    try {
      await onUpdateNote(activePan.id, trimmed);
    } finally {
      setSavingActive(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredHistory.length === 0) return;
    const header = 'pan_number,note,created_at';
    const rows = filteredHistory.map((item) =>
      [escapeCsv(item.pan_number), escapeCsv(item.note), escapeCsv(item.created_at)].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qa-pans-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* PAN Generator */}
      <section className="anim-enter anim-delay-1 card-surface relative z-20 rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              PAN
            </h2>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Unique" />
          </div>

          <div className="flex items-center gap-2">
            <div ref={fifthMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setFifthOpen((open) => !open)}
                aria-label="5th character"
                aria-expanded={fifthOpen}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 font-mono text-xs text-neutral-700 hover:bg-neutral-50 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-900 dark:focus:border-neutral-600 cursor-pointer"
              >
                <span>5th: {fifthChar || 'Any'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-150 ${
                    fifthOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {fifthOpen && (
                <div className="anim-row absolute right-0 top-9 z-20 w-44 rounded-lg border border-neutral-200 bg-white p-1.5 shadow-md dark:border-neutral-800 dark:bg-neutral-900">
                  <button
                    type="button"
                    onClick={() => {
                      setFifthChar('');
                      setFifthOpen(false);
                    }}
                    className={`mb-1 flex h-7 w-full items-center justify-between rounded px-2 font-mono text-xs transition-colors cursor-pointer ${
                      fifthChar === ''
                        ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                        : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <span>Any (Random)</span>
                  </button>
                  <div className="grid grid-cols-6 gap-0.5">
                    {ALPHABET.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => {
                          setFifthChar(ch);
                          setFifthOpen(false);
                        }}
                        className={`flex h-6 items-center justify-center rounded font-mono text-[11px] transition-colors cursor-pointer ${
                          fifthChar === ch
                            ? 'bg-neutral-900 font-medium text-white dark:bg-neutral-100 dark:text-neutral-900'
                            : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onGeneratePan(fifthChar || undefined, '')}
              disabled={generating}
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-md bg-neutral-900 px-3 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white cursor-pointer"
            >
              {generating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Generate</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 sm:min-w-[260px] dark:border-neutral-800 dark:bg-neutral-950">
            <span
              key={activePan?.pan_number ?? 'empty'}
              className="anim-value font-mono text-xl font-semibold tracking-[0.14em] text-neutral-950 dark:text-neutral-50"
            >
              {activePan ? activePan.pan_number : '----------'}
            </span>
            <CopyButton
              value={activePan?.pan_number ?? ''}
              variant="subtle"
              size="sm"
              disabled={!activePan}
              onCopied={() => onCopied('PAN')}
            />
          </div>

          <div className="flex flex-1 items-center gap-2">
            <input
              type="text"
              value={activeNote}
              disabled={!activePan}
              onChange={(e) => setActiveNote(e.target.value)}
              onBlur={handleSaveActiveNote}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              placeholder="Note"
              className="h-[52px] w-full rounded-lg border border-neutral-200 bg-white px-3 text-xs text-neutral-800 placeholder:text-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600 dark:disabled:bg-neutral-950/60"
            />
            {activePan && activeNote.trim() !== activePan.note && (
              <button
                type="button"
                onClick={handleSaveActiveNote}
                disabled={savingActive}
                className="h-8 shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
              >
                {savingActive ? '...' : 'Save'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* History */}
      <section className="anim-enter anim-delay-2 card-surface overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-col gap-2.5 border-b border-neutral-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              History
            </h3>
            <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              {history.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 sm:w-48">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="h-7 w-full rounded-md border border-neutral-200 bg-neutral-50 pl-8 pr-2.5 text-xs text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600 dark:focus:bg-neutral-900"
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredHistory.length === 0}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer disabled:cursor-not-allowed"
              title="Export CSV"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          </div>
        </div>

        <div className="custom-scrollbar max-h-[420px] overflow-y-auto">
          {loadingHistory ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
            </div>
          ) : loadError ? (
            <div className="flex flex-col items-center justify-center gap-2.5 py-12 text-xs text-neutral-500 dark:text-neutral-400">
              <span>Unable to load history.</span>
              <button
                type="button"
                onClick={onRetryLoad}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-400 dark:text-neutral-500">
              {history.length === 0 ? 'No records yet' : 'No matches'}
            </div>
          ) : (
            filteredHistory.map((item) => (
              <PanHistoryRow
                key={item.id}
                item={item}
                onUpdateNote={onUpdateNote}
                onArchive={onArchivePan}
                onCopied={onCopied}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
