import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Laptop, Share, Smartphone, X } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallPwaButton: React.FC<{ className?: string; variant?: 'button' | 'compact' }> = ({
  className = '',
  variant = 'button',
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [platformTab, setPlatformTab] = useState<'android' | 'ios' | 'mac'>('android');

  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      setIsInstalled(standalone);
      if (standalone) {
        trackEvent('standalone_app_opened', { voice_mode: 'ai' }, 'standalone_launched_session');
      }
    };
    checkStandalone();

    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) setPlatformTab('ios');
    else if (/Mac/i.test(ua) && !/Android/i.test(ua)) setPlatformTab('mac');
    else setPlatformTab('android');

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      trackEvent('install_prompt_shown', { outcome: 'success' }, 'install_prompt_shown_session');
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      trackEvent('pwa_installed', { outcome: 'success' }, 'pwa_installed_once');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-xl border border-accent-success/30 bg-accent-success/10 px-3 py-1.5 font-mono text-[11px] text-accent-success ${className}`}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        Installed Web App
      </span>
    );
  }

  const handleClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredPrompt(null);
        }
        return;
      } catch {
        // Fallback to manual instructions
      }
    }
    setShowInstructions(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'compact'
            ? `inline-flex items-center gap-1.5 rounded-xl border border-line-subtle bg-bg-elevated/70 px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary ${className}`
            : `btn-secondary !py-2.5 text-xs sm:text-sm ${className}`
        }
      >
        <Download className="h-3.5 w-3.5" />
        <span>Install FreeTextToSpeech</span>
      </button>

      {showInstructions && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install FreeTextToSpeech Web App"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setShowInstructions(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-line-strong bg-bg-secondary p-6 shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-ink-primary">Install FreeTextToSpeech Web App</h2>
                <p className="mt-1 text-xs text-ink-secondary">
                  Add the progressive web app (PWA) for quick access and offline use after model caching. This is an
                  installed web app—not a native macOS or mobile store app.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                aria-label="Close install instructions"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex gap-2" role="tablist" aria-label="Platform instructions">
              {[
                { id: 'android' as const, label: 'Android', icon: Smartphone },
                { id: 'ios' as const, label: 'iPhone / iPad', icon: Share },
                { id: 'mac' as const, label: 'Mac Safari', icon: Laptop },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={platformTab === t.id}
                    onClick={() => setPlatformTab(t.id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                      platformTab === t.id
                        ? 'border-accent-purple bg-accent-purple/20 text-ink-primary'
                        : 'border-line-subtle bg-bg-primary text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl border border-line-subtle bg-bg-primary/70 p-4 text-sm text-ink-secondary">
              {platformTab === 'android' && (
                <ol className="list-decimal space-y-2 pl-5">
                  <li>Open FreeTextToSpeech Web in Chrome or Edge on Android.</li>
                  <li>Tap the browser menu (three dots) in the top-right corner.</li>
                  <li>
                    Select <strong className="text-ink-primary">Install app</strong> or{' '}
                    <strong className="text-ink-primary">Add to Home screen</strong>.
                  </li>
                  <li>Launch FreeTextToSpeech from your home screen or app drawer.</li>
                </ol>
              )}
              {platformTab === 'ios' && (
                <ol className="list-decimal space-y-2 pl-5">
                  <li>Open FreeTextToSpeech Web in Safari on iPhone or iPad.</li>
                  <li>
                    Tap the <strong className="text-ink-primary">Share</strong> button (square with arrow pointing up).
                  </li>
                  <li>
                    Scroll down and tap <strong className="text-ink-primary">Add to Home Screen</strong>.
                  </li>
                  <li>Tap <strong className="text-ink-primary">Add</strong>.</li>
                </ol>
              )}
              {platformTab === 'mac' && (
                <ol className="list-decimal space-y-2 pl-5">
                  <li>Open FreeTextToSpeech Web in Safari on macOS (Sonoma or newer).</li>
                  <li>
                    In the menu bar, choose <strong className="text-ink-primary">File → Add to Dock…</strong>
                  </li>
                  <li>
                    Confirm the name <strong className="text-ink-primary">FreeTextToSpeech</strong> and click Add.
                  </li>
                  <li className="text-xs text-ink-muted">
                    Note: There is no native macOS installer; this creates a standalone Safari web app in your Dock.
                  </li>
                </ol>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
              Windows PC users looking for Chatterbox/Qwen3 expressive models and video narration can also download the
              free native desktop edition.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
