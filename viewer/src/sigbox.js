// GIN²CO — storage of user reports in this browser (demonstration). Media (photos, voice notes) go to IndexedDB, with a
// fallback to small data URLs in localStorage; the public page drops reports in an inbox that the platform ingests.
// A deployment replaces this module with the organisation's API (upload to object storage, queue for interpretation).
const DB = 'gin2co-signalements', ST = 'media', INBOX = 'gin2co-signalements-inbox-v1', FALL = 'gin2co-sigmedia-';
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
  return dbp;
}
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(ST, mode); const q = fn(t.objectStore(ST)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
const toDataUrl = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });

/** Stores a photo or voice note; returns its key. */
export async function putMedia(blob) {
  const key = `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  try { await tx('readwrite', (s) => s.put(blob, key)); return key; } catch { /* fall back */ }
  try { localStorage.setItem(FALL + key, await toDataUrl(blob)); } catch { return null; }
  return key;
}
const urls = new Map();
/** URL to display a stored medium (object URL or data URL). */
export async function mediaUrl(key) {
  if (!key) return null;
  if (urls.has(key)) return urls.get(key);
  let u = null;
  try { const b = await tx('readonly', (s) => s.get(key)); if (b) u = URL.createObjectURL(b); } catch { /* ignore */ }
  if (!u) { try { u = localStorage.getItem(FALL + key); } catch { /* ignore */ } }
  if (u) urls.set(key, u);
  return u;
}
/** Reports dropped by the public page and not yet ingested by the platform. */
export function readInbox() { try { return JSON.parse(localStorage.getItem(INBOX) || '[]'); } catch { return []; } }
export function pushInbox(item) { const box = readInbox(); box.push(item); localStorage.setItem(INBOX, JSON.stringify(box)); return item; }
export function clearInbox(tmps) { const box = readInbox().filter((x) => !tmps.includes(x.tmp)); try { localStorage.setItem(INBOX, JSON.stringify(box)); } catch { /* ignore */ } }

/** Resizes a photo (longest side ≤ max px, JPEG) before storing it. */
export async function shrinkImage(file, max = 960, q = 0.72) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', q));
  } catch { return file; }
}
