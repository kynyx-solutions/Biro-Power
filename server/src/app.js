import express from 'express';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import siteRoutes from './routes/site.js';
import { adminCms, publicCms } from './routes/cms.js';
import publishRoutes from './routes/publish.js';
import { requireAdmin } from './auth.js';
import { previewMode } from './drafts.js';

const app = express();

// Behind Vercel's proxy, so req.ip is the visitor's address (used to throttle logins and the form).
app.set('trust proxy', 1);
app.disable('x-powered-by');
// 5 MB: image uploads arrive as base64 JSON (Vercel's request limit is 4.5 MB; images are resized first).
app.use(express.json({ limit: '5mb' }));

// ?preview=1 + admin token: the website shows unpublished drafts (see drafts.js).
app.use('/api', previewMode);

app.get('/api/health', (req, res) => res.json({ success: true }));
app.use('/api', publicRoutes);
app.use('/api', siteRoutes);
app.use('/api', publicCms);
app.use('/api/admin/cms', requireAdmin, adminCms);
app.use('/api/admin/publish', requireAdmin, publishRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => res.status(404).json({ success: false, message: 'Not found.' }));

// Express 5 passes errors from async handlers here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
  if (status >= 500) console.error('[api]', err);
  // TEMPORARY (remove after diagnosing the production admin error): show the cause on admin API errors.
  const detail = status >= 500 && req.path.startsWith('/api/admin') ? ` (${String(err.message || err.code || 'unknown').slice(0, 240)})` : '';
  res.status(status).json({ success: false, message: status >= 500 ? `Something went wrong on the server.${detail}` : err.message });
});

export default app;
