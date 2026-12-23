export const STATUS_LABEL = {
  new: 'New', contacted: 'Contacted', demo_booked: 'Demo booked', demo_done: 'Demo done',
  quote_sent: 'Quote sent', won: 'Won', lost: 'Lost',
};
export const STATUS_ORDER = ['new', 'contacted', 'demo_booked', 'demo_done', 'quote_sent', 'won', 'lost'];
export const STATUS_TONE = {
  new: 'bg-red-50 text-red-700 ring-red-200',
  contacted: 'bg-sky-50 text-sky-700 ring-sky-200',
  demo_booked: 'bg-violet-50 text-violet-700 ring-violet-200',
  demo_done: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  quote_sent: 'bg-amber-50 text-amber-800 ring-amber-200',
  won: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  lost: 'bg-slate-100 text-slate-600 ring-slate-200',
};
export const SOURCE_LABEL = { website: 'Website form', whatsapp: 'WhatsApp', call: 'Phone call', indiamart: 'IndiaMART', 'walk-in': 'Walk-in', other: 'Other' };
export const DEMO_STATUS_LABEL = { scheduled: 'Scheduled', done: 'Done', cancelled: 'Cancelled', no_show: 'No-show' };
export const OUTCOME_LABEL = { '': 'No outcome yet', interested: 'Interested', not_interested: 'Not interested', wants_quote: 'Wants a quote' };
export const ORDER_STATUS_LABEL = { confirmed: 'Confirmed', delivered: 'Delivered', cancelled: 'Cancelled' };
export const PAYMENT_LABEL = { cash: 'Cash', upi_bank: 'UPI / bank', subsidy: 'Subsidy', emi: 'EMI', fpo: 'FPO payment', other: 'Other' };
export const LOST_REASONS = ['Price', 'Bought another machine', 'No subsidy', 'Not reachable', 'Not interested', 'Other'];
export const ROLES = ['Farmer', 'FPO / cooperative', 'Custom hiring centre', 'Other'];
export const NEEDS = ['Price', 'Field demo', 'Spare parts & service', 'Bulk order'];
export const DISTRICTS = [
  'Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran',
  'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura',
  'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur',
  'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran', 'Outside Bihar',
];

const TZ = 'Asia/Kolkata';
export const formatDate = (v) => (v ? new Date(v.length === 10 ? `${v}T00:00:00+05:30` : v).toLocaleDateString('en-IN', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const formatDateTime = (v) => (v ? new Date(v).toLocaleString('en-IN', { timeZone: TZ, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
export const rupees = (n) => (n === null || n === undefined || n === '' ? '' : `₹${Number(n).toLocaleString('en-IN')}`);
export const phoneLabel = (p) => (p ? `+91 ${p.slice(0, 5)} ${p.slice(5)}` : '');
export const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });

export function timeAgo(v) {
  if (!v) return '';
  const s = Math.round((Date.now() - new Date(v).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return formatDate(v);
}

/** <input type="datetime-local"> value in IST for an ISO time, and back. */
export const toLocalInput = (iso) => {
  const d = iso ? new Date(iso) : new Date(Date.now() + 86400000);
  const ist = new Date(d.getTime() + 5.5 * 3600000);
  return ist.toISOString().slice(0, 16);
};
export const fromLocalInput = (v) => (v ? `${v}:00+05:30` : '');
