import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FaqAccordion } from '../components/FaqAccordion';
import { SITE_CONFIG } from '../config/site';
import { FAQ_ITEMS } from '../data/faq';

const FAQ_SCHEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  },
];

export const FaqPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Frequently Asked Questions — FreeTextToSpeech & FREE"
        description="Honest answers about FreeTextToSpeech pricing, offline usage, hardware requirements, voice cloning, commercial licensing, unsigned Windows builds, and privacy."
        path="/faq"
        structuredData={FAQ_SCHEMA}
      />

      <section className="bg-radial-hero pt-16 pb-10">
        <div className="container-page max-w-4xl">
          <span className="eyebrow">Support</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            Frequently asked questions.
          </h1>
          <p className="mt-4 text-base text-ink-secondary">
            Everything you need to know about running FreeTextToSpeech locally on Windows 11, based directly on verified
            product functionality.
          </p>
        </div>
      </section>

      <section className="container-page max-w-4xl pb-20">
        <FaqAccordion showCategories />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line-subtle bg-bg-secondary p-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-primary">Still have a question?</h2>
            <p className="text-sm text-ink-secondary">Search existing GitHub issues or open a new one.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={SITE_CONFIG.voxstudio.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary !py-2.5 text-xs"
            >
              GitHub Issues
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link to="/download" className="btn-primary !py-2.5 text-xs">
              Download FreeTextToSpeech
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
