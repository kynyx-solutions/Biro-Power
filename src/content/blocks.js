/*
 * Page builder: every page is an ordered list of blocks, editable in Admin → Website → Pages.
 * A layout item is { id, type, hidden?, data? }.
 * - Built-in blocks are the site's designed sections (hero, day scene, …). Their words live in the
 *   content model at `paths` (so they are edited with the same fields as before) and they carry no data.
 * - General blocks (rich text, image + text, cards, …) carry their own `data`.
 * Plain values only: this file is also read by the server.
 */

export const BUILTIN_BLOCKS = {
  'home-hero': { label: 'Home hero (animated)', paths: [['home', 'hero']], once: true },
  'home-day': { label: '"One charge, one day" interactive scene', paths: [['home', 'day']], once: true },
  'home-who': { label: '"Who it\'s for" cards', paths: [['home', 'who']], once: true },
  'home-story': { label: '"Made in Bihar" story', paths: [['home', 'story']], once: true },

  'reaper-hero': { label: 'Reaper hero', paths: [['reaper', 'hero']], once: true },
  'reaper-parts': { label: '"Know the machine" hotspots', paths: [['reaper', 'parts']], once: true },
  'reaper-specs': { label: 'Specifications table', paths: [['reaper', 'specs']], once: true },

  'why-hero': { label: 'Why battery hero (battery graphic)', paths: [['whyBattery', 'hero']], once: true },
  'why-benefits': { label: 'Benefit cards', paths: [['whyBattery', 'benefits']], once: true },
  'why-compare': { label: 'Battery vs engine table', paths: [['whyBattery', 'compare']], once: true },
  'why-care': { label: 'Battery care tips', paths: [['whyBattery', 'care']], once: true },

  'buy-hero': { label: 'How to buy hero (services card)', paths: [['howToBuy', 'hero'], ['howToBuy', 'services']], once: true },
  'buy-steps': { label: 'Buying steps', paths: [['howToBuy', 'steps']], once: true },
  'buy-ready': { label: '"Keep this ready" checklist', paths: [['howToBuy', 'ready']], once: true },

  'about-hero': { label: 'About hero (recognition card)', paths: [['about', 'hero'], ['about', 'recognition']], once: true },
  'about-story': { label: 'Story & mission', paths: [['about', 'story'], ['about', 'mission']], once: true },
  'about-team': { label: 'Team', paths: [['about', 'team']], once: true },

  'faq-hero': { label: 'FAQ hero', paths: [['faq', 'hero']], once: true },
  'faq-list': { label: 'FAQ questions', paths: [['faq']], once: true },

  'contact-hero': { label: 'Contact hero (call card)', paths: [['contact', 'hero']], once: true },
  'contact-main': { label: 'Enquiry form & contact cards', paths: [['contact', 'form'], ['contact', 'cards']], once: true },

  'blog-hero': { label: 'Blog hero', paths: [['blog', 'hero']], once: true },
  'blog-list': { label: 'Blog posts list', paths: [['blog']], once: true },

  cta: { label: '"Get the price" band (shared)', paths: [['cta']], once: false },
};

/** General-purpose block types (components in src/blocks/generic.jsx, admin fields in src/admin/blockTypes.js). */
export const GENERIC_TYPES = ['pageHeading', 'richText', 'imageText', 'cards', 'stats', 'faq', 'video', 'gallery', 'ctaCustom', 'spacer', 'html'];

const L = (page, ...types) => types.map((type) => ({ id: type === 'cta' ? `${page}-cta` : type, type }));

export const DEFAULT_LAYOUTS = {
  home: L('home', 'home-hero', 'home-day', 'home-who', 'home-story', 'cta'),
  reaper: L('reaper', 'reaper-hero', 'reaper-parts', 'reaper-specs', 'cta'),
  whyBattery: L('whyBattery', 'why-hero', 'why-benefits', 'why-compare', 'why-care', 'cta'),
  howToBuy: L('howToBuy', 'buy-hero', 'buy-steps', 'buy-ready', 'cta'),
  about: L('about', 'about-hero', 'about-story', 'about-team', 'cta'),
  faq: L('faq', 'faq-hero', 'faq-list', 'cta'),
  contact: L('contact', 'contact-hero', 'contact-main'),
  blog: L('blog', 'blog-hero', 'blog-list', 'cta'),
};

/** Text of a list of blocks (for search descriptions and word counts). */
const NOT_TEXT = new Set(['background', 'width', 'imageSide', 'columns', 'style', 'size', 'image', 'src', 'link', 'buttonLink', 'button2Link', 'url']);

export function blocksText(blocks = []) {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!NOT_TEXT.has(k)) walk(x); });
  };
  for (const b of blocks) if (!b.hidden) walk(b.data);
  return out.join(' ').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
