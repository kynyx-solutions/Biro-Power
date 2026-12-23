import { useEffect } from 'react';
import { inPreview } from '../lib/preview';
import { useLocation } from 'react-router-dom';
import { useContent } from '../content/context';
import { PAGES } from '../content/defaults';
import { structuredData } from '../content/structuredData';

/** JSON-LD for the current page, plus Google Analytics 4 when an ID is set in Admin → SEO. */
export default function SeoExtras() {
  const { c } = useContent();
  const { pathname } = useLocation();
  const key = PAGES.find((p) => p.path === pathname)?.key;
  const gaId = c.seo.global.gaId?.trim();
  const json = JSON.stringify(structuredData(c, key));

  useEffect(() => {
    let tag = document.getElementById('ld-json');
    if (!tag) {
      tag = document.createElement('script');
      tag.type = 'application/ld+json';
      tag.id = 'ld-json';
      document.head.appendChild(tag);
    }
    tag.textContent = json;
  }, [json]);

  useEffect(() => {
    // Admin previews are not counted as visits.
    if (!/^G-[A-Z0-9]+$/i.test(gaId || '') || window.gtag || inPreview()) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
  }, [gaId]);

  // Page views for single-page navigation.
  useEffect(() => {
    if (window.gtag && gaId) window.gtag('event', 'page_view', { page_path: pathname });
  }, [pathname, gaId]);

  return null;
}
