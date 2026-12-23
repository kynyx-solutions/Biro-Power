import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CalendarPlus, Download, MessageCircle, Phone, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { api, download } from './lib/api';
import {
  DEMO_STATUS_LABEL, DISTRICTS, LOST_REASONS, NEEDS, OUTCOME_LABEL, ORDER_STATUS_LABEL, PAYMENT_LABEL, ROLES, SOURCE_LABEL,
  STATUS_LABEL, STATUS_ORDER, formatDate, formatDateTime, fromLocalInput, phoneLabel, rupees, timeAgo, toLocalInput,
} from './lib/format';
import { Button, Card, CardTitle, Empty, ErrorNote, Field, Input, Modal, PageHeader, Pill, Select, Spinner, StatusBadge, Textarea, useToast } from './ui';

const TABS = [['open', 'Open'], ['new', 'New'], ['', 'All'], ['won', 'Won'], ['lost', 'Lost']];
const waLink = (phone, name) =>
  `https://wa.me/91${phone}?text=${encodeURIComponent(`Namaste ${name.split(' ')[0]} ji, Biro Power se baat kar rahe hain. Aapne Byjo Battery Reaper ke baare mein poocha tha.`)}`;

/* ── List ─────────────────────────────────────────────────── */

export function LeadList() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState(params.get('q') || '');
  const toast = useToast();

  const status = params.get('status') ?? 'open';
  const page = Number(params.get('page') || 1);
  const qs = new URLSearchParams({
    status, page: String(page), q: params.get('q') || '', district: params.get('district') || '', source: params.get('source') || '', due: params.get('due') || '',
  });

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    if (k !== 'page') next.delete('page');
    if (k === 'status' && v === '') next.set('status', '');
    setParams(next);
  };

  useEffect(() => {
    setData(null);
    api(`/admin/leads?${qs}`).then(setData).catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const exportCsv = () => download(`/admin/leads.csv?${qs}`, 'biro-leads.csv').catch((e) => toast(e.message, 'error'));

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle="Every enquiry from the website form, plus calls, WhatsApp and walk-ins you add by hand."
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>
            <Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add lead</Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {TABS.map(([v, label]) => (
          <button
            key={label}
            onClick={() => set('status', v)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${status === v ? 'bg-night text-white' : 'bg-white text-slate-600 ring-1 ring-line hover:ring-line-strong'}`}
          >
            {label}
          </button>
        ))}
        {params.get('due') === '1' && <Pill tone="amber">Follow-ups due <button className="ml-1" onClick={() => set('due', '')} aria-label="Clear">×</button></Pill>}
      </div>

      <Card>
        <form className="grid gap-3 border-b border-line p-4 sm:grid-cols-[1fr_200px_180px]" onSubmit={(e) => { e.preventDefault(); set('q', q.trim()); }}>
          <Input placeholder="Search name, phone, district or message" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
          <Select value={params.get('district') || ''} onChange={(e) => set('district', e.target.value)} aria-label="District">
            <option value="">All districts</option>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </Select>
          <Select value={params.get('source') || ''} onChange={(e) => set('source', e.target.value)} aria-label="Source">
            <option value="">All sources</option>
            {Object.entries(SOURCE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </form>

        <ErrorNote text={error} />
        {!data ? <Spinner /> : data.data.length === 0 ? (
          <Empty>No leads here yet. Enquiries from the website form appear automatically, or press “Add lead” for a call or walk-in.</Empty>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-admin-muted text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-3 py-3 font-semibold">Phone</th>
                    <th className="px-3 py-3 font-semibold">Interested in</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Follow-up</th>
                    <th className="px-5 py-3 text-right font-semibold">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.data.map((l) => {
                    const overdue = l.followUpOn && l.followUpOn <= new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) && !['won', 'lost'].includes(l.status);
                    return (
                      <tr key={l.id} className="cursor-pointer hover:bg-admin-bg" onClick={() => navigate(`/leads/${l.id}`)}>
                        <td className="px-5 py-3">
                          <Link to={`/leads/${l.id}`} className="font-semibold hover:text-brand" onClick={(e) => e.stopPropagation()}>{l.name}</Link>
                          <p className="text-xs text-slate-500">{[l.district, l.role, SOURCE_LABEL[l.source]].filter(Boolean).join(' · ')}</p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">{phoneLabel(l.phone)}</td>
                        <td className="px-3 py-3 text-slate-600">{l.needs.join(', ') || '—'}</td>
                        <td className="px-3 py-3"><StatusBadge status={l.status} /></td>
                        <td className={`whitespace-nowrap px-3 py-3 ${overdue ? 'font-semibold text-red-700' : 'text-slate-600'}`}>{l.followUpOn ? formatDate(l.followUpOn) : '—'}</td>
                        <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500">{timeAgo(l.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-slate-600">
              <span>{(page - 1) * data.limit + 1}–{Math.min(data.total, page * data.limit)} of {data.total}</span>
              <div className="flex gap-2">
                <Button variant="secondary" className="!px-3 !py-1.5" disabled={page <= 1} onClick={() => set('page', String(page - 1))}>Previous</Button>
                <Button variant="secondary" className="!px-3 !py-1.5" disabled={page * data.limit >= data.total} onClick={() => set('page', String(page + 1))}>Next</Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {adding && (
        <LeadForm
          title="Add lead"
          onClose={() => setAdding(false)}
          onSave={async (body) => {
            const { data: lead } = await api('/admin/leads', { method: 'POST', body });
            toast('Lead added');
            navigate(`/leads/${lead.id}`);
          }}
        />
      )}
    </>
  );
}

/* ── Add / edit form ──────────────────────────────────────── */

function LeadForm({ title, lead, onClose, onSave }) {
  const [f, setF] = useState({
    name: lead?.name || '', phone: lead?.phone || '', district: lead?.district || '', role: lead?.role || 'Farmer',
    needs: lead?.needs || ['Price'], land: lead?.land || '', source: lead?.source || 'call', message: lead?.message || '', value: lead?.value ?? '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (n) => setF((s) => ({ ...s, needs: s.needs.includes(n) ? s.needs.filter((x) => x !== n) : [...s.needs, n] }));

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await onSave(f);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name *"><Input value={f.name} onChange={set('name')} autoFocus /></Field>
        <Field label="Mobile"><Input value={f.phone} onChange={set('phone')} inputMode="numeric" placeholder="10-digit mobile" /></Field>
        <Field label="District">
          <Select value={f.district} onChange={set('district')}>
            <option value="">Choose</option>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <Field label="Type">
          <Select value={f.role} onChange={set('role')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select>
        </Field>
        <Field label="Source">
          <Select value={f.source} onChange={set('source')}>{Object.entries(SOURCE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        </Field>
        <Field label="Land size"><Input value={f.land} onChange={set('land')} placeholder="e.g. 3 acres" /></Field>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Interested in</legend>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((n) => (
            <button type="button" key={n} onClick={() => toggle(n)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${f.needs.includes(n) ? 'bg-brand text-white ring-brand' : 'bg-white text-slate-600 ring-line'}`}>{n}</button>
          ))}
        </div>
      </fieldset>
      <Field label="Expected value (₹)" hint="Optional, for your own pipeline tracking."><Input value={f.value ?? ''} onChange={set('value')} inputMode="numeric" /></Field>
      <Field label="Message / notes"><Textarea rows={3} value={f.message} onChange={set('message')} /></Field>
      <ErrorNote text={error} />
    </Modal>
  );
}

/* ── Detail ───────────────────────────────────────────────── */

export function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [lead, setLead] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [noteKind, setNoteKind] = useState('note');
  const [modal, setModal] = useState('');

  const load = useCallback(() => api(`/admin/leads/${id}`).then(({ data }) => setLead(data)).catch((e) => setError(e.message)), [id]);
  useEffect(() => { load(); }, [load]);

  const patch = async (body, msg) => {
    try {
      await api(`/admin/leads/${id}`, { method: 'PATCH', body });
      if (msg) toast(msg);
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      await api(`/admin/leads/${id}/events`, { method: 'POST', body: { kind: noteKind, text: note } });
      setNote('');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (error) return <ErrorNote text={error} />;
  if (!lead) return <Spinner />;

  const changeStatus = (status) => {
    if (status === 'lost') return setModal('lost');
    patch({ status }, `Marked as ${STATUS_LABEL[status]}`);
  };

  return (
    <>
      <Link to="/leads" className="text-sm font-semibold text-brand">← All leads</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-wide sm:text-5xl">{lead.name}</h1>
            <StatusBadge status={lead.status} />
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {[lead.district, lead.role, SOURCE_LABEL[lead.source], `received ${timeAgo(lead.createdAt)}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        {lead.phone && (
          <div className="flex flex-wrap gap-2">
            <Button as="a" href={`tel:+91${lead.phone}`} variant="primary"><Phone className="h-4 w-4" /> Call {phoneLabel(lead.phone)}</Button>
            <Button as="a" href={waLink(lead.phone, lead.name)} target="_blank" rel="noreferrer" variant="whatsapp"><MessageCircle className="h-4 w-4" /> WhatsApp</Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardTitle>Status</CardTitle>
            <div className="flex flex-wrap gap-2 p-5">
              {STATUS_ORDER.map((s) => (
                <button
                  key={s}
                  onClick={() => s !== lead.status && changeStatus(s)}
                  aria-pressed={s === lead.status}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${s === lead.status ? 'bg-night text-white ring-night' : 'bg-white text-slate-600 ring-line hover:ring-line-strong'}`}
                >
                  {STATUS_LABEL[s]}
                </button>
              ))}
            </div>
            {lead.status === 'lost' && lead.lostReason && <p className="px-5 pb-4 text-sm text-slate-600">Lost because: <b>{lead.lostReason}</b></p>}
          </Card>

          <Card>
            <CardTitle>Timeline</CardTitle>
            <form onSubmit={addNote} className="space-y-3 border-b border-line p-5">
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What happened">
                {[['note', 'Note'], ['call', 'Called'], ['whatsapp', 'WhatsApp sent']].map(([k, label]) => (
                  <button type="button" key={k} role="radio" aria-checked={noteKind === k} onClick={() => setNoteKind(k)} className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${noteKind === k ? 'bg-brand text-white ring-brand' : 'bg-white text-slate-600 ring-line'}`}>{label}</button>
                ))}
              </div>
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={noteKind === 'note' ? 'Add a note…' : 'What was discussed?'} aria-label="Timeline entry" />
              <Button type="submit" disabled={!note.trim()}>Add to timeline</Button>
            </form>
            {lead.events.length === 0 ? <Empty>No activity yet.</Empty> : (
              <ol className="space-y-4 p-5">
                {lead.events.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${{ status: 'bg-brand', demo: 'bg-violet-500', order: 'bg-emerald-600', call: 'bg-sky-500', whatsapp: 'bg-[#1FA855]', note: 'bg-slate-400', system: 'bg-slate-300' }[e.kind]}`} />
                    <div>
                      <p className="text-sm text-ink">{e.text}</p>
                      <p className="text-xs text-slate-500">{{ call: 'Call · ', whatsapp: 'WhatsApp · ', note: 'Note · ' }[e.kind] || ''}{formatDateTime(e.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardTitle>Follow-up</CardTitle>
            <div className="space-y-3 p-5">
              <Input type="date" value={lead.followUpOn || ''} onChange={(e) => patch({ followUpOn: e.target.value }, e.target.value ? 'Follow-up set' : 'Follow-up cleared')} aria-label="Follow-up date" />
              {lead.followUpOn && <button className="text-sm font-semibold text-brand" onClick={() => patch({ followUpOn: '' }, 'Follow-up cleared')}>Clear follow-up</button>}
            </div>
          </Card>

          <Card>
            <CardTitle action={<button onClick={() => setModal('edit')}>Edit</button>}>Details</CardTitle>
            <dl className="divide-y divide-line text-sm">
              {[
                ['Mobile', phoneLabel(lead.phone) || '—'],
                ['District', lead.district || '—'],
                ['Type', lead.role],
                ['Interested in', lead.needs.join(', ') || '—'],
                ['Land', lead.land || '—'],
                ['Expected value', rupees(lead.value) || '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
              ))}
            </dl>
            {lead.message && <p className="border-t border-line px-5 py-3 text-sm text-slate-700">“{lead.message}”</p>}
          </Card>

          <Card>
            <CardTitle action={<button onClick={() => setModal('demo')} className="inline-flex items-center gap-1"><CalendarPlus className="h-4 w-4" /> Book</button>}>Field demos</CardTitle>
            {lead.demos.length === 0 ? <Empty>No demo booked yet.</Empty> : (
              <ul className="divide-y divide-line">
                {lead.demos.map((d) => (
                  <li key={d.id} className="px-5 py-3 text-sm">
                    <p className="font-semibold">{formatDateTime(d.scheduledAt)}</p>
                    <p className="text-slate-500">{[d.place, d.staff].filter(Boolean).join(' · ') || 'No place set'}</p>
                    <p className="mt-1"><Pill tone={d.status === 'done' ? 'green' : d.status === 'scheduled' ? 'purple' : 'slate'}>{DEMO_STATUS_LABEL[d.status]}</Pill>{d.outcome && <span className="ml-2 text-slate-600">{OUTCOME_LABEL[d.outcome]}</span>}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardTitle action={<button onClick={() => setModal('order')} className="inline-flex items-center gap-1"><ShoppingBag className="h-4 w-4" /> New</button>}>Orders</CardTitle>
            {lead.orders.length === 0 ? <Empty>No order yet.</Empty> : (
              <ul className="divide-y divide-line">
                {lead.orders.map((o) => (
                  <li key={o.id} className="px-5 py-3 text-sm">
                    <p className="font-semibold">{o.units} unit{o.units > 1 ? 's' : ''}{o.amount ? ` · ${rupees(o.amount)}` : ''}</p>
                    <p className="text-slate-500">{PAYMENT_LABEL[o.paymentMode]} · {ORDER_STATUS_LABEL[o.status]}{o.deliveryDate ? ` · delivery ${formatDate(o.deliveryDate)}` : ''}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <button onClick={() => setModal('delete')} className="flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"><Trash2 className="h-4 w-4" /> Delete this lead</button>
        </div>
      </div>

      {modal === 'edit' && (
        <LeadForm title="Edit lead" lead={lead} onClose={() => setModal('')} onSave={async (body) => { await api(`/admin/leads/${id}`, { method: 'PATCH', body }); toast('Saved'); setModal(''); load(); }} />
      )}
      {modal === 'lost' && <LostModal onClose={() => setModal('')} onSave={async (reason) => { await patch({ status: 'lost', lostReason: reason }, 'Marked as lost'); setModal(''); }} />}
      {modal === 'demo' && <DemoModal lead={lead} onClose={() => setModal('')} onSaved={() => { toast('Demo booked'); setModal(''); load(); }} />}
      {modal === 'order' && <OrderModal lead={lead} onClose={() => setModal('')} onSaved={() => { toast('Order created · lead marked Won'); setModal(''); load(); }} />}
      {modal === 'delete' && (
        <Modal title="Delete lead?" onClose={() => setModal('')} footer={<><Button variant="secondary" onClick={() => setModal('')}>Keep it</Button><Button variant="accent" onClick={async () => { await api(`/admin/leads/${id}`, { method: 'DELETE' }); toast('Lead deleted'); navigate('/leads'); }}>Delete permanently</Button></>}>
          <p className="text-sm text-slate-600">This removes {lead.name}, their timeline and demos. Orders are kept but unlinked. This can&apos;t be undone.</p>
        </Modal>
      )}
    </>
  );
}

function LostModal({ onClose, onSave }) {
  const [reason, setReason] = useState('');
  return (
    <Modal title="Why was it lost?" onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!reason} onClick={() => onSave(reason)}>Mark as lost</Button></>}>
      <div className="flex flex-wrap gap-2">
        {LOST_REASONS.map((r) => (
          <button key={r} onClick={() => setReason(r)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 ${reason === r ? 'bg-night text-white ring-night' : 'bg-white text-slate-600 ring-line'}`}>{r}</button>
        ))}
      </div>
    </Modal>
  );
}

export function DemoModal({ lead, onClose, onSaved }) {
  const [f, setF] = useState({ when: toLocalInput(), place: lead.district ? `${lead.district}` : '', staff: '' });
  const [error, setError] = useState('');
  const save = async () => {
    try {
      await api('/admin/demos', { method: 'POST', body: { leadId: lead.id, scheduledAt: fromLocalInput(f.when), place: f.place, staff: f.staff } });
      onSaved();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <Modal title={`Book demo · ${lead.name}`} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Book demo</Button></>}>
      <Field label="Date and time (IST)"><Input type="datetime-local" value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })} /></Field>
      <Field label="Place" hint="Village, landmark or field location."><Input value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} /></Field>
      <Field label="Field staff"><Input value={f.staff} onChange={(e) => setF({ ...f, staff: e.target.value })} placeholder="Who will run the demo" /></Field>
      <ErrorNote text={error} />
    </Modal>
  );
}

export function OrderModal({ lead, onClose, onSaved }) {
  const [f, setF] = useState({ customer: lead?.name || '', phone: lead?.phone || '', district: lead?.district || '', units: 1, amount: '', paymentMode: 'cash', deliveryDate: '', notes: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const save = async () => {
    try {
      await api('/admin/orders', { method: 'POST', body: { ...f, leadId: lead?.id } });
      onSaved();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <Modal title="New order" onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Create order</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Customer *"><Input value={f.customer} onChange={set('customer')} /></Field>
        <Field label="Mobile"><Input value={f.phone} onChange={set('phone')} inputMode="numeric" /></Field>
        <Field label="District">
          <Select value={f.district} onChange={set('district')}><option value="">Choose</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</Select>
        </Field>
        <Field label="Units"><Input type="number" min="1" value={f.units} onChange={set('units')} /></Field>
        <Field label="Amount (₹)"><Input value={f.amount} onChange={set('amount')} inputMode="numeric" /></Field>
        <Field label="Payment">
          <Select value={f.paymentMode} onChange={set('paymentMode')}>{Object.entries(PAYMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        </Field>
        <Field label="Delivery date"><Input type="date" value={f.deliveryDate} onChange={set('deliveryDate')} /></Field>
      </div>
      <Field label="Notes"><Textarea rows={2} value={f.notes} onChange={set('notes')} /></Field>
      <ErrorNote text={error} />
    </Modal>
  );
}
