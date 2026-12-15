// GIN²CO — traceability of asset data (ONDRG demonstrator): every change to an asset record says who made it, for which
// organisation, under which ISO 19650 information-management role, with which right, and the value before and after.
// The journal is append-only and hash-chained (SHA-256): any later alteration of an entry breaks the chain and is detected.
const L = (fr, en) => ({ fr, en });

/* --- SHA-256 (synchronous, UTF-8) — small and dependency-free, so it also works from a file opened offline */
const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d,
  0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
export function sha256(str) {
  const bytes = new TextEncoder().encode(str);
  const len = bytes.length, bitLen = len * 8;
  const total = Math.ceil((len + 9) / 64) * 64;
  const m = new Uint8Array(total); m.set(bytes); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(total - 8, Math.floor(bitLen / 0x100000000)); dv.setUint32(total - 4, bitLen >>> 0);
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64);
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  return Array.from(H, (x) => x.toString(16).padStart(8, '0')).join('');
}

/* --- ISO 19650 information-management roles, by platform role */
export const ISO = {
  sect: { k: 'ap', t: L('Partie désignante — propriétaire et gestionnaire du réseau', 'Appointing party — network owner and manager') },
  ageroute: { k: 'ap', t: L('Partie désignante — maîtrise d’ouvrage déléguée', 'Appointing party — delegated project owner') },
  ansr: { k: 'lap', t: L('Partie désignée principale — surveillance du réseau', 'Lead appointed party — network monitoring') },
  bet: { k: 'lap', t: L('Partie désignée principale — études', 'Lead appointed party — design') },
  entreprise: { k: 'lap', t: L('Partie désignée principale — travaux', 'Lead appointed party — works') },
  controle: { k: 'apy', t: L('Partie désignée — contrôle des travaux', 'Appointed party — works supervision') },
  btap: { k: 'out', t: L('Hors chaîne de production — avis de l’État', 'Outside the delivery chain — State opinion') },
  acgp: { k: 'out', t: L('Hors chaîne de production — contrôle de conformité', 'Outside the delivery chain — compliance control') },
  dgip: { k: 'out', t: L('Hors chaîne de production — programmation et suivi', 'Outside the delivery chain — programming and monitoring') },
  ccip: { k: 'out', t: L('Hors chaîne de production — coordination', 'Outside the delivery chain — coordination') },
  gouv: { k: 'out', t: L('Hors chaîne de production — consultation', 'Outside the delivery chain — consultation') },
  ptf: { k: 'out', t: L('Hors chaîne de production — consultation', 'Outside the delivery chain — consultation') },
  admin: { k: 'cde', t: L('Gestion de l’environnement commun de données — aucun droit sur le contenu', 'Common data environment management — no right on content') },
  usager: { k: 'ext', t: L('Source externe — signalement soumis au contrôle', 'External source — report subject to review') },
};
export const ISO_C = { ap: '#0D2B5C', lap: '#00838A', apy: '#3B7BBF', out: '#8A96A8', cde: '#6B5BA8', ext: '#B07A1F' };

/* --- rights that allow a change to asset data, and the fields each one may change */
export const RIGHT_T = {
  editAsset: { t: L('Modifier la fiche (gestionnaire du réseau)', 'Edit the record (network manager)'), f: ['note', 'cout', 'tmja', 'inspection', 'financement', 'obs', 'iri'] },
  addAsset: { t: L('Ajouter un ouvrage au registre', 'Add an asset to the register'), f: ['*'] },
  import: { t: L('Charger le registre initial (une seule fois, avant la mise en service)', 'Load the initial register (once, before going live)'), f: ['*'] },
  inspect: { t: L('Mettre à jour l’état après une inspection', 'Update the condition after an inspection'), f: ['note', 'iri', 'inspection', 'obs'] },
  observe: { t: L('Valider une observation (contrôle d’un technicien)', 'Validate an observation (technician review)'), f: ['note', 'cout'] },
  acceptWorks: { t: L('Réceptionner une intervention d’entretien', 'Accept a maintenance intervention'), f: ['note', 'cout'] },
  receive: { t: L('Passer un projet en entretien (réception définitive)', 'Hand a project over to maintenance (final acceptance)'), f: ['note', 'cout', 'inspection', 'iri', 'obs'] },
};
export const SRC_T = {
  form: L('Formulaire du registre', 'Register form'), visit: L('Visite d’inspection', 'Inspection visit'), maint: L('Entretien', 'Maintenance'),
  service: L('Réception d’un projet', 'Project acceptance'), terrain: L('Collecte terrain (smartphone)', 'Field collection (smartphone)'),
  drone: L('Observation drone', 'Drone observation'), satellite: L('Observation satellite', 'Satellite observation'), usager: L('Signalement d’usager', 'User report'),
  import: L('Import initial', 'Initial import'), seed: L('Antérieur (données fictives)', 'Earlier (fictitious data)'),
};
export const FIELD_T = {
  note: L('Note d’état', 'Condition rating'), cout: L('Coût de remise en état', 'Rehabilitation cost'), tmja: L('Trafic (TMJA)', 'Traffic (AADT)'),
  el: L('Élément', 'Element'), inspection: L('Date d’inspection', 'Inspection date'), financement: L('Financement', 'Funding'), obs: L('Observation', 'Note'), iri: L('IRI', 'IRI'), '*': L('Toute la fiche', 'Whole record'),
};
export const TRACE_FIELDS = ['note', 'cout', 'tmja', 'inspection', 'financement', 'obs', 'iri'];

/** Default right for a change made by a role from a given source (when the caller does not name one). */
export function rightFor(role, src) {
  if (src === 'service') return 'receive';
  if (src === 'maint') return 'acceptWorks';
  if (['terrain', 'drone', 'satellite', 'usager'].includes(src)) return 'observe';
  if (src === 'visit') return 'inspect';
  return role === 'sect' ? 'editAsset' : role === 'ansr' ? 'inspect' : 'editAsset';
}

const body = (e) => JSON.stringify([e.n, e.when, e.who, e.org, e.role, e.right, e.src, e.code, e.changes, e.why, e.prev]);
export const hashOf = (e) => sha256(body(e));

/** Appends an entry to the journal; returns it. The entry is chained to the previous one by its hash. */
export function append(T, e) {
  const last = T[T.length - 1];
  const x = { n: T.length + 1, ...e, prev: last ? last.h : '0'.repeat(64) };
  x.h = hashOf(x);
  T.push(x);
  return x;
}

/** Recomputes the chain; returns { ok, n, bad } where bad is the first entry whose content or link no longer matches. */
export function verify(T) {
  let prev = '0'.repeat(64);
  for (const e of T) {
    if (e.prev !== prev || hashOf(e) !== e.h) return { ok: false, n: T.length, bad: e.n };
    prev = e.h;
  }
  return { ok: true, n: T.length, head: prev };
}

/** Changes between two snapshots of the traced fields. */
export function diff(before, after) {
  return TRACE_FIELDS.filter((k) => String(before[k] ?? '') !== String(after[k] ?? '')).map((k) => ({ f: k, b: before[k] ?? null, a: after[k] ?? null }));
}

/** Fictitious earlier changes, consistent with the current register (each "after" is today's value). */
export function seedTrace(assets, members) {
  const T = [];
  const by = (role, org) => members.find((m) => m.role === role && (!org || m.org === org)) || {};
  const sec = by('sect', 'MTP'), dni = by('sect', 'DNI'), ag = by('sect', 'MAG'), ansr = by('ansr'), adm = by('admin', 'ONDRG');
  const raw = [];
  const ent = (when, m, right, src, code, changes, why) => raw.push({ when, who: m.name || '—', org: m.org || '', role: m.role || '', right, src, code, changes, why });
  ent('2024-12-02 09:00', adm, 'import', 'import', '*', [], `Import initial du registre : ${assets.length} ouvrages (version 1 de chaque fiche)`);
  const pick = assets.filter((a) => !a._added).slice(0, 18);
  const ym = (x) => /^\d{4}-\d{2}$/.test(x || '') && x >= '2025-01' && x <= '2026-11';
  pick.forEach((a, i) => {
    const m = String(1 + (i % 9)).padStart(2, '0');
    if (a.note >= 2 && i % 2 === 0 && ym(a.inspection)) { // the inspection that set today's rating, dated in its own month
      const [y, mo] = a.inspection.split('-').map(Number), prev = `${mo > 6 ? y : y - 1}-${String(mo > 6 ? mo - 6 : mo + 6).padStart(2, '0')}`;
      ent(`${a.inspection}-1${i % 9} 10:${String(10 + i).padStart(2, '0')}`, ansr, 'inspect', 'visit', a.code,
        [{ f: 'note', b: a.note - 1, a: a.note }, { f: 'inspection', b: prev, a: a.inspection }], 'Inspection périodique — dégradation constatée');
    }
    else if (i % 3 === 1) ent(`2025-${m}-2${i % 7} 15:${String(10 + i).padStart(2, '0')}`, (a.code || '').startsWith('PR') ? ag : i % 2 ? dni : sec, 'editAsset', 'form', a.code,
      [{ f: 'cout', b: Math.round(a.cout * 0.9 / 1e7) * 1e7, a: a.cout }], 'Mise à jour du coût de remise en état (bordereau de prix 2025)');
  });
  raw.sort((x, y) => (x.when < y.when ? -1 : x.when > y.when ? 1 : 0)).forEach((e) => append(T, e));
  return T;
}
