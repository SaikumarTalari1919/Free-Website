import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const baseUrl = (process.env.VITE_SITE_URL || 'https://saikumartalari1919.github.io/Free-Website').replace(/\/+$/, '');
const basePath = (process.env.VITE_BASE_PATH || '/Free-Website/').replace(/\/+$/, '');

const ROUTES = [
  {
    route: 'studio',
    title: 'FreeTextToSpeech Web — Free Online Local AI Voice Generator | FREE',
    description:
      'Generate free AI voice-overs directly in your browser on Android, iPhone, Mac, Windows, Linux, or ChromeOS. Zero download Instant Voice or local Kokoro-82M AI Voice with WAV export.',
  },
  {
    route: 'freetexttospeech',
    title: 'FreeTextToSpeech — Local AI Voice Studio for Windows 11 | FREE',
    description:
      'Explore FreeTextToSpeech 1.4.1: free open-source text-to-speech software for Windows with 28 starter voices, 18 emotions, paragraph editing, video narration, and authorized voice cloning.',
  },
  {
    route: 'download',
    title: 'Download FreeTextToSpeech 1.4.1 for Windows 11 x64 | FREE',
    description:
      'Download the official free and open-source FreeTextToSpeech Windows Installer or Portable edition with verified SHA-256 checksums.',
  },
  {
    route: 'how-to-use',
    title: 'How to Use FreeTextToSpeech — Step-by-Step Setup & Tutorials | FREE',
    description:
      'Learn how to install FreeTextToSpeech on Windows, generate AI voice-overs offline, direct multi-speaker dialogue, export WAV/MP3, and troubleshoot setup.',
  },
  {
    route: 'samples',
    title: "Voice Samples — Hear FreeTextToSpeech's Local AI Voices | FREE",
    description:
      'Listen to pre-generated FreeTextToSpeech audio samples: The Empty Chair dialogue, 8 Kokoro-82M starter voices, and 10 emotion comparison clips.',
  },
  {
    route: 'models',
    title: 'Model Comparison — Choose a Local TTS Model for FreeTextToSpeech | FREE',
    description:
      'Compare Kokoro-82M, Chatterbox Turbo, Chatterbox Expressive, and Qwen3-TTS models by size, VRAM, licensing, and use case.',
  },
  {
    route: 'products',
    title: 'Products — Software by FREE',
    description:
      'Explore independent open-source desktop software built by FREE, including FreeTextToSpeech 1.4.1 and upcoming projects like FreePlayer.',
  },
  {
    route: 'about',
    title: 'About FREE — Independent Open-Source Software',
    description:
      'Learn about FREE, the independent developer identity behind FreeTextToSpeech and local-first creative software.',
  },
  {
    route: 'faq',
    title: 'Frequently Asked Questions — FreeTextToSpeech & FREE',
    description:
      'Honest answers about FreeTextToSpeech pricing, offline usage, hardware requirements, voice cloning, commercial licensing, and privacy.',
  },
  {
    route: 'privacy',
    title: 'Privacy Policy — FREE & FreeTextToSpeech',
    description:
      'Optional usage analytics, local-only voice generation, and clear disclosure for optional cloud casting.',
  },
  {
    route: 'open-source',
    title: 'Open Source & Contributing — FREE & FreeTextToSpeech',
    description:
      'FreeTextToSpeech is independently developed under the MIT license. Explore repository data, commits, and contribution guidelines.',
  },
  {
    route: 'releases',
    title: 'Release History — FreeTextToSpeech Changelog | FREE',
    description: 'Official FreeTextToSpeech release notes and changelog history from v1.2 through v1.4.1.',
  },
];

const indexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  throw new Error('dist/index.html not found. Run vite build first.');
}
const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 1. Generate static HTML entry point per route for SEO & instant deep links
for (const entry of ROUTES) {
  const canonical = `${baseUrl}/${entry.route}/`;
  let html = baseHtml;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(entry.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(entry.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(entry.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(entry.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonical}" />`
  );

  const dir = path.join(distDir, entry.route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
}

// 2. Write GitHub Pages SPA 404.html fallback (preserves unknown paths & renders custom 404)
const pathSegmentsToKeep = basePath ? basePath.split('/').filter(Boolean).length : 0;
const spa404 = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>FREE</title>
    <script>
      var pathSegmentsToKeep = ${pathSegmentsToKeep};
      var l = window.location;
      l.replace(
        l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
        l.pathname.split('/').slice(0, 1 + pathSegmentsToKeep).join('/') + '/?/' +
        l.pathname.slice(1).split('/').slice(pathSegmentsToKeep).join('/').replace(/&/g, '~and~') +
        (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
        l.hash
      );
    </script>
  </head>
  <body></body>
</html>
`;
fs.writeFileSync(path.join(distDir, '404.html'), spa404, 'utf-8');

// 3. Ensure .nojekyll exists for GitHub Pages
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');

console.log(`Generated ${ROUTES.length} static route HTML files, 404.html, and .nojekyll in dist/`);

// Keep previously shared overview links working after the rename.
fs.mkdirSync(path.join(distDir, 'voxstudio'), {recursive:true});
fs.copyFileSync(path.join(distDir, 'freetexttospeech/index.html'), path.join(distDir, 'voxstudio/index.html'));
