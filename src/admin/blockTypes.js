import {
  Code2, Columns3, Film, GalleryHorizontal, Hash, Heading1, HelpCircle, LayoutPanelLeft, Megaphone, MoveVertical, Sparkles, Type,
} from 'lucide-react';
import { BUILTIN_BLOCKS } from '../content/blocks';

/*
 * General blocks the admin can add to any page (built-in pages and custom pages).
 * `data` is the block's starting content; `fields` uses the same field types as contentSchema.js.
 * The website components for these live in src/blocks/generic.jsx.
 */

const t = (k, label, hint) => ({ k, label, type: 'text', hint });
const ta = (k, label, hint) => ({ k, label, type: 'textarea', hint });
const rich = (k, label, hint) => ({ k, label, type: 'rich', hint });
const img = (k, label, hint) => ({ k, label, type: 'image', hint });
const sel = (k, label, options, def) => ({ k, label, type: 'select', options, default: def });
const list = (k, label, fields, opts = {}) => ({ k, label, type: 'list', fields, ...opts });

const background = (def = 'white') => sel('background', 'Background', [['white', 'White'], ['light', 'Light grey'], ['dark', 'Dark'], ['purple', 'Brand purple']], def);
const heading = [t('eyebrow', 'Small label (optional)'), t('title', 'Heading (optional)'), ta('lede', 'Intro text (optional)')];
const button = (n = '') => [t(`button${n}Label`, `Button${n ? ' 2' : ''} text`), t(`button${n}Link`, `Button${n ? ' 2' : ''} link`, 'A page like /contact, a full https:// address, or tel:+91…')];

export const GENERIC_BLOCKS = {
  pageHeading: {
    label: 'Page heading',
    description: 'Big title at the top of a page, with an optional photo and button.',
    Icon: Heading1,
    data: { eyebrow: '', title: 'Page title', titleAccent: '', lede: '' },
    fields: [t('eyebrow', 'Small label'), t('title', 'Title, first line'), t('titleAccent', 'Title, second line (red)'), ta('lede', 'Intro text'), img('image', 'Photo (optional)'), t('alt', 'Photo description'), ...button()],
  },
  richText: {
    label: 'Text',
    description: 'Formatted text: headings, lists, links, images, tables, videos. Switch to HTML any time.',
    Icon: Type,
    data: { background: 'white', width: 'narrow', html: '<p>Write here…</p>' },
    fields: [...heading, rich('html', 'Text'), background(), sel('width', 'Width', [['narrow', 'Reading width'], ['wide', 'Full width']], 'narrow')],
  },
  imageText: {
    label: 'Image + text',
    description: 'A photo beside a heading, text and button.',
    Icon: LayoutPanelLeft,
    data: { background: 'white', imageSide: 'left', image: '', title: 'Heading', html: '<p>Text next to the photo.</p>' },
    fields: [img('image', 'Photo'), t('alt', 'Photo description'), sel('imageSide', 'Photo side', [['left', 'Left'], ['right', 'Right']], 'left'), t('eyebrow', 'Small label'), t('title', 'Heading'), rich('html', 'Text'), ...button(), background()],
  },
  cards: {
    label: 'Cards',
    description: 'A grid of cards, each with an optional photo, title, text and link.',
    Icon: Columns3,
    data: { background: 'light', columns: '3', title: 'Heading', items: [{ title: 'Card one', text: 'Short text.' }, { title: 'Card two', text: 'Short text.' }, { title: 'Card three', text: 'Short text.' }] },
    fields: [
      ...heading,
      list('items', 'Cards', [img('image', 'Photo (optional)'), t('title', 'Title'), ta('text', 'Text'), t('linkLabel', 'Link text (optional)'), t('link', 'Link')], { itemLabel: 'title', addLabel: 'card' }),
      sel('columns', 'Cards per row', [['2', '2'], ['3', '3'], ['4', '4']], '3'),
      background('light'),
    ],
  },
  stats: {
    label: 'Numbers',
    description: 'A row of big numbers with labels.',
    Icon: Hash,
    data: { background: 'dark', items: [{ value: '48V', label: 'Lithium battery' }, { value: '8 hr', label: 'Run time' }, { value: '4 hr', label: 'Full charge' }] },
    fields: [...heading, list('items', 'Numbers', [t('value', 'Number'), t('label', 'Label')], { itemLabel: 'value', addLabel: 'number' }), background('dark')],
  },
  faq: {
    label: 'Questions & answers',
    description: 'Expandable questions. (These are not added to the main FAQ page.)',
    Icon: HelpCircle,
    data: { background: 'light', title: 'Questions', items: [{ q: 'Question?', a: 'Answer.' }] },
    fields: [...heading, list('items', 'Questions', [t('q', 'Question'), rich('a', 'Answer', 'Type {phone} to insert the phone number as a link.')], { itemLabel: 'q', addLabel: 'question' }), background('light')],
  },
  video: {
    label: 'YouTube video',
    description: 'An embedded YouTube video with a caption.',
    Icon: Film,
    data: { background: 'white', url: '' },
    fields: [t('url', 'YouTube link', 'Paste the video address, e.g. https://youtu.be/…'), t('caption', 'Caption (optional)'), ...heading, background()],
  },
  gallery: {
    label: 'Photo gallery',
    description: 'A grid of photos with captions.',
    Icon: GalleryHorizontal,
    data: { background: 'white', images: [] },
    fields: [...heading, list('images', 'Photos', [img('src', 'Photo'), t('alt', 'Photo description'), t('caption', 'Caption (optional)')], { itemLabel: 'caption', addLabel: 'photo' }), background()],
  },
  ctaCustom: {
    label: 'Call-to-action band',
    description: 'A coloured band with a heading and up to two buttons.',
    Icon: Megaphone,
    data: { style: 'purple', title: 'Talk to us', buttonLabel: 'Contact us', buttonLink: '/contact' },
    fields: [t('eyebrow', 'Small label'), t('title', 'Heading'), ta('text', 'Text'), ...button(), ...button(2), sel('style', 'Colour', [['purple', 'Brand purple'], ['red', 'Red'], ['dark', 'Dark']], 'purple')],
  },
  html: {
    label: 'Custom HTML',
    description: 'Paste your own HTML or an embed (Google Map, Google Form, YouTube). Scripts are removed for safety.',
    Icon: Code2,
    data: { background: 'white', width: 'full', html: '' },
    fields: [
      { k: 'html', label: 'HTML', type: 'code', hint: 'Allowed embeds: YouTube, Google Maps and Google Forms iframes. <script> tags and event handlers are removed.' },
      sel('width', 'Width', [['full', 'Full width'], ['narrow', 'Reading width']], 'full'),
      background(),
    ],
  },
  spacer: {
    label: 'Space',
    description: 'Empty space between two blocks.',
    Icon: MoveVertical,
    data: { size: 'medium' },
    fields: [sel('size', 'Height', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']], 'medium')],
  },
};

export const builtinIcon = Sparkles;

export const blockLabel = (b) => GENERIC_BLOCKS[b.type]?.label || BUILTIN_BLOCKS[b.type]?.label || b.type;

/** A short preview line for a collapsed block. */
export function blockSummary(b) {
  const d = b.data || {};
  const text = d.title || d.html || d.url || d.items?.[0]?.title || d.items?.[0]?.q || '';
  return String(text).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
}

const rid = () => Math.random().toString(36).slice(2, 9);

export function newBlock(type) {
  if (GENERIC_BLOCKS[type]) return { id: `${type}-${rid()}`, type, data: structuredClone(GENERIC_BLOCKS[type].data) };
  return { id: type === 'cta' ? `cta-${rid()}` : type, type };
}

export function duplicateBlock(b) {
  return { ...structuredClone(b), id: `${b.type}-${rid()}` };
}
