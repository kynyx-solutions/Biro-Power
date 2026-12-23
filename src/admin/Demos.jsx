import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import { api } from './lib/api';
import { DEMO_STATUS_LABEL, OUTCOME_LABEL, formatDateTime, fromLocalInput, phoneLabel, toLocalInput } from './lib/format';
import { Button, Card, Empty, ErrorNote, Field, Input, Modal, PageHeader, Pill, Select, Spinner, Textarea, useToast } from './ui';

export function DemoList() {
  const [when, setWhen] = useState('upcoming');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    setRows(null);
    api(`/admin/demos?when=${when}`).then(({ data }) => setRows(data)).catch((e) => setError(e.message));
  }, [when]);
  useEffect(() => { load(); }, [load]);

  const now = Date.now();
  return (
    <>
      <PageHeader title="Field demos" subtitle="Book demos from a lead's page. Record the outcome here after the visit." />
      <div className="mb-4 flex gap-2">
        {[['upcoming', 'Scheduled'], ['past', 'Past & finished']].map(([k, label]) => (
          <button key={k} onClick={() => setWhen(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${when === k ? 'bg-night text-white' : 'bg-white text-slate-600 ring-1 ring-line'}`}>{label}</button>
        ))}
      </div>
      <ErrorNote text={error} />
      {!rows ? <Spinner /> : rows.length === 0 ? (
        <Card><Empty>{when === 'upcoming' ? 'No demos scheduled. Open a lead and press “Book” under Field demos.' : 'No past demos yet.'}</Empty></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((d) => {
            const overdue = d.status === 'scheduled' && new Date(d.scheduledAt).getTime() < now;
            return (
              <Card key={d.id} className={`p-5 ${overdue ? 'border-l-4 !border-l-amber-500' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-bold uppercase leading-tight">{formatDateTime(d.scheduledAt)}</p>
                    <Link to={`/leads/${d.leadId}`} className="font-semibold text-brand hover:underline">{d.name}</Link>
                    <p className="text-sm text-slate-500">{[d.place || d.district, d.staff && `Staff: ${d.staff}`].filter(Boolean).join(' · ')}</p>
                  </div>
                  <Pill tone={d.status === 'done' ? 'green' : d.status === 'scheduled' ? (overdue ? 'amber' : 'purple') : 'slate'}>
                    {overdue ? 'Needs outcome' : DEMO_STATUS_LABEL[d.status]}
                  </Pill>
                </div>
                {d.outcome && <p className="mt-2 text-sm"><b>{OUTCOME_LABEL[d.outcome]}</b>{d.feedback ? ` · ${d.feedback}` : ''}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button className="!py-2" onClick={() => setEditing(d)}>{d.status === 'scheduled' ? 'Record outcome / reschedule' : 'Edit'}</Button>
                  {d.phone && <Button as="a" href={`tel:+91${d.phone}`} variant="secondary" className="!py-2"><Phone className="h-4 w-4" /> {phoneLabel(d.phone)}</Button>}
                  {d.phone && <Button as="a" href={`https://wa.me/91${d.phone}`} target="_blank" rel="noreferrer" variant="secondary" className="!py-2" aria-label="WhatsApp"><MessageCircle className="h-4 w-4" /></Button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {editing && <DemoEdit demo={editing} onClose={() => setEditing(null)} onSaved={(msg) => { toast(msg); setEditing(null); load(); }} />}
    </>
  );
}

function DemoEdit({ demo, onClose, onSaved }) {
  const [f, setF] = useState({ status: demo.status === 'scheduled' ? 'done' : demo.status, outcome: demo.outcome || 'interested', feedback: demo.feedback || '', when: toLocalInput(demo.scheduledAt), place: demo.place, staff: demo.staff });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = async () => {
    try {
      const body = f.status === 'scheduled'
        ? { status: 'scheduled', scheduledAt: fromLocalInput(f.when), place: f.place, staff: f.staff }
        : { status: f.status, outcome: f.status === 'done' ? f.outcome : '', feedback: f.feedback, place: f.place, staff: f.staff };
      await api(`/admin/demos/${demo.id}`, { method: 'PATCH', body });
      onSaved(f.status === 'scheduled' ? 'Demo rescheduled' : 'Outcome saved');
    } catch (e) {
      setError(e.message);
    }
  };
  const remove = async () => {
    await api(`/admin/demos/${demo.id}`, { method: 'DELETE' });
    onSaved('Demo deleted');
  };

  return (
    <Modal
      title={`Demo · ${demo.name}`}
      onClose={onClose}
      footer={<><Button variant="danger" onClick={remove} className="mr-auto">Delete</Button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}
    >
      <Field label="What happened?">
        <Select value={f.status} onChange={set('status')}>
          <option value="done">Demo done</option>
          <option value="scheduled">Reschedule</option>
          <option value="no_show">Farmer didn&apos;t come (no-show)</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </Field>
      {f.status === 'scheduled' ? (
        <Field label="New date and time (IST)"><Input type="datetime-local" value={f.when} onChange={set('when')} /></Field>
      ) : f.status === 'done' ? (
        <Field label="Outcome">
          <Select value={f.outcome} onChange={set('outcome')}>
            <option value="interested">Interested</option>
            <option value="wants_quote">Wants a quote</option>
            <option value="not_interested">Not interested</option>
          </Select>
        </Field>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Place"><Input value={f.place} onChange={set('place')} /></Field>
        <Field label="Field staff"><Input value={f.staff} onChange={set('staff')} /></Field>
      </div>
      {f.status !== 'scheduled' && <Field label="Farmer feedback"><Textarea rows={3} value={f.feedback} onChange={set('feedback')} placeholder="What did they say? Questions about battery, price, subsidy…" /></Field>}
      <ErrorNote text={error} />
    </Modal>
  );
}
