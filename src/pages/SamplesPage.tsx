import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { VoicePlayground } from '../components/VoicePlayground';
import { ALL_KOKORO_VOICES } from '../data/voices';

export const SamplesPage: React.FC = () => {
  const [accentFilter, setAccentFilter] = useState<'All' | 'American' | 'British'>('All');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Female' | 'Male'>('All');

  const filteredVoices = useMemo(
    () =>
      ALL_KOKORO_VOICES.filter((v) => {
        if (accentFilter !== 'All' && v.accent !== accentFilter) return false;
        if (genderFilter !== 'All' && v.gender !== genderFilter) return false;
        return true;
      }),
    [accentFilter, genderFilter]
  );

  return (
    <>
      <SeoHead
        title="Voice Samples — Hear FreeTextToSpeech's Local AI Voices"
        description="Listen to pre-generated FreeTextToSpeech audio samples: The Empty Chair two-speaker dialogue, 8 Kokoro-82M starter voices, and 10 emotion comparison clips."
        path="/samples"
      />

      <section className="bg-radial-hero pt-16 pb-10">
        <div className="container-page">
          <div className="max-w-3xl">
            <span className="eyebrow">Voice Showcase</span>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
              Voice samples & emotions.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary">
              Every clip below is a real pre-generated sample created with FreeTextToSpeech on Windows. No fake live synthesis,
              no studio post-production tricks—just honest audio you can play and download.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <VoicePlayground />
      </section>

      <section className="container-page py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Kokoro-82M Library</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink-primary">
              All 28 included English starter voices
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              All 28 preset voices are installed automatically during first-launch setup. Audio demos above include 8
              featured voices.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', 'American', 'British'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAccentFilter(a)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  accentFilter === a
                    ? 'border-accent-purple bg-accent-purple/20 text-ink-primary'
                    : 'border-line-subtle bg-bg-secondary text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {a}
              </button>
            ))}
            {(['All', 'Female', 'Male'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  genderFilter === g
                    ? 'border-accent-cyan/70 bg-accent-cyan/15 text-accent-cyan'
                    : 'border-line-subtle bg-bg-secondary text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredVoices.map((v) => (
            <div key={v.id} className="rounded-2xl border border-line-subtle bg-bg-secondary/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-ink-primary">{v.name}</h3>
                <span className="font-mono text-[10px] text-ink-muted">{v.id}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="rounded border border-line-subtle px-2 py-0.5 text-ink-secondary">{v.accent}</span>
                <span className="rounded border border-line-subtle px-2 py-0.5 text-ink-secondary">{v.gender}</span>
                <span className="rounded border border-line-subtle px-2 py-0.5 text-accent-violet">{v.category}</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">{v.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link to="/download" className="btn-primary">
            <Download className="h-4 w-4" />
            Download FreeTextToSpeech to try all 28 voices
          </Link>
        </div>
      </section>
    </>
  );
};
