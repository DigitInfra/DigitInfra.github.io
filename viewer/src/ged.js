// GIN²CO — common document management (GED / environnement commun de données), demonstration.
// Metadata in the shared demo store; uploaded files kept in this browser (IndexedDB).
import { kpis } from './charts.js';
import { STEPS } from './projects.js';
import { targetsOf, targetPicker, readPicker } from './parts.js';
import { ORGS, STATE_ORGS, communeOf, communes, VERDICT, VERDICT_C, REVIEWERS, ACTS, ACT_C, extraDocs, seedAvis, seedLog, norm, highlight, RIGHTS } from './ged_cde.js';

const L = (fr, en) => ({ fr, en });
const ST = { wip: '#8A9BB0', shared: '#3B5FC0', published: '#2E9E6B', archived: '#6B7280' };
const TYPES = { RAP: L('Rapport', 'Report'), NDC: L('Note de calcul', 'Design calculation'), PLN: L('Plan', 'Drawing'), M3D: L('Maquette IFC', 'IFC model'), PV: L('Procès-verbal', 'Certificate'), DAO: L('Dossier d’appel d’offres', 'Tender documents'), MAR: L('Marché', 'Contract'), PHO: L('Photo', 'Photo'), OIR: L('Exigences d’information organisationnelles (OIR)', 'Organisational information requirements (OIR)'), EIR: L('Exigences d’information du MOA (EIR)', 'Exchange information requirements (EIR)'), BEP: L('Convention BIM (BEP)', 'BIM execution plan (BEP)'), FIP: L('Fiche projet', 'Project sheet'), ABT: L('Avis du BTAP', 'BTAP opinion'), AAC: L('Avis de l’ACGP', 'ACGP opinion'), DDG: L('Décision de la DGIP', 'DGIP decision'), RSP: L('Rapport semestriel', 'Half-yearly report'), PRO: L('Protocole de collaboration', 'Collaboration protocol'), AUT: L('Autre', 'Other') };
const S = {
  fr: {
    intro: 'Espace documentaire commun : chaque document est rattaché à un projet ou à un ouvrage et à une étape, versionné, et suit un circuit de statuts inspiré de l’ISO 19650 (en cours → partagé → publié → archivé).',
    demo: 'Les documents préchargés sont fictifs. Les fichiers que vous déposez restent dans ce navigateur.',
    kDocs: 'Documents', kWip: 'En cours', kShared: 'Partagés', kPub: 'Publiés', kVer: 'Versions',
    all: 'Tous les documents', noLink: 'Patrimoine (hors projet)', search: 'Rechercher (code, titre)', anyType: 'Tous types', anyStatus: 'Tous statuts',
    code: 'Code', title: 'Titre', type: 'Type', phase: 'Étape', ver: 'Indice', status: 'Statut', date: 'Date', author: 'Auteur', open: 'Ouvrir', view3d: 'Voir en 3D',
    st: { wip: 'En cours', shared: 'Partagé', published: 'Publié', archived: 'Archivé' },
    to: { shared: 'Partager', published: 'Publier', archived: 'Archiver', wip: 'Repasser en cours' },
    upload: '+ Déposer un document', newVer: 'Déposer une nouvelle version', file: 'Fichier', link: 'Rattachement', note: 'Commentaire de version',
    save: 'Déposer', cancel: 'Annuler', errFile: 'Choisissez un fichier.', errTitle: 'Donnez un titre.', versions: 'Historique des versions',
    noRight: 'Votre rôle permet de consulter les documents, pas d’en déposer.', none: 'Aucun document pour ce filtre.', fictive: 'Document fictif de démonstration',
    logUp: (c) => `Document déposé : ${c}`, logVer: (c, v) => `Nouvelle version ${v} : ${c}`, logSt: (c, s1) => `${c} → ${s1}`, close: 'Fermer', space: 'Espace du projet', concerns: 'Concerne', general: 'Général projet', editT: 'Modifier le rattachement', saveT: 'Enregistrer', pickHint: 'laisser vide pour un document général du projet', logT: (c) => `Rattachement modifié : ${c}`, size: 'Taille', noPhase: '—',
  },
  en: {
    intro: 'Shared document space: each document is attached to a project or an asset and to a step, versioned, and follows a status workflow inspired by ISO 19650 (work in progress → shared → published → archived).',
    demo: 'Preloaded documents are fictitious. Files you upload stay in this browser.',
    kDocs: 'Documents', kWip: 'Work in progress', kShared: 'Shared', kPub: 'Published', kVer: 'Versions',
    all: 'All documents', noLink: 'Assets (no project)', search: 'Search (code, title)', anyType: 'All types', anyStatus: 'All statuses',
    code: 'Code', title: 'Title', type: 'Type', phase: 'Step', ver: 'Revision', status: 'Status', date: 'Date', author: 'Author', open: 'Open', view3d: 'View in 3D',
    st: { wip: 'Work in progress', shared: 'Shared', published: 'Published', archived: 'Archived' },
    to: { shared: 'Share', published: 'Publish', archived: 'Archive', wip: 'Back to work in progress' },
    upload: '+ Upload a document', newVer: 'Upload a new version', file: 'File', link: 'Attached to', note: 'Version note',
    save: 'Upload', cancel: 'Cancel', errFile: 'Choose a file.', errTitle: 'Give a title.', versions: 'Version history',
    noRight: 'Your role lets you view documents, not upload them.', none: 'No document for this filter.', fictive: 'Fictitious demonstration document',
    logUp: (c) => `Document uploaded: ${c}`, logVer: (c, v) => `New version ${v}: ${c}`, logSt: (c, s1) => `${c} → ${s1}`, close: 'Close', space: 'Project space', concerns: 'Concerns', general: 'General project', editT: 'Change attachment', saveT: 'Save', pickHint: 'leave empty for a general project document', logT: (c) => `Attachment changed: ${c}`, size: 'Size', noPhase: '—',
  },
};
const NEXT = { wip: ['shared'], shared: ['published', 'wip'], published: ['archived'], archived: [] };

/* --- IndexedDB for uploaded files */
const idb = (() => {
  let dbp = null;
  const db = () => (dbp ||= new Promise((res, rej) => { const r = indexedDB.open('gin2co-ged', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (mode, fn) => db().then((d) => new Promise((res, rej) => { const t = d.transaction('files', mode); const q = fn(t.objectStore('files')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { put: (k, v) => tx('readwrite', (s) => s.put(v, k)), get: (k) => tx('readonly', (s) => s.get(k)), clear: () => tx('readwrite', (s) => s.clear()) };
})();

function seed(modelsBase) {
  const d = (id, code, title, type, link, phase, status, versions) => ({ id, code, title, type, link, phase, status, versions });
  const v = (ver, date, author, note, file = { kind: 'demo' }) => ({ ver, date, author, note, file });
  return [
    d('D1', 'GIN-P1-RAP-001', L('Rapport d’inspection détaillée du pont OA-01', 'Detailed inspection report, bridge OA-01'), 'RAP', 'P1', 'faisa', 'published', [v('V1', '2025-03-12', 'Ibrahima Sow', 'Inspection initiale')]),
    d('D2', 'GIN-P1-RAP-002', L('Étude de faisabilité de la réhabilitation', 'Rehabilitation feasibility study'), 'RAP', 'P1', 'faisa', 'published', [v('V1', '2025-05-20', 'Bureau d’études (fictif)', 'Comparaison réparer / renforcer / remplacer')]),
    d('D3', 'GIN-P1-RAP-003', L('Note d’avant-projet sommaire', 'Outline design report'), 'RAP', 'P1', 'aps', 'published', [v('V1', '2025-08-04', 'Bureau de contrôle (fictif)', '')]),
    d('D4', 'GIN-P1-NDC-001', L('Note de calcul — renforcement des poutres de la travée 2', 'Design calculation — strengthening of span 2 girders'), 'NDC', 'P1', 'apd', 'published', [v('V1', '2025-10-02', 'Bureau de contrôle (fictif)', ''), v('V2', '2025-11-18', 'Bureau de contrôle (fictif)', 'Prise en compte des remarques du contrôle')]),
    d('D5', 'GIN-P1-M3D-001', L('Maquette numérique du pont OA-01', 'Digital model of bridge OA-01'), 'M3D', 'P1', 'travaux', 'shared', [
      v('V1', '2025-03-15', 'Bureau d’études (fictif)', 'État existant au diagnostic', { kind: 'url', url: `${modelsBase}OA-01.ifc`, name: 'OA-01.ifc' }),
      v('V2', '2026-11-15', 'Entreprise de travaux (fictive)', 'Travaux en cours : 9 éléments réparés sur 15, réception en attente', { kind: 'url', url: `${modelsBase}versions/OA-01_v2.ifc`, name: 'OA-01_v2.ifc' })]),
    d('D6', 'GIN-P1-DAO-001', L('Dossier d’appel d’offres — travaux de réhabilitation', 'Tender documents — rehabilitation works'), 'DAO', 'P1', 'dao', 'published', [v('V1', '2026-01-10', 'Fatoumata Camara', '')]),
    d('D7', 'GIN-P1-MAR-001', L('Marché de travaux signé', 'Signed works contract'), 'MAR', 'P1', 'dao', 'published', [v('V1', '2026-04-28', 'Fatoumata Camara', '')]),
    d('D8', 'GIN-P1-RAP-004', L('Plan d’assurance qualité de l’entreprise', 'Contractor quality assurance plan'), 'RAP', 'P1', 'travaux', 'published', [v('V1', '2026-05-12', 'Entreprise de travaux (fictive)', '')]),
    d('D9', 'GIN-P1-PV-001', L('Procès-verbaux d’essais sur béton', 'Concrete test reports'), 'PV', 'P1', 'travaux', 'shared', [v('V1', '2026-09-30', 'Bureau de contrôle (fictif)', 'Éprouvettes à 28 jours conformes')]),
    d('D10', 'GIN-P1-PHO-001', L('Photos — calage des appareils d’appui côté aval', 'Photos — downstream bearing levelling'), 'PHO', 'P1', 'travaux', 'shared', [v('V1', '2026-11-10', 'Bureau de contrôle (fictif)', 'Réserve inscrite')]),
    d('D11', 'GIN-P1-RAP-005', L('Journal de chantier — novembre 2026', 'Site diary — November 2026'), 'RAP', 'P1', 'travaux', 'wip', [v('V1', '2026-11-20', 'Entreprise de travaux (fictive)', '')]),
    d('D12', 'GIN-P2-RAP-001', L('Note APS — remplacement des buses par des dalots', 'Outline design — replacing culverts with box culverts'), 'RAP', 'P2', 'aps', 'published', [v('V1', '2026-07-01', 'Bureau de contrôle (fictif)', '')]),
    d('D13', 'GIN-P2-M3D-001', L('Maquette APD des dalots OA-02 et OA-04', 'Detailed design model, box culverts OA-02 and OA-04'), 'M3D', 'P2', 'apd', 'wip', [v('V1', '2026-11-05', 'Bureau d’études (fictif)', 'Propriétés incomplètes sur 6 éléments')]),
    d('D14', 'GIN-P3-DAO-001', L('Dossier d’appel d’offres — section RN-03', 'Tender documents — section RN-03'), 'DAO', 'P3', 'dao', 'shared', [v('V1', '2026-10-15', 'Fatoumata Camara', 'Pour avis de non-objection du bailleur')]),
    d('D15', 'GIN-P4-RAP-001', L('Fiche d’identification de la piste PR-07', 'Identification sheet, track PR-07'), 'RAP', 'P4', 'faisa', 'published', [v('V1', '2026-09-20', 'Ibrahima Sow', '')]),
    ...SEED_V2.map((x) => d(...x.slice(0, 7), [v(...x[7])])),
  ].map((x) => ({ ...x, targets: TARGETS[x.id] || [] }));
}
// documents attached to parts or elements of works (empty: general project document)
const TARGETS = {
  D1: ['OA-01'], D4: ['OA-01-PT2', 'OA-01-HO2'], D5: ['OA-01'], D9: ['OA-01#struct', 'OA-01-CH1'], D10: ['OA-01-AA1'],
  D13: ['OA-02', 'OA-04'], D15: ['PR-07'],
  D16: ['OA-01#appui', 'OA-01#fond'], D17: ['OA-01-EN3', 'OA-01-SP1'], D18: ['OA-01-GC1', 'OA-01-GC2', 'OA-01-JC1'],
  D19: ['OA-02#struct', 'OA-02#hydro'], D20: ['OA-04-TE1', 'OA-04-TE2'], D21: ['OA-02', 'OA-04'], D22: ['RN-03#chaus'],
};
const SEED_V2 = [
  ['D16', 'GIN-P1-PLN-001', L('Plans de ferraillage des culées, de la pile et des semelles', 'Reinforcement drawings, abutments, pier and footings'), 'PLN', 'P1', 'apd', 'published', ['V1', '2025-11-20', 'Bureau de contrôle (fictif)', '']],
  ['D17', 'GIN-P1-RAP-006', L('Fiche de contrôle — affouillement autour de la pile P1', 'Inspection sheet — scour around pier P1'), 'RAP', 'P1', 'travaux', 'shared', ['V1', '2026-10-22', 'Bureau de contrôle (fictif)', 'Enrochements complétés, semelle non dégarnie']],
  ['D18', 'GIN-P1-PV-002', L('PV de pose des garde-corps et des joints de chaussée', 'Installation report, guardrails and expansion joints'), 'PV', 'P1', 'travaux', 'wip', ['V1', '2026-11-18', 'Entreprise de travaux (fictive)', '']],
  ['D19', 'GIN-P2-NDC-001', L('Note hydraulique — dimensionnement du dalot remplaçant OA-02', 'Hydraulic design note — box culvert replacing OA-02'), 'NDC', 'P2', 'apd', 'shared', ['V1', '2026-10-30', 'Bureau de contrôle (fictif)', 'Crue de projet décennale']],
  ['D20', 'GIN-P2-PLN-001', L('Plans de coffrage des têtes du dalot OA-04', 'Formwork drawings, headwalls of box culvert OA-04'), 'PLN', 'P2', 'apd', 'wip', ['V1', '2026-11-12', 'Bureau d’études (fictif)', '']],
  ['D21', 'GIN-P2-RAP-002', L('Étude géotechnique des deux sites de dalots', 'Geotechnical study of both box culvert sites'), 'RAP', 'P2', 'aps', 'published', ['V1', '2026-06-15', 'Bureau de contrôle (fictif)', '']],
  ['D23', 'GIN-PF-OIR-001', L('Exigences d’information organisationnelles du portefeuille national', 'Organisational information requirements of the national portfolio'), 'OIR', 'PORTEFEUILLE', 'faisa', 'published', ['V1', '2026-02-10', 'Sékou Condé', 'Indicateurs suivis au niveau gouvernant : état, coût de l’inaction, avancement, financements']],
  ['D24', 'GIN-P1-EIR-001', L('Exigences d’information du maître d’ouvrage — P1', 'Exchange information requirements — P1'), 'EIR', 'P1', 'faisa', 'published', ['V1', '2025-04-02', 'Fatoumata Camara', 'Livrables, formats IFC, propriétés du registre, jalons']],
  ['D25', 'GIN-P1-BEP-001', L('Convention BIM (BEP) — P1', 'BIM execution plan — P1'), 'BEP', 'P1', 'aps', 'published', ['V1', '2025-06-20', 'Bureau d’études (fictif)', 'Répond aux exigences D24 ; nommage, rôles, CDE']],
  ['D26', 'GIN-P2-EIR-001', L('Exigences d’information du maître d’ouvrage — P2', 'Exchange information requirements — P2'), 'EIR', 'P2', 'faisa', 'published', ['V1', '2026-04-10', 'Fatoumata Camara', '']],
  ['D27', 'GIN-P2-BEP-001', L('Convention BIM (BEP) — P2', 'BIM execution plan — P2'), 'BEP', 'P2', 'aps', 'shared', ['V1', '2026-07-15', 'Bureau d’études (fictif)', 'En attente d’acceptation du MOA']],
  ['D28', 'GIN-P3-EIR-001', L('Exigences d’information du maître d’ouvrage — P3', 'Exchange information requirements — P3'), 'EIR', 'P3', 'faisa', 'published', ['V1', '2026-01-12', 'Ibrahima Sow', '']],
  ['D29', 'GIN-P4-EIR-001', L('Exigences d’information du maître d’ouvrage — P4', 'Exchange information requirements — P4'), 'EIR', 'P4', 'faisa', 'wip', ['V1', '2026-10-01', 'Mamadou Sylla', 'Projet en cours de rédaction']],
  ['D22', 'GIN-P3-NDC-001', L('Dimensionnement du renforcement de chaussée RN-03', 'Pavement strengthening design, RN-03'), 'NDC', 'P3', 'apd', 'published', ['V1', '2026-07-08', 'Bureau de contrôle (fictif)', '']],
];

export function createGedBoard(el, ctx) {
  const { lang, esc, store, tv } = ctx;
  const G = !!ctx.gip; // common data environment features of the co-branded demonstrator
  const s = (k) => S[lang()][k];
  const nm = (o) => (o ? o[lang()] : '');
  let folder = 'all', q = '', fType = '', fStatus = '', sel = null, form = null, editT = false;
  let view = 'docs', fCom = '', fOuv = '', fOrg = '', fFrom = '', fTo = '', lastMs = 0;
  let lAct = '', lOrg = '', lFrom = '', lTo = '', lQ = '', lDoc = '';
  const docs = () => {
    if (!store.state.docs) { store.state.docs = seed(ctx.modelsBase); store.state.docsV = 3; }
    if ((store.state.docsV || 1) < 3) { // earlier demo data: add the targets and the new seeded documents
      const fresh = seed(ctx.modelsBase);
      for (const d of store.state.docs) { const f = fresh.find((x) => x.id === d.id); if (f && !d.targets) d.targets = f.targets; }
      for (const f of fresh) if (!store.state.docs.some((d) => d.id === f.id)) store.state.docs.push(f);
      store.state.docsV = 3;
    }
    if (G && (store.state.docsV || 1) < 4) { // co-branded demonstrator: asset documents, opinions, action log
      const ex = extraDocs(ctx.assets());
      for (const d of ex) if (!store.state.docs.some((x) => x.id === d.id)) store.state.docs.push(d);
      store.state.docAvis = seedAvis(store.state.docs);
      store.state.docLog = seedLog(store.state.docs, store.state.docAvis, (n) => (ctx.orgOf ? ctx.orgOf(n) : ''));
      store.state.docsV = 4;
    }
    if (G && !store.state.docNeutral) { for (const x of store.state.docLog || []) if (x.who === 'GIN²CO') x.who = 'Plateforme'; store.state.docNeutral = true; } // platform no longer named
    return store.state.docs;
  };
  const vis = () => docs().filter((d) => (ctx.seeDoc ? ctx.seeDoc(d) : true));
  // ISO 19650 metadata (co-branded demonstrator): status code, revision, naming convention
  const ISO_ST = { wip: 'S0', shared: 'S2', published: 'A1', archived: 'AR' };
  const ROLE = { MTP: 'K', MAG: 'K', BET: 'C', ENT: 'W', BCT: 'Q', ACGP: 'Q', BTAP: 'Q', MPCID: 'K', ONDRG: 'Z', DI: 'Z' };
  const pad = (n, k) => String(n).padStart(k, '0');
  const revOf = (d, i) => { if (!ctx.iso) return d.versions[i].ver; const lastI = d.versions.length - 1; return (d.status === 'published' || d.status === 'archived') && i === lastI ? 'C01' : `P${pad(i + 1, 2)}`; };
  const codeOf = (d) => {
    if (!ctx.iso) return d.code;
    const org = (ctx.orgOf && ctx.orgOf(d.versions[0].author)) || 'XXX';
    const t0 = (d.targets || [])[0] || (ctx.assets().some((a) => a.code === d.link) ? d.link : '');
    const vol = t0 ? t0.split('#')[0].split('-').slice(0, 2).join('') : 'ZZ';
    const num = pad(Number((d.code.match(/(\d+)$/) || [0, 1])[1]), 4);
    const pj = ctx.projects().find((p) => p.id === d.link);
    const prj = pj ? (pj.code ? pj.code.replace(/-/g, '') : pj.id) : d.link === 'PORTEFEUILLE' ? 'PF' : 'PAT';
    return `${pj && pj.code ? '' : 'GIN'}${prj}-${org}-${vol}-ZZ-${d.type}-${ROLE[org] || 'Z'}-${num}`;
  };
  const stLabel = (st) => (ctx.iso ? `${s('st')[st]} · ${ISO_ST[st]}` : s('st')[st]);
  const isAsset = (l) => ctx.assets().some((a) => a.code === l);
  const C = () => ctx.catalog && ctx.catalog();
  const tg = (d) => targetsOf(d, isAsset);
  const assetsFor = (link) => { const p = ctx.projects().find((x) => x.id === link); return (p ? p.codes : [link]).map((c) => ctx.assets().find((a) => a.code === c)).filter(Boolean); };
  const chips = (d) => { const c = C(); const t = tg(d); return t.length ? t.map((x) => `<span class="gd-chip">${esc(c ? c.label(x, lang()) : x)}</span>`).join(' ') : `<span class="gd-chip gd-gen">${esc(s('general'))}</span>`; };
  const last = (d) => d.versions.at(-1);
  const phaseName = (k) => { if (k === 'expl') return lang() === 'en' ? 'Operation and maintenance' : 'Exploitation et entretien'; const st = STEPS.find((x) => x.k === k); return st ? nm(st.n) : s('noPhase'); };
  const linkName = (l) => { const p = ctx.projects().find((x) => x.id === l); if (p) return p.code ? p.code : `${p.id} — ${nm(p.name)}`; const a = ctx.assets().find((x) => x.code === l); return a ? `${a.code} — ${tv(a.type)}` : s('noLink'); };
  const can = (r) => store.can(r);
  const badge = (st) => `<span class="bv-badge" style="--c:${ST[st]}">${esc(stLabel(st))}</span>`;

  /* --- rights, opinions, log, search (co-branded demonstrator) */
  const me = () => store.me() || {};
  const isState = (m = me()) => [1, 2, 3, 4].includes(m.level);
  const vOrg = (v) => v.org || (ctx.orgOf ? ctx.orgOf(v.author) : '') || '';
  const orgName = (o) => (ORGS[o] ? nm(ORGS[o]) : o);
  // a superseded version stays open to its author only: the person when the author is a platform member, otherwise the author's organisation
  const isAuthor = (v) => (ctx.orgOf && ctx.orgOf(v.author) ? v.author === me().name : !!me().org && vOrg(v) === me().org);
  const canOpenVer = (d, i) => !G || i === d.versions.length - 1 || isAuthor(d.versions[i]);
  const avisOf = (d) => (store.state.docAvis || []).filter((a) => a.doc === d.id);
  const canAvis = (d) => G && d.status === 'shared' && REVIEWERS.includes(me().role) && !avisOf(d).some((a) => a.vi === d.versions.length - 1 && a.org === me().org);
  function logAct(act, d, vi, note = '') {
    if (!G) return;
    (store.state.docLog ||= []).unshift({ when: store.stamp(), who: me().name, org: me().org || '', act, doc: d.id, vi, note });
  }
  const logVisible = () => {
    const L0 = store.state.docLog || [];
    if (isState()) return L0;
    const ids = new Set(vis().map((d) => d.id));
    return L0.filter((x) => ids.has(x.doc) && (x.act !== 'consult' || x.org === me().org));
  };
  const assetOf = (code) => ctx.assets().find((a) => a.code === code);
  const docAssets = (d) => {
    const p = ctx.projects().find((x) => x.id === d.link);
    const codes = new Set(p ? p.codes : assetOf(d.link) ? [d.link] : []);
    for (const t of d.targets || []) { const c = t.split('#')[0].split('-').slice(0, 2).join('-'); if (assetOf(c)) codes.add(c); }
    return [...codes].map(assetOf).filter(Boolean);
  };
  const IDX = new Map();
  function facets(d) {
    const key = `${lang()}|${d.versions.length}|${d.status}|${(d.targets || []).join(',')}`;
    const hit = IDX.get(d.id); if (hit && hit.key === key) return hit;
    const as = docAssets(d), orgs = [...new Set(d.versions.map(vOrg).filter(Boolean))];
    const f = {
      key, coms: [...new Set(as.map(communeOf))], ouv: [...new Set(as.map((a) => a.type))], orgs, dates: d.versions.map((v) => v.date),
      text: norm([d.code, codeOf(d), d.title.fr, d.title.en, ...d.versions.map((v) => `${v.author} ${v.note || ''}`), ...orgs.map((o) => `${o} ${ORGS[o] ? ORGS[o].fr : ''}`),
        linkName(d.link), nm(TYPES[d.type]), phaseName(d.phase), ...as.map((a) => `${a.code} ${a.type} ${communeOf(a)} ${a.famille || ''}`)].join(' ')),
    };
    IDX.set(d.id, f); return f;
  }
  const verdictBadge = (k) => `<span class="bv-badge" style="--c:${VERDICT_C[k]}">${esc(nm(VERDICT[k]))}</span>`;

  async function urlOf(d, vv) {
    const f = vv.file || { kind: 'demo' };
    if (f.kind === 'url') return f.url;
    if (f.kind === 'idb') { const blob = await idb.get(f.key); return blob ? URL.createObjectURL(blob) : null; }
    const html = `<!doctype html><meta charset="utf-8"><title>${esc(d.code)}</title><body style="font-family:system-ui;max-width:720px;margin:40px auto;color:#1E2430">
      <p style="color:#8A6100;background:#FFF6DB;padding:8px 12px">${esc(s('fictive'))}</p><h1 style="color:#0D2B5C">${esc(nm(d.title))}</h1>
      <p><b>${esc(s('code'))}</b> ${esc(codeOf(d))} · <b>${esc(s('ver'))}</b> ${esc(revOf(d, d.versions.indexOf(vv)))} · <b>${esc(s('date'))}</b> ${esc(vv.date)}</p>
      <p><b>${esc(s('link'))}</b> ${esc(linkName(d.link))} · <b>${esc(s('phase'))}</b> ${esc(phaseName(d.phase))}</p><p>${esc(vv.note || '')}</p></body>`;
    return URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  }
  async function openVersion(d, vv) {
    if (G) { const i = d.versions.indexOf(vv); if (!canOpenVer(d, i)) return; logAct('consult', d, i); store.commit('ged'); }
    const isIfc = d.type === 'M3D' && !!vv.file && vv.file.kind !== 'demo';
    const u = await urlOf(d, vv);
    if (!u) return;
    if (isIfc && ctx.open3d) { ctx.open3d(d, vv, u); return; }
    window.open(u, '_blank', 'noopener');
  }

  function tree() {
    const P = ctx.projects();
    const n = (f) => vis().filter(f).length;
    return `<nav class="gd-tree" aria-label="GED"><button type="button" data-folder="all" class="${folder === 'all' ? 'is-on' : ''}">${esc(s('all'))} <span>${vis().length}</span></button>
      ${P.map((p) => `<button type="button" data-folder="${p.id}" class="${folder === p.id && !phaseF ? 'is-on' : ''}"><b title="${esc(nm(p.name))}">${esc(p.code || p.id)}</b>${p.code ? '' : ` ${esc(nm(p.name))}`} <span>${n((d) => d.link === p.id)}</span></button>
        ${folder === p.id ? STEPS.map((st) => { const c = n((d) => d.link === p.id && d.phase === st.k); return c ? `<button type="button" class="gd-sub${phaseF === st.k ? ' is-on' : ''}" data-folder="${p.id}" data-phase="${st.k}">${esc(nm(st.n))} <span>${c}</span></button>` : ''; }).join('') : ''}`).join('')}
      <button type="button" data-folder="assets" class="${folder === 'assets' ? 'is-on' : ''}">${esc(s('noLink'))} <span>${n((d) => !P.some((p) => p.id === d.link))}</span></button></nav>`;
  }
  let phaseF = '';
  function list() {
    const P = ctx.projects();
    const t0 = performance.now();
    const terms = G ? norm(q).split(/\s+/).filter(Boolean) : [];
    const all = vis();
    const xs = all.filter((d) => (folder === 'all' || (folder === 'assets' ? !P.some((p) => p.id === d.link) : d.link === folder))
      && (!phaseF || d.phase === phaseF) && (!fType || d.type === fType) && (!fStatus || d.status === fStatus)
      && (G ? (() => { const f = facets(d); return terms.every((w) => f.text.includes(w)) && (!fCom || f.coms.includes(fCom)) && (!fOuv || f.ouv.includes(fOuv)) && (!fOrg || f.orgs.includes(fOrg))
          && (!fFrom || f.dates.some((x) => x >= fFrom)) && (!fTo || f.dates.some((x) => x <= fTo)); })()
        : (!q || `${d.code} ${codeOf(d)} ${nm(d.title)} ${linkName(d.link)}`.toLowerCase().includes(q.toLowerCase()))))
      .sort((a, b) => (last(a).date < last(b).date ? 1 : -1));
    lastMs = performance.now() - t0;
    const res = G ? `<p class="gd-res" aria-live="polite"><b>${xs.length}</b> ${esc(lang() === 'en' ? `document${xs.length > 1 ? 's' : ''} of ${all.length}` : `document${xs.length > 1 ? 's' : ''} sur ${all.length}`)} — ${esc(lang() === 'en' ? 'search in' : 'recherche en')} ${lastMs.toLocaleString(lang() === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: lastMs < 1 ? 2 : 1 })} ms</p>` : '';
    const hl = (t) => (G && q ? highlight(t, q, esc) : esc(t));
    if (!xs.length) return `${res}<p class="bv-muted">${esc(s('none'))}</p>`;
    return `${res}<div class="bv-table-wrap sd-wrap"><table class="bv-table pf-table gd-table"><thead><tr><th>${esc(s('code'))}</th><th>${esc(s('title'))}</th><th>${esc(s('type'))}</th><th>${esc(s('phase'))}</th><th>${esc(s('ver'))}</th><th>${esc(s('status'))}</th><th>${esc(s('date'))}</th><th></th></tr></thead><tbody>
      ${xs.map((d) => `<tr class="${sel === d.id ? 'pl-cur' : ''}" data-doc="${d.id}" tabindex="0"><td class="mono">${hl(codeOf(d))}</td><td class="pf-wrap">${hl(nm(d.title))}<div class="gd-chips">${chips(d)}</div>${G ? (() => { const f = facets(d); return `<div class="gd-meta">${esc([f.coms.join(', '), f.orgs.map(orgName).join(', ')].filter(Boolean).join(' · '))}</div>`; })() : ''}</td><td>${esc(nm(TYPES[d.type]))}</td>
        <td>${esc(phaseName(d.phase))}</td><td class="mono">${esc(revOf(d, d.versions.length - 1))}</td><td>${badge(d.status)}</td><td class="mono">${esc(last(d).date)}</td>
        <td><button type="button" class="sg-link" data-openv="${d.id}">${esc(d.type === 'M3D' && last(d).file.kind !== 'demo' ? s('view3d') : s('open'))}</button></td></tr>`).join('')}</tbody></table></div>`;
  }
  function detail() {
    const d = vis().find((x) => x.id === sel);
    if (!d) return '';
    const canUp = can('uploadDoc'), canPub = can('publishDoc');
    const own = !G || isState() || vOrg(d.versions[0]) === me().org; // contributors change the status of their own documents only
    const moves = own ? NEXT[d.status].filter((n) => (n === 'published' || n === 'archived' ? canPub : canUp)) : [];
    return `<aside class="gd-detail" aria-label="${esc(d.code)}"><div class="sg-row"><h4 class="bv-h">${esc(nm(d.title))}</h4><button type="button" class="sg-link" data-a="close">${esc(s('close'))}</button></div>
      <table class="bv-kv"><tr><th>${esc(s('code'))}</th><td class="mono">${esc(codeOf(d))}</td></tr><tr><th>${esc(s('type'))}</th><td>${esc(nm(TYPES[d.type]))}</td></tr>
        <tr><th>${esc(s('link'))}</th><td>${esc(linkName(d.link))}</td></tr><tr><th>${esc(s('phase'))}</th><td>${esc(phaseName(d.phase))}</td></tr><tr><th>${esc(s('status'))}</th><td>${badge(d.status)}</td></tr></table>
      ${moves.length ? `<p class="gd-moves">${moves.map((m) => `<button type="button" class="bv-btn" data-move="${m}">${esc(s('to')[m] || s('st')[m])}</button>`).join(' ')}</p>` : ''}
      <h5 class="pl-h5">${esc(s('concerns'))}</h5>
      ${editT ? `${targetPicker(C(), assetsFor(d.link), tg(d), { lang: lang(), esc, name: 'edit', tv })}<p class="sd-actions"><button type="button" class="sg-link" data-a="tcancel">${esc(s('cancel'))}</button><button type="button" class="btn btn-primary" data-a="tsave">${esc(s('saveT'))}</button></p>`
        : `<p class="gd-chips">${chips(d)}</p>${can('uploadDoc') && C() ? `<p><button type="button" class="sg-link" data-a="tedit">${esc(s('editT'))}</button></p>` : ''}`}
      ${ctx.projects().some((p) => p.id === d.link) && ctx.openProject ? `<p><button type="button" class="sg-link" data-a="space">${esc(s('space'))} ${esc(d.link)} →</button></p>` : ''}
      <h5 class="pl-h5">${esc(s('versions'))}</h5>
      <ol class="gd-vers">${d.versions.slice().reverse().map((vv, i) => { const k = d.versions.length - 1 - i, old = k < d.versions.length - 1, ok = canOpenVer(d, k);
        return `<li class="${old ? 'gd-old' : ''}"><span class="mono">${esc(revOf(d, k))}</span> · ${esc(vv.date)} · ${esc(vv.author)}${G && old ? ` <span class="gd-lock" title="${esc(lang() === 'en' ? 'Superseded version' : 'Version remplacée')}">🔒 ${esc(lang() === 'en' ? `superseded by ${revOf(d, k + 1)}` : `remplacée par ${revOf(d, k + 1)}`)}</span>` : ''}${vv.note ? `<br><small>${esc(vv.note)}</small>` : ''}
        ${ok ? `<button type="button" class="sg-link" data-ov="${k}">${esc(d.type === 'M3D' && (vv.file || {}).kind !== 'demo' && vv.file ? s('view3d') : s('open'))}</button>` : `<br><small class="gd-locked">${esc(lang() === 'en' ? 'Locked: superseded version. Only its author still has access; opinions are given on the current version.' : 'Verrouillée : version remplacée. Seul son auteur y a encore accès ; les avis portent sur la version en vigueur.')}</small>`}
        ${G ? avisHtml(d, k) : ''}</li>`; }).join('')}</ol>
      ${G ? avisForm(d) : ''}
      ${G ? docLogHtml(d) : ''}
      ${canUp && d.status !== 'archived' ? `<div class="gd-up"><label class="sd-f"><span class="bv-l">${esc(s('newVer'))}</span><input type="file" data-nv></label>
        <label class="sd-f"><span class="bv-l">${esc(s('note'))}</span><input type="text" data-nvnote maxlength="160"></label></div>` : ''}</aside>`;
  }
  function avisHtml(d, k) {
    const A = avisOf(d).filter((a) => a.vi === k);
    if (!A.length) return '';
    const closed = k < d.versions.length - 1 || d.status === 'published' || d.status === 'archived';
    return `<ul class="gd-avis${closed ? ' is-closed' : ''}">${A.map((a) => `<li>${verdictBadge(a.verdict)} <b>${esc(orgName(a.org))}</b> · ${esc(a.when)}${a.note ? ` — ${esc(a.note)}` : ''}</li>`).join('')}${closed ? `<li class="gd-closed">🔒 ${esc(lang() === 'en' ? 'Opinions closed on this version' : 'Avis clos sur cette version')}</li>` : ''}</ul>`;
  }
  function avisForm(d) {
    const E = lang() === 'en';
    if (d.status === 'published' || d.status === 'archived') return `<p class="gd-closed">🔒 ${esc(E ? 'Opinion round closed: the document is published.' : 'Circuit d’avis clos : le document est publié.')}</p>`;
    if (d.status === 'wip') return `<p class="bv-muted">${esc(E ? 'Opinions open once the document is shared (S2).' : 'Les avis s’ouvrent quand le document est partagé (S2).')}</p>`;
    if (!canAvis(d)) return REVIEWERS.includes(me().role) ? `<p class="bv-muted">${esc(E ? 'Your organisation has given its opinion on the current version.' : 'Votre organisme a émis son avis sur la version en vigueur.')}</p>` : '';
    return `<div class="gd-avis-f"><h5 class="pl-h5">${esc(E ? `Give an opinion on ${revOf(d, d.versions.length - 1)}` : `Émettre un avis sur ${revOf(d, d.versions.length - 1)}`)}</h5>
      <label class="sd-f"><span class="bv-l">${esc(E ? 'Opinion' : 'Avis')}</span><select data-av="v">${Object.keys(VERDICT).map((k) => `<option value="${k}">${esc(nm(VERDICT[k]))}</option>`).join('')}</select></label>
      <label class="sd-f"><span class="bv-l">${esc(E ? 'Comment' : 'Observation')}</span><input type="text" data-av="n" maxlength="200"></label>
      <p><button type="button" class="btn btn-primary btn-sm" data-a="avis">${esc(E ? 'Give the opinion' : 'Émettre l’avis')}</button></p></div>`;
  }
  function docLogHtml(d) {
    const X = logVisible().filter((x) => x.doc === d.id);
    if (!X.length) return '';
    return `<h5 class="pl-h5">${esc(lang() === 'en' ? 'Document log' : 'Journal du document')} (${X.length})</h5><ul class="gd-dlog">${X.slice(0, 6).map((x) => `<li><span class="mono">${esc(x.when)}</span> ${actBadge(x.act)} ${esc(x.who)}${x.org && x.org !== 'SYS' && orgName(x.org) !== x.who ? ` (${esc(orgName(x.org))})` : ''} · ${esc(revOf(d, Math.min(x.vi, d.versions.length - 1)))}</li>`).join('')}</ul>
      <p><button type="button" class="sg-link" data-a="logdoc">${esc(lang() === 'en' ? 'Full log of this document →' : 'Tout le journal de ce document →')}</button></p>`;
  }
  const actBadge = (a) => `<span class="bv-badge" style="--c:${ACT_C[a] || '#8A9BB0'}">${esc(nm(ACTS[a]) || a)}</span>`;

  /* --- action log view */
  function logView() {
    const E = lang() === 'en';
    const D = new Map(docs().map((d) => [d.id, d]));
    const all = logVisible();
    const nq = norm(lQ);
    const X = all.filter((x) => (!lAct || x.act === lAct) && (!lOrg || x.org === lOrg) && (!lDoc || x.doc === lDoc) && (!lFrom || x.when.slice(0, 10) >= lFrom) && (!lTo || x.when.slice(0, 10) <= lTo)
      && (!nq || norm(`${x.who} ${D.get(x.doc) ? `${codeOf(D.get(x.doc))} ${D.get(x.doc).title.fr}` : ''} ${x.note}`).includes(nq)));
    const orgs = [...new Set(all.map((x) => x.org).filter((o) => o && o !== 'SYS'))].sort();
    return `<p class="sd-intro">${esc(E ? 'Every action is recorded and never erased: upload, new version, status change, opinion, viewing. The State sees the full log; contributors see the actions on their own documents.' : 'Chaque action est enregistrée et n’est jamais effacée : dépôt, nouvelle version, changement de statut, avis, consultation. L’État voit le journal complet ; les intervenants voient les actions sur leurs propres documents.')}</p>
      <div class="pl-bar gd-adv">
        <label>${esc(E ? 'Action' : 'Action')} <select data-lf="act"><option value="">${esc(E ? 'All' : 'Toutes')}</option>${Object.keys(ACTS).map((k) => `<option value="${k}"${lAct === k ? ' selected' : ''}>${esc(nm(ACTS[k]))}</option>`).join('')}</select></label>
        <label>${esc(E ? 'Organisation' : 'Organisme')} <select data-lf="org"><option value="">${esc(E ? 'All' : 'Tous')}</option>${orgs.map((o) => `<option value="${esc(o)}"${lOrg === o ? ' selected' : ''}>${esc(orgName(o))}</option>`).join('')}</select></label>
        <label>${esc(E ? 'From' : 'Du')} <input type="date" data-lf="from" value="${esc(lFrom)}"></label><label>${esc(E ? 'To' : 'Au')} <input type="date" data-lf="to" value="${esc(lTo)}"></label>
        <input type="search" class="gd-q" data-lf="q" value="${esc(lQ)}" placeholder="${esc(E ? 'Person, document, note' : 'Personne, document, observation')}">
        ${lDoc ? `<button type="button" class="sg-link" data-a="lclear">${esc(E ? 'All documents' : 'Tous les documents')} ✕ ${esc(D.get(lDoc) ? codeOf(D.get(lDoc)) : '')}</button>` : ''}
        <button type="button" class="btn btn-ghost btn-sm" data-a="lexp">${esc(E ? 'Export (Excel)' : 'Exporter (Excel)')}</button></div>
      <p class="gd-res"><b>${X.length}</b> ${esc(E ? 'actions' : 'actions')}${X.length > 300 ? ` — ${esc(E ? 'first 300 shown' : '300 premières affichées')}` : ''}</p>
      <div class="bv-table-wrap sd-wrap"><table class="bv-table pf-table gd-log"><thead><tr><th>${esc(E ? 'Date and time' : 'Date et heure')}</th><th>${esc(E ? 'Who' : 'Qui')}</th><th>${esc(E ? 'Action' : 'Action')}</th><th>${esc(E ? 'Document' : 'Document')}</th><th>${esc(s('ver'))}</th><th>${esc(E ? 'Detail' : 'Détail')}</th></tr></thead><tbody>
      ${X.slice(0, 300).map((x) => { const d = D.get(x.doc); return `<tr><td class="mono">${esc(x.when)}</td><td>${esc(x.who)}${x.org && x.org !== 'SYS' && orgName(x.org) !== x.who ? `<br><small>${esc(orgName(x.org))}</small>` : ''}</td><td>${actBadge(x.act)}</td><td>${d ? `<button type="button" class="sg-link" data-a="ldoc" data-id="${esc(d.id)}">${esc(codeOf(d))}</button><br><small>${esc(nm(d.title))}</small>` : '—'}</td><td class="mono">${d ? esc(revOf(d, Math.min(x.vi, d.versions.length - 1))) : ''}</td><td>${esc(x.note || '')}</td></tr>`; }).join('')}</tbody></table></div>`;
  }
  async function exportLog() {
    const E = lang() === 'en';
    const D = new Map(docs().map((d) => [d.id, d]));
    const ExcelJS = (await import('exceljs/dist/exceljs.min.js')).default;
    const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet(E ? 'Action log' : 'Journal des actions');
    ws.columns = [{ header: E ? 'Date and time' : 'Date et heure', width: 18 }, { header: E ? 'Who' : 'Qui', width: 30 }, { header: E ? 'Organisation' : 'Organisme', width: 30 }, { header: E ? 'Action' : 'Action', width: 24 }, { header: E ? 'Document code' : 'Code du document', width: 34 }, { header: E ? 'Title' : 'Titre', width: 60 }, { header: E ? 'Revision' : 'Indice', width: 8 }, { header: E ? 'Detail' : 'Détail', width: 50 }];
    for (const x of logVisible()) { const d = D.get(x.doc); ws.addRow([x.when, x.who, x.org === 'SYS' ? (E ? 'Platform' : 'Plateforme') : orgName(x.org), nm(ACTS[x.act]), d ? codeOf(d) : '', d ? nm(d.title) : '', d ? revOf(d, Math.min(x.vi, d.versions.length - 1)) : '', x.note || '']); }
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }; ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D2B5C' } };
    ws.views = [{ state: 'frozen', ySplit: 1 }]; ws.autoFilter = { from: 'A1', to: 'H1' };
    ws.headerFooter.oddHeader = '&C&"Arial,Bold"&KCE1126CONFIDENTIEL';
    const ri = wb.addWorksheet(E ? 'Read me' : 'Lisez-moi');
    ri.addRow([E ? 'CONFIDENTIAL' : 'CONFIDENTIEL']).font = { bold: true, color: { argb: 'FFCE1126' } };
    ri.addRow([E ? 'ONDRG demonstrator — document action log (fictitious data)' : 'Démonstrateur ONDRG — journal des actions de la GED (données fictives)']).font = { bold: true };
    ri.addRow([`${E ? 'Exported by' : 'Exporté par'} ${me().name} (${orgName(me().org)}) — ${store.stamp()}`]);
    ri.addRow([E ? 'The log is append-only: no entry can be changed or deleted.' : 'Le journal est en ajout seul : aucune entrée ne peut être modifiée ni supprimée.']);
    const blob = new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a'); const u = URL.createObjectURL(blob); a.href = u; a.download = `ONDRG_journal_GED_${store.stamp().slice(0, 10)}.xlsx`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500);
  }
  function rightsView() {
    const E = lang() === 'en', r = me().role;
    const c = (o) => (typeof o === 'string' ? esc(o) : esc(nm(o)));
    return `<p class="sd-intro">${esc(E ? 'Access depends on the role. The State sees every document; contributors see only the projects they are contracted on. Opinions are given on the current version only, while the document is shared; they close as soon as a new version is uploaded or the document is published, and a superseded version is locked: only its author keeps access.' : 'L’accès dépend du rôle. L’État voit tous les documents ; les intervenants ne voient que les projets dont ils sont titulaires. Les avis portent uniquement sur la version en vigueur, tant que le document est partagé ; ils se ferment dès qu’une nouvelle version est déposée ou que le document est publié, et une version remplacée est verrouillée : seul son auteur garde l’accès.')}</p>
      <div class="bv-table-wrap sd-wrap"><table class="bv-table pf-table gd-rights"><thead><tr><th>${esc(E ? 'Role' : 'Rôle')}</th><th>${esc(E ? 'Visible documents' : 'Documents visibles')}</th><th>${esc(E ? 'Upload, new version' : 'Dépôt, nouvelle version')}</th><th>${esc(E ? 'Opinion' : 'Avis')}</th><th>${esc(E ? 'Publish, archive' : 'Publier, archiver')}</th><th>${esc(E ? 'Superseded versions' : 'Versions remplacées')}</th><th>${esc(E ? 'Action log' : 'Journal')}</th></tr></thead><tbody>
      ${RIGHTS.map((x) => `<tr class="${x.roles.includes(r) ? 'pl-cur' : ''}"><td><b>${c(x.who)}</b>${x.roles.includes(r) ? `<br><small>${esc(E ? 'your profile' : 'votre profil')}</small>` : ''}</td><td>${c(x.see)}</td><td>${c(x.up)}</td><td>${c(x.avis)}</td><td>${c(x.pub)}</td><td>${c(x.old)}</td><td>${c(x.log)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function uploadForm() {
    if (!form) return '';
    const P = ctx.projects();
    return `<section class="pl-form"><h4 class="bv-h">${esc(s('upload').replace('+ ', ''))}</h4><div class="pl-fields">
      <label class="sd-f"><span class="bv-l">${esc(s('file'))}</span><input type="file" data-uf="file"></label>
      <label class="sd-f"><span class="bv-l">${esc(s('title'))}</span><input type="text" data-uf="title" maxlength="140"></label>
      <label class="sd-f"><span class="bv-l">${esc(s('type'))}</span><select data-uf="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${esc(nm(v))}</option>`).join('')}</select></label>
      <label class="sd-f"><span class="bv-l">${esc(s('link'))}</span><select data-uf="link">${P.map((p) => `<option value="${p.id}"${folder === p.id ? ' selected' : ''}>${esc(`${p.id} — ${nm(p.name)}`)}</option>`).join('')}
        ${ctx.assets().map((a) => `<option value="${esc(a.code)}">${esc(`${a.code} — ${tv(a.type)}`)}</option>`).join('')}</select></label>
      <label class="sd-f"><span class="bv-l">${esc(s('phase'))}</span><select data-uf="phase">${STEPS.map((st) => `<option value="${st.k}">${esc(nm(st.n))}</option>`).join('')}</select></label>
      ${C() ? `<div class="sd-f ps-wide"><span class="bv-l">${esc(s('concerns'))} — ${esc(s('pickHint'))}</span><div data-uftp>${targetPicker(C(), assetsFor(form.link || (folder !== 'all' && folder !== 'assets' ? folder : (P[0] || {}).id)), [], { lang: lang(), esc, name: 'up', tv })}</div></div>` : ''}
      <p class="pl-err" data-uerr role="alert"></p>
      <div class="sd-actions"><button type="button" class="sg-link" data-a="ucancel">${esc(s('cancel'))}</button><button type="button" class="btn btn-primary" data-a="usave">${esc(s('save'))}</button></div></div></section>`;
  }
  let who0 = null;
  function render() {
    if (G && who0 !== me().id) { who0 = me().id; view = 'docs'; sel = null; lDoc = ''; q = ''; fCom = fOuv = fOrg = fFrom = fTo = fType = fStatus = ''; folder = 'all'; phaseF = ''; IDX.clear(); }
    const D = vis();
    el.innerHTML = `<p class="sd-intro">${esc(s('intro'))}</p><p class="gd-demo">${esc(s('demo'))}</p>
      ${kpis([{ v: String(D.length), l: s('kDocs') }, { v: String(D.filter((d) => d.status === 'wip').length), l: s('kWip'), tone: 'warn' }, { v: String(D.filter((d) => d.status === 'shared').length), l: s('kShared') }, { v: String(D.filter((d) => d.status === 'published').length), l: s('kPub'), tone: 'ok' }, { v: String(D.reduce((a, d) => a + d.versions.length, 0)), l: s('kVer') }])}
      ${G ? `<div class="gd-views" role="tablist">${[['docs', lang() === 'en' ? 'Documents' : 'Documents'], ['log', lang() === 'en' ? 'Action log' : 'Journal des actions'], ['rights', lang() === 'en' ? 'Access rights' : 'Droits d’accès']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${view === k}" class="${view === k ? 'is-on' : ''}" data-view="${k}">${esc(l)}</button>`).join('')}</div>` : ''}
      ${G && view === 'log' ? logView() : G && view === 'rights' ? rightsView() : `
      <div class="pl-bar">${can('uploadDoc') ? `<button type="button" class="btn btn-primary" data-a="up">${esc(s('upload'))}</button>` : `<p class="bv-muted">${esc(s('noRight'))}</p>`}
        <input type="search" class="gd-q" data-f="q" value="${esc(q)}" placeholder="${esc(G ? (lang() === 'en' ? 'Keyword: code, title, asset, company, note…' : 'Mot-clé : code, titre, ouvrage, entreprise, observation…') : s('search'))}" aria-label="${esc(s('search'))}">
        <select data-f="type" aria-label="${esc(s('type'))}"><option value="">${esc(s('anyType'))}</option>${Object.entries(TYPES).map(([k, v]) => `<option value="${k}"${fType === k ? ' selected' : ''}>${esc(nm(v))}</option>`).join('')}</select>
        <select data-f="status" aria-label="${esc(s('status'))}"><option value="">${esc(s('anyStatus'))}</option>${Object.keys(ST).map((k) => `<option value="${k}"${fStatus === k ? ' selected' : ''}>${esc(s('st')[k])}</option>`).join('')}</select></div>
      ${G ? advBar() : ''}
      ${uploadForm()}
      <div class="gd-grid${sel ? ' has-detail' : ''}">${tree()}<div class="gd-list">${list()}</div>${detail()}</div>`}`;
  }
  function advBar() {
    const E = lang() === 'en';
    const D = vis();
    const ouv = [...new Set(D.flatMap((d) => facets(d).ouv))].sort((a, b) => a.localeCompare(b, 'fr'));
    const orgs = [...new Set(D.flatMap((d) => facets(d).orgs))].sort((a, b) => orgName(a).localeCompare(orgName(b), 'fr'));
    const sel_ = (k, v0, opts, any) => `<select data-f="${k}"><option value="">${esc(any)}</option>${opts.map(([v, l]) => `<option value="${esc(v)}"${v0 === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    return `<div class="pl-bar gd-adv"><label>${esc(E ? 'Municipality' : 'Commune')} ${sel_('com', fCom, communes().map((c) => [c, c]), E ? 'All' : 'Toutes')}</label>
      <label>${esc(E ? 'Asset type' : 'Type d’ouvrage')} ${sel_('ouv', fOuv, ouv.map((o) => [o, tv ? tv(o) : o]), E ? 'All' : 'Tous')}</label>
      <label>${esc(E ? 'Company or body' : 'Entreprise ou organisme')} ${sel_('org', fOrg, orgs.map((o) => [o, orgName(o)]), E ? 'All' : 'Tous')}</label>
      <label>${esc(E ? 'From' : 'Du')} <input type="date" data-f="from" value="${esc(fFrom)}"></label><label>${esc(E ? 'To' : 'Au')} <input type="date" data-f="to" value="${esc(fTo)}"></label>
      <button type="button" class="sg-link" data-a="reset">${esc(E ? 'Reset' : 'Réinitialiser')}</button></div>`;
  }
  const commit = () => store.commit('ged');
  const nextCode = (link, type) => { const n = docs().filter((d) => d.link === link && d.type === type).length + 1; return `GIN-${link}-${type}-${String(n).padStart(3, '0')}`; };
  function setTargets(d, targets) { d.targets = targets; logAct('cible', d, d.versions.length - 1, targets.join(', ')); store.activity(d.link, s('logT')(d.code), 'ged'); commit(); }
  async function addDoc({ file, title, type, link, phase, targets = [] }) {
    if (/\.ifc$/i.test(file.name)) type = 'M3D';
    const code = nextCode(link, type);
    const fileRef = await storeFile(file);
    const d = { id: `D${Date.now()}`, code, title: { fr: title, en: title }, type, link, phase, targets, status: 'wip', versions: [{ ver: 'V1', date: new Date().toISOString().slice(0, 10), author: store.me().name, org: store.me().org, note: '', file: fileRef }] };
    docs().push(d); logAct('depot', d, 0, file.name);
    store.activity(link, s('logUp')(code), 'ged'); commit();
    return d;
  }
  // a record produced on the platform (no uploaded file): half-yearly report, opinion, decision
  function addRecord({ title, type, link, phase, status = 'published' }) {
    const code = nextCode(link, type);
    const d = { id: `D${Date.now()}`, code, title: { fr: title, en: title }, type, link, phase, targets: [], status, versions: [{ ver: 'V1', date: new Date().toISOString().slice(0, 10), author: store.me().name, note: '' }] };
    docs().push(d); store.activity(link, s('logUp')(code), 'ged'); commit();
    return d;
  }
  async function addVersion(d, file, note = '') {
    const ver = `V${d.versions.length + 1}`;
    const v = { ver, date: new Date().toISOString().slice(0, 10), author: store.me().name, org: store.me().org, note, file: await storeFile(file) };
    d.versions.push(v);
    logAct('version', d, d.versions.length - 1, note || file.name);
    if (G && avisOf(d).some((a) => a.vi === d.versions.length - 2)) (store.state.docLog ||= []).unshift({ when: store.stamp(), who: 'Plateforme', org: 'SYS', act: 'clos', doc: d.id, vi: d.versions.length - 2, note: '' });
    if (d.status === 'published') d.status = 'shared';
    store.activity(d.link, s('logVer')(d.code, ver), 'ged'); commit();
    return v;
  }
  async function storeFile(file) { const key = `f${Date.now()}${Math.random().toString(36).slice(2, 6)}`; await idb.put(key, file); return { kind: 'idb', key, name: file.name, size: file.size }; }

  el.addEventListener('click', async (e) => {
    const f = e.target.closest('[data-folder]');
    if (f) { folder = f.dataset.folder; phaseF = f.dataset.phase || ''; render(); return; }
    const ov = e.target.closest('[data-openv]'); if (ov) { const d = docs().find((x) => x.id === ov.dataset.openv); openVersion(d, last(d)); return; }
    const ovv = e.target.closest('[data-ov]'); if (ovv) { const d = docs().find((x) => x.id === sel); openVersion(d, d.versions[Number(ovv.dataset.ov)]); return; }
    const mv = e.target.closest('[data-move]');
    if (mv) { const d = docs().find((x) => x.id === sel); d.status = mv.dataset.move; logAct('statut', d, d.versions.length - 1, `${s('st')[d.status]}${ISO_ST[d.status] ? ` (${ISO_ST[d.status]})` : ''}`); store.activity(d.link, s('logSt')(d.code, s('st')[d.status]), 'ged'); commit(); return; }
    const row = e.target.closest('tr[data-doc]'); if (row) { sel = row.dataset.doc; editT = false; render(); return; }
    const vw = e.target.closest('[data-view]'); if (vw) { view = vw.dataset.view; render(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'avis') {
      const d = docs().find((x) => x.id === sel); if (!d || !canAvis(d)) return;
      const verdict = el.querySelector('[data-av=v]').value, note = el.querySelector('[data-av=n]').value.trim();
      (store.state.docAvis ||= []).push({ doc: d.id, vi: d.versions.length - 1, who: me().name, org: me().org, role: me().role, verdict, when: store.stamp(), note });
      logAct('avis', d, d.versions.length - 1, `${VERDICT[verdict].fr}${note ? ` — ${note}` : ''}`);
      store.activity(d.link, `${d.code} — ${nm(VERDICT[verdict])}`, 'ged'); commit(); return;
    }
    if (a.dataset.a === 'logdoc') { lDoc = sel; view = 'log'; render(); return; }
    if (a.dataset.a === 'ldoc') { view = 'docs'; sel = a.dataset.id; const d = docs().find((x) => x.id === sel); if (d) folder = ctx.projects().some((p) => p.id === d.link) ? d.link : 'assets'; phaseF = ''; render(); return; }
    if (a.dataset.a === 'lclear') { lDoc = ''; render(); return; }
    if (a.dataset.a === 'lexp') { exportLog(); return; }
    if (a.dataset.a === 'reset') { q = ''; fCom = fOuv = fOrg = fFrom = fTo = fType = fStatus = ''; render(); return; }
    if (a.dataset.a === 'close') { sel = null; editT = false; render(); }
    else if (a.dataset.a === 'tedit') { editT = true; render(); }
    else if (a.dataset.a === 'tcancel') { editT = false; render(); }
    else if (a.dataset.a === 'tsave') { const d = docs().find((x) => x.id === sel); setTargets(d, readPicker(el, 'edit')); editT = false; }
    else if (a.dataset.a === 'space') { const d = docs().find((x) => x.id === sel); ctx.openProject(d.link); }
    else if (a.dataset.a === 'up') { form = {}; render(); }
    else if (a.dataset.a === 'ucancel') { form = null; render(); }
    else if (a.dataset.a === 'usave') {
      const g = (k) => el.querySelector(`[data-uf="${k}"]`);
      const file = g('file').files[0], title = g('title').value.trim() || (file ? file.name : '');
      if (!file) { el.querySelector('[data-uerr]').textContent = s('errFile'); return; }
      form = null;
      await addDoc({ file, title, type: g('type').value, link: g('link').value, phase: g('phase').value, targets: C() ? readPicker(el, 'up') : [] });
    }
  });
  el.addEventListener('keydown', (e) => { const row = e.target.closest('tr[data-doc]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel = row.dataset.doc; render(); } });
  el.addEventListener('input', (e) => {
    if (e.target.dataset.f === 'q') { q = e.target.value; const l = el.querySelector('.gd-list'); if (l) l.innerHTML = list(); return; }
    if (e.target.dataset.lf === 'q') { lQ = e.target.value; const pos = e.target.selectionStart; render(); const i = el.querySelector('[data-lf=q]'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }
  });
  el.addEventListener('change', async (e) => {
    if (e.target.dataset.uf === 'link' && C()) { form.link = e.target.value; const h_ = el.querySelector('[data-uftp]'); if (h_) h_.innerHTML = targetPicker(C(), assetsFor(form.link), [], { lang: lang(), esc, name: 'up', tv }); return; }
    if (e.target.dataset.f === 'type') { fType = e.target.value; render(); return; }
    if (e.target.dataset.f === 'status') { fStatus = e.target.value; render(); return; }
    const F = { com: (v) => { fCom = v; }, ouv: (v) => { fOuv = v; }, org: (v) => { fOrg = v; }, from: (v) => { fFrom = v; }, to: (v) => { fTo = v; } };
    if (F[e.target.dataset.f]) { F[e.target.dataset.f](e.target.value); const l = el.querySelector('.gd-list'); if (l) l.innerHTML = list(); return; }
    const LF = { act: (v) => { lAct = v; }, org: (v) => { lOrg = v; }, from: (v) => { lFrom = v; }, to: (v) => { lTo = v; } };
    if (LF[e.target.dataset.lf]) { LF[e.target.dataset.lf](e.target.value); render(); return; }
    if (e.target.hasAttribute('data-nv') && e.target.files[0]) {
      const d = docs().find((x) => x.id === sel);
      await addVersion(d, e.target.files[0], el.querySelector('[data-nvnote]').value.trim());
    }
  });
  return {
    render, ensure: docs, visible: vis, codeOf, revOf, addRecord, label: (st) => stLabel(st), typeName: (t) => nm(TYPES[t]),
    docsFor: (link) => vis().filter((d) => d.link === link).sort((a, b) => (last(a).date < last(b).date ? 1 : -1)),
    models: (link) => vis().filter((d) => d.link === link && d.type === 'M3D').flatMap((d) => d.versions.filter((x) => x.file.kind !== 'demo').map((x) => ({ d, v: x }))),
    openDoc(id) { const d = vis().find((x) => x.id === id); if (d) { sel = id; folder = ctx.projects().some((p) => p.id === d.link) ? d.link : 'assets'; phaseF = ''; render(); } },
    setTargets, targetsOf: tg,
    openFolder(id) { folder = id; phaseF = ''; sel = null; render(); },
    openVersion, urlOf, addDoc, clearFiles: () => idb.clear(),
    types: () => Object.entries(TYPES).map(([k, v]) => [k, nm(v)]),
    async addModelVersion(link, file, phase) {
      let d = docs().find((x) => x.link === link && x.type === 'M3D' && x.status !== 'archived');
      if (!d) { d = await addDoc({ file, title: file.name, type: 'M3D', link, phase }); return { d, v: d.versions[0] }; }
      return { d, v: await addVersion(d, file) };
    },
  };
}
