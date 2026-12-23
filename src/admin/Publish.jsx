import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CloudUpload, Eye, FileText, History, Newspaper, Search, Undo2, X } from 'lucide-react';
import { CONTENT_GROUPS } from './contentSchema';
import { api } from './lib/api';
import { formatDateTime, timeAgo } from './lib/format';
import { published } from './lib/publish';
import { Button, Card, CardTitle, Empty, ErrorNote, Modal, PageHeader, Pill, Spinner, useToast } from './ui';

/* Admin → Publish changes: review every saved draft, preview the website with them, then put them live together. */

const GROUP_LABEL = Object.fromEntries(CONTENT_GROUPS.map((g) => [g.key, g.label]));
const SECTION_LABEL = { business: 'Business & contact details', specs: 'Specifications', cta: '“Get the price” band (all pages)' };
const pageName = (k) => GROUP_LABEL[k] || k;

const ITEM_ACTION = {
  new: ['New', 'green', 'Goes live on the website'],
  edit: ['Edited', 'slate', 'Changes go live'],
  unpublish: ['Hide', 'amber', 'Will be taken off the website'],
  delete: ['Delete', 'red', 'Will be deleted from the website'],
  hidden: ['Edited', 'slate', 'Stays hidden from visitors'],
};

/** Human description of one pending change. */
function describe(c) {
  if (c.type === 'restore') return { title: `Went back to the version before ${formatDateTime(c.from)}`, Icon: Undo2 };
  if (c.type === 'site') {
    const [a, b, k] = c.path;
    if (a === 'layouts') return { title: `${pageName(b)} page`, detail: 'Blocks added, removed, hidden or moved', Icon: FileText, to: '/website' };
    if (a === 'seo') return { title: b === 'global' ? 'SEO: site-wide settings' : `SEO: ${pageName(k)} page`, detail: 'Search and sharing settings', Icon: Search, to: '/seo' };
    if (SECTION_LABEL[a]) return { title: SECTION_LABEL[a], detail: 'Text edited', Icon: FileText, to: '/website' };
    return { title: `${pageName(a)} page`, detail: 'Text or photos edited', Icon: FileText, to: '/website' };
  }
  const [tag, tone, detail] = ITEM_ACTION[c.action] || ITEM_ACTION.edit;
  const isPost = c.type === 'post';
  return {
    title: `${isPost ? 'Blog post' : 'Custom page'}: ${c.title}`,
    detail: `${detail} · ${isPost ? '/blog/' : '/'}${c.slug}`,
    Icon: isPost ? Newspaper : FileText,
    to: `${isPost ? '/blog' : '/custom-pages'}/${c.id}`,
    tag,
    tone,
  };
}

export function PublishPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null); // { kind: 'publish' | 'discardAll' | 'restore', entry? }

  const load = useCallback(() => api('/admin/publish').then(({ data: d }) => setData(d)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn, message) => {
    setBusy(true);
    try {
      await fn();
      if (message) toast(message);
      published();
      await load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const publishAll = () => run(() => api('/admin/publish', { method: 'POST' }), 'Published. The website now shows all your changes.');
  const discardOne = (c) => run(() => api('/admin/publish/discard', { method: 'POST', body: c.type === 'site' ? { type: 'site', path: c.path } : { type: c.type, id: c.id } }), 'Change discarded');
  const discardAll = () => run(() => api('/admin/publish/discard', { method: 'POST', body: { all: true } }), 'All unpublished changes discarded');
  const restore = (entry) => run(() => api(`/admin/publish/restore/${entry.id}`, { method: 'POST' }), 'The website is back to the earlier version.');

  if (error) return <ErrorNote text={error} />;
  if (!data) return <Spinner />;

  const { changes, history } = data;
  const n = changes.length;

  return (
    <>
      <PageHeader
        title="Publish changes"
        subtitle="Everything you edit is saved as a draft first. Check it here, preview the website with your changes, then publish them all at once."
        actions={n > 0 && (
          <>
            <Button variant="secondary" as="a" href="/?preview=1" target="_blank" rel="noreferrer"><Eye className="h-4 w-4" /> Preview website</Button>
            <Button variant="accent" disabled={busy} onClick={() => setConfirm({ kind: 'publish' })}><CloudUpload className="h-4 w-4" /> Publish {n} change{n === 1 ? '' : 's'}</Button>
          </>
        )}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardTitle action={n > 0 && <button disabled={busy} onClick={() => setConfirm({ kind: 'discardAll' })} className="text-sm font-semibold text-red-700 hover:underline">Discard all</button>}>
            {n ? `${n} unpublished change${n === 1 ? '' : 's'}` : 'Unpublished changes'}
          </CardTitle>
          {n === 0 ? (
            <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
              <CheckCircle2 className="h-9 w-9 text-green-600" />
              <p className="font-semibold">Everything is live.</p>
              <p className="max-w-sm text-sm text-slate-500">When you save a draft in Page content, SEO, Custom pages or Blog, it appears here until you publish it.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {changes.map((c) => {
                const d = describe(c);
                const key = c.type === 'site' ? c.path.join('.') : `${c.type}-${c.id}`;
                return (
                  <li key={key} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-admin-muted"><d.Icon className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-semibold">
                        {d.to ? <Link to={d.to} className="hover:text-brand">{d.title}</Link> : d.title}
                        {d.tag && <Pill tone={d.tone}>{d.tag}</Pill>}
                      </p>
                      {d.detail && <p className="truncate text-sm text-slate-500">{d.detail}</p>}
                    </div>
                    <button disabled={busy} onClick={() => discardOne(c)} title="Discard this change" aria-label={`Discard: ${d.title}`} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-red-50 hover:text-red-700">
                      <X className="h-4 w-4" /> Discard
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle><span className="inline-flex items-center gap-2"><History className="h-4 w-4" /> Publish history</span></CardTitle>
          {history.length === 0 ? <Empty>Nothing published yet. Each publish is saved here so it can be undone.</Empty> : (
            <ul className="divide-y divide-line">
              {history.map((h, i) => {
                const items = (h.summary || []).map((c) => describe(c).title);
                return (
                  <li key={h.id} className="px-5 py-3">
                    <p className="text-sm font-semibold">{formatDateTime(h.created_at)} <span className="font-normal text-slate-500">· {timeAgo(h.created_at)}</span></p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500" title={items.join('\n')}>
                      {items.length === 1 ? items[0] : `${items.length} changes: ${items.slice(0, 2).join(', ')}${items.length > 2 ? '…' : ''}`}
                    </p>
                    <button disabled={busy} onClick={() => setConfirm({ kind: 'restore', entry: h })} className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                      <Undo2 className="h-3.5 w-3.5" /> {i === 0 ? 'Undo this publish' : 'Go back to before this'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {confirm?.kind === 'publish' && (
        <Modal title="Publish all changes?" onClose={() => setConfirm(null)} footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Not yet</Button><Button variant="accent" disabled={busy} onClick={publishAll}>{busy ? 'Publishing…' : `Publish ${n} change${n === 1 ? '' : 's'}`}</Button></>}>
          <p className="text-sm text-slate-600">All {n} change{n === 1 ? '' : 's'} will appear on the website together. The current version is saved, so you can undo this from Publish history.</p>
        </Modal>
      )}
      {confirm?.kind === 'discardAll' && (
        <Modal title="Discard all unpublished changes?" onClose={() => setConfirm(null)} footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep them</Button><Button variant="accent" disabled={busy} onClick={discardAll}>Discard all</Button></>}>
          <p className="text-sm text-slate-600">Every draft goes back to what is live on the website now. This can&apos;t be undone.</p>
        </Modal>
      )}
      {confirm?.kind === 'restore' && (
        <Modal title="Go back to an earlier version?" onClose={() => setConfirm(null)} footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Cancel</Button><Button variant="accent" disabled={busy} onClick={() => restore(confirm.entry)}>{busy ? 'Restoring…' : 'Restore'}</Button></>}>
          <p className="text-sm text-slate-600">
            The website goes back to how it was just before {formatDateTime(confirm.entry.created_at)}: page content, SEO, custom pages and blog posts.
            {n > 0 && <> Your {n} unpublished change{n === 1 ? ' is' : 's are'} discarded too.</>} The current version is saved first, so this can be undone.
          </p>
        </Modal>
      )}
    </>
  );
}
