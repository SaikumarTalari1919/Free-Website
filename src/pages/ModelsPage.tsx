import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Info } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ModelRecommender } from '../components/ModelRecommender';
import { MODELS } from '../data/models';

export const ModelsPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Model Comparison — Choose a Local TTS Model for FreeTextToSpeech"
        description="Compare Kokoro-82M, Chatterbox Turbo, Chatterbox Expressive, Qwen3-TTS 0.6B CustomVoice, Base, and 1.7B VoiceDesign by size, VRAM, licensing, and use case."
        path="/models"
      />

      <section className="bg-radial-hero pt-16 pb-10">
        <div className="container-page">
          <div className="max-w-3xl">
            <span className="eyebrow">Speech Engines</span>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
              Which model should I use?
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary">
              FreeTextToSpeech starts with lightweight Kokoro-82M (~0.36 GB weights) and lets you add optional Chatterbox or
              Qwen3-TTS engines on demand in Model Manager.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <ModelRecommender />
      </section>

      <section className="container-page py-8">
        <h2 className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">Detailed model cards</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODELS.map((m) => (
            <div key={m.id} className="surface-panel flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                  <span>{m.family}</span>
                  <span>{m.weightLabel} weights</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-ink-primary">{m.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{m.summary}</p>
                <p className="mt-3 rounded-xl border border-line-subtle bg-bg-primary/60 p-3 text-xs leading-relaxed text-ink-muted">
                  <strong className="text-ink-secondary">Runtime note:</strong> {m.runtimeNote}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-line-subtle pt-4 text-xs">
                <span className="font-mono text-ink-muted">License: {m.license}</span>
                <a
                  href={m.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-accent-cyan hover:underline"
                >
                  Model card
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line-subtle bg-bg-secondary/70 p-5 text-xs leading-relaxed text-ink-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
          <p>
            <strong className="text-ink-primary">Note on Chatterbox Nano:</strong> In FreeTextToSpeech 1.4.1, new Chatterbox
            Nano installations are unavailable because the packaged Chatterbox version lacks Nano support.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/download" className="btn-primary">
            Download FreeTextToSpeech 1.4.1
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/samples" className="btn-secondary">
            Hear Kokoro-82M samples
          </Link>
        </div>
      </section>
    </>
  );
};
