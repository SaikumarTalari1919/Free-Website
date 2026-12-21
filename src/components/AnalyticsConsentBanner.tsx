import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { getAnalyticsConsent, isAnalyticsConfigured, setAnalyticsConsent } from '../utils/analytics';

export const AnalyticsConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isAnalyticsConfigured()) return;
    if (getAnalyticsConsent() === 'unset') {
      setVisible(true);
    }
    const handler = () => setVisible(getAnalyticsConsent() === 'unset');
    window.addEventListener('voxstudio:consent-change', handler);
    return () => window.removeEventListener('voxstudio:consent-change', handler);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Analytics consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-2xl border border-line-strong bg-bg-secondary/95 p-4 shadow-card backdrop-blur-xl sm:bottom-6 sm:left-6 sm:right-auto"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-cyan" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-ink-primary">Optional Google Analytics</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            Allow Google Analytics cookies to measure visits, device types and voice generation results? We never send your scripts or audio to Google Analytics.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setAnalyticsConsent('granted');
                setVisible(false);
              }}
              className="btn-primary !px-3.5 !py-1.5 !text-xs"
            >
              Allow stats
            </button>
            <button
              type="button"
              onClick={() => {
                setAnalyticsConsent('denied');
                setVisible(false);
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              No thanks
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setAnalyticsConsent('denied');
            setVisible(false);
          }}
          aria-label="Dismiss analytics prompt"
          className="text-ink-muted hover:text-ink-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
