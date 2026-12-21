import React from 'react';

export const FreeLogo: React.FC<{ className?: string; showWordmark?: boolean }> = ({
  className = 'h-8',
  showWordmark = true,
}) => (
  <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <svg viewBox="0 0 64 64" fill="none" className="h-full w-auto shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="navFreeGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8357FF" />
          <stop offset="100%" stopColor="#42E8E0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#0E1018" stroke="url(#navFreeGrad)" strokeWidth="2.4" />
      <path
        d="M19 46V21C19 18.7909 20.7909 17 23 17H45"
        stroke="#F8F9FF"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M19 31.5H36" stroke="url(#navFreeGrad)" strokeWidth="4.6" strokeLinecap="round" />
      <rect x="33" y="37" width="4.2" height="10" rx="2.1" fill="#8357FF" />
      <rect x="40" y="31" width="4.2" height="16" rx="2.1" fill="#A78BFA" />
      <rect x="47" y="35" width="4.2" height="12" rx="2.1" fill="#42E8E0" />
    </svg>
    {showWordmark && (
      <span className="font-display text-lg font-bold tracking-[0.16em] text-ink-primary">FREE</span>
    )}
  </span>
);

export const FreeTextToSpeechMark: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="vxMarkGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9A73FF" />
        <stop offset="100%" stopColor="#6B42F6" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#vxMarkGrad)" />
    <rect x="13" y="26" width="4" height="12" rx="2" fill="#F8F9FF" fillOpacity="0.88" />
    <rect x="20" y="20" width="4" height="24" rx="2" fill="#F8F9FF" />
    <rect x="27" y="14" width="4" height="36" rx="2" fill="#F8F9FF" />
    <rect x="34" y="22" width="4" height="20" rx="2" fill="#F8F9FF" />
    <rect x="41" y="18" width="4" height="28" rx="2" fill="#F8F9FF" fillOpacity="0.92" />
    <rect x="48" y="27" width="4" height="10" rx="2" fill="#F8F9FF" fillOpacity="0.82" />
  </svg>
);
