import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './lib/api';
import { SOURCE_LABEL, STATUS_LABEL, STATUS_ORDER, formatDate, formatDateTime, timeAgo } from './lib/format';
import { Card, CardTitle, Empty, ErrorNote, Pill, Spinner, StatCard } from './ui';

const greeting = () => {
  const h = Number(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }));
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const ATTENTION = {
  new: { tone: 'red', label: 'New lead', text: (a) => `Not contacted yet · ${timeAgo(a.at)}`, action: 'Open lead' },
  followup: { tone: 'amber', label: 'Follow-up due', text: (a) => `Due ${formatDate(a.at)}`, action: 'Open lead' },
  demo_outcome: { tone: 'purple', label: 'Demo outcome', text: (a) => `Demo was ${formatDateTime(a.at)}`, action: 'Record outcome' },
};

function Bars({ rows, labelOf, max }) {
  return (
    <ul className="space-y-3 p-5">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-slate-700">{labelOf(r)}</span>
            <span className="font-semibold">{r.n}</span>
          </div>
          <div className="h-2 rounded-full bg-admin-muted">
            <div className="h-2 rounded-full bg-brand" style={{ width: `${(r.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats').then(({ data }) => setS(data)).catch((e) => setError(e.message));
  }, []);

  if (error) return <ErrorNote text={error} />;
  if (!s) return <Spinner />;

  const today = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const maxDay = Math.max(1, ...s.days.map((d) => d.leads));
  const change = s.leads7 - s.leads_prev7;
  const funnel = STATUS_ORDER.map((k) => ({ key: k, n: s.funnel[k] || 0 }));
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.n));
  const sources = s.sources.map((r) => ({ key: r.source, n: r.n }));
  const districts = s.districts.map((r) => ({ key: r.district, n: r.n }));

  return (
    <>
      <div className="mb-6">
        <p className="mb-1 text-sm text-slate-500">{today}</p>
        <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-wide sm:text-5xl">{greeting()}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {s.new ? `${s.new} new ${s.new === 1 ? 'lead is' : 'leads are'} waiting for a call.` : 'No new leads waiting. Nice work.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/leads?status=new"><StatCard label="New leads" value={s.new} note={`${s.total} leads in total`} accent={s.new > 0} /></Link>
        <Link to="/leads"><StatCard label="Leads · 7 days" value={s.leads7} note={change === 0 ? 'Same as the week before' : `${change > 0 ? '+' : ''}${change} vs the week before`} /></Link>
        <Link to="/demos"><StatCard label="Upcoming demos" value={s.upcomingDemos.length} note={s.due ? `${s.due} follow-ups due` : 'No follow-ups due'} accent={s.due > 0} /></Link>
        <Link to="/orders"><StatCard label="Orders this month" value={s.ordersMonth.n} note={`${s.ordersMonth.units} units · ${s.won} leads won`} /></Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardTitle action={<Link to="/leads?status=open">All open leads →</Link>}>Needs attention</CardTitle>
          {s.attention.length === 0 ? (
            <Empty>Nothing needs attention right now. New enquiries from the website will show up here.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {s.attention.map((a) => {
                const kind = ATTENTION[a.type];
                return (
                  <li key={`${a.type}-${a.id}-${a.extra || ''}`} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <Pill tone={kind.tone}>{kind.label}</Pill>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{a.name}{a.district ? <span className="font-normal text-slate-500"> · {a.district}</span> : null}</p>
                      <p className="text-sm text-slate-500">{kind.text(a)}</p>
                    </div>
                    <Link to={a.type === 'demo_outcome' ? '/demos' : `/leads/${a.id}`} className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#36035f]">
                      {kind.action}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle action={<Link to="/demos">All demos →</Link>}>Upcoming demos</CardTitle>
          {s.upcomingDemos.length === 0 ? (
            <Empty>No demos booked. Book one from a lead&apos;s page.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {s.upcomingDemos.map((d) => (
                <li key={d.id} className="px-5 py-3.5">
                  <Link to={`/leads/${d.leadId}`} className="font-semibold hover:text-brand">{d.name}</Link>
                  <p className="text-sm text-slate-500">{formatDateTime(d.scheduledAt)}{d.place ? ` · ${d.place}` : d.district ? ` · ${d.district}` : ''}</p>
                  {!d.staff && <p className="text-xs font-semibold text-amber-700">No field staff assigned</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>Leads · last 14 days</CardTitle>
          <div className="p-5">
            <div className="flex h-40 items-end gap-1.5" role="img" aria-label="Leads per day for the last 14 days">
              {s.days.map((d) => (
                <div key={d.date} className="flex h-full flex-1 flex-col justify-end" title={`${formatDate(d.date)}: ${d.leads} leads`}>
                  {d.leads > 0 ? (
                    <div className="rounded-t bg-accent" style={{ height: `${(d.leads / maxDay) * 100}%`, minHeight: 4 }} />
                  ) : (
                    <div className="h-1 rounded bg-admin-muted" />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>{formatDate(s.days[0].date)}</span>
              <span>Today</span>
            </div>
          </div>
        </Card>
        <Card>
          <CardTitle>Pipeline</CardTitle>
          <Bars rows={funnel} max={maxFunnel} labelOf={(r) => STATUS_LABEL[r.key]} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Where leads come from</CardTitle>
          {sources.length ? <Bars rows={sources} max={Math.max(...sources.map((r) => r.n))} labelOf={(r) => SOURCE_LABEL[r.key] || r.key} /> : <Empty>No leads yet.</Empty>}
        </Card>
        <Card>
          <CardTitle>Top districts</CardTitle>
          {districts.length ? <Bars rows={districts} max={Math.max(...districts.map((r) => r.n))} labelOf={(r) => r.key} /> : <Empty>No leads yet.</Empty>}
        </Card>
      </div>
    </>
  );
}
