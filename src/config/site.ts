export const SITE_CONFIG = {
  brandName: 'FREE',
  tagline: 'Powerful software. Accessible to everyone.',
  siteUrl: 'https://saikumartalari1919.github.io/Free-Website',
  basePath: import.meta.env.BASE_URL,
  developerName: 'Free',
  githubProfile: 'https://github.com/SaikumarTalari1919',
  voxstudio: {
    name: 'VoxStudio',
    repoOwner: 'SaikumarTalari1919',
    repoName: 'VoxStudio',
    repoUrl: 'https://github.com/SaikumarTalari1919/VoxStudio',
    issuesUrl: 'https://github.com/SaikumarTalari1919/VoxStudio/issues',
    newIssueUrl: 'https://github.com/SaikumarTalari1919/VoxStudio/issues/new/choose',
    releasesApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/VoxStudio/releases/latest',
    repoApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/VoxStudio',
    allReleasesApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/VoxStudio/releases?per_page=10',
    commitsApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/VoxStudio/commits?per_page=5',
    contributorsApiUrl: 'https://api.github.com/repos/SaikumarTalari1919/VoxStudio/contributors?per_page=10',
    hasDiscussions: false,
    license: 'MIT',
    platform: 'Windows 11 x64',
    fallbackVersion: '1.4.0',
    fallbackTag: 'v1.4.0',
    fallbackPublishedAt: '2026-12-21T06:25:45Z',
    fallbackReleaseUrl: 'https://github.com/SaikumarTalari1919/VoxStudio/releases/tag/v1.4.0',
    fallbackInstallerUrl:
      'https://github.com/SaikumarTalari1919/VoxStudio/releases/download/v1.4.0/VoxStudio-1.4.0-x64-Setup.exe',
    fallbackInstallerSizeBytes: 84131079,
    fallbackPortableUrl:
      'https://github.com/SaikumarTalari1919/VoxStudio/releases/download/v1.4.0/VoxStudio-1.4.0-x64-Portable.exe',
    fallbackPortableSizeBytes: 83904945,
    fallbackDemoUrl:
      'https://github.com/SaikumarTalari1919/VoxStudio/releases/download/v1.4.0/VoxStudio-1.4-Demo.mp4',
    fallbackChecksumsUrl:
      'https://github.com/SaikumarTalari1919/VoxStudio/releases/download/v1.4.0/Windows-SHA256.txt',
    fallbackChecksums: {
      setup: '7be3c6b76f54c2d647a2fb942602c16a1a61654b81a9904ae7f9465b561a2cf6',
      portable: '880f70d428de463c9da694acca955b7d2f73cc4aebf47cc1a14457598cce7cf3',
    },
  },
} as const;

export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
