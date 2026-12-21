import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, PlaySquare } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FreeTextToSpeechMark } from '../components/BrandMark';
import { PRODUCTS } from '../data/products';

export const ProductsPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Products — Software by FREE"
        description="Explore independent open-source desktop software built by FREE, including FreeTextToSpeech 1.4.1 and upcoming projects like FreePlayer."
        path="/products"
      />

      <section className="bg-radial-hero pt-16 pb-12">
        <div className="container-page max-w-4xl">
          <span className="eyebrow">Ecosystem</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            Software built to stay accessible.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
            Every FREE application focuses on practical desktop workflows, local privacy, and zero unnecessary recurring
            fees.
          </p>
        </div>
      </section>

      <section className="container-page pb-20">
        <div className="grid gap-6 md:grid-cols-2">
          {PRODUCTS.map((product) => {
            const isAvailable = product.status === 'available';
            return (
              <article
                key={product.id}
                className={`surface-panel flex flex-col justify-between p-7 ${
                  isAvailable ? 'border-accent-purple/50' : 'border-line-subtle'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    {product.id === 'voxstudio' ? (
                      <FreeTextToSpeechMark className="h-12 w-12" />
                    ) : (
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan">
                        <PlaySquare className="h-6 w-6" />
                      </span>
                    )}
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                        isAvailable
                          ? 'bg-accent-success/15 text-accent-success'
                          : 'border border-line-subtle bg-bg-elevated text-ink-muted'
                      }`}
                    >
                      {product.statusLabel}
                    </span>
                  </div>

                  <div className="mt-5 font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">
                    {product.category}
                    {product.version ? ` · v${product.version}` : ''}
                    {product.platform ? ` · ${product.platform}` : ''}
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-ink-primary">{product.name}</h2>
                  <p className="mt-1 text-sm font-medium text-accent-violet">{product.tagline}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{product.description}</p>

                  {product.highlights && (
                    <ul className="mt-5 space-y-2 border-t border-line-subtle pt-4 text-xs text-ink-secondary">
                      {product.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  {product.primaryAction ? (
                    <Link to={product.primaryAction.to} className="btn-primary !py-2.5 text-sm">
                      <Download className="h-4 w-4" />
                      {product.primaryAction.label}
                    </Link>
                  ) : (
                    <span className="inline-flex items-center rounded-xl border border-line-subtle bg-bg-primary/50 px-4 py-2.5 font-mono text-xs text-ink-muted">
                      In planning — no public release yet
                    </span>
                  )}
                  {product.secondaryAction && (
                    <Link to={product.secondaryAction.to} className="btn-secondary !py-2.5 text-sm">
                      {product.secondaryAction.label}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
};
