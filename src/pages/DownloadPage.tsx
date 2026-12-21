import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FileCheck2,
  HardDrive,
  Package,
  Wifi,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { CopyButton } from '../components/CopyButton';
import { FreeTextToSpeechMark } from '../components/BrandMark';
import { SITE_CONFIG } from '../config/site';
import { useGitHubData } from '../context/GitHubContext';
import { findReleaseAsset, formatFileSizeMb, formatReleaseDate } from '../services/github';
import { trackEvent } from '../utils/analytics';

export const DownloadPage: React.FC = () => {
  const { latestRelease, isLive } = useGitHubData();

  const setupAsset = findReleaseAsset(latestRelease, (n) => n.includes('setup') && n.endsWith('.exe'));
  const portableAsset = findReleaseAsset(latestRelease, (n) => n.includes('portable') && n.endsWith('.exe'));
  const checksumAsset = findReleaseAsset(latestRelease, (n) => n.includes('sha256'));

  const installerUrl = setupAsset?.browser_download_url ?? SITE_CONFIG.voxstudio.fallbackInstallerUrl;
  const installerSize = setupAsset ? formatFileSizeMb(setupAsset.size) : 'Approximately 84 MB';
  const portableUrl = portableAsset?.browser_download_url ?? SITE_CONFIG.voxstudio.fallbackPortableUrl;
  const portableSize = portableAsset ? formatFileSizeMb(portableAsset.size) : 'Approximately 84 MB';
  const checksumUrl = checksumAsset?.browser_download_url ?? SITE_CONFIG.voxstudio.fallbackChecksumsUrl;
  const versionLabel = latestRelease.tag_name.replace(/^v/, '');
  const publishedDate = formatReleaseDate(latestRelease.published_at);

  const verifySetupCmd = `Get-FileHash ".\\FreeTextToSpeech-${versionLabel}-x64-Setup.exe" -Algorithm SHA256`;

  return (
    <>
      <SeoHead
        title="Download FreeTextToSpeech 1.4.1 for Windows 11 x64"
        description="Download the official free and open-source FreeTextToSpeech Windows Installer or Portable edition with verified SHA-256 checksums."
        path="/download"
      />

      <section className="relative bg-radial-hero pt-16 pb-20">
        <div className="container-page max-w-5xl">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center">
              <FreeTextToSpeechMark className="h-14 w-14" />
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
              Start creating with FreeTextToSpeech.
            </h1>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-ink-secondary">
              <span className="chip text-ink-primary">FreeTextToSpeech {versionLabel}</span>
              <span className="chip">Windows 11</span>
              <span className="chip">64-bit</span>
              <span className="chip text-accent-success">Free and open source</span>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              {isLive
                ? `Verified live from GitHub Releases${publishedDate ? ` · Published ${publishedDate}` : ''}`
                : 'Showing verified v1.4.1 release links'}
            </p>
          </div>

          {/* Mac & Mobile Web Studio Priority Notice */}
          <div className="mx-auto mt-8 flex max-w-3xl flex-col items-start justify-between gap-3 rounded-2xl border border-accent-cyan/30 bg-accent-cyan/10 p-4 text-xs sm:flex-row sm:items-center sm:text-sm">
            <p className="text-ink-primary">
              On <strong className="text-accent-cyan">macOS, Android, iPhone, iPad, or Chromebook</strong>? Run
              FreeTextToSpeech directly in your browser or install the web app (no native Mac installer exists).
            </p>
            <Link to="/studio" className="btn-primary shrink-0 !px-4 !py-2 !text-xs">
              Open Web Studio
            </Link>
          </div>

          {/* Primary & Secondary Download Cards */}
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="relative flex flex-col justify-between rounded-2xl border border-accent-purple/60 bg-bg-secondary p-7 shadow-glow">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-accent-purple/20 px-3 py-1 font-mono text-[11px] font-semibold text-accent-violet">
                    Recommended
                  </span>
                  <span className="font-mono text-xs text-ink-muted">{installerSize}</span>
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-ink-primary">Windows Installer</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Standard desktop installation with shortcuts and persistent local Codex MCP registration support.
                </p>
                <div className="mt-4 rounded-xl border border-line-subtle bg-bg-primary/70 p-3 font-mono text-[11px] text-ink-secondary">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">FreeTextToSpeech-{versionLabel}-x64-Setup.exe</span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <a
                  href={installerUrl}
                  onClick={() => trackEvent('desktop_download_clicked', { voice_mode: 'desktop', source_location: 'download_page' })}
                  className="btn-primary w-full !py-3.5 text-sm"
                >
                  <Download className="h-4 w-4" />
                  Download Installer
                </a>
                {setupAsset && setupAsset.download_count > 0 && (
                  <p className="mt-2.5 text-center font-mono text-[11px] text-ink-muted">
                    {setupAsset.download_count} GitHub release asset downloads
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-line-strong bg-bg-secondary p-7 shadow-card">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-bg-elevated px-3 py-1 font-mono text-[11px] text-ink-secondary">
                    <Package className="h-3.5 w-3.5" />
                    No install wizard
                  </span>
                  <span className="font-mono text-xs text-ink-muted">{portableSize}</span>
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-ink-primary">Portable Edition</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Single executable build you can run directly. Note: downloaded runtime tools and voice models are
                  still stored in your Windows local user profile.
                </p>
                <div className="mt-4 rounded-xl border border-line-subtle bg-bg-primary/70 p-3 font-mono text-[11px] text-ink-secondary">
                  <span className="block truncate">FreeTextToSpeech-{versionLabel}-x64-Portable.exe</span>
                </div>
              </div>

              <div className="mt-6">
                <a
                  href={portableUrl}
                  onClick={() => trackEvent('portable_download_clicked', { voice_mode: 'desktop', source_location: 'download_page' })}
                  className="btn-secondary w-full !py-3.5 text-sm"
                >
                  <Download className="h-4 w-4" />
                  Download Portable
                </a>
                {portableAsset && portableAsset.download_count > 0 && (
                  <p className="mt-2.5 text-center font-mono text-[11px] text-ink-muted">
                    {portableAsset.download_count} GitHub release asset downloads
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Secondary Utility Links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <a href={SITE_CONFIG.voxstudio.repoUrl} target="_blank" rel="noopener noreferrer" className="chip hover:border-line-strong hover:text-ink-primary">
              <Code2 className="h-3.5 w-3.5" />
              Source code
            </a>
            <a href={latestRelease.html_url} target="_blank" rel="noopener noreferrer" className="chip hover:border-line-strong hover:text-ink-primary">
              <ExternalLink className="h-3.5 w-3.5" />
              GitHub release notes
            </a>
            <a href={checksumUrl} target="_blank" rel="noopener noreferrer" className="chip hover:border-line-strong hover:text-ink-primary">
              <FileCheck2 className="h-3.5 w-3.5" />
              SHA-256 checksums
            </a>
            <Link to="/how-to-use" className="chip hover:border-line-strong hover:text-ink-primary">
              <BookOpen className="h-3.5 w-3.5" />
              Installation instructions
            </Link>
            <a href={SITE_CONFIG.voxstudio.issuesUrl} target="_blank" rel="noopener noreferrer" className="chip hover:border-line-strong hover:text-ink-primary">
              <Bug className="h-3.5 w-3.5" />
              Report a problem
            </a>
          </div>

          {/* Important Requirements & Honest Notices */}
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="surface-panel p-6">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-primary">
                <Wifi className="h-5 w-5 text-accent-cyan" />
                Before your first launch
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-success" />
                  <span>First launch requires internet access to download speech tools and Kokoro-82M.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-success" />
                  <span>Local narration works completely offline after setup finishes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-accent-violet" />
                  <span>
                    Allow approximately <strong className="text-ink-primary">6 GB</strong> of free space for CPU setup
                    or <strong className="text-ink-primary">12 GB</strong> for NVIDIA setup (temporary and installed
                    files combined).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                  <span>Additional optional models (Chatterbox, Qwen3-TTS) require extra storage.</span>
                </li>
              </ul>
            </div>

            <div className="surface-panel border-accent-warning/25 p-6">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-primary">
                <AlertTriangle className="h-5 w-5 text-accent-warning" />
                Unsigned build notice & verification
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Windows executables are currently unsigned. You may see an “unknown publisher” warning when opening
                the file. Verify your download matches the published SHA-256 checksums before running it.
              </p>

              <div className="mt-4 space-y-2.5 rounded-xl border border-line-subtle bg-bg-primary/70 p-3.5 text-xs">
                <div>
                  <div className="flex items-center justify-between text-ink-muted">
                    <span>v1.4.1 Setup SHA-256</span>
                    <CopyButton value={SITE_CONFIG.voxstudio.fallbackChecksums.setup} label="Copy" />
                  </div>
                  <code className="mt-1 block break-all font-mono text-[10px] text-accent-cyan">
                    {SITE_CONFIG.voxstudio.fallbackChecksums.setup}
                  </code>
                </div>
                <div className="border-t border-line-subtle pt-2.5">
                  <div className="flex items-center justify-between text-ink-muted">
                    <span>v1.4.1 Portable SHA-256</span>
                    <CopyButton value={SITE_CONFIG.voxstudio.fallbackChecksums.portable} label="Copy" />
                  </div>
                  <code className="mt-1 block break-all font-mono text-[10px] text-accent-cyan">
                    {SITE_CONFIG.voxstudio.fallbackChecksums.portable}
                  </code>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-line-subtle bg-bg-primary/50 px-3 py-2">
                <code className="truncate font-mono text-[10px] text-ink-secondary">{verifySetupCmd}</code>
                <CopyButton value={verifySetupCmd} label="Cmd" />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line-subtle bg-bg-secondary/70 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-base font-semibold text-ink-primary">First time using FreeTextToSpeech?</h3>
              <p className="mt-0.5 text-sm text-ink-secondary">Follow the 12-step visual guide with real setup screenshots.</p>
            </div>
            <Link to="/how-to-use" className="btn-secondary shrink-0 !py-2.5 text-xs">
              Open How to Use guide
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
