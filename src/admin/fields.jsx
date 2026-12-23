import { lazy, Suspense, useRef, useState } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, GripVertical, ImageIcon, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { MediaPicker } from './Media';
import { uploadImage } from './lib/media';
import { Button, Input, Select, Textarea, useToast } from './ui';

// The rich editor (Tiptap) is big, so it only loads when a rich field is on screen.
const RichEditor = lazy(() => import('./RichEditor').then((m) => ({ default: m.RichEditor })));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Older plain-text values (blank line between paragraphs) open in the editor as paragraphs. */
const toHtml = (v) => {
  const s = String(v || '');
  if (!s.trim() || /<[a-z][\s\S]*>/i.test(s)) return s;
  return s.split(/\n\s*\n/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
};

function Label({ field, children }) {
  return (
    <div className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{field.label}</span>
      {children}
      {field.hint && <span className="mt-1 block text-xs text-slate-500">{field.hint}</span>}
    </div>
  );
}

/* ── Drag and drop sorting ─────────────────────────────── */

let keySeq = 0;
/** Stable keys for a plain array, so rows keep their state while being dragged around. */
function useRowKeys(length) {
  const keys = useRef([]);
  while (keys.current.length < length) keys.current.push(`row-${++keySeq}`);
  if (keys.current.length > length) keys.current = keys.current.slice(0, length);
  return keys;
}

function useDragSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

/** Wraps rows so they can be dragged by their handle. `ids` must line up with the rows. */
export function SortableRows({ ids, onMove, children }) {
  const sensors = useDragSensors();
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    onMove(ids.indexOf(active.id), ids.indexOf(over.id));
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>{children}</SortableContext>
    </DndContext>
  );
}

/** One draggable row. `children` gets the drag handle to place where it fits. */
export function SortableRow({ id, disabled, children, className = '' }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const handle = disabled ? null : (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      className="shrink-0 cursor-grab touch-none rounded p-1 text-slate-400 hover:bg-admin-muted hover:text-ink active:cursor-grabbing"
      aria-label="Drag to reorder"
    >
      <GripVertical className="h-4 w-4" />
    </button>
  );
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`${className} ${isDragging ? 'relative z-30 shadow-xl ring-2 ring-brand/40' : ''}`}
    >
      {children(handle)}
    </div>
  );
}

const IconBtn = ({ label, onClick, tone = 'slate', children }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} className={`shrink-0 rounded p-1.5 ${tone === 'red' ? 'text-red-600 hover:bg-red-50' : 'text-slate-500 hover:bg-admin-muted hover:text-ink'}`}>
    {children}
  </button>
);

/* ── Field types ───────────────────────────────────────── */

function ImageField({ value, onChange }) {
  const [picking, setPicking] = useState(false);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const toast = useToast();

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const m = await uploadImage(file);
      onChange(m.url);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-3">
      <div
        onDragOver={(e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files?.[0]); }}
        onClick={() => !busy && fileRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileRef.current?.click(); } }}
        aria-label="Drop an image here or click to upload"
        className={`relative flex h-28 w-36 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed transition ${over ? 'border-brand bg-brand-tint' : 'border-line bg-admin-muted hover:border-line-strong'}`}
      >
        {value && !busy && <img src={value} alt="" className="max-h-full max-w-full object-contain" />}
        {!value && !busy && (
          <span className="flex flex-col items-center gap-1 px-2 text-center text-[11px] font-semibold text-slate-500">
            <ImageIcon className="h-5 w-5" /> Drop image or click
          </span>
        )}
        {busy && <span className="flex flex-col items-center gap-1 text-xs font-semibold text-brand"><Loader2 className="h-5 w-5 animate-spin" /> Uploading…</span>}
        {over && <span className="absolute inset-0 flex items-center justify-center bg-brand/10 text-xs font-bold text-brand"><Upload className="mr-1 h-4 w-4" /> Drop to upload</span>}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      <div className="min-w-[220px] flex-1 space-y-2">
        <Input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or /api/media/…" />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" className="!px-3 !py-1.5" onClick={() => setPicking(true)}>Choose from library</Button>
          {value && <Button type="button" variant="ghost" className="!px-3 !py-1.5" onClick={() => onChange('')}>Remove</Button>}
        </div>
      </div>
      {picking && <MediaPicker onClose={() => setPicking(false)} onPick={(url) => { onChange(url); setPicking(false); }} />}
    </div>
  );
}

function StringsField({ value = [], onChange }) {
  const keys = useRowKeys(value.length);
  const move = (from, to) => {
    keys.current = arrayMove(keys.current, from, to);
    onChange(arrayMove(value, from, to));
  };
  const remove = (i) => {
    keys.current = keys.current.filter((_, j) => j !== i);
    onChange(value.filter((_, j) => j !== i));
  };
  return (
    <div className="space-y-2">
      <SortableRows ids={keys.current} onMove={move}>
        {value.map((s, i) => (
          <SortableRow key={keys.current[i]} id={keys.current[i]} className="flex items-center gap-1.5 rounded-lg bg-white">
            {(handle) => (
              <>
                {handle}
                <Input value={s} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
                <IconBtn label="Remove" tone="red" onClick={() => remove(i)}><Trash2 className="h-4 w-4" /></IconBtn>
              </>
            )}
          </SortableRow>
        ))}
      </SortableRows>
      <Button type="button" variant="ghost" className="!px-2 !py-1" onClick={() => onChange([...value, ''])}><Plus className="h-4 w-4" /> Add line</Button>
    </div>
  );
}

const blankOf = (f) => (f.type === 'strings' || f.type === 'list' ? [] : f.default ?? '');

function ListField({ field, value = [], onChange }) {
  const keys = useRowKeys(value.length);
  const [open, setOpen] = useState(null); // key of the open row
  const canAdd = !field.fixed && (!field.max || value.length < field.max);
  const move = (from, to) => {
    keys.current = arrayMove(keys.current, from, to);
    onChange(arrayMove(value, from, to));
  };
  const remove = (i) => {
    keys.current = keys.current.filter((_, j) => j !== i);
    onChange(value.filter((_, j) => j !== i));
  };
  const add = () => {
    onChange([...value, Object.fromEntries(field.fields.map((f) => [f.k, blankOf(f)]))]);
    setOpen(`new-${value.length}`);
  };
  const openKey = open?.startsWith('new-') ? keys.current[Number(open.slice(4))] : open;

  return (
    <div className="space-y-2">
      <SortableRows ids={keys.current} onMove={move}>
        {value.map((item, i) => {
          const k = keys.current[i];
          const isOpen = openKey === k;
          const title = String(item?.[field.itemLabel] || '').replace(/<[^>]+>/g, ' ').trim() || `Item ${i + 1}`;
          return (
            <SortableRow key={k} id={k} disabled={field.fixed} className="rounded-xl border border-line bg-white">
              {(handle) => (
                <>
                  <div className="flex items-center gap-1.5 px-2 py-1.5">
                    {handle}
                    <button type="button" className="flex min-w-0 flex-1 items-center gap-2 truncate py-1 text-left text-sm font-semibold hover:text-brand" onClick={() => setOpen(isOpen ? null : k)} aria-expanded={isOpen}>
                      <span className="text-slate-400">{i + 1}.</span>
                      <span className="truncate">{title}</span>
                      <ChevronDown className={`ml-auto h-4 w-4 shrink-0 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {!field.fixed && <IconBtn label="Remove" tone="red" onClick={() => remove(i)}><Trash2 className="h-4 w-4" /></IconBtn>}
                  </div>
                  {isOpen && (
                    <div className="space-y-4 border-t border-line p-4">
                      {field.fields.map((f) => (
                        <FieldEditor key={f.k} field={f} value={item?.[f.k]} onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...x, [f.k]: v } : x)))} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </SortableRow>
          );
        })}
      </SortableRows>
      {canAdd && <Button type="button" variant="ghost" className="!px-2 !py-1" onClick={add}><Plus className="h-4 w-4" /> Add {field.addLabel || field.label.toLowerCase().replace(/s$/, '')}</Button>}
    </div>
  );
}

function RichField({ value, onChange }) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl border border-line bg-admin-muted" />}>
      <RichEditor compact value={toHtml(value)} onChange={onChange} placeholder="Write here…" />
    </Suspense>
  );
}

export function FieldEditor({ field, value, onChange }) {
  return (
    <Label field={field}>
      {field.type === 'text' && <Input value={value ?? ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />}
      {field.type === 'number' && <Input type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {field.type === 'textarea' && <Textarea rows={Math.min(8, Math.max(2, Math.ceil(String(value || '').length / 90)))} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {field.type === 'select' && (
        <Select value={value ?? field.default ?? ''} onChange={(e) => onChange(e.target.value)}>
          {field.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
      )}
      {field.type === 'rich' && <RichField value={value} onChange={onChange} />}
      {field.type === 'code' && (
        <textarea
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          spellCheck="false"
          rows={Math.min(18, Math.max(6, String(value || '').split('\n').length + 1))}
          placeholder={field.placeholder || '<div>…</div>'}
          className="block w-full resize-y rounded-lg border border-line bg-[#120a1b] px-3 py-2.5 font-mono text-[13px] leading-relaxed text-[#f5f4f0] outline-none focus:border-brand"
        />
      )}
      {field.type === 'image' && <ImageField value={value} onChange={onChange} />}
      {field.type === 'strings' && <StringsField value={value} onChange={onChange} />}
      {field.type === 'list' && <ListField field={field} value={value} onChange={onChange} />}
    </Label>
  );
}
