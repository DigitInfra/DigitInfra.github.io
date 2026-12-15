// GIN²CO — field collection on a smartphone, without a network (ONDRG demonstrator).
// An ANSR agent records an observation on site: position, element, photo; a model embedded in the phone proposes the
// defect and the rating; the agent confirms or corrects it. The record stays on the phone, sealed by a SHA-256
// fingerprint, until the network returns. On synchronisation the fingerprint is checked, the record joins the review
// queue, and another agent validates it: nobody validates the data they collected.
import { sha256 } from './trace.js';

const L = (fr, en) => ({ fr, en });
const MODEL = { name: L('modèle embarqué', 'embedded model'), ver: '1.2', size: L('9 Mo', '9 MB') };
const ETAT = ['', 'Bon', 'Moyen', 'Dégradé', 'Critique'];

/** Typical defects by element name, used when the element has none recorded. */
function typical(n = '') {
  const x = n.toLowerCase();
  if (/chauss|revêt|roulement/.test(x)) return L('Nids-de-poule et faïençage', 'Potholes and crazing');
  if (/piste|plate|forme/.test(x)) return L('Ravinement de la plateforme', 'Gullying of the platform');
  if (/foss|drain|buse|dalot|radier/.test(x)) return L('Obstruction partielle et affouillement', 'Partial blockage and scour');
  if (/garde|parapet/.test(x)) return L('Éléments manquants ou déformés', 'Missing or bent members');
  if (/culée|pile|appui|mur/.test(x)) return L('Fissures et épaufrures du béton', 'Concrete cracks and spalling');
  if (/tablier|poutre|dalle/.test(x)) return L('Fissures et armatures apparentes', 'Cracks and exposed reinforcement');
  return L('Désordre à préciser', 'Defect to be specified');
}

/** Rough texture index of a picture (0–1): share of strong local contrasts, a proxy for cracking, read on the phone. */
function textureIndex(img) {
  const c = document.createElement('canvas'); const w = 96, h = Math.max(1, Math.round(96 * img.height / img.width));
  c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; let n = 0, k = 0;
  const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; const gx = lum(i + 4) - lum(i - 4), gy = lum(i + w * 4) - lum(i - w * 4); if (Math.hypot(gx, gy) > 60) k++; n++; }
  return n ? k / n : 0;
}
function shrink(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => {
      const s = Math.min(1, 560 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ url: c.toDataURL('image/jpeg', 0.72), tex: textureIndex(im) });
    }; im.onerror = rej; im.src = fr.result; };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}

export function createField(ctx) {
  const { lang, esc, store } = ctx;
  const E = () => lang() === 'en';
  const nm = (o) => (o ? o[lang()] || o.fr : '');
  const T2 = (fr, en) => (E() ? en : fr);
  let ov = null, scr = 'home', draft = null, busy = false, flash = '';
  const F = () => { const M = ctx.state(); return M.field || (M.field = { online: false, seq: 0, q: [] }); };
  const me = () => store.me();
  const mine = () => F().q.filter((x) => x.byId === me().id);
  const payload = (x) => JSON.stringify([x.id, x.asset, x.el, x.gps, x.when, x.by, x.org, x.photo.spec || null, x.photo.img ? sha256(x.photo.img) : null, x.ai, x.fin, x.regV]);
  const dist = (p, q) => { const dl = (q.lat - p.lat) * Math.PI / 180, dn = (q.lon - p.lon) * Math.PI / 180 * Math.cos(p.lat * Math.PI / 180); return Math.round(6371000 * Math.hypot(dl, dn)); };

  // simulated position: close to the asset the agent is visiting
  function gpsNear(a, seed) {
    const r = (Math.sin(seed * 9301 + 49297) + 1) / 2;
    return { lat: Math.round((a.lat + (r - 0.5) * 0.0009) * 1e5) / 1e5, lon: Math.round((a.lon + (0.5 - r) * 0.0007) * 1e5) / 1e5, acc: 4 + Math.round(r * 6) };
  }
  function newDraft() {
    const As = ctx.assets();
    const a = As.find((x) => x.code === (draft && draft.asset)) || As.find((x) => x.note >= 3) || As[0];
    const els = ctx.elsOf(a.code);
    draft = { asset: a.code, el: (els.find((e) => (e.nt || 1) >= 3) || els[0] || {}).c || '', photo: null, note: '', ai: null, fin: null };
    draft.gps = gpsNear(a, F().seq + 1);
  }

  /* --- on-device inference (simulated): proposal from the element's recorded state and, for a real photo, its texture */
  function infer() {
    const e = ctx.elsOf(draft.asset).find((x) => x.c === draft.el) || {};
    const base = Math.max(1, e.nt || 2);
    let nt = base, conf = 0.74 + ((draft.el.length * 7) % 19) / 100;
    if (draft.photo && draft.photo.tex != null) { const t = draft.photo.tex; nt = t > 0.16 ? 4 : t > 0.09 ? 3 : t > 0.04 ? 2 : 1; conf = 0.62 + Math.min(0.3, Math.abs(t - 0.09) * 2); }
    const defect = e.d ? L(e.d, e.d) : typical(e.n);
    return { defect, nt, risk: nt === 4 && /tablier|appui|culée|pile|radier|chauss/i.test(e.n || ''), conf: Math.round(conf * 100) / 100, ms: 300 + ((draft.el.length * 37) % 400),
      why: [L(`Image analysée sur le téléphone par le ${MODEL.name.fr} ${MODEL.ver} (${MODEL.size.fr}) : aucune donnée envoyée`, `Picture analysed on the phone by the ${MODEL.name.en} ${MODEL.ver} (${MODEL.size.en}): no data sent`),
        L(`Élément visé : ${e.n || draft.el}`, `Element targeted: ${e.n || draft.el}`),
        L(`Note enregistrée avant la visite : ${base}`, `Rating recorded before the visit: ${base}`),
        ...(draft.photo && draft.photo.tex != null ? [L(`Indice de texture de l’image : ${draft.photo.tex.toFixed(3)}`, `Image texture index: ${draft.photo.tex.toFixed(3)}`)] : [])] };
  }

  function save() {
    const Fd = F(); Fd.seq += 1;
    const id = `T-2026-${String(Fd.seq).padStart(3, '0')}`;
    const m = me();
    const x = { id, asset: draft.asset, el: draft.el, gps: draft.gps, when: store.stamp(), by: m.name, byId: m.id, org: m.org, role: m.role,
      photo: draft.photo ? (draft.photo.img ? { img: draft.photo.img } : { spec: draft.photo.spec }) : {},
      ai: { nt: draft.ai.nt, defect: draft.ai.defect, risk: draft.ai.risk, conf: draft.ai.conf, ms: draft.ai.ms, why: draft.ai.why },
      fin: { ...draft.fin }, regV: ctx.regV(draft.asset), st: 'pending' };
    x.h = sha256(payload(x));
    Fd.q.push(x);
    ctx.commit();
    flash = T2(`${id} enregistrée sur le téléphone. Elle sera envoyée au retour du réseau.`, `${id} saved on the phone. It will be sent when the network returns.`);
    draft = null; scr = 'home';
    if (Fd.online) sync();
  }

  /* --- synchronisation: fingerprint checked, record turned into an observation waiting for review */
  function sync() {
    const Fd = F(); const M = ctx.state(); let n = 0, bad = 0, chg = 0;
    for (const x of Fd.q.filter((y) => y.st === 'pending')) {
      if (sha256(payload(x)) !== x.h) { x.st = 'corrupt'; bad++; continue; }
      const now = store.stamp(), v1 = ctx.regV(x.asset), changed = v1 !== x.regV;
      if (changed) chg++;
      const elN = ctx.elName(x.asset, x.el);
      const sg = { id: x.id, asset: x.asset, lang: 'fr', text: x.fin.note || null, src: 'terrain', by: x.by, byId: x.byId, photos: [], el: null,
        ...(x.photo.spec ? { photoSpec: x.photo.spec } : {}), ...(x.photo.img ? { img: x.photo.img } : {}),
        sum: L(`Collecte terrain hors ligne le ${x.when} (smartphone ; position ${x.gps.lat}, ${x.gps.lon} ± ${x.gps.acc} m). Empreinte SHA-256 vérifiée à la réception : ${x.h.slice(0, 12)}…`,
          `Offline field collection on ${x.when} (smartphone; position ${x.gps.lat}, ${x.gps.lon} ± ${x.gps.acc} m). SHA-256 fingerprint checked on receipt: ${x.h.slice(0, 12)}…`),
        interp: { provider: 'edge', ok: true, element: x.el, defect: L(x.fin.defect, x.fin.defect), nt: x.fin.nt, risk: x.fin.risk, confidence: x.ai.conf,
          action: x.fin.risk ? L('Restriction ou fermeture, constat immédiat', 'Restriction or closure, immediate inspection') : L('À programmer selon la note validée', 'To schedule according to the validated rating'),
          why: [...x.ai.why, L(x.fin.nt === x.ai.nt && x.fin.defect === nm(x.ai.defect) ? `Proposition du modèle confirmée sur place par ${x.by}` : `Proposition du modèle (note ${x.ai.nt}) corrigée sur place par ${x.by} : note ${x.fin.nt}`,
            x.fin.nt === x.ai.nt && x.fin.defect === nm(x.ai.defect) ? `Model proposal confirmed on site by ${x.by}` : `Model proposal (rating ${x.ai.nt}) corrected on site by ${x.by}: rating ${x.fin.nt}`)] },
        field: { gps: x.gps, h: x.h, model: `${MODEL.name.fr} ${MODEL.ver}`, regV: x.regV, collected: x.when, synced: now, el: elN },
        vers: [{ v: 1, st: 'recu', when: x.when, who: x.by, org: x.org, role: x.role, note: T2('collectée hors ligne sur smartphone', 'collected offline on a smartphone') },
          { v: 2, st: 'interp', when: now, who: T2('Plateforme', 'Platform'), org: 'SYS', role: 'sys', note: T2(`synchronisée, empreinte vérifiée${changed ? ` ; la fiche a changé depuis la collecte (v${x.regV} → v${v1}) : à vérifier` : ''}`, `synchronised, fingerprint checked${changed ? `; the record changed since collection (v${x.regV} → v${v1}): to check` : ''}`) }] };
      if (x.fin.risk) sg.alert = { when: now };
      M.sigs.push(sg);
      x.st = 'synced'; x.sig = sg.id; x.synced = now; n++;
    }
    ctx.commit();
    flash = n || bad ? [n ? T2(`${n} observation(s) synchronisée(s) : elles attendent le contrôle d’un autre agent de l’ANSR.`, `${n} observation(s) synchronised: they wait for review by another ANSR agent.`) : '',
      chg ? T2(`${chg} fiche(s) modifiée(s) depuis la collecte : signalé dans l’observation.`, `${chg} record(s) changed since collection: flagged in the observation.`) : '',
      bad ? T2(`${bad} enregistrement(s) altéré(s) refusé(s) : empreinte non conforme.`, `${bad} altered record(s) refused: fingerprint mismatch.`) : ''].filter(Boolean).join(' ') : T2('Rien à synchroniser.', 'Nothing to synchronise.');
  }

  /* --- screens */
  const stLab = (x) => {
    if (x.st === 'pending') return [T2('En attente du réseau', 'Waiting for network'), '#B07A1F'];
    if (x.st === 'corrupt') return [T2('Refusée : empreinte altérée', 'Refused: fingerprint altered'), '#D64545'];
    const sg = ctx.state().sigs.find((y) => y.id === x.sig), st = sg ? sg.vers[sg.vers.length - 1].st : 'interp';
    return st === 'valide' ? [T2('Validée et intégrée', 'Validated and integrated'), '#2E9E6B'] : st === 'rejete' ? [T2('Rejetée', 'Rejected'), '#8A96A8'] : st === 'visite' ? [T2('Visite demandée', 'Visit requested'), '#3B5FC0'] : [T2('Synchronisée — à contrôler', 'Synchronised — to review'), '#00838A'];
  };
  function home() {
    const Q = mine().slice().reverse(), pend = Q.filter((x) => x.st === 'pending').length;
    return `<div class="fd-note">${esc(T2('Mode hors ligne : l’application fonctionne sans réseau. Chaque observation reste sur le téléphone, scellée par une empreinte, jusqu’au retour du réseau.', 'Offline mode: the app works without a network. Each observation stays on the phone, sealed by a fingerprint, until the network returns.'))}</div>
      ${flash ? `<p class="fd-flash" role="status">${esc(flash)}</p>` : ''}
      <button type="button" class="btn btn-primary fd-big" data-fd="new">＋ ${esc(T2('Nouvelle observation', 'New observation'))}</button>
      <button type="button" class="btn btn-ghost fd-big" data-fd="sync"${F().online && pend ? '' : ' disabled'}>${esc(T2(`Synchroniser (${pend})`, `Synchronise (${pend})`))}</button>
      ${!F().online && pend ? `<p class="fd-muted">${esc(T2('Synchronisation possible au retour du réseau.', 'Synchronisation possible when the network returns.'))}</p>` : ''}
      <h5 class="fd-h">${esc(T2('Mes observations', 'My observations'))} (${Q.length})</h5>
      ${Q.length ? `<ul class="fd-list">${Q.map((x) => { const [l, c] = stLab(x); return `<li><b class="mono">${esc(x.id)}</b> · ${esc(x.asset)} · ${esc(T2('note', 'rating'))} ${x.fin.nt}${x.fin.risk ? ' ⚠' : ''}<br><small>${esc(x.when)} · ${esc(ctx.elName(x.asset, x.el))}</small><br><span class="fd-st" style="--c:${c}">${esc(l)}</span> <small class="mono" title="${esc(x.h)}">#${esc(x.h.slice(0, 8))}</small></li>`; }).join('')}</ul>`
        : `<p class="fd-muted">${esc(T2('Aucune observation.', 'No observation.'))}</p>`}`;
  }
  function form() {
    const As = ctx.assets(), a = As.find((x) => x.code === draft.asset);
    const near = As.slice().sort((p, q) => dist(draft.gps, p) - dist(draft.gps, q)).slice(0, 6);
    const els = ctx.elsOf(draft.asset);
    const ph = draft.photo ? (draft.photo.img || ctx.photo({ code: `F-${draft.asset}-${draft.el}`, name: draft.asset, props: draft.photo.spec }, 'detail')) : null;
    return `<p class="fd-gps">📍 ${esc(T2('Position (simulée)', 'Position (simulated)'))} : <span class="mono">${draft.gps.lat}, ${draft.gps.lon}</span> ± ${draft.gps.acc} m · ${esc(T2('à', ''))} ${dist(draft.gps, a)} m ${esc(T2('de', 'from'))} ${esc(a.code)}</p>
      <label>${esc(T2('Ouvrage (les plus proches)', 'Asset (nearest)'))}<select data-fd-in="asset">${near.concat(near.includes(a) ? [] : [a]).map((x) => `<option value="${esc(x.code)}"${x.code === draft.asset ? ' selected' : ''}>${esc(x.code)} — ${esc(ctx.tv(x.type))} (${dist(draft.gps, x)} m)</option>`).join('')}</select></label>
      <label>${esc(T2('Élément', 'Element'))}<select data-fd-in="el">${els.map((e) => `<option value="${esc(e.c)}"${e.c === draft.el ? ' selected' : ''}>${esc(ctx.elName(draft.asset, e.c))}</option>`).join('')}</select></label>
      <div class="fd-photo">${ph ? `<img src="${ph}" alt="${esc(T2('Photo de l’élément', 'Picture of the element'))}">` : `<span>${esc(T2('Aucune photo', 'No picture'))}</span>`}</div>
      <div class="fd-row"><label class="btn btn-ghost fd-cam">📷 ${esc(T2('Prendre une photo', 'Take a picture'))}<input type="file" accept="image/*" capture="environment" data-fd-in="file" hidden></label>
        <button type="button" class="btn btn-ghost" data-fd="demo">${esc(T2('Photo de démonstration', 'Demonstration picture'))}</button></div>
      <label>${esc(T2('Commentaire (facultatif)', 'Comment (optional)'))}<textarea rows="2" maxlength="300" data-fd-in="note">${esc(draft.note)}</textarea></label>
      <button type="button" class="btn btn-primary fd-big" data-fd="ai"${draft.photo && draft.el ? '' : ' disabled'}>${esc(T2('Analyser sur le téléphone', 'Analyse on the phone'))}</button>
      <button type="button" class="sg-link" data-fd="home">${esc(T2('Annuler', 'Cancel'))}</button>`;
  }
  function aiScr() {
    if (busy) return `<div class="fd-busy"><span class="fd-spin" aria-hidden="true"></span><p>${esc(T2(`Inférence locale par le ${MODEL.name.fr} ${MODEL.ver}…`, `Local inference by the ${MODEL.name.en} ${MODEL.ver}…`))}</p><p class="fd-muted">${esc(T2('Aucune connexion requise.', 'No connection needed.'))}</p></div>`;
    const ai = draft.ai, f = draft.fin;
    return `<div class="fd-ai"><h5 class="fd-h">${esc(T2('Proposition du modèle embarqué', 'Embedded model proposal'))}</h5>
      <p class="fd-muted">${esc(`${nm(MODEL.name)} ${MODEL.ver} · ${nm(MODEL.size)} · ${(ai.ms / 1000).toFixed(1).replace('.', E() ? '.' : ',')} s · ${T2('confiance', 'confidence')} ${Math.round(ai.conf * 100)} %`)}</p>
      <table class="bv-kv"><tr><th>${esc(T2('Désordre', 'Defect'))}</th><td>${esc(nm(ai.defect))}</td></tr><tr><th>${esc(T2('Note proposée', 'Proposed rating'))}</th><td>${ai.nt} — ${esc(ctx.tv(ETAT[ai.nt]))}</td></tr><tr><th>${esc(T2('Risque imminent', 'Imminent risk'))}</th><td>${esc(ai.risk ? T2('oui', 'yes') : T2('non', 'no'))}</td></tr></table>
      <details><summary>${esc(T2('Raisons', 'Reasons'))}</summary><ul>${ai.why.map((w) => `<li>${esc(nm(w))}</li>`).join('')}</ul></details></div>
      <h5 class="fd-h">${esc(T2('Votre constat (vous confirmez ou corrigez)', 'Your finding (confirm or correct)'))}</h5>
      <label>${esc(T2('Désordre', 'Defect'))}<input type="text" maxlength="160" data-fd-fin="defect" value="${esc(f.defect)}"></label>
      <label>${esc(T2('Note', 'Rating'))}<select data-fd-fin="nt">${[1, 2, 3, 4].map((n) => `<option value="${n}"${n === f.nt ? ' selected' : ''}>${n} — ${esc(ctx.tv(ETAT[n]))}</option>`).join('')}</select></label>
      <label class="sg-cb"><input type="checkbox" data-fd-fin="risk"${f.risk ? ' checked' : ''}> ${esc(T2('Risque imminent pour les usagers', 'Imminent risk to users'))}</label>
      <button type="button" class="btn btn-primary fd-big" data-fd="save">${esc(T2('Enregistrer sur le téléphone', 'Save on the phone'))}</button>
      <button type="button" class="sg-link" data-fd="back">${esc(T2('Retour', 'Back'))}</button>`;
  }
  function draw() {
    if (!ov) return;
    const Fd = F(), m = me(), pend = mine().filter((x) => x.st === 'pending').length;
    const now = new Date(), hh = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    ov.innerHTML = `<div class="fd-phone" role="dialog" aria-modal="true" aria-label="${esc(T2('Collecte terrain — smartphone', 'Field collection — smartphone'))}">
      <div class="fd-status"><span class="mono">${hh}</span><button type="button" class="fd-net ${Fd.online ? 'is-on' : 'is-off'}" data-fd="net" aria-pressed="${Fd.online}" title="${esc(T2('Simuler la perte ou le retour du réseau', 'Simulate network loss or return'))}">● ${esc(Fd.online ? T2('En ligne', 'Online') : T2('Hors ligne', 'Offline'))}</button><span>${pend ? `⇅ ${pend}` : ''}</span></div>
      <header class="fd-head"><b>${esc(T2('Collecte terrain', 'Field collection'))}</b><span>${esc(m.name)} · ${esc(m.org)}</span><button type="button" class="fd-x" data-fd="close" aria-label="${esc(T2('Fermer', 'Close'))}">✕</button></header>
      <p class="fd-conf">${esc(T2('CONFIDENTIEL · données fictives', 'CONFIDENTIAL · fictitious data'))}</p>
      <div class="fd-body">${scr === 'new' ? form() : scr === 'ai' ? aiScr() : home()}</div></div>`;
  }

  function open() {
    if (ov) return;
    ov = document.createElement('div'); ov.className = 'fd-ov';
    document.body.append(ov);
    scr = 'home'; flash = ''; draw();
    ov.addEventListener('click', onClick); ov.addEventListener('change', onChange); ov.addEventListener('input', onInput);
    ov.querySelector('.fd-phone')?.focus?.();
  }
  function close() { if (!ov) return; ov.remove(); ov = null; ctx.onClose && ctx.onClose(); }
  function onInput(e) {
    const t = e.target;
    if (t.dataset.fdIn === 'note') draft.note = t.value;
    if (t.dataset.fdFin === 'defect') draft.fin.defect = t.value;
  }
  async function onChange(e) {
    const t = e.target, k = t.dataset.fdIn, f = t.dataset.fdFin;
    if (k === 'asset') { const a = ctx.assets().find((x) => x.code === t.value); draft.asset = a.code; const els = ctx.elsOf(a.code); draft.el = (els[0] || {}).c || ''; draft.photo = null; draft.gps = gpsNear(a, F().seq + 2); draw(); return; }
    if (k === 'el') { draft.el = t.value; if (draft.photo && draft.photo.spec) demo(); draw(); return; }
    if (k === 'file' && t.files[0]) { try { const r = await shrink(t.files[0]); draft.photo = { img: r.url, tex: r.tex }; } catch { draft.photo = null; } draw(); return; }
    if (f === 'nt') { draft.fin.nt = Number(t.value); return; }
    if (f === 'risk') { draft.fin.risk = t.checked; }
  }
  function demo() {
    const e = ctx.elsOf(draft.asset).find((x) => x.c === draft.el) || {};
    draft.photo = { spec: { Materiau: e.m || 'Béton armé', Desordre: e.d || nm(typical(e.n)), Etat: ETAT[Math.max(2, e.nt || 2)] } };
  }
  function onClick(e) {
    if (e.target === ov) { close(); return; }
    const b = e.target.closest('[data-fd]'); if (!b) return;
    const a = b.dataset.fd;
    if (a === 'close') close();
    else if (a === 'net') { const Fd = F(); Fd.online = !Fd.online; flash = Fd.online ? T2('Réseau rétabli.', 'Network back.') : T2('Réseau perdu : la collecte continue sur le téléphone.', 'Network lost: collection continues on the phone.'); ctx.commit(); if (Fd.online && mine().some((x) => x.st === 'pending')) sync(); draw(); }
    else if (a === 'new') { newDraft(); flash = ''; scr = 'new'; draw(); }
    else if (a === 'home') { draft = null; scr = 'home'; draw(); }
    else if (a === 'demo') { demo(); draw(); }
    else if (a === 'ai') { scr = 'ai'; busy = true; draw(); setTimeout(() => { draft.ai = infer(); draft.fin = { defect: nm(draft.ai.defect), nt: draft.ai.nt, risk: draft.ai.risk, note: draft.note }; busy = false; draw(); }, 700); }
    else if (a === 'back') { scr = 'new'; draw(); }
    else if (a === 'save') { draft.fin.note = draft.note; save(); draw(); }
    else if (a === 'sync') { sync(); draw(); }
  }
  return { open, close, isOpen: () => !!ov };
}
