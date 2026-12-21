import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { Reveal } from '../components/Reveal';
import { assetUrl } from '../config/site';
import { GUIDE_ARTICLES } from '../data/articles';

const SETUP_STEPS = [
  { num: 1, title: 'Download FreeTextToSpeech', text: 'Grab the Windows Installer (recommended) or Portable edition from the Download page and verify its SHA-256 checksum.' },
  { num: 2, title: 'Open the first-launch setup wizard', text: 'Launch FreeTextToSpeech. Packaged Windows builds need zero manual Python, Node, or FFmpeg installation.' },
  { num: 3, title: 'Review detected hardware', text: 'Check the displayed processor, graphics card (NVIDIA or CPU), memory, and available disk space.' },
  { num: 4, title: 'Click Install speech tools and Kokoro', text: 'Consent to downloading uv, Python, FFmpeg, language data, audio libraries, and the Kokoro-82M starter model.' },
  { num: 5, title: 'Wait for the automatic setup to complete', text: 'Keep FreeTextToSpeech open and connected while it prepares the private environment and verifies all 28 English voices.' },
  { num: 6, title: 'Open the studio', text: 'Once ready, select Open studio to enter the Home screen with the model guide and starter example.' },
  { num: 7, title: 'Create a script or try the example', text: 'Click New Narration Script to paste your own text, or Try the script to load "The Empty Chair" dialogue.' },
  { num: 8, title: 'Choose a voice and emotion', text: 'Pick a speaker and one of 18 emotion profiles beside each paragraph number. Blank lines separate paragraphs.' },
  { num: 9, title: 'Play an individual paragraph', text: 'Click Play beside a single line to audition it, pause, resume, or regenerate without rendering the entire script.' },
  { num: 10, title: 'Generate the complete narration', text: 'When every line sounds right, click Generate Voice to merge cached segments with click-free crossfades and -16 LUFS normalization.' },
  { num: 11, title: 'Export WAV or MP3', text: 'Download individual lines with the WAV/MP3 buttons on each paragraph, or export the full track from the bottom bar.' },
  { num: 12, title: 'Install optional expressive models when needed', text: 'Open Model Manager to install Chatterbox Turbo, Chatterbox Expressive, or Qwen3-TTS engines on demand.' },
];

const TROUBLESHOOTING = [
  {
    issue: 'Slow first launch',
    fix: 'Initial setup downloads Python libraries, FFmpeg, and voice weights. The first library check and first model switch can take several minutes—keep the app open until Local Engine Ready turns green.',
  },
  {
    issue: 'Interrupted model downloads',
    fix: 'Verify your internet connection and available disk space, then click Retry inside the setup screen or Model Manager.',
  },
  {
    issue: 'Insufficient storage',
    fix: 'Allow ~6 GB of free space for CPU setup or ~12 GB for NVIDIA setup (temporary and installed files combined). Optional Chatterbox and Qwen3 families need additional GB.',
  },
  {
    issue: 'Limited VRAM',
    fix: 'Keep Low VRAM mode enabled in the top bar and close heavy GPU applications (games, extra browser tabs) before running Chatterbox Expressive or Qwen3-TTS 1.7B VoiceDesign.',
  },
  {
    issue: 'Missing optional models',
    fix: 'Kokoro-82M installs during first launch. Chatterbox Turbo, Expressive, and Qwen3 models are optional—install them via Model Manager.',
  },
  {
    issue: 'Audio playback issues',
    fix: 'Wait for the paragraph status to finish generating, check your Windows output device and the bottom volume slider, or export WAV/MP3 to test in another player.',
  },
  {
    issue: 'Offline operation',
    fix: 'Internet is only needed during initial setup and when installing optional models. Once installed, local narration runs offline.',
  },
  {
    issue: 'Windows unsigned application warnings',
    fix: 'Independent open-source releases do not currently carry a paid signing certificate. Confirm your file matches the published Windows-SHA256.txt checksum on the official GitHub release page before deciding to run it. Do not disable your antivirus or security protections.',
  },
];

export const HowToUsePage: React.FC = () => {
  const [selectedArticleSlug, setSelectedArticleSlug] = useState(GUIDE_ARTICLES[0].slug);
  const activeArticle = GUIDE_ARTICLES.find((a) => a.slug === selectedArticleSlug) ?? GUIDE_ARTICLES[0];

  return (
    <>
      <SeoHead
        title="How to Use FreeTextToSpeech — Step-by-Step Setup & Tutorials"
        description="Learn how to install FreeTextToSpeech on Windows, generate AI voice-overs offline, direct multi-speaker dialogue, export WAV/MP3, and troubleshoot common setup questions."
        path="/how-to-use"
      />

      <section className="bg-radial-hero pt-16 pb-12">
        <div className="container-page max-w-4xl text-center">
          <span className="eyebrow">Beginner Guide</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            How to use FreeTextToSpeech.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            From your first Windows download to exporting finished multi-speaker narration—every step with real
            screenshots from FreeTextToSpeech 1.4.
          </p>
        </div>
      </section>

      {/* Real Setup Screenshot Gallery */}
      <section className="container-page py-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { src: 'media/images/setup-hardware.png', caption: 'Step 3–4 · Review detected PC specs & install' },
            { src: 'media/images/setup-tools.png', caption: 'Step 5 · Automatic media tools download' },
            { src: 'media/images/setup-ready.png', caption: 'Step 6 · Studio Home ready for your first script' },
          ].map((shot) => (
            <figure key={shot.src} className="overflow-hidden rounded-2xl border border-line-subtle bg-bg-secondary p-2">
              <img
                src={assetUrl(shot.src)}
                alt={shot.caption}
                loading="lazy"
                className="aspect-video w-full rounded-xl object-cover"
              />
              <figcaption className="px-2 py-2.5 font-mono text-[11px] text-ink-secondary">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 12 Steps */}
      <section className="container-page py-12">
        <Reveal>
          <h2 className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">12-step walkthrough</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SETUP_STEPS.map((step) => (
              <div key={step.num} className="surface-panel p-5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent-purple/20 font-mono text-xs font-bold text-accent-violet">
                    {step.num.toString().padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-base font-semibold text-ink-primary">{step.title}</h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{step.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Troubleshooting */}
      <section className="container-page py-12">
        <Reveal>
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-accent-cyan" />
            <h2 className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">Troubleshooting</h2>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {TROUBLESHOOTING.map((t) => (
              <div key={t.issue} className="rounded-2xl border border-line-subtle bg-bg-secondary/85 p-5">
                <h3 className="flex items-center gap-2 font-display text-base font-semibold text-ink-primary">
                  <CheckCircle2 className="h-4 w-4 text-accent-violet" />
                  {t.issue}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{t.fix}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 3 In-depth Tutorial Articles */}
      <section id="tutorials" className="container-page py-16">
        <Reveal>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-accent-cyan" />
            <span className="eyebrow">Tutorials & Guides</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink-primary">Deep-dive articles</h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              {GUIDE_ARTICLES.map((art) => {
                const active = art.slug === selectedArticleSlug;
                return (
                  <button
                    key={art.slug}
                    type="button"
                    onClick={() => setSelectedArticleSlug(art.slug)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-accent-purple/70 bg-accent-purple/12'
                        : 'border-line-subtle bg-bg-secondary hover:border-line-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      <span>{art.category}</span>
                      <span>{art.readingTime}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-ink-primary">{art.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{art.excerpt}</p>
                  </button>
                );
              })}
            </div>

            <article className="surface-panel border-line-strong p-6 sm:p-8 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-muted">
                <span className="text-accent-cyan">{activeArticle.category}</span>
                <span>•</span>
                <span>{activeArticle.readingTime}</span>
                <span>•</span>
                <span>{activeArticle.published}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                {activeArticle.title}
              </h3>
              <div className="prose-dark mt-6">
                {activeArticle.sections.map((sec) => (
                  <div key={sec.heading}>
                    <h2>{sec.heading}</h2>
                    {sec.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                    {sec.list && (
                      <ul>
                        {sec.list.map((li) => (
                          <li key={li}>{li}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-line-subtle pt-5">
                <Link to="/download" className="btn-primary !py-2.5 text-sm">
                  Download FreeTextToSpeech 1.4.1
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>
        </Reveal>
      </section>
    </>
  );
};
