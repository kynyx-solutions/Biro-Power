import { PAGES } from './defaults.js';

const abs = (siteUrl, path) => (/^https?:\/\//.test(path || '') ? path : `${String(siteUrl || '').replace(/\/+$/, '')}${path || '/'}`);

/**
 * schema.org JSON-LD for a page. Shared by the browser (StructuredData component)
 * and the server (meta tags rendered for crawlers), so both say the same thing.
 */
export function structuredData(c, key) {
  const g = c.seo.global;
  const b = c.business;
  const site = String(g.siteUrl || '').replace(/\/+$/, '');
  const org = {
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${site}/#organization`,
    name: b.companyName,
    alternateName: b.brand,
    url: `${site}/`,
    logo: `${site}/images/byjo-logo.webp`,
    image: abs(site, b.reaperImage),
    telephone: b.phone,
    email: b.email,
    foundingDate: b.foundingYear,
    address: { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: b.city, addressRegion: b.region, postalCode: b.postalCode, addressCountry: 'IN' },
    areaServed: { '@type': 'State', name: 'Bihar' },
  };
  const graph = [org, { '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: g.siteName, publisher: { '@id': `${site}/#organization` } }];

  if (key === 'home' || key === 'reaper') {
    graph.push({
      '@type': 'Product',
      '@id': `${site}/byjo-harvester-reaper#product`,
      name: b.productName,
      brand: { '@type': 'Brand', name: b.brand },
      manufacturer: { '@id': `${site}/#organization` },
      image: abs(site, b.reaperImage),
      description: c.seo.pages.reaper?.description || c.reaper.hero.lede,
      category: 'Agricultural machinery > Crop reaper',
      additionalProperty: c.specs.filter((s) => !/price/i.test(s.label)).map((s) => ({ '@type': 'PropertyValue', name: s.label, value: s.value })),
    });
  }
  if (key === 'faq' && c.faq.items.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: c.faq.items.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: String(f.a || '').replace(/\{phone\}/g, b.phoneLabel) },
      })),
    });
  }
  const page = PAGES.find((p) => p.key === key);
  if (page && key !== 'home') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site}/` },
        { '@type': 'ListItem', position: 2, name: page.label, item: `${site}${page.path}` },
      ],
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
