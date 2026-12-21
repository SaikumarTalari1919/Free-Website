import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Page Not Found (404) | FREE"
        description="The page you requested could not be found on the FREE website."
        path="/404"
      />
      <section className="container-page flex min-h-[62vh] flex-col items-center justify-center py-20 text-center">
        <span className="font-mono text-sm uppercase tracking-[0.2em] text-accent-cyan">Error 404</span>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-6xl">
          Signal lost.
        </h1>
        <p className="mt-4 max-w-md text-base text-ink-secondary">
          That page doesn’t exist or may have moved. Head back home or jump straight to the FreeTextToSpeech download.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link to="/download" className="btn-primary">
            <Download className="h-4 w-4" />
            Download FreeTextToSpeech
          </Link>
        </div>
      </section>
    </>
  );
};
