import DOMPurify from 'dompurify';

// Only embeds from these services may appear as iframes: YouTube, Google Maps, Google Forms.
const IFRAME_OK = /^https:\/\/((www\.)?(youtube-nocookie\.com|youtube\.com)\/embed\/|www\.google\.com\/maps\/embed|maps\.google\.com\/maps|docs\.google\.com\/forms\/)/;
let hooked = false;
function setupPurify() {
  if (hooked) return;
  hooked = true;
  DOMPurify.addHook('uponSanitizeElement', (node, data) => {
    if (data.tagName === 'iframe') {
      const src = node.getAttribute('src') || '';
      if (!IFRAME_OK.test(src)) node.parentNode?.removeChild(node);
    }
  });
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && /^https?:\/\//.test(node.getAttribute('href') || '') && !node.getAttribute('href').includes(window.location.host)) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
    if (node.tagName === 'IMG') node.setAttribute('loading', 'lazy');
  });
}

/** Shows rich text from the admin editor, sanitised so only safe HTML reaches the page. */
export default function RichContent({ html, className = '' }) {
  setupPurify();
  const clean = DOMPurify.sanitize(html || '', {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target', 'loading', 'referrerpolicy'],
    FORBID_TAGS: ['style', 'form', 'input', 'button'],
  });
  return <div className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
