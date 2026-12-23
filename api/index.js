// Vercel serverless function. vercel.json rewrites every API call, page, sitemap.xml and robots.txt here
// (Vercel does not chain rewrites, so they all point at this one function), and this maps them onto
// the Express app in server/:
//   /api/...                       → as is
//   /sitemap.xml, /robots.txt      → /api/seo/sitemap.xml, /api/seo/robots.txt
//   any page (e.g. /about)         → /api/render?path=/about (the app shell with that page's SEO tags)
import app from '../server/src/app.js';

const SEO_FILES = { '/sitemap.xml': '/api/seo/sitemap.xml', '/robots.txt': '/api/seo/robots.txt' };

export default function handler(req, res) {
  const url = new URL(req.url || '/', 'http://local');
  const page = url.searchParams.get('__render');
  if (page !== null) {
    req.url = `/api/render?path=${encodeURIComponent(page || '/')}`;
  } else if (SEO_FILES[url.pathname]) {
    req.url = SEO_FILES[url.pathname];
  } else if (!url.pathname.startsWith('/api')) {
    req.url = `/api/render?path=${encodeURIComponent(url.pathname)}`;
  }
  return app(req, res);
}
