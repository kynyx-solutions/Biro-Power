import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STATUS_LABEL, STATUS_TONE } from './lib/format';

/* ── Buttons & fields ─────────────────────────────────────── */

const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-[#36035f]',
  accent: 'bg-accent text-white hover:bg-[#c00000]',
  secondary: 'bg-white border border-line-strong text-ink hover:border-slate-400',
  danger: 'bg-white border border-red-200 text-red-700 hover:bg-red-50',
  ghost: 'text-brand hover:bg-brand-tint',
  whatsapp: 'bg-[#1FA855] text-white hover:bg-[#178F47]',
};

export function Button({ variant = 'primary', className = '', as: As = 'button', ...props }) {
  return (
    <As
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    />
  );
}

const fieldClass =
  'w-full rounded-lg border border-line-strong bg-white px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/15';

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}
export const Input = (props) => <input {...props} className={`${fieldClass} ${props.className ?? ''}`} />;
export const Textarea = (props) => <textarea {...props} className={`${fieldClass} ${props.className ?? ''}`} />;
export const Select = (props) => <select {...props} className={`${fieldClass} ${props.className ?? ''}`} />;

/* ── Layout pieces ────────────────────────────────────────── */

export function Card({ children, className = '' }) {
  return <div className={`rounded-2xl border border-line bg-white ${className}`}>{children}</div>;
}

export function CardTitle({ children, action }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
      <h2 className="font-display text-xl font-bold uppercase tracking-wide text-ink">{children}</h2>
      {action && <div className="text-sm font-semibold text-brand">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, eyebrow, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-sm text-slate-500">{eyebrow}</p>}
        <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-wide text-ink sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, note, accent }) {
  return (
    <Card className={`h-full p-5 transition hover:border-line-strong ${accent ? 'border-l-4 !border-l-accent' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 font-display text-5xl font-extrabold leading-none text-ink">{value}</p>
      {note && <p className="mt-2 text-sm text-slate-500">{note}</p>}
    </Card>
  );
}

export const Spinner = ({ label = 'Loading…' }) => <p className="py-10 text-center text-sm text-slate-500">{label}</p>;
export const ErrorNote = ({ text }) => (text ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{text}</p> : null);
export const Empty = ({ children }) => <p className="px-5 py-10 text-center text-sm text-slate-500">{children}</p>;

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_TONE[status] || STATUS_TONE.lost}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

export function Pill({ children, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    red: 'bg-red-50 text-red-700 ring-red-200',
    purple: 'bg-brand-tint text-brand ring-violet-200',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}

/* ── Modal ────────────────────────────────────────────────── */

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-night/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-2xl font-bold uppercase tracking-wide">{title}</h2>
          <button onClick={onClose} className="rounded-lg px-2 py-1 text-2xl leading-none text-slate-500 hover:bg-admin-muted" aria-label="Close">×</button>
        </div>
        <div className="space-y-4 px-5 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* ── Toasts ───────────────────────────────────────────────── */

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((text, tone = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${t.tone === 'error' ? 'bg-red-600' : 'bg-night'}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
