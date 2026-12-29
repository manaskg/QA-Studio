import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/ui/CopyButton';
import {
  generateBankAccount16,
  generateDob,
  generateSyntheticIndianPhone,
  generateTestEmail,
} from '../../lib/generators';
import type { DobCategory, GeneratedBundle, PanRecord } from '../../types/qa';

interface QuickBundleBarProps {
  onReservePan: (fifthChar?: string, note?: string) => Promise<PanRecord>;
  onCopied: (label: string) => void;
}

export function QuickBundleBar({ onReservePan, onCopied }: QuickBundleBarProps) {
  const [category, setCategory] = useState<DobCategory>('major');
  const [loading, setLoading] = useState(false);
  const [bundle, setBundle] = useState<GeneratedBundle | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const pan = await onReservePan(undefined, '');
      const dob = generateDob(category, { format: 'DD-MM-YYYY' });
      const phone = generateSyntheticIndianPhone('any');
      const email = generateTestEmail('example.com');
      const bankAccount = generateBankAccount16();
      setBundle({ pan, dob, phone, email, bankAccount });
    } catch {
      // Handled via toast in parent
    } finally {
      setLoading(false);
    }
  };

  const bundleCopyText = bundle
    ? [
        `PAN: ${bundle.pan?.pan_number ?? ''}`,
        `DOB: ${bundle.dob.formatted}`,
        `Mobile: ${bundle.phone}`,
        `Email: ${bundle.email}`,
        `Bank: ${bundle.bankAccount}`,
      ].join('\n')
    : '';

  return (
    <section className="anim-enter card-surface rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Bundle
        </span>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md bg-neutral-100 p-0.5 dark:bg-neutral-950">
            {(['major', 'minor'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setCategory(type)}
                className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  category === type
                    ? 'bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-neutral-50'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="pressable inline-flex h-7 items-center gap-1.5 rounded-md bg-neutral-900 px-3 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            <span>Generate all</span>
          </button>

          {bundle && (
            <CopyButton
              value={bundleCopyText}
              label="Copy all"
              size="sm"
              onCopied={() => onCopied('Bundle')}
            />
          )}
        </div>
      </div>

      {bundle && (
        <div
          key={bundle.pan?.id ?? bundle.phone}
          className="anim-row mt-3 grid grid-cols-1 gap-2 border-t border-neutral-100 pt-3 sm:grid-cols-2 lg:grid-cols-5 dark:border-neutral-800"
        >
          {[
            { label: 'PAN', value: bundle.pan?.pan_number ?? '' },
            { label: 'DOB', value: bundle.dob.formatted },
            { label: 'Mobile', value: bundle.phone },
            { label: 'Email', value: bundle.email },
            { label: 'Account', value: bundle.bankAccount },
          ].map((field) => (
            <div
              key={field.label}
              className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-2 dark:border-neutral-800 dark:bg-neutral-950"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {field.label}
                </p>
                <p className="truncate font-mono text-xs font-medium text-neutral-950 dark:text-neutral-100">
                  {field.value}
                </p>
              </div>
              <CopyButton
                value={field.value}
                size="sm"
                variant="ghost"
                iconOnly
                onCopied={() => onCopied(field.label)}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
