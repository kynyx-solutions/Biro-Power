export const LEAD_STATUSES = ['new', 'contacted', 'demo_booked', 'demo_done', 'quote_sent', 'won', 'lost'];
export const OPEN_STATUSES = ['new', 'contacted', 'demo_booked', 'demo_done', 'quote_sent'];
export const SOURCES = ['website', 'whatsapp', 'call', 'indiamart', 'walk-in', 'other'];
export const ROLES = ['Farmer', 'FPO / cooperative', 'Custom hiring centre', 'Other'];
export const NEEDS = ['Price', 'Field demo', 'Spare parts & service', 'Bulk order'];
export const LOST_REASONS = ['Price', 'Bought another machine', 'No subsidy', 'Not reachable', 'Not interested', 'Other'];
export const DEMO_STATUSES = ['scheduled', 'done', 'cancelled', 'no_show'];
export const DEMO_OUTCOMES = ['', 'interested', 'not_interested', 'wants_quote'];
export const ORDER_STATUSES = ['confirmed', 'delivered', 'cancelled'];
export const PAYMENT_MODES = ['cash', 'upi_bank', 'subsidy', 'emi', 'fpo', 'other'];

export const DISTRICTS = [
  'Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran',
  'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura',
  'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur',
  'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran', 'Outside Bihar',
];

export const STATUS_LABEL = {
  new: 'New', contacted: 'Contacted', demo_booked: 'Demo booked', demo_done: 'Demo done',
  quote_sent: 'Quote sent', won: 'Won', lost: 'Lost',
};

/** 10-digit Indian mobile, or null. Accepts +91 / 0 prefixes and spaces. */
export function cleanPhone(v) {
  const d = String(v || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export const clip = (v, n = 500) => String(v ?? '').trim().slice(0, n);
