import { useEffect } from 'react';
import { useContent } from '../content/context';
import { PAGES } from '../content/defaults';

function setMeta(attr, key, content) {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setLink(rel, href) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

export const absoluteUrl = (siteUrl, path) => (/^https?:\/\//.test(path || '') ? path : `${String(siteUrl || '').replace(/\/+$/, '')}${path || '/'}`);

/**
 * Page <head> from Admin → SEO: title, description, canonical, Open Graph / Twitter, robots.
 * Pass a page key (home, reaper, …) or explicit { title, description, noindex } for pages without settings.
 */
export default function usePageMeta(key, fallback) {
  const { c } = useContent();
  const page = PAGES.find((p) => p.key === key);
  const s = (key && c.seo.pages[key]) || {};
  const g = c.seo.global;
  const title = s.title || fallback?.title || g.siteName;
  const description = s.description || fallback?.description || '';
  const noindex = Boolean(s.noindex || fallback?.noindex);
  const url = absoluteUrl(g.siteUrl, page?.path || fallback?.path || window.location.pathname);
  const image = absoluteUrl(g.siteUrl, s.ogImage || fallback?.image || g.defaultOgImage);

  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setLink('canonical', url);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', g.siteName);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:locale', 'en_IN');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
  }, [title, description, noindex, url, image, g.siteName]);
}
