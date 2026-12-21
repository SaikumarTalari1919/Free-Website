export const SITE_CONFIG = {
  brandName: 'FREE',
  tagline: 'Powerful software. Accessible to everyone.',
  siteUrl: 'https://saikumartalari1919.github.io/Free-Website',
  basePath: import.meta.env.BASE_URL,
  developerName: 'Free',
  githubProfile: 'https://github.com/SaikumarTalari1919',
  voxstudio: {
    name: 'FreeTextToSpeech',
    repoOwner: 'SaikumarTalari1919',
    repoName: 'FreeTextToSpeech',
    repoUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech',
    issuesUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech/issues',
    newIssueUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech/issues/new/choose',
    releasesApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/FreeTextToSpeech/releases/latest',
    repoApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/FreeTextToSpeech',
    allReleasesApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/FreeTextToSpeech/releases?per_page=10',
    commitsApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/FreeTextToSpeech/commits?per_page=5',
    contributorsApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/FreeTextToSpeech/contributors?per_page=10',
    hasDiscussions: false,
    license: 'MIT',
    platform: 'Windows 11 x64',
    fallbackVersion: '1.4.1',
    fallbackTag: 'v1.4.1',
    fallbackPublishedAt: '2026-12-21T10:46:22Z',
    fallbackReleaseUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/tag/v1.4.1',
    fallbackInstallerUrl:
      'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/download/v1.4.1/FreeTextToSpeech-1.4.1-x64-Setup.exe',
    fallbackInstallerSizeBytes: 84131791,
    fallbackPortableUrl:
      'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/download/v1.4.1/FreeTextToSpeech-1.4.1-x64-Portable.exe',
    fallbackPortableSizeBytes: 83905570,
    fallbackDemoUrl:
      'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/download/v1.4.0/VoxStudio-1.4-Demo.mp4',
    fallbackChecksumsUrl:
      'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/download/v1.4.1/Windows-SHA256.txt',
    fallbackChecksums: {
      setup: '006e4a4395f4f05ffd4550fdcaaf737495eb9302605bada8f8659107c0db2776',
      portable: 'b86a537827333a44c1b860fe9f1e298fe0427ce2f1eb92fbce1149523dae5ef9',
    },
  },
} as const;

export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
