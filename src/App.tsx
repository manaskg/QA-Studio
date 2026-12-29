import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import { Header } from './components/layout/Header';
import { ToastContainer } from './components/ui/ToastContainer';
import { AuthScreen } from './features/auth/AuthScreen';
import { BankAccountCard } from './features/bank/BankAccountCard';
import { QuickBundleBar } from './features/bundle/QuickBundleBar';
import { ContactCards } from './features/contact/ContactCards';
import { DobCard } from './features/dob/DobCard';
import { PanSection } from './features/pan/PanSection';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  archivePanRecord,
  fetchMyPanHistory,
  generateAndReservePan,
  updatePanNote,
} from './services/panService';
import type { PanRecord, ToastMessage } from './types/qa';

const THEME_STORAGE_KEY = 'qa_studio_theme_v1';

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isSupabaseConfigured);

  const [history, setHistory] = useState<PanRecord[]>([]);
  const [activePan, setActivePan] = useState<PanRecord | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [generatingPan, setGeneratingPan] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const loadedUserIdRef = useRef<string | null>(null);
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_OUT') {
        setSession(null);
      } else if (nextSession) {
        setSession((prev) =>
          prev?.user?.id === nextSession.user.id ? prev : nextSession
        );
      }
      setAuthReady(true);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadHistory = useCallback(async (options?: { silent?: boolean }) => {
    if (!userId) {
      loadedUserIdRef.current = null;
      setHistory([]);
      setActivePan(null);
      setLoadError(false);
      return;
    }

    const showSpinner = !options?.silent && loadedUserIdRef.current !== userId;
    if (showSpinner) {
      setLoadingHistory(true);
    }
    setLoadError(false);
    try {
      const rows = await fetchMyPanHistory();
      loadedUserIdRef.current = userId;
      setHistory(rows);
      setActivePan((prev) => prev ?? rows[0] ?? null);
    } catch {
      if (loadedUserIdRef.current !== userId) {
        setLoadError(true);
      }
    } finally {
      if (showSpinner) {
        setLoadingHistory(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleReservePan = useCallback(
    async (fifthChar?: string, initialNote?: string): Promise<PanRecord> => {
      setGeneratingPan(true);
      try {
        const record = await generateAndReservePan(fifthChar, initialNote);
        setActivePan(record);
        setHistory((prev) => [record, ...prev]);
        setLoadError(false);
        pushToast({ title: 'PAN generated', variant: 'success' });
        return record;
      } catch (err) {
        pushToast({
          title: err instanceof Error ? err.message : 'Unable to generate PAN.',
          variant: 'error',
        });
        throw err;
      } finally {
        setGeneratingPan(false);
      }
    },
    [pushToast]
  );

  const handleGeneratePanOnly = useCallback(
    async (fifthChar?: string, initialNote?: string) => {
      try {
        await handleReservePan(fifthChar, initialNote);
      } catch {
        // Error toast shown in handleReservePan
      }
    },
    [handleReservePan]
  );

  const handleUpdateNote = useCallback(
    async (id: string, note: string): Promise<boolean> => {
      try {
        const updated = await updatePanNote(id, note);
        setHistory((prev) => prev.map((row) => (row.id === id ? updated : row)));
        setActivePan((prev) => (prev?.id === id ? updated : prev));
        pushToast({ title: 'Note saved', variant: 'success' });
        return true;
      } catch (err) {
        pushToast({
          title: err instanceof Error ? err.message : 'Unable to save note.',
          variant: 'error',
        });
        return false;
      }
    },
    [pushToast]
  );

  const handleArchivePan = useCallback(
    async (id: string) => {
      try {
        await archivePanRecord(id);
        setHistory((prev) => {
          const remaining = prev.filter((row) => row.id !== id);
          setActivePan((current) => (current?.id === id ? remaining[0] ?? null : current));
          return remaining;
        });
        pushToast({ title: 'Archived', variant: 'info' });
      } catch (err) {
        pushToast({
          title: err instanceof Error ? err.message : 'Unable to archive item.',
          variant: 'error',
        });
      }
    },
    [pushToast]
  );

  const handleCopied = useCallback(
    (label: string) => {
      pushToast({ title: `${label} copied`, variant: 'success' });
    },
    [pushToast]
  );

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setHistory([]);
    setActivePan(null);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa] dark:bg-zinc-950">
        <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
      </div>
    );
  }

  if (!session) {
    return (
      <>
        <AuthScreen isDark={isDark} onToggleTheme={() => setIsDark((d) => !d)} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-950 dark:bg-zinc-950 dark:text-neutral-50">
      <Header
        userEmail={session.user.email ?? ''}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <QuickBundleBar
          onReservePan={handleReservePan}
          onCopied={handleCopied}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PanSection
              history={history}
              activePan={activePan}
              loadingHistory={loadingHistory}
              loadError={loadError}
              generating={generatingPan}
              onRetryLoad={() => loadHistory()}
              onGeneratePan={handleGeneratePanOnly}
              onUpdateNote={handleUpdateNote}
              onArchivePan={handleArchivePan}
              onCopied={handleCopied}
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <DobCard onCopied={handleCopied} />
            <ContactCards onCopied={handleCopied} />
            <BankAccountCard onCopied={handleCopied} />
          </div>
        </div>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
