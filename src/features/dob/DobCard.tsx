import { useState } from 'react';
import { CopyButton } from '../../components/ui/CopyButton';
import { formatDob, generateDob } from '../../lib/generators';
import type { DobCategory, DobFormat, DobResult } from '../../types/qa';

interface DobCardProps {
  onCopied: (label: string) => void;
}

const STORAGE_KEY = 'qa_studio_recent_dobs_v1';
const FORMAT_OPTIONS: DobFormat[] = ['DDMMYYYY', 'DD/MM/YYYY', 'DD-MM-YYYY', 'YYYY-MM-DD'];

function loadRecentIsoDates(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveRecentIsoDate(isoDate: string) {
  try {
    const existing = Array.from(loadRecentIsoDates());
    const next = [isoDate, ...existing.filter((d) => d !== isoDate)].slice(0, 200);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
}

export function DobCard({ onCopied }: DobCardProps) {
  const [format, setFormat] = useState<DobFormat>('DD-MM-YYYY');
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState<DobResult>(() => {
    const initial = generateDob('major', {
      format: 'DD-MM-YYYY',
      excludeIsoDates: loadRecentIsoDates(),
    });
    saveRecentIsoDate(initial.isoDate);
    return initial;
  });

  const handleGenerate = (category: DobCategory) => {
    const next = generateDob(category, {
      format,
      excludeIsoDates: loadRecentIsoDates(),
    });
    saveRecentIsoDate(next.isoDate);
    setResult(next);
    setTick((t) => t + 1);
  };

  const handleFormatChange = (nextFormat: DobFormat) => {
    setFormat(nextFormat);
    const [y, m, d] = result.isoDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    setResult({
      ...result,
      format: nextFormat,
      formatted: formatDob(dateObj, nextFormat),
    });
  };

  return (
    <section className="anim-enter anim-delay-1 card-surface rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Date of Birth
        </h2>

        <div className="inline-flex rounded-md bg-neutral-100 p-0.5 dark:bg-neutral-950">
          <button
            type="button"
            onClick={() => handleGenerate('major')}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              result.category === 'major'
                ? 'bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
            }`}
          >
            Major
          </button>
          <button
            type="button"
            onClick={() => handleGenerate('minor')}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              result.category === 'minor'
                ? 'bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
            }`}
          >
            Minor
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-baseline gap-2.5">
          <span
            key={`${tick}-${result.formatted}`}
            className="anim-value font-mono text-base font-semibold tracking-wider text-neutral-950 dark:text-neutral-50"
          >
            {result.formatted}
          </span>
          <span
            key={`age-${tick}`}
            className="anim-value text-[11px] font-medium text-neutral-400 dark:text-neutral-500"
          >
            {result.ageYears}y
          </span>
        </div>

        <CopyButton
          value={result.formatted}
          size="sm"
          onCopied={() => onCopied('DOB')}
        />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1">
        {FORMAT_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleFormatChange(opt)}
            className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
              format === opt
                ? 'bg-neutral-200 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
                : 'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-300'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </section>
  );
}
