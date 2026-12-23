import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarCheck, CloudUpload, FilePlus2, FileText, Image, Inbox, Newspaper, LayoutDashboard, LogOut, Menu, Package, Search, Settings, SquareArrowOutUpRight, X } from 'lucide-react';
import { useAuth } from './lib/auth';
import { api } from './lib/api';
import { usePendingCount } from './lib/publish';

const starts = (...prefixes) => (p) => prefixes.some((x) => p === x || p.startsWith(`${x}/`));

// Menu modelled on the Ecotwist admin: grouped, accent bar on the active page, live badges.
const GROUPS = [
  { title: 'Overview', items: [{ to: '/', label: 'Dashboard', Icon: LayoutDashboard, match: (p) => p === '/' }] },
  {
    title: 'Sales',
    items: [
      { to: '/leads', label: 'Leads', Icon: Inbox, badge: 'leads', match: starts('/leads') },
      { to: '/demos', label: 'Field demos', Icon: CalendarCheck, badge: 'demos', match: starts('/demos') },
      { to: '/orders', label: 'Orders', Icon: Package, match: starts('/orders') },
    ],
  },
  {
    title: 'Website',
    items: [
      { to: '/website', label: 'Page content', Icon: FileText, match: starts('/website') },
      { to: '/custom-pages', label: 'Custom pages', Icon: FilePlus2, match: starts('/custom-pages') },
      { to: '/blog', label: 'Blog', Icon: Newspaper, match: starts('/blog') },
      { to: '/seo', label: 'SEO', Icon: Search, match: starts('/seo') },
      { to: '/media', label: 'Media', Icon: Image, match: starts('/media') },
    ],
  },
];

export function Layout({ children }) {
  const { session, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({ leads: 0, due: 0, demos: 0 });
  const pending = usePendingCount();
  const onPublish = location.pathname.startsWith('/publish');

  // Refresh the badges whenever the page changes (e.g. after working a lead).
  useEffect(() => {
    api('/admin/stats')
      .then(({ data }) => setCounts({ leads: data.new, due: data.due, demos: data.upcomingDemos.length }))
      .catch(() => {});
  }, [location.pathname]);

  useEffect(() => setOpen(false), [location.pathname]);

  const badgeText = (badge) => {
    if (badge === 'leads') {
      const parts = [counts.leads && `${counts.leads} new`, counts.due && `${counts.due} due`].filter(Boolean);
      return parts.join(' · ');
    }
    if (badge === 'demos' && counts.demos) return `${counts.demos} upcoming`;
    return '';
  };

  const sidebar = (
    <nav className="flex h-full flex-col bg-night text-slate-300" aria-label="Admin">
      <Link to="/" className="flex items-center gap-3 px-6 pb-4 pt-6">
        <img src="/images/byjo-logo-light.webp" alt="" className="h-11 w-auto" />
        <div>
          <p className="font-display text-xl font-bold uppercase tracking-wide text-white">Biro Power</p>
          <p className="text-[10px] font-semibold tracking-[0.25em] text-[#ff6a5c]">ADMIN</p>
        </div>
      </Link>

      <div className="px-4 pt-1">
        <Link
          to="/publish"
          aria-current={onPublish ? 'page' : undefined}
          className={`flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
            pending ? 'bg-accent text-white shadow-[0_6px_20px_rgba(229,0,0,0.35)] hover:brightness-110' : `text-slate-300 ring-1 ring-white/10 hover:text-white ${onPublish ? 'bg-white/[0.08] text-white' : ''}`
          }`}
        >
          <CloudUpload className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{pending ? 'Publish changes' : 'All changes live'}</span>
          {pending > 0 && <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-accent">{pending}</span>}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {GROUPS.map((g) => (
          <div key={g.title} className="mt-4">
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">{g.title}</p>
            {g.items.map(({ to, label, Icon, badge, match }) => {
              const active = match(location.pathname);
              const b = badge ? badgeText(badge) : '';
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={`mb-0.5 flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-[15px] transition ${
                    active ? 'border-accent bg-white/[0.08] text-white' : 'border-transparent hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {b && <span className="text-xs font-semibold text-[#ff6a5c]">{b}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mx-4 space-y-3 border-t border-white/10 px-2 py-4 text-sm">
        <Link to="/settings" aria-current={location.pathname.startsWith('/settings') ? 'page' : undefined} className={`flex items-center gap-2 hover:text-white ${location.pathname.startsWith('/settings') ? 'text-white' : ''}`}>
          <Settings className="h-4 w-4" aria-hidden="true" /> Settings
        </Link>
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
          <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View website
        </a>
        <p className="truncate text-slate-400" title={session?.email}>{session?.email}</p>
        <button onClick={logout} className="flex items-center gap-2 hover:text-white">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2">
          <img src="/images/byjo-logo.webp" alt="" className="h-8 w-auto" />
          <span className="font-display text-lg font-bold uppercase">Admin</span>
        </Link>
        <div className="flex items-center gap-2">
          {pending > 0 && (
            <Link to="/publish" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white">
              <CloudUpload className="h-4 w-4" aria-hidden="true" /> Publish ({pending})
            </Link>
          )}
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-admin-muted" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-night/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72">
            {sidebar}
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 rounded-lg p-2 text-white hover:bg-white/10" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
