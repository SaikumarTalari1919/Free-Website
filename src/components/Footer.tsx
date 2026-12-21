import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github } from 'lucide-react';
import { FreeLogo } from './BrandMark';
import { SITE_CONFIG } from '../config/site';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-24 border-t border-line-subtle bg-bg-secondary/60">
      <div className="container-page py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block">
              <FreeLogo className="h-8" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-secondary">
              {SITE_CONFIG.tagline} Independent open-source desktop software built to run locally on your own hardware.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={SITE_CONFIG.githubProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-line-subtle bg-bg-elevated px-3.5 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-line-strong"
              >
                <Github className="h-4 w-4" />
                GitHub Profile
                <ExternalLink className="h-3 w-3 text-ink-muted" />
              </a>
              <span className="chip">Opt-in analytics</span>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li><Link to="/studio" className="font-medium text-accent-cyan hover:text-ink-primary">FreeTextToSpeech Web Studio</Link></li>
              <li><Link to="/freetexttospeech" className="hover:text-ink-primary">FreeTextToSpeech Overview</Link></li>
              <li><Link to="/download" className="hover:text-ink-primary">Download for Windows</Link></li>
              <li><Link to="/samples" className="hover:text-ink-primary">Voice Samples</Link></li>
              <li><Link to="/models" className="hover:text-ink-primary">Model Comparison</Link></li>
              <li><Link to="/releases" className="hover:text-ink-primary">Release History</Link></li>
              <li><Link to="/products" className="hover:text-ink-primary">All Products</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li><Link to="/how-to-use" className="hover:text-ink-primary">How to Use</Link></li>
              <li><Link to="/faq" className="hover:text-ink-primary">FAQ</Link></li>
              <li><Link to="/open-source" className="hover:text-ink-primary">Open Source</Link></li>
              <li><Link to="/privacy" className="hover:text-ink-primary">Privacy</Link></li>
              <li><Link to="/about" className="hover:text-ink-primary">About FREE</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">GitHub</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <a href={SITE_CONFIG.voxstudio.repoUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink-primary">
                  Source Code
                </a>
              </li>
              <li>
                <a href={SITE_CONFIG.voxstudio.fallbackReleaseUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink-primary">
                  Latest Release (v1.4.1)
                </a>
              </li>
              <li>
                <a href={SITE_CONFIG.voxstudio.fallbackChecksumsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink-primary">
                  SHA-256 Checksums
                </a>
              </li>
              <li>
                <a href={SITE_CONFIG.voxstudio.issuesUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink-primary">
                  Report an Issue
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line-subtle pt-8 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.brandName}. Original code licensed under MIT.</p>
          <p>
            Static website · Opt-in analytics · Zero API keys required · Built for local creative tools.
          </p>
        </div>
      </div>
    </footer>
  );
};
