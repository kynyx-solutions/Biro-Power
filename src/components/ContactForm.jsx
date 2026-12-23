import { useState } from 'react';
import { useContent } from '../content/context';

const DISTRICTS = [
  'Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran',
  'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura',
  'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur',
  'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran',
];
const ROLES = ['Farmer', 'FPO / cooperative', 'Custom hiring centre', 'Other'];
const NEEDS = ['Price', 'Field demo', 'Spare parts & service', 'Bulk order'];

const empty = { name: '', phone: '', district: '', role: 'Farmer', needs: ['Price'], land: '', message: '', website: '' };

// Indian mobile: 10 digits starting 6-9, with optional +91 / 0 prefix.
function cleanPhone(v) {
  const d = v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export default function ContactForm() {
  const { c, links } = useContent();
  const EMAIL = c.business.email;
  const WHATSAPP_NUMBER = links.whatsappNumber;
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const toggleNeed = (n) => setF((s) => ({ ...s, needs: s.needs.includes(n) ? s.needs.filter((x) => x !== n) : [...s.needs, n] }));

  const validate = () => {
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Please enter your name.';
    if (!cleanPhone(f.phone)) er.phone = 'Please enter a 10-digit mobile number.';
    if (!f.district) er.district = 'Please choose your district.';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const messageText = () => {
    const lines = [
      'Namaste, I am interested in the Byjo Battery Harvester Reaper.',
      '',
      `Name: ${f.name.trim()}`,
      `Mobile: ${cleanPhone(f.phone)}`,
      `District: ${f.district}`,
      `I am a: ${f.role}`,
      `Interested in: ${f.needs.length ? f.needs.join(', ') : 'General enquiry'}`,
    ];
    if (f.land.trim()) lines.push(`Land: ${f.land.trim()}`);
    if (f.message.trim()) lines.push('', f.message.trim());
    return lines.join('\n');
  };

  // Save the enquiry as a lead in the admin dashboard. Fire-and-forget with keepalive, so
  // WhatsApp / email can open immediately (popup blockers need the click to open them directly).
  const saveLead = () => {
    try {
      fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, phone: cleanPhone(f.phone), website: f.website }),
        keepalive: true,
      }).catch(() => {});
    } catch { /* never block the enquiry */ }
  };

  const sendWhatsApp = (e) => {
    e.preventDefault();
    if (!validate()) {
      const first = document.querySelector('.cf [aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    saveLead();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText())}`, '_blank', 'noopener');
    setSent(true);
  };
  const sendEmail = () => {
    if (!validate()) return;
    saveLead();
    const subject = `Byjo reaper enquiry: ${f.name.trim()}, ${f.district}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageText())}`;
    setSent(true);
  };

  if (sent) {
    return (
      <div className="cf cf-done" role="status">
        <span className="cf-done-icon" aria-hidden="true">✓</span>
        <h3>Thank you, {f.name.trim().split(' ')[0]}!</h3>
        <p>Your details are ready in WhatsApp or your email app. Press <b>Send</b> there and our team will get back to you.</p>
        <button type="button" className="btn btn-glass" onClick={() => { setF(empty); setSent(false); }}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form className="cf" onSubmit={sendWhatsApp} noValidate>
      <div className="cf-head">
        <h3>{c.contact.form.title}</h3>
        <p>{c.contact.form.subtitle}</p>
      </div>

      <div className="cf-row">
        <label className="cf-field">
          <span>Your name *</span>
          <input type="text" value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-name' : undefined} />
          {errors.name && <em id="err-name">{errors.name}</em>}
        </label>
        <label className="cf-field">
          <span>Mobile number *</span>
          <input type="tel" inputMode="numeric" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="10-digit mobile" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'err-phone' : undefined} />
          {errors.phone && <em id="err-phone">{errors.phone}</em>}
        </label>
      </div>

      <div className="cf-row">
        <label className="cf-field">
          <span>District *</span>
          <select value={f.district} onChange={set('district')} aria-invalid={!!errors.district} aria-describedby={errors.district ? 'err-district' : undefined}>
            <option value="">Choose district</option>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
            <option>Outside Bihar</option>
          </select>
          {errors.district && <em id="err-district">{errors.district}</em>}
        </label>
        <label className="cf-field">
          <span>Land size (optional)</span>
          <input type="text" value={f.land} onChange={set('land')} placeholder="e.g. 3 acres or 8 bigha" />
        </label>
      </div>

      <fieldset className="cf-field cf-chips">
        <legend>I am a</legend>
        <div>
          {ROLES.map((r) => (
            <label key={r} className={f.role === r ? 'on' : ''}>
              <input type="radio" name="role" value={r} checked={f.role === r} onChange={set('role')} />
              {r}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="cf-field cf-chips">
        <legend>Interested in</legend>
        <div>
          {NEEDS.map((n) => (
            <label key={n} className={f.needs.includes(n) ? 'on' : ''}>
              <input type="checkbox" checked={f.needs.includes(n)} onChange={() => toggleNeed(n)} />
              {n}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="cf-field">
        <span>Message (optional)</span>
        <textarea rows="3" value={f.message} onChange={set('message')} placeholder="Anything else you'd like to tell us" />
      </label>

      {/* Hidden from people; bots that fill every field get ignored by the server. */}
      <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="cf-hp" />

      <div className="cf-actions">
        <button type="submit" className="btn btn-wa">
          <svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.27-1.6a12.1 12.1 0 0 0 3.77.6C22.68 28 28 22.64 28 16.03 28 9.42 22.68 3 16.04 3Zm5.44 15.5c-.3-.15-1.76-.86-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47a9 9 0 0 1-1.66-2.06c-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.6-.92-2.2-.24-.57-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.58-.35Z" /></svg>
          Send on WhatsApp
        </button>
        <button type="button" className="cf-email" onClick={sendEmail}>or send by email</button>
      </div>
      <p className="cf-note">We use your details only to reply to your enquiry.</p>
    </form>
  );
}
