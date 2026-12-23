import { useContent } from '../content/context';
import RichContent from './RichContent';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Shows a field that may be plain text or HTML from the rich editor.
 * Plain text keeps line breaks; HTML is sanitised. {phone} becomes a tap-to-call link.
 */
export default function Rich({ value, className = '', as = 'div' }) {
  const { c, links } = useContent();
  const raw = String(value || '');
  const phone = `<a href="${esc(links.phoneHref)}">${esc(c.business.phoneLabel)}</a>`;
  if (/<[a-z][\s\S]*>/i.test(raw)) return <RichContent html={raw.replace(/\{phone\}/g, phone)} className={className} />;
  const html = raw.split(/\n\s*\n/).map((para) => `<p>${esc(para).replace(/\n/g, '<br />').replace(/\{phone\}/g, phone)}</p>`).join('');
  if (as === 'inline') return <RichContent html={html} className={`rich-inline ${className}`} />;
  return <RichContent html={html} className={className} />;
}
