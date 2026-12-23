import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { BUILTIN_BLOCKS, DEFAULT_LAYOUTS } from '../content/blocks';
import { CONTENT_GROUPS, getIn, setIn } from './contentSchema';
import { useSiteContent } from './lib/siteContent';
import { FieldEditor } from './fields';
import { BlockBuilder } from './BlockBuilder';
import { Button, Card, CardTitle, ErrorNote, PageHeader, Spinner, useToast } from './ui';
/** Sticky bar under an editor: save the edits as a draft (nothing goes live until "Publish changes"). */
export function SaveBar({ dirty, onSave, onDiscard, busy, hasDraft }) {
  const text = dirty
    ? <b className="text-accent">You have unsaved edits.</b>
    : hasDraft
      ? <>Draft saved. Not on the website yet: press <Link to="/publish" className="font-semibold text-brand underline">Publish changes</Link> when you are ready.</>
      : 'Everything here is live on the website.';
  return (
    <div className={`sticky bottom-0 z-20 -mx-4 mt-6 border-t px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 ${dirty ? 'border-accent/30 bg-white shadow-[0_-8px_24px_rgba(23,12,34,0.08)]' : 'border-line bg-admin-bg'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{text}</p>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={!dirty || busy} onClick={onDiscard}>Undo edits</Button>
          <Button variant="accent" disabled={!dirty || busy} onClick={onSave}>{busy ? 'Saving…' : 'Save draft'}</Button>
        </div>
      </div>
    </div>
  );
}

const SETTINGS = ['business', 'shared'];
const samePath = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ALL_SECTIONS = CONTENT_GROUPS.flatMap((g) => g.sections);

/** The form sections that hold a built-in block's words. */
const sectionsFor = (type) => (BUILTIN_BLOCKS[type]?.paths || []).flatMap((p) => ALL_SECTIONS.filter((sec) => samePath(sec.path, p)));

const BUILTIN_NOTES = {
  cta: 'This band is shared: changing its words changes it on every page.',
  'reaper-specs': 'The spec rows themselves are under Site settings → Specs & call-to-action.',
  'home-hero': 'The product photo is under Site settings → Business & contact.',
};

export function WebsitePages() {
  const s = useSiteContent();
  const [groupKey, setGroupKey] = useState('home');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  if (s.error) return <ErrorNote text={s.error} />;
  if (!s.draft) return <Spinner />;

  const group = CONTENT_GROUPS.find((g) => g.key === groupKey);
  const isPage = Boolean(DEFAULT_LAYOUTS[groupKey]);
  const valuesOf = (obj, sec) => JSON.stringify(sec.fields.map((f) => getIn(obj, [...sec.path, f.k])));
  const sectionChanged = (sec) => valuesOf(s.draft, sec) !== valuesOf(s.defaults, sec);
  const resetSection = (sec) => {
    let next = s.draft;
    for (const f of sec.fields) next = setIn(next, [...sec.path, f.k], getIn(s.defaults, [...sec.path, f.k]));
    s.setDraft(next);
  };
  const setField = (sec, f) => (v) => s.setDraft((d) => setIn(d, [...sec.path, f.k], v));

  const layout = s.draft.layouts?.[groupKey] || DEFAULT_LAYOUTS[groupKey] || [];
  const setLayout = (next) => s.setDraft((d) => setIn(d, ['layouts', groupKey], next));
  const layoutChanged = isPage && JSON.stringify(layout) !== JSON.stringify(DEFAULT_LAYOUTS[groupKey]);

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

  const sectionCard = (sec, { inline = false } = {}) => {
    const body = (
      <>
        {sec.note && <p className="rounded-lg bg-brand-tint px-3 py-2 text-sm text-brand">{sec.note}</p>}
        {sec.fields.map((f) => <FieldEditor key={f.k} field={f} value={getIn(s.draft, [...sec.path, f.k])} onChange={setField(sec, f)} />)}
      </>
    );
    const reset = sectionChanged(sec) && <button onClick={() => resetSection(sec)} className="inline-flex items-center gap-1 text-sm"><RotateCcw className="h-3.5 w-3.5" /> Reset to default</button>;
    if (inline) {
      return (
        <div key={sec.label} className="rounded-xl border border-line bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 text-sm font-bold">{sec.label}<span className="font-semibold text-brand">{reset}</span></div>
          <div className="space-y-5 p-4">{body}</div>
        </div>
      );
    }
    return (
      <Card key={sec.label}>
        <CardTitle action={reset}>{sec.label}</CardTitle>
        <div className="space-y-5 p-5">{body}</div>
      </Card>
    );
  };

  const renderBuiltin = (b) => (
    <>
      {BUILTIN_NOTES[b.type] && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{BUILTIN_NOTES[b.type]}</p>}
      {sectionsFor(b.type).map((sec) => sectionCard(sec, { inline: true }))}
    </>
  );

  // Tabs with saved changes that are not on the website yet get a dot.
  const KEYS = { business: ['business'], shared: ['specs', 'cta'] };
  const unpublished = (key) => {
    const keys = KEYS[key] || [key];
    return keys.some((k) => JSON.stringify(s.saved?.[k]) !== JSON.stringify(s.live?.[k]))
      || JSON.stringify(s.saved?.layouts?.[key]) !== JSON.stringify(s.live?.layouts?.[key]);
  };

  const tab = (g) => (
    <button
      key={g.key}
      onClick={() => setGroupKey(g.key)}
      aria-current={g.key === groupKey ? 'page' : undefined}
      className={`shrink-0 rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${g.key === groupKey ? 'bg-night text-white' : 'bg-white text-slate-600 ring-1 ring-line hover:ring-line-strong'}`}
    >
      <span className="flex items-center justify-between gap-2">
        {g.label}
        {unpublished(g.key) && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" title="Has changes that are not published yet" />}
      </span>
    </button>
  );

  return (
    <>
      <PageHeader title="Website pages" subtitle="Build each page from blocks: drag to reorder, hide, add or remove sections, and edit every word and photo. Save your edits as a draft, then press “Publish changes” to put everything live at once." />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Pages">
          <p className="hidden px-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 lg:block">Pages</p>
          {CONTENT_GROUPS.filter((g) => !SETTINGS.includes(g.key)).map(tab)}
          <p className="hidden px-1 pt-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 lg:block">Site settings</p>
          {CONTENT_GROUPS.filter((g) => SETTINGS.includes(g.key)).map(tab)}
        </nav>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-wide">{group.label}</h2>
              {group.note && <p className="text-sm text-slate-500">{group.note}</p>}
            </div>
            <div className="flex items-center gap-4">
              {layoutChanged && (
                <button
                  onClick={() => { if (window.confirm('Put this page’s blocks back to the original order? Added blocks are removed; the words you edited stay.')) setLayout(DEFAULT_LAYOUTS[groupKey]); }}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset layout
                </button>
              )}
              <a href={group.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
                View page <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {isPage ? (
            <BlockBuilder
              key={groupKey}
              blocks={layout}
              onChange={setLayout}
              renderBuiltin={renderBuiltin}
              suggested={DEFAULT_LAYOUTS[groupKey].map((b) => b.type)}
            />
          ) : (
            group.sections.map((sec) => sectionCard(sec))
          )}
        </div>
      </div>

      <SaveBar dirty={s.dirty} busy={busy} onSave={save} onDiscard={s.discard} hasDraft={s.hasDraft} />
    </>
  );
}
