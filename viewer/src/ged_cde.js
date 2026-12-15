/* Common data environment features of the co-branded demonstrator (ONDRG): role-based access, locked superseded
   versions, opinions on the current version only, an append-only action log and a fast multi-criteria search.
   All names, companies, communes and dates are fictitious demonstration data. */
const L = (fr, en) => ({ fr, en });

/* organisations (author of a version) */
export const ORGS = {
  MTP: L('Ministère des Travaux publics', 'Ministry of Public Works'), DNI: L('Direction nationale des infrastructures', 'National infrastructure directorate'),
  MAG: L('Ministère de l’Agriculture (BSD)', 'Ministry of Agriculture (BSD)'), AGEROUTE: L('AGEROUTE', 'AGEROUTE'), ANSR: L('ANSR', 'ANSR'),
  BTAP: L('BTAP', 'BTAP'), ACGP: L('ACGP', 'ACGP'), DGIP: L('DGIP', 'DGIP'), CCIP: L('CCIP', 'CCIP'), ONDRG: L('ONDRG', 'ONDRG'), DI: L('DigitInfra', 'DigitInfra'),
  BET: L('Bureau d’études (fictif)', 'Design consultant (fictitious)'), ENT: L('Entreprise de travaux (fictive)', 'Works contractor (fictitious)'),
  BCT: L('Bureau de contrôle (fictif)', 'Supervision engineer (fictitious)'), SRG: L('Société routière de Guinée (fictive)', 'Guinea Road Company (fictitious)'),
  GOB: L('Guinée Ouvrages BTP (fictive)', 'Guinea Structures BTP (fictitious)'), PTF: L('Partenaire financier', 'Financial partner'),
};
export const STATE_ORGS = ['MTP', 'DNI', 'MAG', 'AGEROUTE', 'ANSR', 'BTAP', 'ACGP', 'DGIP', 'CCIP', 'ONDRG', 'DI', 'PRG', 'PRIM', 'MPCID'];
const PEOPLE = { MTP: 'Fatoumata Camara', DNI: 'Mohamed Keïta', MAG: 'Mamadou Sylla', ANSR: 'Alseny Camara', AGEROUTE: 'Mariam Soumah', BTAP: 'Aminata Touré', ACGP: 'Jean Haba', DGIP: 'Oumar Bangoura', ONDRG: 'Kadiatou Diallo', BET: 'Bureau d’études (fictif)', ENT: 'Entreprise de travaux (fictive)', BCT: 'Bureau de contrôle (fictif)', SRG: 'Société routière de Guinée (fictive)', GOB: 'Guinée Ouvrages BTP (fictive)', PRIM: 'Mariama Bah', PTF: 'Chargé de projet — partenaire financier (fictif)' };
export const personOf = (org) => PEOPLE[org] || org;

/* communes (demonstration approximation: nearest centre) */
const COMMUNES = [['Matoto', 9.575, -13.585], ['Ratoma', 9.640, -13.610], ['Manéah', 9.700, -13.450], ['Coyah', 9.705, -13.380], ['Dubréka', 9.780, -13.515], ['Sanoyah', 9.620, -13.500]];
export function communeOf(a) {
  if (!a) return '';
  let best = null;
  for (const [n, la, lo] of COMMUNES) { const d = (a.lat - la) ** 2 + ((a.lon - lo) * Math.cos(a.lat * Math.PI / 180)) ** 2; if (!best || d < best.d) best = { n, d }; }
  return best.n;
}
export const communes = () => COMMUNES.map((c) => c[0]).sort((x, y) => x.localeCompare(y, 'fr'));

/* opinions */
export const VERDICT = { fav: L('Favorable', 'Approved'), res: L('Favorable avec réserves', 'Approved with comments'), def: L('Défavorable', 'Rejected') };
export const VERDICT_C = { fav: '#2E7D32', res: '#E0A100', def: '#A33A3A' };
export const REVIEWERS = ['sect', 'ageroute', 'ansr', 'controle', 'acgp', 'btap', 'dgip'];

/* action log */
export const ACTS = {
  depot: L('Dépôt', 'Upload'), version: L('Nouvelle version', 'New version'), statut: L('Changement de statut', 'Status change'),
  consult: L('Consultation', 'Viewed'), avis: L('Avis émis', 'Opinion given'), cible: L('Rattachement modifié', 'Links changed'), clos: L('Avis clos (version remplacée)', 'Opinions closed (superseded)'),
};
export const ACT_C = { depot: '#3B5FC0', version: '#5B7DB1', statut: '#7A5BB1', consult: '#8A9BB0', avis: '#E0A100', cible: '#00A0A8', clos: '#6B7280' };

const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const pad = (n) => String(n).padStart(2, '0');
const addDays = (iso, k) => { const t = new Date(`${iso}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };

/* documents of the assets in operation (inspections, maintenance works): about one hundred, enough for the search to show its speed */
export function extraDocs(assets) {
  const out = [];
  let n = 100;
  const mk = (code, title, type, link, status, versions, targets = []) => { n += 1; out.push({ id: `E${n}`, code, title, type, link, phase: 'expl', status, versions, targets }); };
  const v = (ver, date, org, note = '') => ({ ver, date, author: personOf(org), org, note, file: { kind: 'demo' } });
  assets.forEach((a, i) => {
    const h = hash(a.code), fam = a.code.slice(0, 2), co = a.code.replace('-', '');
    const m1 = 1 + Math.floor(h * 9), d1 = 3 + Math.floor(hash(`${a.code}d`) * 24);
    const contractor = fam === 'PR' ? (h > 0.5 ? 'GOB' : 'SRG') : (h > 0.66 ? 'ENT' : h > 0.33 ? 'SRG' : 'GOB');
    mk(`GIN-PAT-${co}-RAP-001`, L(`Rapport de visite courante — ${a.code} — 2025`, `Routine visit report — ${a.code} — 2025`), 'RAP', a.code, 'published', [v('V1', `2025-${pad(m1)}-${pad(d1)}`, 'ANSR', `Note d’état ${Math.max(1, a.note - 1)} ; ${a.type.toLowerCase()}`)], [a.code]);
    const insp = a.inspection ? `${a.inspection}-${pad(d1)}` : `2026-${pad(m1)}-${pad(d1)}`;
    const shared = a.note >= 3 && hash(`${a.code}s`) > 0.45;
    mk(`GIN-PAT-${co}-RAP-002`, L(`Rapport d’inspection détaillée — ${a.code} — ${insp.slice(0, 4)}`, `Detailed inspection report — ${a.code} — ${insp.slice(0, 4)}`), 'RAP', a.code, shared ? 'shared' : 'published',
      shared ? [v('V1', insp, 'ANSR', 'Première émission pour avis'), v('V2', addDays(insp, 21), 'ANSR', 'Mesures complétées après visite contradictoire')] : [v('V1', insp, 'ANSR', `Note d’état ${a.note} établie`)], [a.code]);
    mk(`GIN-PAT-${co}-PHO-001`, L(`Photos d’inspection — ${a.code}`, `Inspection photos — ${a.code}`), 'PHO', a.code, 'published', [v('V1', insp, 'ANSR', 'Vues d’ensemble et détails des désordres')], [a.code]);
    const yr = h > 0.5 ? '2025' : '2026', mw = 2 + Math.floor(hash(`${a.code}w`) * 3);
    mk(`GIN-PAT-${co}-RAP-003`, L(`Rapport d’exécution — travaux d’entretien — ${a.code}`, `Completion report — maintenance works — ${a.code}`), 'RAP', a.code, 'published', [v('V1', `${yr}-${pad(mw + 1)}-${pad(10 + (i % 15))}`, contractor, `Curage, nettoyage et petites réparations (${personOf(contractor)})`)], [a.code]);
    mk(`GIN-PAT-${co}-PV-001`, L(`PV de réception — travaux d’entretien — ${a.code}`, `Acceptance certificate — maintenance works — ${a.code}`), 'PV', a.code, 'published', [v('V1', `${yr}-${pad(mw + 1)}-${pad(17 + (i % 10))}`, 'ANSR', 'Contrôle contradictoire conforme')], [a.code]);
  });
  // works of another contractor on project P5: invisible to the contractor of P1
  mk('GIN-P5-RAP-001', L('Plan d’assurance qualité — remise à niveau RN-05 / RN-07', 'Quality assurance plan — RN-05 / RN-07 upgrading'), 'RAP', 'P5', 'published', [v('V1', '2026-10-06', 'SRG', '')], ['RN-05', 'RN-07']);
  mk('GIN-P5-PLN-001', L('Plans d’exécution des exutoires de la RN-05', 'Construction drawings, RN-05 outfalls'), 'PLN', 'P5', 'shared', [v('V1', '2026-11-03', 'SRG', 'Pour visa du bureau de contrôle')], ['RN-05']);
  return out;
}

/* opinions already given (the first superseded version keeps its closed opinions) */
export function seedAvis(docs) {
  const A = [];
  const add = (id, vi, org, role, verdict, when, note) => { const d = docs.find((x) => x.id === id); if (d && d.versions[vi]) A.push({ doc: id, vi, who: personOf(org), org, role, verdict, when, note }); };
  add('D5', 0, 'BCT', 'controle', 'res', '2025-03-28 10:12', 'Propriétés d’état incomplètes sur les appareils d’appui');
  add('D5', 0, 'ACGP', 'acgp', 'res', '2025-04-02 15:40', 'Codes des éléments à aligner sur la convention BIM');
  add('D5', 1, 'BCT', 'controle', 'fav', '2026-11-20 09:05', 'Éléments réparés conformes au relevé de chantier');
  add('D9', 0, 'MTP', 'sect', 'fav', '2026-10-06 11:30', '');
  add('D17', 0, 'ANSR', 'ansr', 'res', '2026-10-28 16:20', 'Prévoir un relevé bathymétrique après la crue');
  for (const d of docs) if (d.id.startsWith('E') && d.versions.length === 2) {
    add(d.id, 0, 'MTP', 'sect', 'res', `${d.versions[0].date} 14:00`, 'Compléter les mesures de fissures');
    add(d.id, 0, 'BTAP', 'btap', 'fav', `${addDays(d.versions[0].date, 2)} 10:30`, '');
  }
  return A;
}

/* action log seeded from the documents: uploads, versions, status changes, opinions, then consultations */
export function seedLog(docs, avis, orgOf) {
  const log = [];
  const push = (when, who, org, act, d, vi, note = '') => log.push({ when, who, org: org || orgOf(who) || '', act, doc: d.id, vi, note });
  for (const d of docs) {
    d.versions.forEach((v, i) => {
      const org = v.org || orgOf(v.author);
      push(`${v.date} ${pad(8 + Math.floor(hash(d.id + i) * 9))}:${pad(Math.floor(hash(`${d.id}m${i}`) * 59))}`, v.author, org, i ? 'version' : 'depot', d, i, v.note || '');
      if (i) push(`${v.date} ${pad(18)}:05`, 'Plateforme', 'SYS', 'clos', d, i - 1, '');
    });
    if (d.status === 'published' || d.status === 'archived') {
      const lv = d.versions.at(-1), org = d.link.startsWith('P') || d.link === 'PORTEFEUILLE' ? 'MTP' : 'DNI';
      push(`${addDays(lv.date, 3)} 11:15`, personOf(org), org, 'statut', d, d.versions.length - 1, d.status === 'archived' ? 'Archivé' : 'Publié (A1)');
    } else if (d.status === 'shared') {
      const lv = d.versions.at(-1);
      push(`${lv.date} 17:40`, lv.author, lv.org || orgOf(lv.author), 'statut', d, d.versions.length - 1, 'Partagé pour avis (S2)');
    }
  }
  for (const a of avis) { const d = docs.find((x) => x.id === a.doc); if (d) push(a.when, a.who, a.org, 'avis', d, a.vi, `${VERDICT[a.verdict].fr}${a.note ? ` — ${a.note}` : ''}`); }
  const readers = ['DGIP', 'ACGP', 'BTAP', 'MTP', 'DNI', 'ANSR', 'ONDRG', 'BCT', 'ENT', 'PTF', 'PRIM', 'AGEROUTE'];
  const pub = docs.filter((d) => d.status !== 'wip');
  for (let k = 0; k < 140; k += 1) {
    const d = pub[Math.floor(hash(`c${k}`) * pub.length)];
    const org = readers[Math.floor(hash(`r${k}`) * readers.length)];
    if (['ENT', 'BCT'].includes(org) && d.link !== 'P1') continue;
    if (org === 'PTF' && d.status !== 'published') continue;
    const vi = d.versions.length - 1, base = d.versions[vi].date;
    const when = `${addDays(base, 1 + Math.floor(hash(`t${k}`) * 40))} ${pad(8 + Math.floor(hash(`h${k}`) * 10))}:${pad(Math.floor(hash(`n${k}`) * 59))}`;
    if (when.slice(0, 10) > '2026-12-08') continue;
    push(when, personOf(org), org, 'consult', d, vi);
  }
  const seen = new Set();
  return log.filter((x) => { const k = `${x.when}|${x.who}|${x.act}|${x.doc}|${x.vi}`; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => (x.when < y.when ? 1 : -1));
}

/* search: accent- and case-insensitive, one prepared string per document */
export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019`\u00b4]/g, "'").toLowerCase();
export function highlight(text, q, esc) {
  const t = String(text || ''), terms = norm(q).split(/\s+/).filter((x) => x.length > 1);
  if (!terms.length) return esc(t);
  const n = norm(t); const marks = new Array(t.length).fill(false);
  for (const w of terms) { let i = n.indexOf(w); while (i >= 0) { for (let k = i; k < i + w.length; k += 1) marks[k] = true; i = n.indexOf(w, i + w.length); } }
  let out = '', on = false;
  for (let i = 0; i < t.length; i += 1) { if (marks[i] !== on) { out += marks[i] ? '<mark>' : '</mark>'; on = marks[i]; } out += esc(t[i]); }
  return out + (on ? '</mark>' : '');
}

/* access rules shown to users (the code that applies them lives in the map module) */
export const RIGHTS = [
  { k: 'etat-sup', who: L('État — Présidence, Primature, ministère du Plan', 'State — Presidency, Prime Minister’s Office, Ministry of Planning'), see: L('Tous les documents, tous les projets et ouvrages, y compris en cours', 'All documents, every project and asset, including work in progress'), up: '—', avis: '—', pub: '—', old: L('Non', 'No'), log: L('Complet', 'Full'), roles: ['gouv'] },
  { k: 'etat-moa', who: L('État — ministères maîtres d’ouvrage (MTP, DNI, BSD), AGEROUTE', 'State — owner ministries (MTP, DNI, BSD), AGEROUTE'), see: L('Tous les documents', 'All documents'), up: L('Oui', 'Yes'), avis: L('Oui', 'Yes'), pub: L('Oui', 'Yes'), old: L('Non : seul l’auteur garde l’accès', 'No: only the author keeps access'), log: L('Complet', 'Full'), roles: ['sect', 'ageroute'] },
  { k: 'etat-ctrl', who: L('État — ANSR, BTAP, ACGP, DGIP, CCIP', 'State — ANSR, BTAP, ACGP, DGIP, CCIP'), see: L('Tous les documents', 'All documents'), up: L('Oui', 'Yes'), avis: L('Oui (sauf CCIP)', 'Yes (except CCIP)'), pub: L('DGIP, CCIP', 'DGIP, CCIP'), old: L('Non : seul l’auteur garde l’accès', 'No: only the author keeps access'), log: L('Complet', 'Full'), roles: ['ansr', 'btap', 'acgp', 'dgip', 'ccip'] },
  { k: 'admin', who: L('ONDRG, DigitInfra (administration)', 'ONDRG, DigitInfra (administration)'), see: L('Tous les documents', 'All documents'), up: '—', avis: '—', pub: '—', old: L('Non', 'No'), log: L('Complet', 'Full'), roles: ['admin'] },
  { k: 'int', who: L('Intervenants — bureau d’études, entreprise, bureau de contrôle', 'Contributors — design consultant, contractor, supervision engineer'), see: L('Uniquement les projets où ils sont titulaires ; leurs documents en cours', 'Only the projects they are contracted on; their own work in progress'), up: L('Oui, sur leurs projets', 'Yes, on their projects'), avis: L('Bureau de contrôle seulement', 'Supervision engineer only'), pub: '—', old: L('Non : seul l’auteur garde l’accès', 'No: only the author keeps access'), log: L('Actions sur leurs documents', 'Actions on their documents'), roles: ['bet', 'entreprise', 'controle'] },
  { k: 'ptf', who: L('Partenaires financiers', 'Financial partners'), see: L('Documents publiés des projets financés', 'Published documents of the funded projects'), up: '—', avis: '—', pub: '—', old: L('Non', 'No'), log: '—', roles: ['ptf'] },
];
