import { Router } from 'express';
import { query, httpError } from '../config/db.js';
import { DISTRICTS, NEEDS, OPEN_STATUSES, ROLES, cleanPhone, clip } from '../constants.js';

const router = Router();

// Light per-instance throttle for the public form (Vercel may run several instances; good enough for spam).
const hits = new Map();
function throttled(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 6;
}

/**
 * POST /api/leads — the website enquiry form.
 * Same phone with an open lead → adds a timeline entry to that lead instead of creating a duplicate.
 */
router.post('/leads', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ success: true }); // honeypot: bots fill hidden fields
  if (throttled(req.ip)) throw httpError(429, 'Too many enquiries from this connection. Please call or WhatsApp us.');

  const name = clip(b.name, 120);
  const phone = cleanPhone(b.phone);
  const district = DISTRICTS.includes(b.district) ? b.district : '';
  if (name.length < 2) throw httpError(400, 'Please enter your name.');
  if (!phone) throw httpError(400, 'Please enter a 10-digit mobile number.');
  if (!district) throw httpError(400, 'Please choose your district.');
  const role = ROLES.includes(b.role) ? b.role : 'Farmer';
  const needs = Array.isArray(b.needs) ? b.needs.filter((n) => NEEDS.includes(n)) : [];
  const land = clip(b.land, 80);
  const message = clip(b.message, 2000);
  const summary = [`Website form: ${needs.join(', ') || 'General enquiry'}`, land && `Land: ${land}`, message].filter(Boolean).join(' · ');

  const existing = await query(
    `select id from leads where phone = $1 and status = any($2) order by created_at desc limit 1`,
    [phone, OPEN_STATUSES]
  );
  if (existing.rows[0]) {
    const id = existing.rows[0].id;
    await query(`update leads set updated_at = now(), needs = (select array(select distinct unnest(needs || $2::text[]))) where id = $1`, [id, needs]);
    await query(`insert into lead_events (lead_id, kind, text) values ($1, 'system', $2)`, [id, `Enquired again. ${summary}`]);
    return res.json({ success: true });
  }

  const { rows } = await query(
    `insert into leads (name, phone, district, role, needs, land, message, source)
     values ($1, $2, $3, $4, $5, $6, $7, 'website') returning id`,
    [name, phone, district, role, needs, land, message]
  );
  await query(`insert into lead_events (lead_id, kind, text) values ($1, 'system', $2)`, [rows[0].id, summary]);
  res.status(201).json({ success: true });
});

export default router;
