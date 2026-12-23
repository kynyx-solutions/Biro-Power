import { useState } from 'react';
import { CheckCircle2, ExternalLink, Info, TriangleAlert, XCircle } from 'lucide-react';
import { PAGES } from '../content/defaults';
import { useSiteContent } from './lib/siteContent';
import { FieldEditor } from './fields';
import { SaveBar } from './WebsitePages';
import { Card, CardTitle, ErrorNote, Field, Input, PageHeader, Spinner, useToast } from './ui';

const TITLE = [30, 60];
const DESC = [70, 160];
const base = (g) => String(g.siteUrl || '').replace(/\/+$/, '');

/** Everything worth fixing, worst first. level: error | warn | info. */
function checkSeo(c) {
  const g = c.seo.global;
  const out = [];
  const add = (level, page, text) => out.push({ level, page, text });

  if (!/^https:\/\//.test(g.siteUrl || '')) add('error', null, 'Website address must start with https:// (Site settings).');
  else if (/vercel\.app/.test(g.siteUrl)) add('warn', null, 'The site still uses a vercel.app address. Connect biropower.in in Vercel and update the website address here; a real domain ranks and converts better.');
  if (!g.gscVerification) add('warn', null, 'Google Search Console is not verified. Add the verification code, then submit the sitemap in Search Console.');
  if (!/^G-[A-Z0-9]+$/i.test(g.gaId || '')) add('info', null, 'Google Analytics is not set up, so you cannot see visitors and which pages bring enquiries.');
  if (String(c.business.reaperAlt || '').length < 30) add('warn', null, 'The main product photo needs a descriptive alt text (Business & contact).');
  if ((c.faq.items || []).length < 3) add('info', 'faq', 'Add at least 3 FAQs to be eligible for FAQ results in Google.');

  const titles = {};
  const descs = {};
  for (const p of PAGES) {
    const s = c.seo.pages[p.key] || {};
    const t = (s.title || '').trim();
    const d = (s.description || '').trim();
    if (s.noindex) add('warn', p.key, `${p.label} is hidden from Google (noindex).`);
    if (!t) add('error', p.key, `${p.label} has no SEO title.`);
    else if (t.length > TITLE[1]) add('warn', p.key, `${p.label} title is ${t.length} characters; Google cuts it after about ${TITLE[1]}.`);
    else if (t.length < TITLE[0]) add('info', p.key, `${p.label} title is short (${t.length}). Use ${TITLE[0]}–${TITLE[1]} characters with "battery reaper" and "Bihar".`);
    if (!d) add('error', p.key, `${p.label} has no meta description.`);
    else if (d.length > DESC[1]) add('warn', p.key, `${p.label} description is ${d.length} characters; Google cuts it after about ${DESC[1]}.`);
    else if (d.length < DESC[0]) add('info', p.key, `${p.label} description is short (${d.length}). Aim for ${DESC[0]}–${DESC[1]} characters.`);
    if (t) (titles[t.toLowerCase()] ||= []).push(p.label);
    if (d) (descs[d.toLowerCase()] ||= []).push(p.label);
  }
  for (const pages of Object.values(titles)) if (pages.length > 1) add('error', null, `Same title on ${pages.join(' and ')}. Every page needs its own title.`);
  for (const pages of Object.values(descs)) if (pages.length > 1) add('warn', null, `Same description on ${pages.join(' and ')}.`);

  const rank = { error: 0, warn: 1, info: 2 };
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}

const scoreOf = (issues) => Math.max(0, 100 - issues.reduce((n, i) => n + (i.level === 'error' ? 15 : i.level === 'warn' ? 6 : 2), 0));

const ICON = {
  error: <XCircle className="h-4 w-4 shrink-0 text-red-600" />,
  warn: <TriangleAlert className="h-4 w-4 shrink-0 text-amber-600" />,
  info: <Info className="h-4 w-4 shrink-0 text-sky-600" />,
};

function Meter({ n, range }) {
  const [lo, hi] = range;
  const tone = n === 0 || n > hi ? 'text-red-700' : n < lo ? 'text-amber-700' : 'text-emerald-700';
  return <span className={`text-xs font-semibold ${tone}`}>{n} / {hi}</span>;
}

function GooglePreview({ url, title, description }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4" aria-label="Google search preview">
      <p className="truncate text-xs text-slate-600">{url}</p>
      <p className="mt-1 line-clamp-1 text-lg leading-snug text-[#1a0dab]">{title || 'No title'}</p>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{description || 'No description. Google will pick some text from the page.'}</p>
    </div>
  );
}

export function SeoPage() {
  const s = useSiteContent();
  const [open, setOpen] = useState('home');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  if (s.error) return <ErrorNote text={s.error} />;
  if (!s.draft) return <Spinner />;

  const c = s.draft;
  const g = c.seo.global;
  const issues = checkSeo(c);
  const score = scoreOf(issues);
  const setG = (k, v) => s.setDraft((d) => ({ ...d, seo: { ...d.seo, global: { ...d.seo.global, [k]: v } } }));
  const setP = (key, k, v) => s.setDraft((d) => ({ ...d, seo: { ...d.seo, pages: { ...d.seo.pages, [key]: { ...d.seo.pages[key], [k]: v } } } }));

  const save = async () => {
    setBusy(true);
    try {
      await s.save();
      toast('Draft saved. Press “Publish changes” to put it on the website.');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const gsc = (v) => (v.match(/content=["']([^"']+)["']/)?.[1] || v).trim();

  return (
    <>
      <PageHeader title="SEO" subtitle="How the website appears in Google and when links are shared on WhatsApp." />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit">
          <CardTitle>SEO health</CardTitle>
          <div className="p-5">
            <div className="flex items-end gap-2">
              <span className={`font-display text-7xl font-extrabold leading-none ${score >= 85 ? 'text-emerald-700' : score >= 60 ? 'text-amber-600' : 'text-red-700'}`}>{score}</span>
              <span className="mb-2 text-sm text-slate-500">/ 100</span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{issues.length === 0 ? 'Everything looks good.' : `${issues.length} thing${issues.length > 1 ? 's' : ''} to improve`}</p>
            <ul className="mt-4 space-y-2.5">
              {issues.map((i, n) => (
                <li key={n} className="flex gap-2 text-sm">
                  {ICON[i.level]}
                  <button className="text-left hover:text-brand" onClick={() => i.page && setOpen(i.page)}>{i.text}</button>
                </li>
              ))}
              {issues.length === 0 && <li className="flex gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> No issues found.</li>}
            </ul>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardTitle>Site settings</CardTitle>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <Field label="Website address" hint="Used for canonical links, the sitemap and share previews. Change it only if the domain changes.">
                <Input value={g.siteUrl} onChange={(e) => setG('siteUrl', e.target.value.trim())} placeholder="https://biropower.in" />
              </Field>
              <Field label="Site name" hint="Shown in link previews.">
                <Input value={g.siteName} onChange={(e) => setG('siteName', e.target.value)} />
              </Field>
              <Field label="Google Search Console verification" hint='Search Console → Add property → HTML tag. Paste the whole tag or just the code.'>
                <Input value={g.gscVerification} onChange={(e) => setG('gscVerification', gsc(e.target.value))} placeholder='<meta name="google-site-verification" content="…">' />
              </Field>
              <Field label="Google Analytics 4 ID" hint="Looks like G-XXXXXXXXXX. Leave empty to turn analytics off.">
                <Input value={g.gaId} onChange={(e) => setG('gaId', e.target.value.trim())} placeholder="G-XXXXXXXXXX" />
              </Field>
              <div className="sm:col-span-2">
                <FieldEditor field={{ k: 'defaultOgImage', label: 'Default share image', type: 'image', hint: 'Shown when a page is shared on WhatsApp, Facebook or LinkedIn and has no image of its own. Best size 1200×630.' }} value={g.defaultOgImage} onChange={(v) => setG('defaultOgImage', v)} />
              </div>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line px-5 py-4 text-sm font-semibold text-brand">
              <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">sitemap.xml <ExternalLink className="h-3.5 w-3.5" /></a>
              <a href="/robots.txt" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">robots.txt <ExternalLink className="h-3.5 w-3.5" /></a>
              <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">Google Search Console <ExternalLink className="h-3.5 w-3.5" /></a>
              <a href="https://business.google.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">Google Business Profile <ExternalLink className="h-3.5 w-3.5" /></a>
            </div>
          </Card>

          <Card>
            <CardTitle>Pages</CardTitle>
            <div className="divide-y divide-line">
              {PAGES.map((p) => {
                const ps = c.seo.pages[p.key] || {};
                const url = `${base(g)}${p.path}`;
                const pageIssues = issues.filter((i) => i.page === p.key);
                const isOpen = open === p.key;
                return (
                  <div key={p.key}>
                    <button className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-admin-bg" onClick={() => setOpen(isOpen ? null : p.key)} aria-expanded={isOpen}>
                      <span className="flex-1 font-semibold">{p.label} <span className="font-normal text-slate-500">{p.path}</span></span>
                      {ps.noindex && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">Hidden</span>}
                      {pageIssues.length ? ICON[pageIssues[0].level] : <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    </button>
                    {isOpen && (
                      <div className="space-y-5 bg-admin-bg/60 px-5 pb-5 pt-2">
                        <GooglePreview url={url} title={ps.title} description={ps.description} />
                        <label className="block">
                          <span className="mb-1.5 flex justify-between text-sm font-semibold">SEO title <Meter n={(ps.title || '').length} range={TITLE} /></span>
                          <Input value={ps.title || ''} onChange={(e) => setP(p.key, 'title', e.target.value)} />
                        </label>
                        <label className="block">
                          <span className="mb-1.5 flex justify-between text-sm font-semibold">Meta description <Meter n={(ps.description || '').length} range={DESC} /></span>
                          <textarea rows={3} value={ps.description || ''} onChange={(e) => setP(p.key, 'description', e.target.value)} className="w-full rounded-lg border border-line-strong bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15" />
                        </label>
                        <FieldEditor field={{ k: 'ogImage', label: 'Share image for this page', type: 'image', hint: 'Optional. Uses the default share image when empty.' }} value={ps.ogImage} onChange={(v) => setP(p.key, 'ogImage', v)} />
                        <label className="flex items-start gap-3">
                          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#45047A]" checked={Boolean(ps.noindex)} onChange={(e) => setP(p.key, 'noindex', e.target.checked)} />
                          <span className="text-sm"><b>Hide this page from Google</b><br /><span className="text-slate-500">Adds noindex and removes it from the sitemap. Use only for pages you don&apos;t want found.</span></span>
                        </label>
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-brand">
                          <a href={p.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">View page <ExternalLink className="h-3.5 w-3.5" /></a>
                          <a href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">Rich Results Test <ExternalLink className="h-3.5 w-3.5" /></a>
                          <a href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">PageSpeed <ExternalLink className="h-3.5 w-3.5" /></a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardTitle>Done automatically</CardTitle>
            <ul className="space-y-2 p-5 text-sm text-slate-700">
              {[
                'A sitemap.xml listing every page that is not hidden, updated when you publish.',
                'A robots.txt that lets Google crawl the site but keeps /admin and the API out.',
                'Google structured data: company and local business details, the Byjo product and its specs, FAQs as FAQ results, and breadcrumbs.',
                'Title, description, canonical link and WhatsApp/Facebook share previews in the page HTML, so they work even for crawlers that do not run JavaScript.',
                'Pages that do not exist return a real 404, so Google does not index them.',
              ].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{t}</li>)}
            </ul>
          </Card>
        </div>
      </div>

      <SaveBar dirty={s.dirty} busy={busy} onSave={save} onDiscard={s.discard} hasDraft={s.hasDraft} />
    </>
  );
}
