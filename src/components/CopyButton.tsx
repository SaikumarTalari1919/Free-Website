import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export const CopyButton: React.FC<{ value: string; label?: string; className?: string }> = ({
  value,
  label = 'Copy',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? 'Copied to clipboard' : `${label} to clipboard`}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-line-subtle bg-bg-primary/60 px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-accent-success" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
};
