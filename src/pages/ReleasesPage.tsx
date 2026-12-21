import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Tag } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { RELEASE_HISTORY } from '../data/releases';

export const ReleasesPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Release History — FreeTextToSpeech Changelog"
        description="Official FreeTextToSpeech release notes and changelog history from v1.2 through v1.4.1."
        path="/releases"
      />

      <section className="bg-radial-hero pt-16 pb-10">
        <div className="container-page max-w-4xl">
          <span className="eyebrow">Changelog</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            Release history.
          </h1>
          <p className="mt-4 text-base text-ink-secondary">
            Verified milestones and release notes from the official FreeTextToSpeech GitHub repository.
          </p>
        </div>
      </section>

      <section className="container-page max-w-4xl pb-20">
        <div className="space-y-6">
          {RELEASE_HISTORY.map((rel, idx) => (
            <article
              key={rel.version}
              className={`surface-panel p-6 sm:p-8 ${idx === 0 ? 'border-accent-purple/50' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-purple/18 px-3 py-1 font-mono text-xs font-semibold text-accent-violet">
                    <Tag className="h-3.5 w-3.5" />
                    {rel.tag}
                  </span>
                  {idx === 0 && (
                    <span className="rounded-full bg-accent-success/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent-success">
                      Latest
                    </span>
                  )}
                  {rel.sourceOnly && (
                    <span className="rounded-full border border-line-subtle px-2.5 py-0.5 font-mono text-[10px] text-ink-muted">
                      Source milestone
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-ink-muted">{rel.date}</span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">FreeTextToSpeech {rel.version}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{rel.summary}</p>

              <ul className="mt-5 space-y-2 text-sm text-ink-secondary">
                {rel.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-cyan" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-line-subtle pt-5">
                {idx === 0 && (
                  <Link to="/download" className="btn-primary !py-2 text-xs">
                    <Download className="h-3.5 w-3.5" />
                    Download v{rel.version}
                  </Link>
                )}
                <a
                  href={rel.releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary !py-2 text-xs"
                >
                  View on GitHub
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};
