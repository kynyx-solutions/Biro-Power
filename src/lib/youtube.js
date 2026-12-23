/** The 11-character video id from any YouTube link (watch, youtu.be, embed, shorts). */
export function youtubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : '';
}
