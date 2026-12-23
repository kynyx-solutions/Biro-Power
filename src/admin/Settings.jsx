import { useState } from 'react';
import { api } from './lib/api';
import { useAuth } from './lib/auth';
import { Button, Card, CardTitle, ErrorNote, Field, Input, PageHeader, useToast } from './ui';

export function SettingsPage() {
  const { session, logout } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ current: '', next: '', again: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (f.next !== f.again) return setError('The two new passwords do not match.');
    setBusy(true);
    try {
      await api('/admin/password', { method: 'POST', body: { current: f.current, next: f.next } });
      toast('Password changed. Please sign in again.');
      setTimeout(logout, 1200);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle={`Signed in as ${session?.email}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Change password</CardTitle>
          <form onSubmit={save} className="space-y-4 p-5">
            <Field label="Current password"><Input type="password" autoComplete="current-password" value={f.current} onChange={set('current')} required /></Field>
            <Field label="New password" hint="At least 10 characters."><Input type="password" autoComplete="new-password" value={f.next} onChange={set('next')} required minLength={10} /></Field>
            <Field label="New password again"><Input type="password" autoComplete="new-password" value={f.again} onChange={set('again')} required /></Field>
            <ErrorNote text={error} />
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</Button>
            <p className="text-xs text-slate-500">Changing the password signs out every device that is signed in.</p>
          </form>
        </Card>
        <Card>
          <CardTitle>How leads arrive</CardTitle>
          <div className="space-y-3 p-5 text-sm text-slate-700">
            <p>Every enquiry sent from the website&apos;s contact form is saved here as a <b>New</b> lead, before the visitor&apos;s WhatsApp opens. If the same mobile number enquires again, it is added to their existing lead instead of creating a duplicate.</p>
            <p>Calls, WhatsApp chats, IndiaMART enquiries and walk-ins can be added by hand from <b>Leads → Add lead</b>.</p>
            <p>Logging a call or WhatsApp on a new lead moves it to <b>Contacted</b>. Booking a demo moves it to <b>Demo booked</b>, recording a demo moves it to <b>Demo done</b>, and creating an order marks it <b>Won</b>.</p>
          </div>
        </Card>
      </div>
    </>
  );
}
