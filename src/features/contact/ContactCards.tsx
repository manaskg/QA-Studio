import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/ui/CopyButton';
import { generateSyntheticIndianPhone, generateTestEmail } from '../../lib/generators';
import type { PhoneStartDigit } from '../../types/qa';

interface ContactCardsProps {
  onCopied: (label: string) => void;
}

const PREFIX_OPTIONS: { label: string; value: PhoneStartDigit }[] = [
  { label: 'Any', value: 'any' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
];

const DOMAIN_PRESETS = ['example.com', 'mailinator.com'];

export function ContactCards({ onCopied }: ContactCardsProps) {
  const [startDigit, setStartDigit] = useState<PhoneStartDigit>('any');
  const [phone, setPhone] = useState(() => generateSyntheticIndianPhone('any'));
  const [phoneTick, setPhoneTick] = useState(0);

  const [domain, setDomain] = useState('example.com');
  const [email, setEmail] = useState(() => generateTestEmail('example.com'));
  const [emailTick, setEmailTick] = useState(0);

  const handleGeneratePhone = (nextDigit: PhoneStartDigit = startDigit) => {
    setPhone(generateSyntheticIndianPhone(nextDigit));
    setPhoneTick((t) => t + 1);
  };

  const handleGenerateEmail = (nextDomain: string = domain) => {
    setEmail(generateTestEmail(nextDomain));
    setEmailTick((t) => t + 1);
  };

  return (
    <div className="space-y-4">
      {/* Mobile */}
      <section className="anim-enter anim-delay-2 card-surface rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Mobile
          </h2>

          <div className="flex items-center gap-1">
            <div className="inline-flex rounded-md bg-neutral-100 p-0.5 dark:bg-neutral-950">
              {PREFIX_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStartDigit(opt.value);
                    handleGeneratePhone(opt.value);
                  }}
                  className={`rounded px-2 py-0.5 font-mono text-[11px] transition-colors cursor-pointer ${
                    startDigit === opt.value
                      ? 'bg-white font-medium text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-neutral-50'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleGeneratePhone()}
              aria-label="Generate mobile"
              className="pressable inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
            >
              <RefreshCw
                key={phoneTick}
                className={`h-3.5 w-3.5 ${phoneTick > 0 ? 'anim-spin-once' : ''}`}
              />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
          <span
            key={`${phoneTick}-${phone}`}
            className="anim-value font-mono text-base font-semibold tracking-wider text-neutral-950 dark:text-neutral-50"
          >
            {phone}
          </span>
          <CopyButton
            value={phone}
            size="sm"
            onCopied={() => onCopied('Mobile')}
          />
        </div>
      </section>

      {/* Email */}
      <section className="anim-enter anim-delay-3 card-surface rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Email
          </h2>

          <button
            type="button"
            onClick={() => handleGenerateEmail()}
            aria-label="Generate email"
            className="pressable inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
          >
            <RefreshCw
              key={emailTick}
              className={`h-3.5 w-3.5 ${emailTick > 0 ? 'anim-spin-once' : ''}`}
            />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
          <span
            key={`${emailTick}-${email}`}
            className="anim-value min-w-0 truncate font-mono text-[13px] font-medium text-neutral-950 dark:text-neutral-50"
          >
            {email}
          </span>
          <CopyButton
            value={email}
            size="sm"
            onCopied={() => onCopied('Email')}
          />
        </div>

        <div className="mt-2.5 flex items-center gap-1.5">
          {DOMAIN_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setDomain(preset);
                handleGenerateEmail(preset);
              }}
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                domain === preset
                  ? 'bg-neutral-200 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
                  : 'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-300'
              }`}
            >
              @{preset}
            </button>
          ))}
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            onBlur={() => handleGenerateEmail(domain)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleGenerateEmail(domain);
            }}
            placeholder="domain.com"
            className="h-6 min-w-0 flex-1 rounded border border-neutral-200 bg-white px-2 font-mono text-[10px] text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600"
          />
        </div>
      </section>
    </div>
  );
}
