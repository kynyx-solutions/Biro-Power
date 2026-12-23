import { api } from './api';

/** Resize a photo in the browser to at most 1600px wide and convert it to WebP (SVG and GIF are kept as they are). */
async function prepare(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    if (file.size > 3 * 1024 * 1024) throw new Error('This image is over 3 MB.');
    const data = await new Promise((ok, fail) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(',')[1]);
      r.onerror = fail;
      r.readAsDataURL(file);
    });
    return { name: file.name, type: file.type, data };
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / bitmap.width);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/webp', 0.85));
  if (!blob) throw new Error('This browser could not process the image.');
  const data = await new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1]);
    r.onerror = fail;
    r.readAsDataURL(blob);
  });
  return { name: file.name.replace(/\.[^.]+$/, '') + '.webp', type: 'image/webp', data, width: w, height: h };
}

export async function uploadImage(file) {
  const body = await prepare(file);
  const { data } = await api('/admin/media', { method: 'POST', body });
  return data;
}

