/*
 * What the admin can edit, and how. Each group is a tab in Admin → Website → Pages.
 * path = where the section lives in the content (see src/content/defaults.js).
 * Field types: text, textarea, rich (formatted text with an HTML view), code (raw HTML), select, number,
 * image (drop to upload), strings (list of lines), list (list of items with fields). Lists drag to reorder.
 */

const t = (k, label, hint) => ({ k, label, type: 'text', hint });
const ta = (k, label, hint) => ({ k, label, type: 'textarea', hint });
const rich = (k, label, hint) => ({ k, label, type: 'rich', hint });
const img = (k, label, hint) => ({ k, label, type: 'image', hint });
const strings = (k, label, hint) => ({ k, label, type: 'strings', hint });
const list = (k, label, fields, opts = {}) => ({ k, label, type: 'list', fields, ...opts });
const heroTwoLine = [t('eyebrow', 'Small label above the title'), t('title', 'Title, first line'), t('titleAccent', 'Title, second line (red)'), ta('lede', 'Intro text')];

export const CONTENT_GROUPS = [
  {
    key: 'business',
    label: 'Business & contact',
    path: '/',
    note: 'Used everywhere: header, footer, call and WhatsApp buttons, contact page, Google structured data.',
    sections: [
      {
        path: ['business'],
        label: 'Contact details',
        fields: [
          t('phone', 'Phone (for dialling)', 'With country code, e.g. +917903085163'),
          t('phoneLabel', 'Phone (as shown)', 'e.g. +91 79030 85163'),
          t('whatsapp', 'WhatsApp number', 'Digits with country code, no +, e.g. 917903085163'),
          ta('whatsappMessage', 'WhatsApp pre-filled message'),
          t('email', 'Email'),
          ta('address', 'Full address'),
          t('addressShort', 'Short address', 'e.g. Patna, Bihar'),
          t('city', 'City'), t('region', 'State'), t('postalCode', 'PIN code'),
        ],
      },
      {
        path: ['business'],
        label: 'Company & product',
        fields: [
          t('companyName', 'Company name'), t('brand', 'Brand'), t('productName', 'Product name'),
          t('cin', 'CIN'), t('foundingYear', 'Founding year'),
          img('reaperImage', 'Main product photo', 'Used in the hero, the reaper page, the day scene and link previews. Transparent PNG or WebP works best.'),
          ta('reaperAlt', 'Product photo description (alt text)', 'Describes the photo for Google Images and screen readers.'),
          ta('footerTagline', 'Footer tagline'),
        ],
      },
    ],
  },
  {
    key: 'shared',
    label: 'Specs & call-to-action',
    path: '/byjo-harvester-reaper',
    note: 'The spec table (home and reaper page) and the purple "Get the price" band at the bottom of most pages.',
    sections: [
      { path: [], label: 'Specifications', fields: [list('specs', 'Spec rows', [t('label', 'Label'), t('value', 'Value')], { itemLabel: 'label' })] },
      { path: ['cta'], label: 'Bottom call-to-action band', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('text', 'Text'), t('secondary', 'Second button text')] },
    ],
  },
  {
    key: 'home',
    label: 'Home',
    path: '/',
    sections: [
      {
        path: ['home', 'hero'],
        label: 'Hero',
        fields: [
          t('line1', 'Headline, line 1'), t('line2', 'Headline, line 2'), t('line3', 'Headline, line 3 (red)'),
          ta('lede', 'Intro text'), t('primaryCta', 'Main button (calls the phone)'), t('secondaryCta', 'Second button (goes to Contact)'),
          strings('trust', 'Ticked points under the buttons'),
          list('cards', 'Floating spec cards (first 3 shown)', [t('value', 'Number or value', 'Whole numbers count up'), t('unit', 'Unit after the number', 'e.g. " hr" or "V"'), t('label', 'Label')], { itemLabel: 'label', max: 3 }),
          strings('ticker', 'Scrolling strip items'),
        ],
      },
      { path: ['home', 'day'], label: '"One charge, one day" section', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Text')] },
      {
        path: ['home', 'who'],
        label: '"Who it\'s for" section',
        fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Text'), list('buyers', 'Cards', [t('title', 'Title'), ta('text', 'Text')], { itemLabel: 'title' }), t('linkText', 'Link text')],
      },
      {
        path: ['home', 'story'],
        label: '"Made in Bihar" story',
        fields: [t('eyebrow', 'Small label'), t('title', 'Title'), rich('text', 'Text'), t('linkText', 'Link text'), list('facts', 'Fact cards', [t('value', 'Big value'), t('label', 'Label')], { itemLabel: 'value' })],
      },
    ],
  },
  {
    key: 'reaper',
    label: 'The Reaper',
    path: '/byjo-harvester-reaper',
    sections: [
      { path: ['reaper', 'hero'], label: 'Hero', fields: [t('flag', 'Green tag', 'e.g. Now selling. Leave empty to hide.'), t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Intro text')] },
      {
        path: ['reaper', 'parts'],
        label: '"Know the machine" hotspots',
        note: 'The 5 numbered spots stay in place on the photo; edit what each one says.',
        fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Text'), list('items', 'Parts (in order of the numbers)', [t('title', 'Part name'), ta('text', 'Description')], { itemLabel: 'title', fixed: true })],
      },
      { path: ['reaper', 'specs'], label: 'Specifications heading', note: 'The spec rows are under "Specs & call-to-action".', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Text')] },
    ],
  },
  {
    key: 'whyBattery',
    label: 'Why battery',
    path: '/why-battery',
    sections: [
      {
        path: ['whyBattery', 'hero'],
        label: 'Hero',
        fields: [...heroTwoLine, t('batteryBig', 'Big text in the battery'), t('batteryLabel', 'Text under it'), list('chips', 'Facts under the battery', [t('value', 'Value'), t('label', 'Label')], { itemLabel: 'value' })],
      },
      { path: ['whyBattery', 'benefits'], label: 'Benefits', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), list('items', 'Benefit cards', [t('title', 'Title'), ta('text', 'Text')], { itemLabel: 'title' })] },
      {
        path: ['whyBattery', 'compare'],
        label: 'Comparison table',
        fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Text'), t('colA', 'Byjo column heading'), t('colB', 'Other column heading'), list('rows', 'Rows', [t('feature', 'Feature'), t('a', 'Byjo'), t('b', 'Engine reaper')], { itemLabel: 'feature' })],
      },
      { path: ['whyBattery', 'care'], label: 'Battery care tips', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('lede', 'Text'), list('items', 'Tips', [t('title', 'Title'), ta('text', 'Text')], { itemLabel: 'title' })] },
    ],
  },
  {
    key: 'howToBuy',
    label: 'How to buy',
    path: '/how-to-buy',
    sections: [
      { path: ['howToBuy', 'hero'], label: 'Hero', fields: heroTwoLine },
      { path: ['howToBuy', 'services'], label: '"Every Byjo comes with" card', fields: [t('label', 'Card heading'), strings('items', 'Items')] },
      { path: ['howToBuy', 'steps'], label: 'Steps', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), list('items', 'Steps', [t('title', 'Title'), ta('text', 'Text')], { itemLabel: 'title' })] },
      { path: ['howToBuy', 'ready'], label: '"Keep this ready" checklist', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), strings('items', 'Checklist')] },
    ],
  },
  {
    key: 'about',
    label: 'About',
    path: '/about',
    sections: [
      { path: ['about', 'hero'], label: 'Hero', fields: heroTwoLine },
      { path: ['about', 'recognition'], label: 'Recognition card', fields: [t('date', 'Date line'), t('title', 'Title'), ta('text', 'Text'), t('foot', 'Small print')] },
      { path: ['about', 'story'], label: 'Our story', fields: [t('eyebrow', 'Small label'), t('title', 'Title'), ta('big', 'Large paragraph'), rich('text', 'Paragraph')] },
      { path: ['about', 'mission'], label: 'Mission', fields: [t('eyebrow', 'Small label'), ta('text', 'Mission'), list('figures', 'Figures', [t('value', 'Number', 'Whole numbers count up'), t('suffix', 'After the number', 'e.g. + or M'), t('label', 'Label')], { itemLabel: 'label' })] },
      {
        path: ['about', 'team'],
        label: 'Team',
        fields: [
          t('eyebrow', 'Small label'), t('title', 'Title'),
          list('people', 'People', [t('name', 'Name'), t('role', 'Role'), img('photo', 'Photo', 'Square photo, at least 600×600. Initials show if empty.'), rich('bio', 'Bio'), strings('highlights', 'Highlight tags')], { itemLabel: 'name' }),
        ],
      },
    ],
  },
  {
    key: 'faq',
    label: 'FAQ',
    path: '/faq',
    sections: [
      { path: ['faq', 'hero'], label: 'Hero', fields: heroTwoLine },
      { path: ['faq'], label: 'Questions', note: 'Type {phone} in an answer to insert the phone number as a link. Questions also appear in Google as FAQ results.', fields: [list('items', 'Questions', [t('q', 'Question'), rich('a', 'Answer')], { itemLabel: 'q' })] },
    ],
  },
  {
    key: 'blog',
    label: 'Blog page',
    path: '/blog',
    note: 'The heading of the blog list. Write posts in Website → Blog.',
    sections: [
      { path: ['blog', 'hero'], label: 'Hero', fields: heroTwoLine },
      { path: ['blog'], label: 'Empty state', fields: [t('empty', 'Text when there are no posts')] },
    ],
  },
  {
    key: 'contact',
    label: 'Contact',
    path: '/contact',
    sections: [
      { path: ['contact', 'hero'], label: 'Hero', fields: [...heroTwoLine, t('formButton', 'Button to the form')] },
      { path: ['contact', 'form'], label: 'Enquiry form', fields: [t('title', 'Form title'), ta('subtitle', 'Form subtitle')] },
      { path: ['contact', 'cards'], label: 'Contact cards', note: 'Phone, email and address come from "Business & contact".', fields: [t('phoneNote', 'Phone card note'), t('whatsappNote', 'WhatsApp card note'), t('emailNote', 'Email card note'), t('addressLabel', 'Address card label')] },
    ],
  },
];

/* ── Helpers ───────────────────────────────────────────── */

export const getIn = (obj, path) => path.reduce((o, k) => (o == null ? o : o[k]), obj);

export function setIn(obj, path, value) {
  if (!path.length) return value;
  const [k, ...rest] = path;
  const base = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  base[k] = setIn(base[k], rest, value);
  return base;
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Only what differs from the defaults is saved, so future default improvements still show. */
export function diffContent(base, edited) {
  if (!isObj(edited)) return JSON.stringify(base) === JSON.stringify(edited) ? undefined : edited;
  const out = {};
  for (const [k, v] of Object.entries(edited)) {
    if (isObj(v) && isObj(base?.[k])) {
      const d = diffContent(base[k], v);
      if (d !== undefined && Object.keys(d).length) out[k] = d;
    } else if (JSON.stringify(v) !== JSON.stringify(base?.[k])) {
      out[k] = v;
    }
  }
  return out;
}
