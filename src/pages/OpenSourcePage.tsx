import React from 'react';
import { Bug, Code2, Download, ExternalLink, GitCommit, GitFork, HeartHandshake, Lightbulb, Star, Users } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/site';
import { useGitHubData } from '../context/GitHubContext';
import { formatReleaseDate } from '../services/github';

export const OpenSourcePage: React.FC = () => {
  const { repo, latestRelease, totalReleaseDownloads, commits, contributors, isLive } = useGitHubData();
  const releaseDate = formatReleaseDate(latestRelease.published_at);

  return (
    <>
      <SeoHead
        title="Open Source & Contributing — FREE & FreeTextToSpeech"
        description="FreeTextToSpeech is independently developed under the MIT license. Explore live repository data, recent commits, contributors, and how to contribute on GitHub."
        path="/open-source"
      />

      <section className="bg-radial-hero pt-16 pb-12">
        <div className="container-page max-w-5xl">
          <span className="eyebrow">MIT License</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            Built in the open.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            FreeTextToSpeech’s original source code is publicly available under the MIT license. Statistics below come
            directly from the official public GitHub API when reachable—nothing is fabricated, and downloads or stars
            are never presented as active user counts.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href={SITE_CONFIG.voxstudio.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2.5 text-sm">
              <Star className="h-4 w-4" />
              Star on GitHub
            </a>
            <a href={SITE_CONFIG.voxstudio.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary !py-2.5 text-sm">
              <Code2 className="h-4 w-4" />
              Explore source code
            </a>
            <a href={SITE_CONFIG.voxstudio.newIssueUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary !py-2.5 text-sm">
              <Bug className="h-4 w-4" />
              Report an issue
            </a>
            <a href={SITE_CONFIG.voxstudio.newIssueUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2.5 text-sm">
              <Lightbulb className="h-4 w-4" />
              Suggest a feature
            </a>
            <a
              href={`${SITE_CONFIG.voxstudio.repoUrl}/blob/main/CONTRIBUTING.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost !py-2.5 text-sm"
            >
              <HeartHandshake className="h-4 w-4" />
              Contribute
            </a>
            <a href={SITE_CONFIG.voxstudio.issuesUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2.5 text-sm">
              Share your experience
            </a>
          </div>
        </div>
      </section>

      <section className="container-page max-w-5xl pb-20">
        {/* Live Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-panel p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
              <Star className="h-3.5 w-3.5 text-accent-violet" />
              Latest release
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-ink-primary">{latestRelease.tag_name}</div>
            {releaseDate && <div className="mt-1 font-mono text-[10px] text-ink-muted">{releaseDate}</div>}
          </div>

          {repo && (
            <>
              <div className="surface-panel p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                  <Star className="h-3.5 w-3.5 text-accent-cyan" />
                  Repository stars
                </div>
                <div className="mt-2 font-display text-2xl font-bold text-ink-primary">{repo.stargazers_count}</div>
              </div>
              <div className="surface-panel p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                  <GitFork className="h-3.5 w-3.5 text-accent-violet" />
                  Forks
                </div>
                <div className="mt-2 font-display text-2xl font-bold text-ink-primary">{repo.forks_count}</div>
              </div>
              <div className="surface-panel p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                  <Bug className="h-3.5 w-3.5 text-accent-warning" />
                  Open issues
                </div>
                <div className="mt-2 font-display text-2xl font-bold text-ink-primary">{repo.open_issues_count}</div>
              </div>
            </>
          )}
        </div>

        {/* Release Asset Breakdown */}
        {isLive && totalReleaseDownloads !== null && (
          <div className="surface-panel mt-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-primary">
                <Download className="h-4 w-4 text-accent-success" />
                Release asset download counts ({latestRelease.tag_name})
              </h2>
              <span className="font-mono text-xs text-ink-muted">Total asset downloads: {totalReleaseDownloads}</span>
            </div>
            <div className="mt-4 divide-y divide-line-subtle">
              {latestRelease.assets.map((asset) => (
                <div key={asset.name} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <a
                    href={asset.browser_download_url}
                    className="font-mono text-xs text-accent-cyan hover:underline"
                  >
                    {asset.name}
                  </a>
                  <span className="font-mono text-xs text-ink-secondary">{asset.download_count} downloads</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Recent Commits */}
          <div className="surface-panel p-6 lg:col-span-7">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-primary">
              <GitCommit className="h-4 w-4 text-accent-violet" />
              Recent commits
            </h2>
            {commits.length > 0 ? (
              <ul className="mt-4 divide-y divide-line-subtle">
                {commits.map((c) => (
                  <li key={c.sha} className="py-3">
                    <a
                      href={c.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-3"
                    >
                      <span className="text-sm text-ink-primary group-hover:text-accent-cyan">{c.message}</span>
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted">{c.sha}</span>
                    </a>
                    {c.date && (
                      <div className="mt-0.5 font-mono text-[10px] text-ink-muted">{formatReleaseDate(c.date)}</div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-ink-secondary">
                Live commit history is currently unavailable.{' '}
                <a
                  href={`${SITE_CONFIG.voxstudio.repoUrl}/commits/main`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-cyan hover:underline"
                >
                  View commits on GitHub →
                </a>
              </p>
            )}
          </div>

          {/* Contributors */}
          <div className="surface-panel p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-primary">
              <Users className="h-4 w-4 text-accent-cyan" />
              Contributors
            </h2>
            {contributors.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {contributors.map((u) => (
                  <li key={u.login}>
                    <a
                      href={u.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-line-subtle bg-bg-primary/50 p-3 transition-colors hover:border-line-strong"
                    >
                      <div className="flex items-center gap-3">
                        <img src={u.avatar_url} alt={u.login} className="h-8 w-8 rounded-full" loading="lazy" />
                        <span className="text-sm font-medium text-ink-primary">{u.login}</span>
                      </div>
                      <span className="font-mono text-[11px] text-ink-muted">{u.contributions} commits</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-ink-secondary">
                <a
                  href={SITE_CONFIG.githubProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent-cyan hover:underline"
                >
                  View maintainer on GitHub
                  <ExternalLink className="h-3 w-3" />
                </a>
              </p>
            )}
          </div>
        </div>

        {/* How to help */}
        <div className="surface-panel prose-dark mt-6 p-6 sm:p-8">
          <h2>How to help test or contribute</h2>
          <ul>
            <li>Try the “The Empty Chair” two-line dialogue example and change just one speaker’s emotion.</li>
            <li>Report time to first playback and repeat playback, especially on CPU-only PCs or 4–6 GB VRAM GPUs.</li>
            <li>Test keyboard navigation across paragraph controls and report any accessibility friction.</li>
            <li>Fork the repository, keep pull requests focused with tests, and use synthetic projects for UI screenshots.</li>
          </ul>
          <p className="text-xs text-ink-muted">
            Note: External speech models (Kokoro-82M, Chatterbox, Qwen3-TTS) and runtime tools (uv, FFmpeg, PyTorch,
            Electron) retain their own upstream licenses. See <code>THIRD_PARTY.md</code> in the repository.
          </p>
        </div>
      </section>
    </>
  );
};
