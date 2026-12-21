import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Download,
  FileAudio,
  Film,
  GitFork,
  Github,
  History,
  Lock,
  Mic2,
  Play,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  Wand2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { VoicePlayground } from '../components/VoicePlayground';
import { DemoVideoSection } from '../components/DemoVideoSection';
import { ModelRecommender } from '../components/ModelRecommender';
import { SavingsCalculator } from '../components/SavingsCalculator';
import { CommunityFeedbackSection } from '../components/TestimonialsSection';
import { FaqAccordion } from '../components/FaqAccordion';
import { AudioWaveformCanvas } from '../components/AudioWaveformCanvas';
import { Reveal } from '../components/Reveal';
import { assetUrl, SITE_CONFIG } from '../config/site';
import { EMOTION_PROFILES } from '../data/models';
import { FAQ_ITEMS } from '../data/faq';
import { useGitHubData } from '../context/GitHubContext';
import { trackEvent } from '../utils/analytics';

const HOME_FAQS = FAQ_ITEMS.filter((f) =>
  ['is-free', 'api-key', 'offline', 'gpu-needed', 'how-emotions-work', 'unsigned-warning'].includes(f.id)
);

export const HomePage: React.FC = () => {
  const { repo, totalReleaseDownloads, latestRelease } = useGitHubData();

  const structuredData = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'FREE',
        url: `${SITE_CONFIG.siteUrl}/`,
        description: SITE_CONFIG.tagline,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'FreeTextToSpeech',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Windows 11 x64',
        softwareVersion: latestRelease.tag_name.replace(/^v/, ''),
        license: 'https://opensource.org/licenses/MIT',
        downloadUrl: SITE_CONFIG.voxstudio.fallbackInstallerUrl,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        author: {
          '@type': 'Person',
          name: 'Free',
          url: SITE_CONFIG.githubProfile,
        },
      },
    ],
    [latestRelease.tag_name]
  );

  return (
    <>
      <SeoHead
        title="FREE — FreeTextToSpeech | Free, Open-Source Local AI Voice Studio for Windows"
        description="Generate AI voice-overs, direct individual lines and create expressive dialogue locally on your Windows PC. Free, open source (MIT), no subscription or API key required."
        path="/"
        structuredData={structuredData}
      />

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden bg-radial-hero pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="subtle-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_35%,transparent_100%)]" aria-hidden="true" />

        <div className="container-page relative">
          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <Link
                to="/releases"
                className="inline-flex items-center gap-2 rounded-full border border-accent-purple/35 bg-bg-elevated/85 px-4 py-1.5 font-mono text-xs text-ink-primary transition-colors hover:border-accent-cyan/50"
              >
                <span className="h-2 w-2 rounded-full bg-accent-success" />
                FreeTextToSpeech 1.4 is here
                <ArrowRight className="h-3.5 w-3.5 text-accent-violet" />
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 1, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 font-display text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-ink-primary sm:text-6xl lg:text-[68px]"
            >
              Your voice studio.
              <br />
              Your computer.
              <br />
              <span className="text-accent-violet">Your control.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 1, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg"
            >
              Generate AI voice-overs, direct individual lines and create expressive dialogue directly on your Windows
              PC. No subscription or API key required for local narration.
            </motion.p>

            {/* Primary & Secondary CTAs (online studio prioritized on mobile) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <Link to="/studio" className="btn-primary !px-6 !py-3.5 text-[15px]">
                <Sparkles className="h-4 w-4" />
                Generate Voice Online — Free
              </Link>
              <Link
                to="/download"
                onClick={() => trackEvent('desktop_download_clicked', { source_location: 'home_hero' })}
                className="btn-secondary !px-6 !py-3.5 text-[15px]"
              >
                <Download className="h-4 w-4" />
                Download for Windows
              </Link>
              <a href="#demo-video" className="btn-ghost !px-4 !py-3 text-[14px]">
                <Play className="h-4 w-4 fill-current" />
                Watch the demo
              </a>
              <a
                href={SITE_CONFIG.voxstudio.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('github_clicked', { source_location: 'home_hero' })}
                className="btn-ghost !px-4 !py-3 text-[14px]"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
            </motion.div>

            {/* Supporting Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs text-ink-secondary"
            >
              <span>Free and open source</span>
              <span className="hidden text-line-strong sm:inline">•</span>
              <span>Local voice generation</span>
              <span className="hidden text-line-strong sm:inline">•</span>
              <span>28 starter voices</span>
              <span className="hidden text-line-strong sm:inline">•</span>
              <span>18 emotion profiles</span>
            </motion.div>
          </div>

          {/* Genuine Product Screenshot + Subtle Waveform Accent */}
          <motion.div
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-14 max-w-6xl"
          >
            <div className="relative rounded-[22px] border border-line-strong bg-bg-secondary p-2 shadow-[0_32px_90px_-30px_rgba(131,87,255,0.42)] sm:p-3">
              {/* Subtle Window Chrome */}
              <div className="flex items-center justify-between px-3 pb-2 pt-1">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  FreeTextToSpeech 1.4.1 — The Empty Chair (Windows 11 x64)
                </span>
                <span className="rounded-full bg-accent-success/15 px-2.5 py-0.5 font-mono text-[10px] text-accent-success">
                  Local Engine
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-line-subtle bg-[#0B0C14]">
                <img
                  src={assetUrl('media/images/studio.png')}
                  alt="FreeTextToSpeech desktop interface showing The Empty Chair two-speaker dialogue with Bella set to Crying, Michael set to Arrogant, 18 emotion controls, and individual WAV/MP3 export buttons"
                  className="block h-auto w-full"
                  loading="eager"
                  fetchPriority="high"
                  width="1440"
                  height="900"
                />
              </div>

              {/* Subtle decorative waveform bar */}
              <div className="mt-2.5 flex items-center gap-4 rounded-xl border border-line-subtle bg-bg-primary/70 px-4 py-2">
                <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:inline">
                  Audio Preview
                </span>
                <AudioWaveformCanvas analyser={null} isPlaying={false} height={32} barCount={72} />
                <a
                  href="#voice-playground"
                  className="shrink-0 font-mono text-[11px] text-accent-cyan hover:underline"
                >
                  Hear real samples ↓
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================== INTERACTIVE VOICE PLAYGROUND ==================== */}
      <section id="voice-playground" className="container-page py-20 lg:py-24">
        <Reveal>
          <div className="mb-10 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">Listen before you download</span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
                Hear what local voices sound like.
              </h2>
              <p className="mt-3 text-base text-ink-secondary">
                Explore the two-speaker dialogue demo from the FreeTextToSpeech release, audition 8 starter voices, or compare
                10 emotion profiles on the same sentence. All clips are pre-generated directly with FreeTextToSpeech.
              </p>
            </div>
            <Link to="/samples" className="btn-secondary shrink-0 !py-2.5 text-xs">
              Browse all 28 voices
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <VoicePlayground compact />
        </Reveal>
      </section>

      {/* ==================== EDITORIAL FEATURE SHOWCASE (11 FEATURES) ==================== */}
      <section className="container-page py-20 lg:py-24">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Built for real creative work</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
              Everything you need to direct narration locally.
            </h2>
            <p className="mt-4 text-base text-ink-secondary">
              Designed for YouTubers, video editors, students, filmmakers, podcasters, audiobook creators, and local AI
              enthusiasts.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 space-y-20 lg:space-y-28">
          {/* Editorial Row 1: Local AI Voice Generation + 28 Voices */}
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-lg bg-accent-purple/12 px-3 py-1 font-mono text-xs text-accent-violet">
                  <Cpu className="h-3.5 w-3.5" />
                  01 · Local AI Voice Generation
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                  Runs on your PC. Keeps your scripts private.
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">
                  Once the required speech tools and starter model finish downloading on first launch, speech generation
                  runs completely offline on your Windows machine. There are no character quotas, no cloud queues, and
                  no API key needed for local narration.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-line-subtle bg-bg-secondary p-4">
                    <div className="font-display text-2xl font-bold text-ink-primary">28</div>
                    <div className="mt-0.5 text-xs text-ink-secondary">English starter voices (US & UK)</div>
                  </div>
                  <div className="rounded-xl border border-line-subtle bg-bg-secondary p-4">
                    <div className="font-display text-2xl font-bold text-accent-cyan">-16 LUFS</div>
                    <div className="mt-0.5 text-xs text-ink-secondary">Broadcast loudness normalization</div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-line-strong bg-bg-secondary p-2 shadow-card">
                  <img
                    src={assetUrl('media/images/studio-home-models.png')}
                    alt="FreeTextToSpeech Home screen showing local engine ready status and model recommendations for the user's PC"
                    loading="lazy"
                    className="w-full rounded-xl"
                  />
                </div>
              </div>
            </div>
          </Reveal>

          {/* Editorial Row 2: Automatic Emotion Adjustment (18 profiles) */}
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <div className="surface-panel border-line-strong p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-accent-cyan">
                      18 Emotion Delivery Profiles
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">Per paragraph</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {EMOTION_PROFILES.map((emo) => (
                      <span
                        key={emo.id}
                        title={emo.note}
                        className="rounded-xl border border-line-subtle bg-bg-primary/70 px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:border-accent-purple/60 hover:text-accent-violet"
                      >
                        {emo.label}
                      </span>
                    ))}
                  </div>
                  <p className="mt-5 rounded-xl border border-line-subtle bg-bg-primary/40 p-3.5 text-xs leading-relaxed text-ink-secondary">
                    Realism depends on the selected voice and installed engine. For expressive Kokoro lines (sad, angry,
                    crying, arrogant, fearful, whispering), FreeTextToSpeech can use an installed Chatterbox Turbo model with a
                    synthetic preset reference. Choosing Crying does not guarantee audible sobs.
                  </p>
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:col-span-5">
                <div className="inline-flex items-center gap-2 rounded-lg bg-accent-cyan/12 px-3 py-1 font-mono text-xs text-accent-cyan">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  02 · Automatic Emotion Adjustment
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                  Pick the mood. FreeTextToSpeech handles the controls.
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">
                  Assign one of 18 delivery profiles beside any paragraph number. FreeTextToSpeech automatically adapts pacing,
                  tone processing, and compatible engine settings—without overwriting the rest of your project.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Editorial Row 3: Paragraph-level editing, Multi-speaker, WAV/MP3 export */}
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 rounded-lg bg-accent-purple/12 px-3 py-1 font-mono text-xs text-accent-violet">
                  <FileAudio className="h-3.5 w-3.5" />
                  03 · Paragraph-Level Editing
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                  Fix one line without re-recording the whole script.
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">
                  Every generated segment is cached locally. Change Michael from Arrogant to Calm, click Play on just
                  that line, and export individual paragraphs or the entire merged narration as WAV or MP3.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 text-xs text-ink-secondary">
                  <span className="chip">Multiple speakers</span>
                  <span className="chip">Per-line WAV / MP3</span>
                  <span className="chip">Click-free crossfades</span>
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-2xl border border-line-strong bg-bg-secondary p-2 shadow-card">
                  <img
                    src={assetUrl('media/images/studio-paragraph-play.png')}
                    alt="FreeTextToSpeech playing and exporting an individual paragraph while keeping other paragraphs unchanged"
                    loading="lazy"
                    className="w-full rounded-xl"
                  />
                </div>
              </div>
            </div>
          </Reveal>

          {/* Compact Structured Bento for Remaining Verified Features */}
          <Reveal>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Users,
                  tag: 'Dialogue',
                  title: 'Multiple Speakers',
                  desc: 'Put each line in its own paragraph and assign distinct American or British voices with independent emotion profiles.',
                },
                {
                  icon: Mic2,
                  tag: 'Authorized Cloning',
                  title: 'Voice Cloning',
                  desc: 'Use optional Chatterbox or Qwen3 Base engines to clone a 6–20s recording. Requires explicit confirmation of voice permission.',
                },
                {
                  icon: Film,
                  tag: 'AI Voice Director',
                  title: 'Video Narration',
                  desc: 'Match a voice locally, support optional [seconds] timecodes, and export narrated MP4 videos with optional soundtrack mixing.',
                },
                {
                  icon: Wand2,
                  tag: 'Zero Manual CLI',
                  title: 'Automatic Setup',
                  desc: 'Guided first-launch wizard inspects your PC, recommends compatible models, and installs tools after your consent.',
                },
                {
                  icon: Sparkles,
                  tag: 'Optional Cloud Casting',
                  title: 'ChatGPT & Local MCP',
                  desc: 'Local narration needs no account. Optional ChatGPT casting uses Codex CLI; separate API mode uses billing. Local MCP runs on this PC only.',
                },
                {
                  icon: History,
                  tag: 'Privacy Hygiene',
                  title: '7-Day Generation History',
                  desc: 'History entries expire automatically after seven days while your saved projects, voice samples, cached audio, and exports remain on disk.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="flex flex-col rounded-2xl border border-line-subtle bg-bg-secondary/85 p-6 transition-colors hover:border-line-strong"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-purple/14 text-accent-violet">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                        {feat.tag}
                      </span>
                    </div>
                    <h4 className="mt-4 font-display text-lg font-semibold text-ink-primary">{feat.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== DEMONSTRATION VIDEO ==================== */}
      <DemoVideoSection />

      {/* ==================== MODEL COMPARISON ==================== */}
      <section className="container-page py-20 lg:py-24">
        <Reveal>
          <div className="mb-10 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">Modular local engines</span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
                Pick the engine that fits your PC.
              </h2>
              <p className="mt-3 text-base text-ink-secondary">
                Start light with Kokoro-82M, then install optional Chatterbox or Qwen3-TTS engines on demand inside
                Model Manager.
              </p>
            </div>
            <Link to="/models" className="btn-ghost text-sm text-accent-cyan">
              Full model breakdown →
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <ModelRecommender />
        </Reveal>
      </section>

      {/* ==================== COST & PRIVACY ==================== */}
      <section className="container-page py-20 lg:py-24">
        <Reveal>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="eyebrow">
              <Lock className="h-3.5 w-3.5" />
              Cost & Privacy
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
              Create on your own terms.
            </h2>
            <p className="mt-4 text-base text-ink-secondary">
              Compare running local narration in FreeTextToSpeech with recurring cloud voice subscriptions—and estimate what
              monthly fees add up to over time.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <SavingsCalculator />
        </Reveal>
      </section>

      {/* ==================== BUILT IN THE OPEN ==================== */}
      <section className="container-page py-20 lg:py-24">
        <Reveal>
          <div className="surface-panel border-line-strong p-8 sm:p-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <span className="eyebrow">MIT License · Open Source</span>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
                  Built in the open.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  FreeTextToSpeech is independently developed under the MIT license. Inspect the code, verify release
                  checksums, report bugs, or contribute improvements on GitHub. Only genuine public GitHub metrics are
                  shown—never inflated numbers or fake active-user counts.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={SITE_CONFIG.voxstudio.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary !py-2.5 text-sm"
                  >
                    <Star className="h-4 w-4" />
                    Star on GitHub
                  </a>
                  <Link to="/open-source" className="btn-secondary !py-2.5 text-sm">
                    Explore open source
                  </Link>
                  <a
                    href={SITE_CONFIG.voxstudio.newIssueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost !py-2.5 text-sm"
                  >
                    Report an issue
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                <div className="rounded-2xl border border-line-subtle bg-bg-primary/65 p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                    <Star className="h-3.5 w-3.5 text-accent-violet" />
                    Latest Version
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-ink-primary">
                    {latestRelease.tag_name.replace(/^v/, '')}
                  </div>
                </div>
                {repo && (
                  <div className="rounded-2xl border border-line-subtle bg-bg-primary/65 p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                      <Star className="h-3.5 w-3.5 text-accent-cyan" />
                      GitHub Stars
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-ink-primary">
                      {repo.stargazers_count}
                    </div>
                  </div>
                )}
                {repo && (
                  <div className="rounded-2xl border border-line-subtle bg-bg-primary/65 p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                      <GitFork className="h-3.5 w-3.5 text-accent-violet" />
                      Forks
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-ink-primary">{repo.forks_count}</div>
                  </div>
                )}
                {totalReleaseDownloads !== null && totalReleaseDownloads > 0 && (
                  <div className="rounded-2xl border border-line-subtle bg-bg-primary/65 p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                      <Download className="h-3.5 w-3.5 text-accent-success" />
                      Release Assets DL
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-ink-primary">
                      {totalReleaseDownloads}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ==================== COMMUNITY ==================== */}
      <CommunityFeedbackSection />

      {/* ==================== FAQ PREVIEW ==================== */}
      <section className="container-page py-20">
        <Reveal>
          <div className="mx-auto mb-10 flex max-w-4xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow">Answers</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
                Frequently asked questions.
              </h2>
            </div>
            <Link to="/faq" className="text-sm font-medium text-accent-cyan hover:underline">
              View all 18 FAQs →
            </Link>
          </div>
          <div className="mx-auto max-w-4xl">
            <FaqAccordion items={HOME_FAQS} showCategories={false} />
          </div>
        </Reveal>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="container-page pt-8 pb-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-accent-purple/35 bg-gradient-to-br from-accent-purple/18 via-bg-secondary to-accent-cyan/10 p-10 text-center sm:p-16">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-5xl">
              Ready to create your next voice-over locally?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-ink-secondary">
              Free, open source, and built for Windows 11 x64. Download FreeTextToSpeech 1.4.1 and keep full control of your
              scripts and audio.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/studio" className="btn-primary !px-7 !py-3.5 text-sm sm:text-base">
                <Sparkles className="h-4 w-4" />
                Generate Voice Online — Free
              </Link>
              <Link to="/download" className="btn-secondary !px-7 !py-3.5 text-sm sm:text-base">
                <Download className="h-4 w-4" />
                Download for Windows
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
};
