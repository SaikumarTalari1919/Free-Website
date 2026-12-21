import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Film,
  Mic2,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FreeTextToSpeechMark } from '../components/BrandMark';
import { Reveal } from '../components/Reveal';
import { assetUrl, SITE_CONFIG } from '../config/site';
import { EMOTION_PROFILES } from '../data/models';

export const FreeTextToSpeechPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="FreeTextToSpeech — Local AI Voice Studio for Windows 11"
        description="Explore FreeTextToSpeech 1.4.1: free open-source text-to-speech software for Windows with 28 starter voices, 18 emotions, paragraph editing, video narration, and authorized voice cloning."
        path="/freetexttospeech"
      />

      <section className="relative overflow-hidden bg-radial-hero pt-16 pb-16">
        <div className="container-page">
          <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <FreeTextToSpeechMark className="h-11 w-11" />
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-accent-cyan">
                    Flagship Product · v1.4.1
                  </span>
                  <div className="text-xs text-ink-muted">Windows 11 x64 · MIT License</div>
                </div>
              </div>
              <h1 className="mt-5 font-display text-[clamp(1.65rem,8vw,3.4rem)] font-bold tracking-tight text-ink-primary lg:text-[clamp(2rem,4.5vw,3.4rem)]">
                FreeTextToSpeech
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-ink-secondary">
                Edit voice-overs one paragraph at a time on Windows. Assign two or more speakers, adjust delivery per
                line, mix narration into MP4 videos, and export WAV or MP3 locally—no account or API key required for
                local narration.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/download" className="btn-primary">
                  <Download className="h-4 w-4" />
                  Download for Windows
                </Link>
                <Link to="/samples" className="btn-secondary">
                  <Play className="h-4 w-4 fill-current" />
                  Listen to samples
                </Link>
                <Link to="/how-to-use" className="btn-ghost">
                  How to use →
                </Link>
              </div>
            </div>

            <div className="surface-panel w-full max-w-sm border-line-strong p-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">At a glance</div>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ['Version', '1.4.1'],
                  ['Platform', 'Windows 11 x64'],
                  ['Starter voices', '28 English (US & UK)'],
                  ['Emotion profiles', '18 per-paragraph tones'],
                  ['Export formats', 'WAV & MP3 (-16 LUFS)'],
                  ['License', 'MIT (open source)'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between border-b border-line-subtle pb-2 last:border-0 last:pb-0">
                    <dt className="text-ink-secondary">{k}</dt>
                    <dd className="font-mono text-xs font-medium text-ink-primary">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-12 overflow-hidden rounded-2xl border border-line-strong bg-bg-secondary p-2 shadow-card">
            <img
              src={assetUrl('media/images/studio.png')}
              alt="FreeTextToSpeech editor showing paragraph controls, emotion selection, and waveform bar"
              className="w-full rounded-xl"
            />
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <Reveal>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: SlidersHorizontal,
                title: 'Paragraph-level control',
                body: 'Play, pause, resume, regenerate, or download a single paragraph without touching the rest of your script.',
              },
              {
                icon: Mic2,
                title: 'Authorized voice cloning',
                body: 'Download Chatterbox Turbo, Chatterbox Expressive, or Qwen3-TTS 0.6B Base on demand to match voices you have explicit permission to use.',
              },
              {
                icon: Film,
                title: 'AI Voice Director & MP4 export',
                body: 'Combine narration with MP4, MOV, MKV, WebM, or AVI videos locally. Supports optional [seconds] scene timecodes and soundtrack mixing at 15% volume.',
              },
              {
                icon: Sparkles,
                title: 'Optional ChatGPT via Codex',
                body: 'Local match works offline. Optionally cast voices using your existing Codex CLI session (consumes Codex allowance) or a separate billed API key mode.',
              },
              {
                icon: Terminal,
                title: 'Local Codex MCP bridge',
                body: 'Six local tools allow Codex on the same Windows PC to list eligible voices, inspect a video, synthesize narration, check progress, export MP4, or cancel speech. Does not connect to ChatGPT web or mobile.',
              },
              {
                icon: ShieldCheck,
                title: 'Private local data layout',
                body: 'Projects, cached segments, cloned voices, and exports stay in your local data folder. History entries expire after seven days automatically.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="surface-panel p-6">
                  <Icon className="h-5 w-5 text-accent-cyan" />
                  <h2 className="mt-4 font-display text-lg font-semibold text-ink-primary">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.body}</p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      <section className="container-page py-12">
        <Reveal>
          <div className="surface-panel border-line-strong p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-ink-primary">All 18 supported emotion profiles</h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
              Each profile adjusts compatible tone controls automatically. Expressive results vary by voice and
              installed engine; choosing Crying does not guarantee audible sobs.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EMOTION_PROFILES.map((emo) => (
                <div key={emo.id} className="rounded-xl border border-line-subtle bg-bg-primary/60 p-3.5">
                  <div className="flex items-center gap-2 font-display text-sm font-semibold text-ink-primary">
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent-violet" />
                    {emo.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{emo.note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="container-page py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line-strong bg-bg-elevated/70 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink-primary">Ready to try FreeTextToSpeech?</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Check your PC fit in the model recommender or go straight to the Windows download page.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/models" className="btn-secondary">
              Compare models
            </Link>
            <Link to="/download" className="btn-primary">
              Download v1.4.1
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <p className="mt-4 text-xs text-ink-muted">
          Source repository:{' '}
          <a href={SITE_CONFIG.voxstudio.repoUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-primary">
            {SITE_CONFIG.voxstudio.repoUrl}
          </a>
        </p>
      </section>
    </>
  );
};
