import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export const PrivacyPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Privacy Policy — FREE & FreeTextToSpeech"
        description="Learn how the FREE website and FreeTextToSpeech handle privacy: Optional usage analytics, local-only voice generation, and clear disclosure for optional cloud casting."
        path="/privacy"
      />

      <section className="bg-radial-hero pt-16 pb-10">
        <div className="container-page max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-success/30 bg-accent-success/10 px-3 py-1 font-mono text-xs text-accent-success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy-first by design
          </div>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            Privacy policy.
          </h1>
          <p className="mt-3 text-base text-ink-secondary">
            Plain-English explanation of what this website and FreeTextToSpeech do—and do not—access.
          </p>
        </div>
      </section>

      <section className="container-page max-w-3xl pb-20">
        <div className="surface-panel prose-dark border-line-strong p-7 sm:p-10">
          <h2>1. This website & FreeTextToSpeech Web</h2>
          <p>
            This static website has no backend, no user accounts, no API keys, no external database, and no advertising
            trackers.
          </p>
          <ul>
            <li>
              <strong>On-device AI inference:</strong> In FreeTextToSpeech Web’s <strong>AI Voice</strong> mode, Kokoro-82M
              runs directly inside your browser via WebGPU or WebAssembly. Your scripts and generated WAV audio never
              leave your device.
            </li>
            <li>
              <strong>Instant Voice disclosure:</strong> In <strong>Instant Voice</strong> mode, speech uses your
              browser’s built-in <code>speechSynthesis</code> API. Some browsers or operating systems offer remote
              voices marked as non-local; the studio warns you when a selected voice may use an external vendor service.
            </li>
            <li>
              <strong>Local model cache & 7-day history:</strong> Cached model weights and voices are stored in your
              browser’s Cache Storage (removable at any time from the studio). Saving generated scripts/audio to
              IndexedDB history is opt-in, disabled in Private mode, and automatically purged after seven days.
            </li>
            <li>
              <strong>Optional consent-based GA4 analytics:</strong> Google Analytics 4 loads only after you choose Allow stats. It uses cookies and browser identifiers to measure visits and returning users. We report page views, device categories, voice modes, duration ranges and generation outcomes. We do not send your scripts or audio to Analytics. Clear site data in your browser to reset your choice.
            </li>
            <li>
              <strong>Public GitHub API requests:</strong> Pages showing live release downloads or repo metrics make
              standard read-only requests to <code>api.github.com</code> and cache responses briefly in{' '}
              <code>localStorage</code>.
            </li>
          </ul>

          <h2>2. FreeTextToSpeech desktop app — local narration</h2>
          <p>
            After the initial consented setup downloads speech tools and models, local voice generation runs directly
            on your Windows PC:
          </p>
          <ul>
            <li>Your scripts, projects, voice samples, cached audio segments, and exported files stay on your disk.</li>
            <li>No account or API key is required for local narration.</li>
            <li>
              Generation History entries expire automatically after seven days. Saved projects, voice samples, cached
              audio, and exported files remain on disk until you delete them.
            </li>
            <li>
              Authorized voice clones remain private and are never uploaded. Only clone voices you own or have explicit
              permission to use.
            </li>
          </ul>

          <h2>3. Optional cloud casting inside FreeTextToSpeech</h2>
          <p>
            If you explicitly choose optional <strong>ChatGPT</strong> mode (via local Codex CLI sign-in) or{' '}
            <strong>API key</strong> mode inside <strong>AI Voice Director</strong>, FreeTextToSpeech sends your brief,
            script, timing, installed preset descriptions, and any sampled video stills you choose to include.
          </p>
          <ul>
            <li>Full video files, audio recordings, and cloned voice profiles remain local.</li>
            <li>The API key mode requests <code>store: false</code> and keeps any entered key in memory only.</li>
            <li>
              You can turn on <strong>Disable GPT requests</strong> in Settings for strictly local-only casting.
            </li>
          </ul>

          <h2>4. Local Codex MCP bridge</h2>
          <p>
            The optional MCP connection works only with Codex on the same Windows PC. It does not connect to ChatGPT
            web or mobile, does not read other projects, and does not share authorized voice clones unless you enable
            that option in Settings.
          </p>
        </div>
      </section>
    </>
  );
};
