// GIN²CO — public report page (no account): opened from the QR code fixed on an asset, or from the sign-in page.
// The report (photos, message, voice note) is dropped in the inbox of this browser; the platform ingests it, the AI
// interprets it and an ANSR technician reviews it. Demonstration: nothing leaves this browser.
import { putMedia, pushInbox, shrinkImage } from './sigbox.js';
import { LANGS } from './maintcore.js';

const T = {
  fr: { h: 'Signaler une dégradation', lead: 'Route abîmée, pont ou buse endommagé, piste coupée : envoyez une photo, un message ou une note vocale, en français ou dans votre langue.',
    demo: 'Démonstration — données fictives. Ce formulaire n’alerte aucun service : en cas de danger immédiat, prévenez les autorités locales.',
    asset: 'Ouvrage ou route', lang: 'Langue', photos: 'Photos (jusqu’à 3)', text: 'Message (facultatif)', voice: 'Note vocale', rec: '🎙 Enregistrer', stop: '■ Arrêter', name: 'Votre nom (facultatif)',
    consent: 'J’accepte que ce signalement soit utilisé pour l’entretien des routes. Je ne photographie ni visages ni plaques.', geo: 'Joindre ma position', geoOk: 'Position jointe', send: 'Envoyer', empty: 'Ajoutez une photo, un message ou une note vocale.',
    needConsent: 'Cochez la case d’accord pour envoyer.', ok: (r) => `Merci ! Signalement ${r} enregistré. Un technicien le contrôlera avant intégration.`, again: 'Nouveau signalement', noMic: 'Micro indisponible.', platform: 'Espace Entretien de la plateforme ↗', pick: 'Choisir…' },
  en: { h: 'Report damage', lead: 'Damaged road, bridge or culvert, track cut: send a photo, a message or a voice note, in French or your language.',
    demo: 'Demonstration — fictitious data. This form alerts no service: in case of immediate danger, contact the local authorities.',
    asset: 'Asset or road', lang: 'Language', photos: 'Photos (up to 3)', text: 'Message (optional)', voice: 'Voice note', rec: '🎙 Record', stop: '■ Stop', name: 'Your name (optional)',
    consent: 'I agree that this report is used for road maintenance. I do not photograph faces or number plates.', geo: 'Attach my position', geoOk: 'Position attached', send: 'Send', empty: 'Add a photo, a message or a voice note.',
    needConsent: 'Tick the consent box to send.', ok: (r) => `Thank you! Report ${r} recorded. A technician will review it before integration.`, again: 'New report', noMic: 'No microphone.', platform: 'Maintenance space of the platform ↗', pick: 'Choose…' },
};

export async function mountSignal(root, { dataUrl, platformUrl }) {
  const lang = () => (document.documentElement.dataset.lang === 'en' ? 'en' : 'fr');
  const s = (k) => T[lang()][k];
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let assets = [];
  try { assets = (await (await fetch(dataUrl)).json()).assets.map((a) => ({ code: a.code, type: a.type })); } catch { /* list stays empty */ }
  const q = new URLSearchParams(location.search).get('o');
  const D = { asset: assets.some((a) => a.code === q) ? q : '', lang: 'fr', text: '', name: '', photos: [], audio: null, audioSec: 0, consent: false, geo: null };
  let sent = null, err = '', rec = null;
  function render() {
    if (sent) {
      root.innerHTML = `<div class="sp-ok"><p>✔ ${esc(s('ok')(sent))}</p><button type="button" class="btn btn-primary" data-again>${esc(s('again'))}</button><p><a href="${esc(platformUrl)}">${esc(s('platform'))}</a></p></div>`;
      return;
    }
    root.innerHTML = `<h1>${esc(s('h'))}</h1><p class="sp-lead">${esc(s('lead'))}</p><p class="sp-demo">${esc(s('demo'))}</p>
      <form class="sp-form" novalidate>
        <label>${esc(s('asset'))}<select data-k="asset" required><option value="">${esc(s('pick'))}</option>${assets.map((a) => `<option value="${esc(a.code)}"${a.code === D.asset ? ' selected' : ''}>${esc(a.code)} — ${esc(a.type)}</option>`).join('')}</select></label>
        <label>${esc(s('lang'))}<select data-k="lang">${LANGS.map(([k, l]) => `<option value="${k}"${k === D.lang ? ' selected' : ''}>${esc(l[lang()])}</option>`).join('')}</select></label>
        <label>${esc(s('photos'))}<input type="file" accept="image/*" capture="environment" multiple data-k="photos"></label>
        <div class="sp-prev">${D.photos.map((p) => `<img src="${p.url}" alt="">`).join('')}</div>
        <label>${esc(s('text'))}<textarea rows="4" maxlength="600" data-k="text">${esc(D.text)}</textarea></label>
        <div class="sp-row"><span>${esc(s('voice'))}</span><button type="button" class="btn btn-ghost" data-rec>${esc(rec ? s('stop') : s('rec'))}</button>${D.audio ? `<audio controls src="${D.audio.url}"></audio>` : ''}</div>
        <label>${esc(s('name'))}<input type="text" maxlength="60" data-k="name" value="${esc(D.name)}" autocomplete="off"></label>
        <div class="sp-row"><button type="button" class="btn btn-ghost" data-geo>${esc(D.geo ? s('geoOk') : s('geo'))}</button></div>
        <label class="sp-cb"><input type="checkbox" data-k="consent"${D.consent ? ' checked' : ''}> ${esc(s('consent'))}</label>
        ${err ? `<p class="sp-err" role="alert">${esc(err)}</p>` : ''}
        <button type="submit" class="btn btn-primary sp-send">${esc(s('send'))}</button></form>`;
  }
  root.addEventListener('change', async (e) => {
    const k = e.target.dataset.k; if (!k) return;
    if (k === 'photos') { for (const f of [...e.target.files].slice(0, 3 - D.photos.length)) { const b = await shrinkImage(f); D.photos.push({ blob: b, url: URL.createObjectURL(b) }); } render(); return; }
    if (k === 'consent') D.consent = e.target.checked; else D[k] = e.target.value;
  });
  root.addEventListener('input', (e) => { const k = e.target.dataset.k; if (k === 'text' || k === 'name') D[k] = e.target.value; });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('again' in b.dataset) { sent = null; Object.assign(D, { text: '', photos: [], audio: null, audioSec: 0, consent: false, geo: null }); render(); return; }
    if ('geo' in b.dataset) { navigator.geolocation?.getCurrentPosition((p) => { D.geo = { lat: +p.coords.latitude.toFixed(4), lon: +p.coords.longitude.toFixed(4) }; render(); }, () => {}); return; }
    if ('rec' in b.dataset) {
      if (rec) { rec.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { err = s('noMic'); render(); return; }
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const ch = []; const t0 = Date.now();
        rec = new MediaRecorder(st); rec.ondataavailable = (x) => ch.push(x.data);
        rec.onstop = () => { const bl = new Blob(ch, { type: rec.mimeType || 'audio/webm' }); D.audio = { blob: bl, url: URL.createObjectURL(bl) }; D.audioSec = Math.round((Date.now() - t0) / 1000); st.getTracks().forEach((x) => x.stop()); rec = null; render(); };
        rec.start(); render(); setTimeout(() => rec && rec.stop(), 60000);
      } catch { err = s('noMic'); render(); }
    }
  });
  root.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!D.asset) { root.querySelector('[data-k=asset]').focus(); return; }
    if (!D.photos.length && !D.text.trim() && !D.audio) { err = s('empty'); render(); return; }
    if (!D.consent) { err = s('needConsent'); render(); return; }
    const photos = []; for (const p of D.photos) photos.push(await putMedia(p.blob));
    const audio = D.audio ? await putMedia(D.audio.blob) : null;
    const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    const tmp = `P-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    pushInbox({ tmp, when: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`, asset: D.asset, lang: D.lang, text: D.text.trim() || null, photos, audio, audioSec: D.audioSec || null, by: D.name.trim() || null, geo: D.geo, src: 'public' });
    sent = tmp; err = ''; render();
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  render();
}
