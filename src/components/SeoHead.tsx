import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/site';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  structuredData?: Record<string, unknown>[];
}

export const SeoHead: React.FC<SeoHeadProps> = ({ title, description, path = '/', structuredData }) => {
  const fullTitle = /FreeTextToSpeech|FREE/.test(title) ? title : `${title} | FreeTextToSpeech`;
  useEffect(() => {
    document.title = fullTitle;

    const cleanPath = path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`;
    const canonicalUrl = `${SITE_CONFIG.siteUrl}${cleanPath}`;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          const match = selector.match(/property="([^"]+)"/);
          if (match) el.setAttribute('property', match[1]);
        } else {
          const match = selector.match(/name="([^"]+)"/);
          if (match) el.setAttribute('name', match[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:description"]', 'content', description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const existingJsonLd = document.querySelectorAll('script[data-free-jsonld]');
    existingJsonLd.forEach((n) => n.remove());

    if (structuredData && structuredData.length > 0) {
      structuredData.forEach((schema) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-free-jsonld', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }
  }, [fullTitle, description, path, structuredData]);

  // The static build reads these values from the same component used on route changes.
  if (import.meta.env.SSR) {
    return <template data-page-meta={encodeURIComponent(JSON.stringify({ title: fullTitle, description, path, structuredData }))} />;
  }
  return null;
};
