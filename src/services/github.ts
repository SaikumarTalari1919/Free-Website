import { SITE_CONFIG } from '../config/site';

export interface GitHubAsset {
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
}

export interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  html_url: string;
  body?: string;
  assets: GitHubAsset[];
}

export interface GitHubRepoStats {
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  has_discussions: boolean;
  pushed_at: string;
}

export interface GitHubCommitItem {
  sha: string;
  message: string;
  date: string;
  html_url: string;
}

export interface GitHubContributor {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

export interface LiveGitHubData {
  isLive: boolean;
  repo: GitHubRepoStats | null;
  latestRelease: GitHubRelease;
  totalReleaseDownloads: number | null;
  commits: GitHubCommitItem[];
  contributors: GitHubContributor[];
}

const CACHE_KEY = 'free_website_github_cache_v2';
const CACHE_TTL_MS = 1000 * 60 * 20; // 20 minutes

export const FALLBACK_RELEASE: GitHubRelease = {
  tag_name: SITE_CONFIG.voxstudio.fallbackTag,
  name: `FreeTextToSpeech ${SITE_CONFIG.voxstudio.fallbackVersion}`,
  published_at: SITE_CONFIG.voxstudio.fallbackPublishedAt,
  html_url: SITE_CONFIG.voxstudio.fallbackReleaseUrl,
  assets: [
    {
      name: 'FreeTextToSpeech-1.4.1-x64-Setup.exe',
      size: SITE_CONFIG.voxstudio.fallbackInstallerSizeBytes,
      download_count: 0,
      browser_download_url: SITE_CONFIG.voxstudio.fallbackInstallerUrl,
    },
    {
      name: 'FreeTextToSpeech-1.4.1-x64-Portable.exe',
      size: SITE_CONFIG.voxstudio.fallbackPortableSizeBytes,
      download_count: 0,
      browser_download_url: SITE_CONFIG.voxstudio.fallbackPortableUrl,
    },
    {
      name: 'FreeTextToSpeech-1.4-Demo.mp4',
      size: 2410043,
      download_count: 0,
      browser_download_url: SITE_CONFIG.voxstudio.fallbackDemoUrl,
    },
    {
      name: 'Windows-SHA256.txt',
      size: 197,
      download_count: 0,
      browser_download_url: SITE_CONFIG.voxstudio.fallbackChecksumsUrl,
    },
  ],
};

function readCache(): LiveGitHubData | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { timestamp: number; data: LiveGitHubData };
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(data: LiveGitHubData): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export async function fetchGitHubData(): Promise<LiveGitHubData> {
  const cached = readCache();
  if (cached) return cached;

  const fallback: LiveGitHubData = {
    isLive: false,
    repo: null,
    latestRelease: FALLBACK_RELEASE,
    totalReleaseDownloads: null,
    commits: [],
    contributors: [],
  };

  try {
    const headers = { Accept: 'application/vnd.github+json' };
    const [repoRes, relRes, commitsRes, contribRes] = await Promise.allSettled([
      fetch(SITE_CONFIG.voxstudio.repoApiUrl, { headers }),
      fetch(SITE_CONFIG.voxstudio.releasesApiUrl, { headers }),
      fetch(SITE_CONFIG.voxstudio.commitsApiUrl, { headers }),
      fetch(SITE_CONFIG.voxstudio.contributorsApiUrl, { headers }),
    ]);

    let repo: GitHubRepoStats | null = null;
    if (repoRes.status === 'fulfilled' && repoRes.value.ok) {
      const json = await repoRes.value.json();
      repo = {
        stargazers_count: Number(json.stargazers_count ?? 0),
        forks_count: Number(json.forks_count ?? 0),
        open_issues_count: Number(json.open_issues_count ?? 0),
        has_discussions: Boolean(json.has_discussions),
        pushed_at: String(json.pushed_at ?? ''),
      };
    }

    let latestRelease: GitHubRelease = FALLBACK_RELEASE;
    let totalReleaseDownloads: number | null = null;
    if (relRes.status === 'fulfilled' && relRes.value.ok) {
      const json = await relRes.value.json();
      if (json && json.tag_name && Array.isArray(json.assets)) {
        latestRelease = {
          tag_name: String(json.tag_name),
          name: String(json.name || json.tag_name),
          published_at: String(json.published_at || ''),
          html_url: String(json.html_url || SITE_CONFIG.voxstudio.fallbackReleaseUrl),
          body: typeof json.body === 'string' ? json.body : undefined,
          assets: json.assets.map((a: Record<string, unknown>) => ({
            name: String(a.name ?? ''),
            size: Number(a.size ?? 0),
            download_count: Number(a.download_count ?? 0),
            browser_download_url: String(a.browser_download_url ?? ''),
          })),
        };
        totalReleaseDownloads = latestRelease.assets.reduce((acc, a) => acc + a.download_count, 0);
      }
    }

    let commits: GitHubCommitItem[] = [];
    if (commitsRes.status === 'fulfilled' && commitsRes.value.ok) {
      const json = await commitsRes.value.json();
      if (Array.isArray(json)) {
        commits = json.slice(0, 5).map((c: Record<string, unknown>) => {
          const commitObj = (c.commit as Record<string, unknown>) || {};
          const authorObj = (commitObj.author as Record<string, unknown>) || {};
          return {
            sha: String(c.sha ?? '').slice(0, 7),
            message: String(commitObj.message ?? '').split('\n')[0],
            date: String(authorObj.date ?? ''),
            html_url: String(c.html_url ?? SITE_CONFIG.voxstudio.repoUrl),
          };
        });
      }
    }

    let contributors: GitHubContributor[] = [];
    if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
      const json = await contribRes.value.json();
      if (Array.isArray(json)) {
        contributors = json.slice(0, 8).map((c: Record<string, unknown>) => ({
          login: String(c.login ?? ''),
          avatar_url: String(c.avatar_url ?? ''),
          html_url: String(c.html_url ?? SITE_CONFIG.githubProfile),
          contributions: Number(c.contributions ?? 0),
        }));
      }
    }

    const result: LiveGitHubData = {
      isLive: Boolean(repo || totalReleaseDownloads !== null || commits.length > 0),
      repo,
      latestRelease,
      totalReleaseDownloads,
      commits,
      contributors,
    };

    if (result.isLive) {
      writeCache(result);
    }
    return result;
  } catch {
    return fallback;
  }
}

export function formatFileSizeMb(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  const mb = bytes / (1000 * 1000);
  return `~${Math.round(mb)} MB`;
}

export function formatReleaseDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function findReleaseAsset(release: GitHubRelease, matcher: (name: string) => boolean): GitHubAsset | undefined {
  return release.assets.find((a) => matcher(a.name.toLowerCase()));
}
