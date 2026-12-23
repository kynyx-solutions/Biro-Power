import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { LoginScreen } from './Login';
import { Layout } from './Layout';
import { Dashboard } from './Dashboard';
import { LeadDetail, LeadList } from './Leads';
import { DemoList } from './Demos';
import { OrderList } from './Orders';
import { SettingsPage } from './Settings';
import { WebsitePages } from './WebsitePages';
import { SeoPage } from './Seo';
import { MediaLibrary } from './Media';
import { PublishPage } from './Publish';

import { ToastProvider } from './ui';

// The page and blog editors (Tiptap) are loaded only when opened, to keep the rest of the admin fast.
const CmsList = lazy(() => import('./Cms').then((m) => ({ default: m.CmsList })));
const CmsEditor = lazy(() => import('./Cms').then((m) => ({ default: m.CmsEditor })));

function Gate() {
  const { session } = useAuth();
  if (!session) return <LoginScreen />;
  return (
    <Layout>
      <Suspense fallback={<p className="py-10 text-center text-sm text-slate-500">Loading…</p>}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<LeadList />} />
        <Route path="/leads/:id" element={<LeadDetail />} />
        <Route path="/demos" element={<DemoList />} />
        <Route path="/orders" element={<OrderList />} />
        <Route path="/website" element={<WebsitePages />} />
        <Route path="/seo" element={<SeoPage />} />
        <Route path="/media" element={<MediaLibrary />} />
        <Route path="/custom-pages" element={<CmsList kind="pages" />} />
        <Route path="/custom-pages/:id" element={<CmsEditor kind="pages" key="pages" />} />
        <Route path="/blog" element={<CmsList kind="posts" />} />
        <Route path="/blog/:id" element={<CmsEditor kind="posts" key="posts" />} />
        <Route path="/publish" element={<PublishPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/admin">
      <AuthProvider>
        <ToastProvider>
          <Gate />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
