import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { RESERVED_SLUGS } from '../content/defaults';
import { blocksText } from '../content/blocks';
import { BlockBuilder } from './BlockBuilder';
import { newBlock } from './blockTypes';
import { api } from './lib/api';
import { formatDate, timeAgo } from './lib/format';
import { draftsChanged } from './lib/publish';
import { FieldEditor } from './fields';
import { RichEditor } from './RichEditor';
import { Button, Card, CardTitle, Empty, ErrorNote, Field, Input, Modal, PageHeader, Pill, Select, Spinner, Textarea, useToast } from './ui';

/* Custom pages and blog posts share one list and one editor. */
const KINDS = {
  pages: {
    title: 'Custom pages',
    one: 'page',
    subtitle: 'Create new pages, such as a subsidy guide, warranty or a campaign page. Published pages live at biropower.in/your-address.',
    urlOf: (slug) => `/${slug}`,
    empty: 'No custom pages yet. Press “New page” to create one.',
  },
  posts: {
    title: 'Blog',
    one: 'post',
    subtitle: 'Write harvest tips, battery care guides, field demo stories and news. Posts appear at /blog.',
    urlOf: (slug) => `/blog/${slug}`,
    empty: 'No posts yet. Regular posts about harvesting in Bihar help the website rank in Google.',
  },
};

const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const textOf = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const toLocal = (iso) => (iso ? new Date(new Date(iso).getTime() + 5.5 * 3600000).toISOString().slice(0, 16) : '');
const fromLocal = (v) => (v ? `${v}:00+05:30` : null);

/* ── List ─────────────────────────────────────────────────── */

/** What "Publish changes" will do to an item. */
const PENDING = {
  new: ['Goes live when you publish', 'purple'],
  edit: ['Unpublished changes', 'purple'],
  unpublish: ['Will be hidden', 'amber'],
  delete: ['Will be deleted', 'red'],
};

function LivePill({ status, publishedAt }) {
  if (status !== 'published') return <Pill tone="slate">Not on website</Pill>;
  if (publishedAt && new Date(publishedAt) > new Date()) return <Pill tone="amber">Scheduled</Pill>;
  return <Pill tone="green">Live</Pill>;
}

export function CmsList({ kind }) {
  const k = KINDS[kind];
  const navigate = useNavigate();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setRows(null);
    api(`/admin/cms/${kind}`).then(({ data }) => setRows(data)).catch((e) => setError(e.message));
  }, [kind]);

  return (
    <>
      <PageHeader title={k.title} subtitle={k.subtitle} actions={<Button onClick={() => navigate(`/${kind === 'pages' ? 'custom-pages' : 'blog'}/new`)}><Plus className="h-4 w-4" /> New {k.one}</Button>} />
      <ErrorNote text={error} />
      <Card>
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty>{k.empty}</Empty> : (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-admin-muted">
                  {r.coverImage ? <img src={r.coverImage} alt="" className="h-full w-full object-cover" /> : <span className="text-xs text-slate-400">No image</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/${kind === 'pages' ? 'custom-pages' : 'blog'}/${r.id}`} className="font-semibold hover:text-brand">{r.title}</Link>
                  <p className="truncate text-sm text-slate-500">
                    {k.urlOf(r.slug)}
                    {r.status === 'published' && r.publishedAt ? ` · published ${formatDate(r.publishedAt)}` : ` · edited ${timeAgo(r.updatedAt)}`}
                    {kind === 'posts' && r.tags?.length ? ` · ${r.tags.join(', ')}` : ''}
                    {kind === 'pages' && r.showInNav ? ' · in menu' : ''}
                  </p>
                </div>
                {r.pending && <Pill tone={PENDING[r.pending][1]}>{PENDING[r.pending][0]}</Pill>}
                <LivePill status={r.liveStatus} publishedAt={r.publishedAt} />
                {r.liveStatus === 'published' && <a href={k.urlOf(r.slug)} target="_blank" rel="noreferrer" className="text-brand" aria-label="View on website"><ExternalLink className="h-4 w-4" /></a>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

/* ── Editor ───────────────────────────────────────────────── */

const BLANK = {
  title: '', slug: '', excerpt: '', contentHtml: '', coverImage: '', status: 'published', publishedAt: null,
  seoTitle: '', seoDescription: '', ogImage: '', noindex: false,
  author: 'Biro Power', tags: [], showInNav: false, navLabel: '', navOrder: 0, showCta: true, blocks: [],
};

/** A new custom page starts with a heading and a text block. */
function starterBlocks(title = '') {
  const head = newBlock('pageHeading');
  head.data.title = title;
  const text = newBlock('richText');
  text.data.html = '';
  return [head, text];
}

/** Pages made before the block builder: turn their single editor content into blocks. */
function withBlocks(d) {
  if (d.blocks?.length) return d;
  const blocks = starterBlocks(d.title);
  Object.assign(blocks[0].data, { lede: d.excerpt || '', image: d.coverImage || '' });
  blocks[1].data.html = d.contentHtml || '';
  return { ...d, blocks };
}

function Meter({ n, max }) {
  return <span className={`text-xs font-semibold ${n > max ? 'text-red-700' : 'text-slate-500'}`}>{n} / {max}</span>;
}

export function CmsEditor({ kind }) {
  const k = KINDS[kind];
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const toast = useToast();
  const [doc, setDoc] = useState(isNew ? (kind === 'pages' ? { ...BLANK, blocks: starterBlocks() } : BLANK) : null);
  const [saved, setSaved] = useState(isNew ? null : '');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const listPath = `/${kind === 'pages' ? 'custom-pages' : 'blog'}`;

  const load = useCallback(() => {
    if (isNew) return;
    api(`/admin/cms/${kind}/${id}`).then(({ data }) => {
      let d = { ...BLANK, ...data, tags: data.tags || [], blocks: data.blocks || [] };
      if (kind === 'pages') d = withBlocks(d);
      setDoc(d);
      setSaved(JSON.stringify(d));
    }).catch((e) => setError(e.message));
  }, [id, isNew, kind]);
  useEffect(() => { load(); }, [load]);

  const dirty = doc && JSON.stringify(doc) !== saved;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (key, v) => setDoc((d) => ({ ...d, [key]: v }));
  const bodyText = useMemo(() => (kind === 'pages' ? blocksText(doc?.blocks) : textOf(doc?.contentHtml)), [kind, doc?.blocks, doc?.contentHtml]);
  const words = bodyText.split(' ').filter(Boolean).length;

  if (error) return <ErrorNote text={error} />;
  if (!doc) return <Spinner />;

  const setTitle = (v) => setDoc((d) => {
    const next = { ...d, title: v, slug: slugTouched ? d.slug : slugify(v) };
    // Keep the page heading in step with the title until the heading is edited on its own.
    const head = d.blocks?.[0];
    if (kind === 'pages' && head?.type === 'pageHeading' && [d.title, ''].includes(head.data?.title || '')) {
      next.blocks = [{ ...head, data: { ...head.data, title: v } }, ...d.blocks.slice(1)];
    }
    return next;
  });
  const slugProblem = !doc.slug ? 'Add a web address.' : kind === 'pages' && RESERVED_SLUGS.includes(doc.slug) ? 'This address is already used by the website.' : '';
  const url = k.urlOf(doc.slug || 'your-address');
  const seoTitle = doc.seoTitle || `${doc.title || 'Title'} | Byjo by Biro Power`;
  const seoDesc = doc.seoDescription || doc.excerpt || bodyText.slice(0, 155);

  const save = async () => {
    if (doc.title.trim().length < 2) return toast('Add a title first', 'error');
    if (slugProblem) return toast(slugProblem, 'error');
    setBusy(true);
    try {
      const { pending: _p, liveStatus: _l, ...body } = doc;
      const { data } = isNew
        ? await api(`/admin/cms/${kind}`, { method: 'POST', body })
        : await api(`/admin/cms/${kind}/${id}`, { method: 'PATCH', body });
      let d = { ...BLANK, ...data, tags: data.tags || [], blocks: data.blocks || [] };
      if (kind === 'pages') d = withBlocks(d);
      setDoc(d);
      setSaved(JSON.stringify(d));
      draftsChanged();
      toast(data.pending ? 'Draft saved. Press “Publish changes” to put it on the website.' : 'Saved. Nothing to publish: it matches the website.');
      if (isNew) navigate(`${listPath}/${data.id}`, { replace: true });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    const { deleted } = await api(`/admin/cms/${kind}/${id}`, { method: 'DELETE' });
    draftsChanged();
    setConfirmDelete(false);
    if (deleted) {
      toast(`${k.one[0].toUpperCase()}${k.one.slice(1)} deleted`);
      navigate(listPath);
    } else {
      toast('It will be removed from the website when you publish changes.');
      load();
    }
  };

  const keep = async () => {
    await api('/admin/publish/discard', { method: 'POST', body: { type: kind === 'pages' ? 'page' : 'post', id } });
    draftsChanged();
    load();
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !doc.tags.includes(t) && doc.tags.length < 8) set('tags', [...doc.tags, t]);
    setTagInput('');
  };

  return (
    <>
      <Link to={listPath} className="text-sm font-semibold text-brand">← {k.title}</Link>
      <div className="mb-5 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-wide">{isNew ? `New ${k.one}` : `Edit ${k.one}`}</h1>
        <div className="flex items-center gap-2">
          {dirty && <span className="text-sm font-semibold text-accent">Unsaved changes</span>}
          {!isNew && doc.pending && doc.status === 'published' && <a href={`${url}?preview=1`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Preview <Eye className="h-4 w-4" /></a>}
          {!isNew && doc.liveStatus === 'published' && <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">View live <ExternalLink className="h-4 w-4" /></a>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <Input value={doc.title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === 'posts' ? 'Post title, e.g. How to charge your Byjo reaper' : 'Page title, e.g. Bihar reaper subsidy guide'} className="!py-3 !text-xl !font-semibold" aria-label="Title" />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-500">Web address:</span>
            <span className="text-slate-500">{kind === 'posts' ? '/blog/' : '/'}</span>
            <input value={doc.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} className="min-w-[200px] flex-1 rounded-md border border-line bg-white px-2 py-1 text-sm" aria-label="Web address" />
          </div>
          {slugProblem && doc.title && <p className="text-sm font-semibold text-red-700">{slugProblem}</p>}
          {kind === 'pages' ? (
            <>
              <BlockBuilder
                blocks={doc.blocks}
                onChange={(v) => set('blocks', v)}
                renderBuiltin={() => <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">This is one of the website&apos;s designed sections. Edit its words in Website → Page content; they are the same everywhere it appears.</p>}
              />
              <p className="text-xs text-slate-500">{words} words. Drag blocks by the handle to reorder. Drop photos on any image box to upload.</p>
            </>
          ) : (
            <>
              <RichEditor value={doc.contentHtml} onChange={(v) => set('contentHtml', v)} placeholder="Write your post… Tip: use headings, short paragraphs and photos from the field." />
              <p className="text-xs text-slate-500">{words} words · about {Math.max(1, Math.round(words / 200))} min read. Drag or paste images straight into the editor. Press HTML to edit the code.</p>
            </>
          )}
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle>Publish</CardTitle>
            <div className="space-y-4 p-5">
              {doc.pending === 'delete' && (
                <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                  This {k.one} will be deleted when you publish changes. <button onClick={keep} className="font-semibold underline">Keep it</button>
                </div>
              )}
              <p className="flex items-center gap-2 text-sm">On the website now: <LivePill status={isNew ? 'draft' : doc.liveStatus} publishedAt={doc.publishedAt} /></p>
              <Field label="After publishing">
                <Select value={doc.status} onChange={(e) => set('status', e.target.value)}>
                  <option value="published">Show on the website</option>
                  <option value="draft">Keep hidden</option>
                </Select>
              </Field>
              {kind === 'posts' && doc.status === 'published' && (
                <Field label="Publish date" hint="Optional. A future date schedules the post; it appears on that date after you publish changes.">
                  <Input type="datetime-local" value={toLocal(doc.publishedAt)} onChange={(e) => set('publishedAt', fromLocal(e.target.value))} />
                </Field>
              )}
              <Button variant="accent" disabled={busy || !dirty} onClick={save} className="w-full justify-center">{busy ? 'Saving…' : 'Save draft'}</Button>
              <p className="text-xs text-slate-500">
                {dirty ? 'You have unsaved edits.' : doc.pending ? <>Draft saved. It goes live when you press <Link to="/publish" className="font-semibold text-brand underline">Publish changes</Link>.</> : isNew ? '' : 'Everything here is live (or hidden, as chosen).'}
              </p>
              {!isNew && doc.pending !== 'delete' && <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:underline"><Trash2 className="h-4 w-4" /> Delete {k.one}</button>}
            </div>
          </Card>

          <Card>
            <CardTitle>Cover & summary</CardTitle>
            <div className="space-y-4 p-5">
              <FieldEditor field={{ k: 'coverImage', label: 'Cover image', type: 'image', hint: kind === 'posts' ? 'Shown on the blog list and at the top of the post.' : 'Used when the page is shared on WhatsApp or Facebook. Add photos to the page itself with blocks.' }} value={doc.coverImage} onChange={(v) => set('coverImage', v)} />
              <Field label="Short summary" hint="1–2 sentences. Shown on cards and used by Google when no description is set.">
                <Textarea rows={3} value={doc.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
              </Field>
              {kind === 'posts' && (
                <>
                  <Field label="Author"><Input value={doc.author} onChange={(e) => set('author', e.target.value)} /></Field>
                  <div>
                    <span className="mb-1.5 block text-sm font-semibold">Tags</span>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {doc.tags.map((t) => (
                        <span key={t} className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-semibold text-brand">
                          {t}<button onClick={() => set('tags', doc.tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}>×</button>
                        </span>
                      ))}
                    </div>
                    <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); } }} onBlur={addTag} placeholder="e.g. Battery care, then Enter" />
                  </div>
                </>
              )}
            </div>
          </Card>

          {kind === 'pages' && (
            <Card>
              <CardTitle>Menu & layout</CardTitle>
              <div className="space-y-4 p-5">
                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-[#45047A]" checked={doc.showInNav} onChange={(e) => set('showInNav', e.target.checked)} /> Show in the website menu</label>
                {doc.showInNav && (
                  <div className="grid grid-cols-[1fr_80px] gap-3">
                    <Field label="Menu label"><Input value={doc.navLabel} onChange={(e) => set('navLabel', e.target.value)} placeholder={doc.title} /></Field>
                    <Field label="Order"><Input type="number" min="0" max="99" value={doc.navOrder} onChange={(e) => set('navOrder', e.target.value)} /></Field>
                  </div>
                )}
                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-[#45047A]" checked={doc.showCta} onChange={(e) => set('showCta', e.target.checked)} /> Show the &ldquo;Get the price&rdquo; band at the bottom</label>
              </div>
            </Card>
          )}

          <Card>
            <CardTitle>SEO</CardTitle>
            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-line bg-white p-3">
                <p className="truncate text-xs text-slate-600">biropower.in{url}</p>
                <p className="mt-0.5 line-clamp-1 text-base text-[#1a0dab]">{seoTitle}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{seoDesc || 'No description yet.'}</p>
              </div>
              <label className="block">
                <span className="mb-1.5 flex justify-between text-sm font-semibold">SEO title <Meter n={doc.seoTitle.length} max={60} /></span>
                <Input value={doc.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} placeholder={seoTitle} />
              </label>
              <label className="block">
                <span className="mb-1.5 flex justify-between text-sm font-semibold">Meta description <Meter n={doc.seoDescription.length} max={160} /></span>
                <Textarea rows={3} value={doc.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} placeholder="Uses the summary when empty" />
              </label>
              <FieldEditor field={{ k: 'ogImage', label: 'Share image', type: 'image', hint: 'Uses the cover image when empty.' }} value={doc.ogImage} onChange={(v) => set('ogImage', v)} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#45047A]" checked={doc.noindex} onChange={(e) => set('noindex', e.target.checked)} /> Hide from Google</label>
            </div>
          </Card>
        </div>
      </div>

      {confirmDelete && (
        <Modal title={`Delete ${k.one}?`} onClose={() => setConfirmDelete(false)} footer={<><Button variant="secondary" onClick={() => setConfirmDelete(false)}>Keep it</Button><Button variant="accent" onClick={remove}>{doc.liveStatus === 'published' ? 'Delete on publish' : 'Delete now'}</Button></>}>
          <p className="text-sm text-slate-600">
            {doc.liveStatus === 'published'
              ? <>“{doc.title}” will be removed from the website when you publish changes. Until then it stays live, and you can keep it.</>
              : <>“{doc.title}” is not on the website, so it is deleted now. This can&apos;t be undone.</>}
          </p>
        </Modal>
      )}
    </>
  );
}
