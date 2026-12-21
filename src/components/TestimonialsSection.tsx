import React from 'react';
import { Bug, Lightbulb, MessageSquarePlus, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { trackEvent } from '../utils/analytics';

export interface ApprovedTestimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
}

// Keep empty until genuine, approved community reviews are collected.
const APPROVED_TESTIMONIALS: ApprovedTestimonial[] = [];

export const CommunityFeedbackSection: React.FC<{ testimonials?: ApprovedTestimonial[] }> = ({
  testimonials = APPROVED_TESTIMONIALS,
}) => {
  if (testimonials.length > 0) {
    return (
      <section className="container-page py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Community</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            What creators are saying.
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <blockquote key={t.id} className="surface-panel p-6">
              <p className="text-sm leading-relaxed text-ink-primary">“{t.quote}”</p>
              <footer className="mt-4 text-xs text-ink-muted">
                <strong className="text-ink-secondary">{t.author}</strong> · {t.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="container-page py-20">
      <div className="surface-panel relative overflow-hidden border-line-strong p-8 sm:p-12">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-purple/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="eyebrow">Early Community</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
              Help shape the future of FreeTextToSpeech.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
              FreeTextToSpeech is an independent open-source release with no fabricated testimonials or artificial ratings. If
              you try it on your PC, real feedback—especially from CPU-only laptops or low-VRAM GPUs—directly guides
              upcoming updates.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            {[
              {
                icon: Bug,
                title: 'Submit a bug report',
                desc: 'Share exact errors and minimal fictional scripts.',
                href: SITE_CONFIG.voxstudio.newIssueUrl,
              },
              {
                icon: Lightbulb,
                title: 'Suggest a feature',
                desc: 'Propose workflow improvements for creators.',
                href: SITE_CONFIG.voxstudio.newIssueUrl,
              },
              {
                icon: Sparkles,
                title: 'Test a release',
                desc: 'Report time to first playback on your hardware.',
                href: `${SITE_CONFIG.voxstudio.repoUrl}/blob/main/CONTRIBUTING.md`,
              },
              {
                icon: MessageSquarePlus,
                title: 'Share your project',
                desc: 'Open an issue showing what you made with FreeTextToSpeech.',
                href: SITE_CONFIG.voxstudio.issuesUrl,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('feedback_clicked', { source_location: item.title })}
                  className="group rounded-2xl border border-line-subtle bg-bg-primary/60 p-4 transition-all hover:border-accent-purple/60 hover:bg-bg-elevated"
                >
                  <Icon className="h-5 w-5 text-accent-cyan transition-transform group-hover:scale-105" />
                  <h3 className="mt-3 font-display text-sm font-semibold text-ink-primary">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
