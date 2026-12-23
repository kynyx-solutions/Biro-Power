import { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, ImagePlus, Trash2 } from 'lucide-react';
import { api } from './lib/api';
import { uploadImage } from './lib/media';
import { formatDate } from './lib/format';
import { Button, Card, Empty, ErrorNote, Modal, PageHeader, Spinner, useToast } from './ui';

function useMedia() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api('/admin/media').then(({ data }) => setItems(data)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  return { items, error, load };
}

function UploadButton({ onUploaded, label = 'Upload image' }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const pick = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      let last = null;
      for (const f of files) last = await uploadImage(f);
      toast(files.length > 1 ? `${files.length} images uploaded` : 'Image uploaded');
      onUploaded?.(last);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={pick} />
      <Button type="button" onClick={() => input.current?.click()} disabled={busy}><ImagePlus className="h-4 w-4" /> {busy ? 'Uploading…' : label}</Button>
    </>
  );
}

/** Pick an image from the library (or upload one) for an image field. */
export function MediaPicker({ onPick, onClose }) {
  const { items, error, load } = useMedia();
  return (
    <Modal title="Choose an image" onClose={onClose} footer={<UploadButton onUploaded={(m) => { load(); if (m) onPick(m.url); }} label="Upload new" />}>
      <ErrorNote text={error} />
      {!items ? <Spinner /> : items.length === 0 ? <Empty>No images yet. Upload one below.</Empty> : (
        <div className="grid grid-cols-3 gap-3">
          {items.map((m) => (
            <button key={m.id} type="button" onClick={() => onPick(m.url)} className="group overflow-hidden rounded-lg border border-line bg-admin-muted text-left hover:border-brand">
              <img src={m.url} alt="" className="aspect-square w-full object-contain p-1" loading="lazy" />
              <span className="block truncate px-2 py-1 text-xs text-slate-600">{m.name}</span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}

export function MediaLibrary() {
  const { items, error, load } = useMedia();
  const [confirm, setConfirm] = useState(null);
  const toast = useToast();

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast('Image address copied');
    } catch {
      toast(url);
    }
  };

  return (
    <>
      <PageHeader
        title="Media"
        subtitle="Photos for the website. Photos are resized to 1600px and converted to WebP before upload, so pages stay fast on 4G."
        actions={<UploadButton onUploaded={load} />}
      />
      <ErrorNote text={error} />
      <Card>
        {!items ? <Spinner /> : items.length === 0 ? <Empty>No images yet. Upload product photos, founder photos or field photos, then choose them in Website → Pages.</Empty> : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-xl border border-line">
                <div className="flex aspect-[4/3] items-center justify-center bg-admin-muted"><img src={m.url} alt="" className="max-h-full max-w-full object-contain" loading="lazy" /></div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-sm font-semibold" title={m.name}>{m.name || 'Image'}</p>
                  <p className="text-xs text-slate-500">{[m.width && m.height ? `${m.width}×${m.height}` : '', `${Math.round(m.size / 1024)} KB`, formatDate(m.createdAt)].filter(Boolean).join(' · ')}</p>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="!px-3 !py-1.5" onClick={() => copy(m.url)}><Copy className="h-3.5 w-3.5" /> Copy address</Button>
                    <Button variant="danger" className="!px-3 !py-1.5" onClick={() => setConfirm(m)} aria-label="Delete image"><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      {confirm && (
        <Modal
          title="Delete image?"
          onClose={() => setConfirm(null)}
          footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep it</Button><Button variant="accent" onClick={async () => { await api(`/admin/media/${confirm.id}`, { method: 'DELETE' }); setConfirm(null); toast('Image deleted'); load(); }}>Delete</Button></>}
        >
          <p className="text-sm text-slate-600">If this image is used on the website, that spot will show a broken image until you choose another one.</p>
        </Modal>
      )}
    </>
  );
}
