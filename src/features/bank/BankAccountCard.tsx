import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/ui/CopyButton';
import { generateBankAccount16 } from '../../lib/generators';

interface BankAccountCardProps {
  onCopied: (label: string) => void;
}

export function BankAccountCard({ onCopied }: BankAccountCardProps) {
  const [accountNumber, setAccountNumber] = useState(() => generateBankAccount16());
  const [tick, setTick] = useState(0);

  return (
    <section className="anim-enter anim-delay-4 card-surface rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Bank Account
        </h2>

        <button
          type="button"
          onClick={() => {
            setAccountNumber(generateBankAccount16());
            setTick((t) => t + 1);
          }}
          aria-label="Generate bank account"
          className="pressable inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
        >
          <RefreshCw
            key={tick}
            className={`h-3.5 w-3.5 ${tick > 0 ? 'anim-spin-once' : ''}`}
          />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
        <span
          key={`${tick}-${accountNumber}`}
          className="anim-value font-mono text-[15px] font-semibold tracking-wider text-neutral-950 dark:text-neutral-50"
        >
          {accountNumber}
        </span>
        <CopyButton
          value={accountNumber}
          size="sm"
          onCopied={() => onCopied('Account')}
        />
      </div>
    </section>
  );
}
