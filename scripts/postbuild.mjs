import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';

const out = path.resolve('dist');
const template = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const site = (process.env.VITE_SITE_URL || 'https://saikumartalari1919.github.io/Free-Website').replace(/\/+$/, '');
const base = new URL(site).pathname.replace(/\/+$/, '');
const pages = {
  '': 'Home', studio: 'Studio', freetexttospeech: 'FreeTextToSpeech', download: 'Download',
  'how-to-use': 'HowToUse', samples: 'Samples', models: 'Models', products: 'Products',
  about: 'About', faq: 'Faq', privacy: 'Privacy', 'open-source': 'OpenSource', releases: 'Releases',
};
const escape = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
// Keep canonical routes aligned with the client router. /voxstudio is a legacy alias.
const client = fs.readFileSync('src/App.tsx', 'utf8');
const routes = Array.from(client.matchAll(/<Route path="\/([^"]*)"/g), match => match[1]);
assert.deepEqual(routes.filter(route => route !== 'voxstudio').sort(), Object.keys(pages).sort());
assert.equal(new URL(site).protocol, 'https:');
assert.equal((process.env.VITE_BASE_PATH || '/Free-Website/').replace(/\/+$/, ''), base);
const urls = [];
const titles = new Set();
const server = await createServer({
  configFile: false, base: base + '/', mode: 'production', appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }, esbuild: { jsx: 'automatic' },
});
try {
  const { Layout } = await server.ssrLoadModule('/src/components/Layout.tsx');
  for (const [slug, name] of Object.entries(pages)) {
    const route = slug ? '/' + slug + '/' : '/';
    const canonical = site + route;
    const component = name + 'Page';
    const page = await server.ssrLoadModule('/src/pages/' + component + '.tsx');
    let meta;
    const content = renderToStaticMarkup(
      h(StaticRouter, { basename: base || '/', location: base + route }, h(Layout, null, h(page[component])))
    ).replace(/<template data-page-meta="([^"]+)"><\/template>/, (_, encoded) => {
      meta = JSON.parse(decodeURIComponent(encoded));
      return '';
    }).replace(/href="([^"?#]+)"/g, (attr, href) => {
      if (!href.startsWith(base + '/')) return attr;
      const target = href.slice(base.length + 1).replace(/\/$/, '');
      return target && Object.hasOwn(pages, target) ? 'href="' + base + '/' + target + '/"' : attr;
    });
    assert(meta && meta.title && meta.description, 'Missing metadata on ' + route);
    assert.equal(meta.path.replace(/\/+$/, ''), route.replace(/\/+$/, ''));
    assert(!titles.has(meta.title), 'Duplicate title on ' + route);
    titles.add(meta.title);
    assert.equal(content.match(/<h1\b/g)?.length, 1, 'Expected one h1 on ' + route);
    assert(!content.includes('data-page-meta='), 'Unprocessed metadata on ' + route);
    const schema = (meta.structuredData || []).map(item =>
      '<script type="application/ld+json" data-free-jsonld="true">' +
      JSON.stringify(item).replaceAll('<', '\\u003c') + '</script>').join('\n');
    const html = template
      .replace(/<title>.*?<\/title>/, () => '<title>' + escape(meta.title) + '</title>')
      .replace(/(<meta\s+(?:property|name)="((?:og:|twitter:)?(?:description|title)|og:url)"\s+content=")[^"]*"/g,
        (_, prefix, key) => prefix + escape(key === 'og:url' ? canonical : key.endsWith('title') ? meta.title : meta.description) + '"')
      .replace(/<link rel="canonical" href="[^"]*"/, '<link rel="canonical" href="' + canonical + '"')
      .replace('</head>', () => schema + '\n</head>')
      .replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>');
    assert(html.includes('rel="canonical" href="' + canonical + '"') && html.includes('<main'), route);
    assert.equal(html.match(/rel="canonical"/g)?.length, 1);
    assert(html.includes('name="twitter:title" content="' + escape(meta.title) + '"'));
    assert(html.includes('property="og:url" content="' + canonical + '"'));
    assert(html.includes('google-site-verification') && html.includes('href="' + base + '/studio/"'));
    fs.mkdirSync(path.join(out, slug), { recursive: true });
    fs.writeFileSync(path.join(out, slug, 'index.html'), html);
    urls.push(canonical);
  }
} finally {
  await server.close();
}

// Generate both formats from the canonical HTML entries, excluding aliases and 404s.
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url => '  <url><loc>' + escape(url) + '</loc></url>'), '</urlset>', ''].join('\n');
fs.writeFileSync(path.join(out, 'sitemap.xml'), xml);
fs.writeFileSync(path.join(out, 'sitemap.txt'), urls.join('\n') + '\n');
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap.xml\n');
fs.mkdirSync(path.join(out, 'voxstudio'), {recursive:true});
fs.copyFileSync(path.join(out,'freetexttospeech/index.html'), path.join(out,'voxstudio/index.html'));
fs.writeFileSync(path.join(out, '404.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page not found | FreeTextToSpeech</title><h1>Page not found</h1><a href="' + base + '/studio/">Open the voice studio</a></html>');
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Rendered and checked ' + urls.length + ' canonical pages and generated both sitemaps.');
