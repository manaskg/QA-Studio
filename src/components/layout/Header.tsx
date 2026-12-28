import { LogOut, Moon, ShieldCheck, Sun } from 'lucide-react';

interface HeaderProps {
  userEmail: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onSignOut: () => void;
}

export function Header({ userEmail, isDark, onToggleTheme, onSignOut }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur-sm dark:border-neutral-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-13 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
            QA Data Studio
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden max-w-[200px] truncate px-2 text-xs text-neutral-500 sm:inline-block dark:text-neutral-400">
            {userEmail}
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
