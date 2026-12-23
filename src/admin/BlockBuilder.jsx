import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { ChevronDown, Copy, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { BUILTIN_BLOCKS } from '../content/blocks';
import { GENERIC_BLOCKS, blockLabel, blockSummary, builtinIcon as BuiltinIcon, duplicateBlock, newBlock } from './blockTypes';
import { FieldEditor, SortableRow, SortableRows } from './fields';
import { Button, Modal, Pill } from './ui';

/**
 * Drag-and-drop list of page blocks.
 * - blocks / onChange: the layout ([{ id, type, hidden?, data? }])
 * - renderBuiltin(block): the editor for a designed (built-in) section, whose words live in the site content
 * - suggested: built-in types to offer first in the library (the page's own sections)
 */
export function BlockBuilder({ blocks, onChange, renderBuiltin, suggested = [] }) {
  const [open, setOpen] = useState(null);
  const [library, setLibrary] = useState(null); // index to insert at, or null
  const ids = blocks.map((b) => b.id);

  const update = (i, patch) => onChange(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const insert = (at, type) => {
    let b = newBlock(type);
    while (ids.includes(b.id)) b = { ...b, id: `${b.id}-2` };
    onChange([...blocks.slice(0, at), b, ...blocks.slice(at)]);
    setOpen(b.id);
    setLibrary(null);
  };
  const remove = (i) => {
    if (!window.confirm(`Remove “${blockLabel(blocks[i])}” from this page?`)) return;
    onChange(blocks.filter((_, j) => j !== i));
  };
  const duplicate = (i) => {
    const copy = duplicateBlock(blocks[i]);
    onChange([...blocks.slice(0, i + 1), copy, ...blocks.slice(i + 1)]);
    setOpen(copy.id);
  };

  return (
    <div className="space-y-2.5">
      {blocks.length === 0 && <p className="rounded-xl border border-dashed border-line-strong bg-white px-5 py-8 text-center text-sm text-slate-500">This page has no blocks yet. Press “Add block”.</p>}

      <SortableRows ids={ids} onMove={(from, to) => onChange(arrayMove(blocks, from, to))}>
        {blocks.map((b, i) => {
          const gen = GENERIC_BLOCKS[b.type];
          const builtin = BUILTIN_BLOCKS[b.type];
          const Icon = gen?.Icon || BuiltinIcon;
          const isOpen = open === b.id;
          const summary = gen ? blockSummary(b) : '';
          return (
            <SortableRow key={b.id} id={b.id} className={`rounded-xl border bg-white ${isOpen ? 'border-brand/40 shadow-sm' : 'border-line'} ${b.hidden ? 'opacity-70' : ''}`}>
              {(handle) => (
                <>
                  <div className="flex items-center gap-2 px-2.5 py-2">
                    {handle}
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${gen ? 'bg-admin-muted text-ink' : 'bg-brand-tint text-brand'}`}><Icon className="h-4 w-4" /></span>
                    <button type="button" onClick={() => setOpen(isOpen ? null : b.id)} aria-expanded={isOpen} className="min-w-0 flex-1 py-1 text-left">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                        {blockLabel(b)}
                        {builtin && <Pill tone={b.type === 'cta' ? 'amber' : 'slate'}>{b.type === 'cta' ? 'Shared on all pages' : 'Designed section'}</Pill>}
                        {b.hidden && <Pill tone="slate">Hidden</Pill>}
                      </span>
                      {summary && <span className="block truncate text-xs text-slate-500">{summary}</span>}
                    </button>
                    <div className="flex shrink-0 items-center">
                      <Tool label={b.hidden ? 'Show on website' : 'Hide from website'} onClick={() => update(i, { hidden: !b.hidden })}>{b.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Tool>
                      {(gen || b.type === 'cta') && <Tool label="Duplicate" onClick={() => duplicate(i)}><Copy className="h-4 w-4" /></Tool>}
                      <Tool label="Add a block below" onClick={() => setLibrary(i + 1)}><Plus className="h-4 w-4" /></Tool>
                      <Tool label="Remove" tone="red" onClick={() => remove(i)}><Trash2 className="h-4 w-4" /></Tool>
                      <Tool label={isOpen ? 'Close' : 'Edit'} onClick={() => setOpen(isOpen ? null : b.id)}><ChevronDown className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`} /></Tool>
                    </div>
                  </div>
                  {isOpen && (
                    <div className="space-y-5 border-t border-line bg-admin-bg/50 p-4 sm:p-5">
                      {gen
                        ? gen.fields.map((f) => (
                          <FieldEditor key={f.k} field={f} value={b.data?.[f.k]} onChange={(v) => update(i, { data: { ...b.data, [f.k]: v } })} />
                        ))
                        : renderBuiltin?.(b)}
                    </div>
                  )}
                </>
              )}
            </SortableRow>
          );
        })}
      </SortableRows>

      <Button type="button" variant="secondary" onClick={() => setLibrary(blocks.length)} className="w-full justify-center !border-dashed !py-3">
        <Plus className="h-4 w-4" /> Add block
      </Button>

      {library !== null && <BlockLibrary present={blocks.map((b) => b.type)} suggested={suggested} onPick={(type) => insert(library, type)} onClose={() => setLibrary(null)} />}
    </div>
  );
}

const Tool = ({ label, onClick, tone, children }) => (
  <button type="button" onClick={onClick} title={label} aria-label={label} className={`rounded-md p-1.5 ${tone === 'red' ? 'text-red-600 hover:bg-red-50' : 'text-slate-500 hover:bg-admin-muted hover:text-ink'}`}>
    {children}
  </button>
);

function LibraryCard({ type, label, description, Icon, disabled, note, onPick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(type)}
      className="flex items-start gap-3 rounded-xl border border-line bg-white p-3 text-left transition hover:border-brand hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line disabled:hover:shadow-none"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-admin-muted"><Icon className="h-4 w-4" /></span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs text-slate-500">{note || description}</span>
      </span>
    </button>
  );
}

function BlockLibrary({ present, suggested, onPick, onClose }) {
  const designed = Object.entries(BUILTIN_BLOCKS).filter(([type]) => type !== 'cta');
  const order = [...designed].sort(([a], [b]) => Number(!suggested.includes(a)) - Number(!suggested.includes(b)));
  return (
    <Modal title="Add a block" onClose={onClose}>
      <div className="max-h-[65vh] space-y-6 overflow-y-auto pr-1">
        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Content blocks</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(GENERIC_BLOCKS).map(([type, g]) => <LibraryCard key={type} type={type} {...g} onPick={onPick} />)}
            <LibraryCard onPick={onPick} type="cta" label="“Get the price” band" description="The shared purple band. Its text is the same on every page." Icon={BuiltinIcon} />
          </div>
        </section>
        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Designed sections</h3>
          <p className="mb-2 text-xs text-slate-500">The website&apos;s custom sections. Each can appear once per page; its words are the same wherever it appears.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {order.map(([type, d]) => (
              <LibraryCard key={type} onPick={onPick} type={type} label={d.label} Icon={BuiltinIcon} disabled={present.includes(type)} note={present.includes(type) ? 'Already on this page' : suggested.includes(type) ? 'Belongs to this page' : 'From another page'} />
            ))}
          </div>
        </section>
      </div>
    </Modal>
  );
}
