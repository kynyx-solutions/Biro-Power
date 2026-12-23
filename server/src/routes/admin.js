import { Router } from 'express';
import { query, toApi, httpError, UUID_RE } from '../config/db.js';
import { checkPassword, login, requireAdmin, setPassword } from '../auth.js';
import { getDraft, getOverrides, saveDraft } from '../content.js';
import {
  DEMO_OUTCOMES, DEMO_STATUSES, DISTRICTS, LEAD_STATUSES, LOST_REASONS, NEEDS, OPEN_STATUSES, ORDER_STATUSES,
  PAYMENT_MODES, ROLES, SOURCES, STATUS_LABEL, cleanPhone, clip,
} from '../constants.js';

const router = Router();
const IST = `'Asia/Kolkata'`;
const id = (req) => {
  if (!UUID_RE.test(req.params.id)) throw httpError(404, 'Not found.');
  return req.params.id;
};
const event = (leadId, kind, text) => query('insert into lead_events (lead_id, kind, text) values ($1, $2, $3)', [leadId, kind, text]);
const dateOrNull = (v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/* ── Auth ─────────────────────────────────────────────────── */

router.post('/login', async (req, res) => {
  const session = await login(req.body?.email, req.body?.password, req.ip);
  res.json({ success: true, data: session });
});

router.use(requireAdmin);

router.get('/me', (req, res) => res.json({ success: true, data: { email: req.admin.sub } }));

router.post('/password', async (req, res) => {
  const { current, next } = req.body || {};
  if (!(await checkPassword(current))) throw httpError(400, 'Your current password is not correct.');
  if (typeof next !== 'string' || next.length < 10) throw httpError(400, 'Use at least 10 characters for the new password.');
  await setPassword(next);
  res.json({ success: true, message: 'Password changed. Please sign in again.' });
});

router.get('/meta', (req, res) =>
  res.json({ success: true, data: { LEAD_STATUSES, STATUS_LABEL, SOURCES, ROLES, NEEDS, DISTRICTS, LOST_REASONS, DEMO_STATUSES, DEMO_OUTCOMES, ORDER_STATUSES, PAYMENT_MODES } })
);

/* ── Dashboard ────────────────────────────────────────────── */

router.get('/stats', async (req, res) => {
  const [counts, days, sources, districts, funnel, attention, demos, orders] = await Promise.all([
    query(`select
      count(*) filter (where created_at > now() - interval '7 days')::int as leads7,
      count(*) filter (where created_at > now() - interval '14 days' and created_at <= now() - interval '7 days')::int as leads_prev7,
      count(*) filter (where status = 'new')::int as new,
      count(*) filter (where status = any($1))::int as open,
      count(*) filter (where status = 'won')::int as won,
      count(*) filter (where status = 'lost')::int as lost,
      count(*) filter (where follow_up_on is not null and follow_up_on <= (now() at time zone ${IST})::date and status = any($1))::int as due,
      count(*)::int as total
      from leads`, [OPEN_STATUSES]),
    query(`select to_char(d, 'YYYY-MM-DD') as date, coalesce(c.n, 0)::int as leads
      from generate_series((now() at time zone ${IST})::date - 13, (now() at time zone ${IST})::date, interval '1 day') d
      left join (select (created_at at time zone ${IST})::date as day, count(*) as n from leads group by 1) c on c.day = d::date
      order by d`),
    query(`select source, count(*)::int as n from leads group by source order by n desc`),
    query(`select district, count(*)::int as n from leads where district <> '' group by district order by n desc limit 8`),
    query(`select status, count(*)::int as n from leads group by status`),
    query(`(select 'new' as type, id, name, district, created_at as at, null::text as extra from leads where status = 'new' order by created_at asc limit 6)
      union all
      (select 'followup', id, name, district, follow_up_on::timestamptz, null from leads
        where follow_up_on is not null and follow_up_on <= (now() at time zone ${IST})::date and status = any($1) order by follow_up_on asc limit 6)
      union all
      (select 'demo_outcome', l.id, l.name, l.district, d.scheduled_at, d.id::text from demos d join leads l on l.id = d.lead_id
        where d.status = 'scheduled' and d.scheduled_at < now() order by d.scheduled_at asc limit 6)`, [OPEN_STATUSES]),
    query(`select d.id, d.scheduled_at, d.place, d.staff, l.id as lead_id, l.name, l.district, l.phone
      from demos d join leads l on l.id = d.lead_id
      where d.status = 'scheduled' and d.scheduled_at >= now() order by d.scheduled_at asc limit 6`),
    query(`select count(*)::int as n, coalesce(sum(units), 0)::int as units from orders
      where status <> 'cancelled' and created_at > date_trunc('month', now() at time zone ${IST})`),
  ]);
  res.json({
    success: true,
    data: {
      ...counts.rows[0],
      days: days.rows,
      sources: sources.rows,
      districts: districts.rows,
      funnel: Object.fromEntries(funnel.rows.map((r) => [r.status, r.n])),
      attention: attention.rows.map(toApi),
      upcomingDemos: demos.rows.map(toApi),
      ordersMonth: orders.rows[0],
    },
  });
});

/* ── Leads ────────────────────────────────────────────────── */

function leadFilters(q) {
  const where = [];
  const params = [];
  const add = (sql, v) => { params.push(v); where.push(sql.replace('?', `$${params.length}`)); };
  if (q.status === 'open') add('status = any(?)', OPEN_STATUSES);
  else if (LEAD_STATUSES.includes(q.status)) add('status = ?', q.status);
  if (SOURCES.includes(q.source)) add('source = ?', q.source);
  if (DISTRICTS.includes(q.district)) add('district = ?', q.district);
  if (q.due === '1') {
    add('status = any(?)', OPEN_STATUSES);
    where.push(`follow_up_on is not null and follow_up_on <= (now() at time zone ${IST})::date`);
  }
  if (q.q) {
    const term = `%${clip(q.q, 80).replace(/[%_]/g, '')}%`;
    add('(name ilike ? or phone ilike ? or district ilike ? or message ilike ?)'.replaceAll('?', '§'), term);
    where[where.length - 1] = where[where.length - 1].replaceAll('§', `$${params.length}`);
  }
  return { sql: where.length ? `where ${where.join(' and ')}` : '', params };
}

router.get('/leads', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(5, Number(req.query.limit) || 25));
  const { sql, params } = leadFilters(req.query);
  const [rows, count] = await Promise.all([
    query(`select l.*, (select count(*)::int from demos d where d.lead_id = l.id) as demo_count
      from leads l ${sql} order by l.created_at desc limit ${limit} offset ${(page - 1) * limit}`, params),
    query(`select count(*)::int as n from leads ${sql}`, params),
  ]);
  res.json({ success: true, data: rows.rows.map(toApi), total: count.rows[0].n, page, limit });
});

router.get('/leads.csv', async (req, res) => {
  const { sql, params } = leadFilters(req.query);
  const { rows } = await query(`select * from leads ${sql} order by created_at desc`, params);
  const cols = ['created_at', 'name', 'phone', 'district', 'role', 'needs', 'land', 'source', 'status', 'follow_up_on', 'lost_reason', 'value', 'message'];
  const cell = (v) => {
    const s = Array.isArray(v) ? v.join('; ') : v instanceof Date ? v.toISOString() : v ?? '';
    const t = String(s).replace(/^[=+\-@]/, "'$&"); // stop spreadsheet formulas
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="biro-leads-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
});

function leadFields(b, { partial }) {
  const out = {};
  if (!partial || 'name' in b) {
    const name = clip(b.name, 120);
    if (name.length < 2) throw httpError(400, 'Please enter a name.');
    out.name = name;
  }
  if (!partial || 'phone' in b) {
    const phone = b.phone ? cleanPhone(b.phone) : '';
    if (b.phone && !phone) throw httpError(400, 'Phone must be a 10-digit Indian mobile number.');
    out.phone = phone || '';
  }
  if ('district' in b) out.district = DISTRICTS.includes(b.district) ? b.district : '';
  if ('role' in b) out.role = ROLES.includes(b.role) ? b.role : 'Other';
  if ('needs' in b) out.needs = Array.isArray(b.needs) ? b.needs.filter((n) => NEEDS.includes(n)) : [];
  if ('land' in b) out.land = clip(b.land, 80);
  if ('message' in b) out.message = clip(b.message, 2000);
  if ('source' in b) out.source = SOURCES.includes(b.source) ? b.source : 'other';
  if ('status' in b) {
    if (!LEAD_STATUSES.includes(b.status)) throw httpError(400, 'Unknown status.');
    out.status = b.status;
  }
  if ('lostReason' in b) out.lost_reason = clip(b.lostReason, 120);
  if ('followUpOn' in b) out.follow_up_on = dateOrNull(b.followUpOn);
  if ('owner' in b) out.owner = clip(b.owner, 80);
  if ('value' in b) out.value = b.value === '' || b.value === null ? null : Math.max(0, Number(b.value) || 0);
  return out;
}

router.post('/leads', async (req, res) => {
  const f = leadFields(req.body || {}, { partial: false });
  const cols = Object.keys(f);
  const { rows } = await query(
    `insert into leads (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning *`,
    Object.values(f)
  );
  await event(rows[0].id, 'system', `Lead added by hand (${f.source || 'other'}).`);
  res.status(201).json({ success: true, data: toApi(rows[0]) });
});

router.get('/leads/:id', async (req, res) => {
  const leadId = id(req);
  const [lead, events, demos, orders] = await Promise.all([
    query('select * from leads where id = $1', [leadId]),
    query('select * from lead_events where lead_id = $1 order by created_at desc', [leadId]),
    query('select * from demos where lead_id = $1 order by scheduled_at desc', [leadId]),
    query('select * from orders where lead_id = $1 order by created_at desc', [leadId]),
  ]);
  if (!lead.rows[0]) throw httpError(404, 'Lead not found.');
  res.json({ success: true, data: { ...toApi(lead.rows[0]), events: events.rows.map(toApi), demos: demos.rows.map(toApi), orders: orders.rows.map(toApi) } });
});

router.patch('/leads/:id', async (req, res) => {
  const leadId = id(req);
  const before = (await query('select * from leads where id = $1', [leadId])).rows[0];
  if (!before) throw httpError(404, 'Lead not found.');
  const f = leadFields(req.body || {}, { partial: true });
  if (f.status === 'lost' && !f.lost_reason && !before.lost_reason) throw httpError(400, 'Please choose why this lead was lost.');
  if (!Object.keys(f).length) return res.json({ success: true, data: toApi(before) });
  const sets = Object.keys(f).map((k, i) => `${k} = $${i + 2}`);
  const { rows } = await query(`update leads set ${sets.join(', ')}, updated_at = now() where id = $1 returning *`, [leadId, ...Object.values(f)]);
  if (f.status && f.status !== before.status) {
    const reason = f.status === 'lost' ? ` (${f.lost_reason || before.lost_reason})` : '';
    await event(leadId, 'status', `Status: ${STATUS_LABEL[before.status]} → ${STATUS_LABEL[f.status]}${reason}`);
  }
  if ('follow_up_on' in f && f.follow_up_on !== before.follow_up_on) {
    await event(leadId, 'system', f.follow_up_on ? `Follow-up set for ${f.follow_up_on}` : 'Follow-up cleared');
  }
  res.json({ success: true, data: toApi(rows[0]) });
});

router.delete('/leads/:id', async (req, res) => {
  await query('delete from leads where id = $1', [id(req)]);
  res.json({ success: true });
});

router.post('/leads/:id/events', async (req, res) => {
  const leadId = id(req);
  const kind = ['note', 'call', 'whatsapp'].includes(req.body?.kind) ? req.body.kind : 'note';
  const text = clip(req.body?.text, 2000);
  if (!text) throw httpError(400, 'Write something first.');
  await event(leadId, kind, text);
  // Logging contact on a new lead moves it to "contacted".
  if (kind !== 'note') await query(`update leads set status = 'contacted', updated_at = now() where id = $1 and status = 'new'`, [leadId]);
  else await query('update leads set updated_at = now() where id = $1', [leadId]);
  res.status(201).json({ success: true });
});

/* ── Demos ────────────────────────────────────────────────── */

router.get('/demos', async (req, res) => {
  const when = req.query.when === 'past' ? `d.scheduled_at < now() or d.status <> 'scheduled'` : `d.status = 'scheduled'`;
  const order = req.query.when === 'past' ? 'desc' : 'asc';
  const { rows } = await query(
    `select d.*, l.name, l.phone, l.district from demos d join leads l on l.id = d.lead_id
     where ${when} order by d.scheduled_at ${order} limit 200`
  );
  res.json({ success: true, data: rows.map(toApi) });
});

router.post('/demos', async (req, res) => {
  const b = req.body || {};
  if (!UUID_RE.test(b.leadId || '')) throw httpError(400, 'Choose the lead for this demo.');
  const when = new Date(b.scheduledAt);
  if (Number.isNaN(when.getTime())) throw httpError(400, 'Choose a date and time for the demo.');
  const { rows } = await query(
    `insert into demos (lead_id, scheduled_at, place, staff) values ($1, $2, $3, $4) returning *`,
    [b.leadId, when.toISOString(), clip(b.place, 200), clip(b.staff, 80)]
  );
  await query(`update leads set status = 'demo_booked', updated_at = now() where id = $1 and status in ('new', 'contacted')`, [b.leadId]);
  const nice = when.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  await event(b.leadId, 'demo', `Field demo booked for ${nice}${b.place ? ` at ${clip(b.place, 200)}` : ''}${b.staff ? ` (${clip(b.staff, 80)})` : ''}`);
  res.status(201).json({ success: true, data: toApi(rows[0]) });
});

router.patch('/demos/:id', async (req, res) => {
  const demoId = id(req);
  const b = req.body || {};
  const before = (await query('select * from demos where id = $1', [demoId])).rows[0];
  if (!before) throw httpError(404, 'Demo not found.');
  const f = {};
  if ('status' in b) { if (!DEMO_STATUSES.includes(b.status)) throw httpError(400, 'Unknown demo status.'); f.status = b.status; }
  if ('outcome' in b) { if (!DEMO_OUTCOMES.includes(b.outcome)) throw httpError(400, 'Unknown outcome.'); f.outcome = b.outcome; }
  if ('feedback' in b) f.feedback = clip(b.feedback, 2000);
  if ('place' in b) f.place = clip(b.place, 200);
  if ('staff' in b) f.staff = clip(b.staff, 80);
  if ('scheduledAt' in b) {
    const when = new Date(b.scheduledAt);
    if (Number.isNaN(when.getTime())) throw httpError(400, 'Invalid date.');
    f.scheduled_at = when.toISOString();
  }
  if (!Object.keys(f).length) return res.json({ success: true, data: toApi(before) });
  const sets = Object.keys(f).map((k, i) => `${k} = $${i + 2}`);
  const { rows } = await query(`update demos set ${sets.join(', ')}, updated_at = now() where id = $1 returning *`, [demoId, ...Object.values(f)]);
  if (f.status && f.status !== before.status && before.lead_id) {
    const label = { done: 'done', cancelled: 'cancelled', no_show: 'no-show', scheduled: 'rescheduled' }[f.status];
    const outcome = f.outcome ? ` · ${f.outcome.replace('_', ' ')}` : '';
    await event(before.lead_id, 'demo', `Demo ${label}${outcome}${f.feedback ? `: ${f.feedback}` : ''}`);
    if (f.status === 'done') {
      await query(`update leads set status = 'demo_done', updated_at = now() where id = $1 and status in ('new', 'contacted', 'demo_booked')`, [before.lead_id]);
    }
  }
  res.json({ success: true, data: toApi(rows[0]) });
});

router.delete('/demos/:id', async (req, res) => {
  await query('delete from demos where id = $1', [id(req)]);
  res.json({ success: true });
});

/* ── Orders ───────────────────────────────────────────────── */

function orderFields(b, { partial }) {
  const out = {};
  if (!partial || 'customer' in b) {
    const c = clip(b.customer, 120);
    if (c.length < 2) throw httpError(400, 'Enter the customer name.');
    out.customer = c;
  }
  if ('phone' in b) {
    const p = b.phone ? cleanPhone(b.phone) : '';
    if (b.phone && !p) throw httpError(400, 'Phone must be a 10-digit Indian mobile number.');
    out.phone = p || '';
  }
  if ('district' in b) out.district = DISTRICTS.includes(b.district) ? b.district : '';
  if ('units' in b) out.units = Math.max(1, Math.min(999, Number(b.units) || 1));
  if ('amount' in b) out.amount = b.amount === '' || b.amount === null ? null : Math.max(0, Number(b.amount) || 0);
  if ('paymentMode' in b) out.payment_mode = PAYMENT_MODES.includes(b.paymentMode) ? b.paymentMode : 'other';
  if ('status' in b) { if (!ORDER_STATUSES.includes(b.status)) throw httpError(400, 'Unknown order status.'); out.status = b.status; }
  if ('deliveryDate' in b) out.delivery_date = dateOrNull(b.deliveryDate);
  if ('machineSerial' in b) out.machine_serial = clip(b.machineSerial, 80);
  if ('batterySerial' in b) out.battery_serial = clip(b.batterySerial, 80);
  if ('notes' in b) out.notes = clip(b.notes, 2000);
  if (!partial && b.leadId && UUID_RE.test(b.leadId)) out.lead_id = b.leadId;
  return out;
}

router.get('/orders', async (req, res) => {
  const status = ORDER_STATUSES.includes(req.query.status) ? req.query.status : null;
  const { rows } = await query(
    `select * from orders ${status ? 'where status = $1' : ''} order by created_at desc limit 300`,
    status ? [status] : []
  );
  res.json({ success: true, data: rows.map(toApi) });
});

router.post('/orders', async (req, res) => {
  const f = orderFields(req.body || {}, { partial: false });
  const cols = Object.keys(f);
  const { rows } = await query(
    `insert into orders (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning *`,
    Object.values(f)
  );
  if (f.lead_id) {
    await query(`update leads set status = 'won', updated_at = now() where id = $1`, [f.lead_id]);
    await event(f.lead_id, 'order', `Order placed: ${f.units || 1} unit(s)${f.amount ? ` · ₹${Number(f.amount).toLocaleString('en-IN')}` : ''}`);
  }
  res.status(201).json({ success: true, data: toApi(rows[0]) });
});

router.patch('/orders/:id', async (req, res) => {
  const orderId = id(req);
  const f = orderFields(req.body || {}, { partial: true });
  if (!Object.keys(f).length) throw httpError(400, 'Nothing to update.');
  const sets = Object.keys(f).map((k, i) => `${k} = $${i + 2}`);
  const { rows } = await query(`update orders set ${sets.join(', ')}, updated_at = now() where id = $1 returning *`, [orderId, ...Object.values(f)]);
  if (!rows[0]) throw httpError(404, 'Order not found.');
  if (f.status === 'delivered' && rows[0].lead_id) await event(rows[0].lead_id, 'order', 'Reaper delivered.');
  res.json({ success: true, data: toApi(rows[0]) });
});

router.delete('/orders/:id', async (req, res) => {
  await query('delete from orders where id = $1', [id(req)]);
  res.json({ success: true });
});

/* ── Website content ──────────────────────────────────────── */

router.get('/content', async (req, res) => {
  res.json({ success: true, data: { ...(await getOverrides()), ...(await getDraft()) } });
});

/** Saves the admin's edits as a draft. They go live with "Publish changes" (routes/publish.js). */
router.put('/content', async (req, res) => {
  const content = req.body?.content;
  if (!content || typeof content !== 'object' || Array.isArray(content)) throw httpError(400, 'Nothing to save.');
  if (JSON.stringify(content).length > 600_000) throw httpError(413, 'The content is too large to save.');
  await saveDraft(content);
  res.json({ success: true, data: { ...(await getOverrides()), ...(await getDraft()) } });
});

/* ── Media library (images are resized in the browser before upload) ── */

const IMAGE_TYPES = ['image/webp', 'image/jpeg', 'image/png', 'image/svg+xml', 'image/gif'];

router.get('/media', async (req, res) => {
  const { rows } = await query('select id, name, type, size, width, height, created_at from media order by created_at desc limit 500');
  res.json({ success: true, data: rows.map((r) => ({ ...toApi(r), url: `/api/media/${r.id}` })) });
});

router.post('/media', async (req, res) => {
  const { name, type, data, width, height } = req.body || {};
  if (!IMAGE_TYPES.includes(type)) throw httpError(400, 'Upload a WebP, JPEG, PNG, GIF or SVG image.');
  if (typeof data !== 'string') throw httpError(400, 'No file received.');
  const buf = Buffer.from(data, 'base64');
  if (!buf.length) throw httpError(400, 'The file is empty.');
  if (buf.length > 3 * 1024 * 1024) throw httpError(413, 'Images must be under 3 MB.');
  if (type === 'image/svg+xml' && /<script|on\w+=|javascript:/i.test(buf.toString('utf8'))) throw httpError(400, 'This SVG contains scripts and was rejected.');
  const { rows } = await query(
    'insert into media (name, type, size, width, height, data) values ($1, $2, $3, $4, $5, $6) returning id, name, type, size, width, height, created_at',
    [clip(name, 160), type, buf.length, Number(width) || null, Number(height) || null, buf]
  );
  res.status(201).json({ success: true, data: { ...toApi(rows[0]), url: `/api/media/${rows[0].id}` } });
});

router.delete('/media/:id', async (req, res) => {
  await query('delete from media where id = $1', [id(req)]);
  res.json({ success: true });
});

export default router;
