import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  value: string;
  label?: string;
  onCopied?: (value: string) => void;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'subtle' | 'ghost';
  iconOnly?: boolean;
  disabled?: boolean;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  value,
  label,
  onCopied,
  size = 'md',
  variant = 'subtle',
  iconOnly = false,
  disabled = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value || disabled) return;
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      onCopied?.(value);
      window.setTimeout(() => setCopied(false), 1400);
    }
  };

  const sizeClasses = iconOnly
    ? size === 'sm'
      ? 'h-7 w-7'
      : 'h-8 w-8'
    : size === 'sm'
      ? 'h-7 px-2.5 text-xs gap-1.5'
      : 'h-8 px-3 text-xs font-medium gap-1.5';

  const variantClasses =
    variant === 'primary'
      ? copied
        ? 'bg-emerald-600 text-white border-emerald-600'
        : 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:border-neutral-100 dark:hover:bg-white'
      : variant === 'ghost'
        ? copied
          ? 'text-emerald-600 border-transparent bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400'
          : 'text-neutral-500 border-transparent hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-800'
        : copied
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900'
          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50 hover:text-neutral-950 dark:bg-neutral-900 dark:text-neutral-300 dark:border-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-100';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !value}
      title={copied ? 'Copied' : 'Copy'}
      aria-label={copied ? 'Copied' : label ?? 'Copy'}
      className={`pressable inline-flex shrink-0 items-center justify-center rounded-md border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses}`}
    >
      {copied ? (
        <Check className="anim-check h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {!iconOnly && <span>{copied ? 'Copied' : label ?? 'Copy'}</span>}
    </button>
  );
}
