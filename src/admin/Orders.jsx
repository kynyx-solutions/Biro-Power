import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from './lib/api';
import { ORDER_STATUS_LABEL, PAYMENT_LABEL, formatDate, phoneLabel, rupees } from './lib/format';
import { Button, Card, Empty, ErrorNote, Field, Input, Modal, PageHeader, Pill, Select, Spinner, Textarea, useToast } from './ui';
import { OrderModal } from './Leads';

export function OrderList() {
  const [status, setStatus] = useState('');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    setRows(null);
    api(`/admin/orders${status ? `?status=${status}` : ''}`).then(({ data }) => setRows(data)).catch((e) => setError(e.message));
  }, [status]);
  useEffect(() => { load(); }, [load]);

  const units = rows ? rows.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + o.units, 0) : 0;
  const total = rows ? rows.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + (o.amount || 0), 0) : 0;

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle={rows ? `${units} units · ${rupees(total) || '₹0'} in this view` : ' '}
        actions={<Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> New order</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {[['', 'All'], ['confirmed', 'To deliver'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']].map(([k, label]) => (
          <button key={label} onClick={() => setStatus(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status === k ? 'bg-night text-white' : 'bg-white text-slate-600 ring-1 ring-line'}`}>{label}</button>
        ))}
      </div>
      <ErrorNote text={error} />
      <Card>
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty>No orders yet. Create one from a lead (it marks the lead as Won) or press “New order”.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-admin-muted text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-3 py-3 font-semibold">Units</th>
                  <th className="px-3 py-3 font-semibold">Amount</th>
                  <th className="px-3 py-3 font-semibold">Payment</th>
                  <th className="px-3 py-3 font-semibold">Delivery</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-3">
                      {o.leadId ? <Link to={`/leads/${o.leadId}`} className="font-semibold hover:text-brand">{o.customer}</Link> : <span className="font-semibold">{o.customer}</span>}
                      <p className="text-xs text-slate-500">{[o.district, phoneLabel(o.phone), `ordered ${formatDate(o.createdAt)}`].filter(Boolean).join(' · ')}</p>
                    </td>
                    <td className="px-3 py-3">{o.units}</td>
                    <td className="whitespace-nowrap px-3 py-3">{rupees(o.amount) || '—'}</td>
                    <td className="px-3 py-3">{PAYMENT_LABEL[o.paymentMode]}</td>
                    <td className="whitespace-nowrap px-3 py-3">{o.deliveryDate ? formatDate(o.deliveryDate) : '—'}</td>
                    <td className="px-3 py-3"><Pill tone={o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'slate' : 'amber'}>{ORDER_STATUS_LABEL[o.status]}</Pill></td>
                    <td className="px-5 py-3 text-right"><button className="font-semibold text-brand" onClick={() => setEditing(o)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {adding && <OrderModal onClose={() => setAdding(false)} onSaved={() => { toast('Order created'); setAdding(false); load(); }} />}
      {editing && <OrderEdit order={editing} onClose={() => setEditing(null)} onSaved={(m) => { toast(m); setEditing(null); load(); }} />}
    </>
  );
}

function OrderEdit({ order, onClose, onSaved }) {
  const [f, setF] = useState({
    status: order.status, deliveryDate: order.deliveryDate || '', amount: order.amount ?? '', units: order.units, paymentMode: order.paymentMode,
    machineSerial: order.machineSerial, batterySerial: order.batterySerial, notes: order.notes,
  });
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const save = async () => {
    try {
      await api(`/admin/orders/${order.id}`, { method: 'PATCH', body: f });
      onSaved('Order saved');
    } catch (e) {
      setError(e.message);
    }
  };
  const remove = async () => {
    await api(`/admin/orders/${order.id}`, { method: 'DELETE' });
    onSaved('Order deleted');
  };
  return (
    <Modal
      title={`Order · ${order.customer}`}
      onClose={onClose}
      footer={
        confirmDelete
          ? <><span className="mr-auto self-center text-sm text-red-700">Delete this order permanently?</span><Button variant="secondary" onClick={() => setConfirmDelete(false)}>No</Button><Button variant="accent" onClick={remove}>Delete</Button></>
          : <><Button variant="danger" className="mr-auto" onClick={() => setConfirmDelete(true)}>Delete</Button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">
          <Select value={f.status} onChange={set('status')}>{Object.entries(ORDER_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        </Field>
        <Field label="Delivery date"><Input type="date" value={f.deliveryDate} onChange={set('deliveryDate')} /></Field>
        <Field label="Units"><Input type="number" min="1" value={f.units} onChange={set('units')} /></Field>
        <Field label="Amount (₹)"><Input value={f.amount} onChange={set('amount')} inputMode="numeric" /></Field>
        <Field label="Payment">
          <Select value={f.paymentMode} onChange={set('paymentMode')}>{Object.entries(PAYMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        </Field>
        <div />
        <Field label="Machine serial no."><Input value={f.machineSerial} onChange={set('machineSerial')} /></Field>
        <Field label="Battery serial no."><Input value={f.batterySerial} onChange={set('batterySerial')} /></Field>
      </div>
      <Field label="Notes"><Textarea rows={2} value={f.notes} onChange={set('notes')} /></Field>
      <ErrorNote text={error} />
    </Modal>
  );
}
