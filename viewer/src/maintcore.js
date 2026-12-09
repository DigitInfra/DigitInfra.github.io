// GIN²CO — maintenance engine of the co-branded demonstrator (pure functions, no DOM).
// Preventive visits are computed from service life and other parameters, repair needs from the recorded condition of the IFC
// elements; repairs are planned over 12 months under budget, crew, plant and rainy-season constraints. Every record is
// append-only: an update adds a version, never replaces one. History starts at integration in the system (existing assets)
// or at programming / feasibility (assets created by a project).

export const L = (fr, en) => ({ fr, en });
export const MAINT_VER = 1;
export const GO_LIVE = '2024-12-02'; // first integration of assets in the system (fictitious)
export const RAIN = [6, 7, 8, 9, 10]; // rainy season in Guinea: June to October
export const HEAVY = 1e9; // GNF — above: delegated owner (AGEROUTE) and supervision engineer
export const PROJECT_LIMIT = 6e9; // GNF — open repair needs of one asset above this amount fall under an investment project (PIP gate)

/* --- dates (strings: YYYY-MM or YYYY-MM-DD) */
export const ymOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const dayOf = (d) => `${ymOf(d)}-${String(d.getDate()).padStart(2, '0')}`;
export const addMonths = (ym, n) => { const [y, m] = ym.slice(0, 7).split('-').map(Number); const t = y * 12 + (m - 1) + n; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`; };
export const monthsBetween = (a, b) => { const [y1, m1] = a.slice(0, 7).split('-').map(Number), [y2, m2] = b.slice(0, 7).split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); };
const monthNo = (ym) => Number(ym.slice(5, 7));
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

/* --- statuses of an intervention */
export const STATUS = {
  prog: L('Programmée', 'Scheduled'), os: L('Ordre de service émis', 'Work order issued'), cours: L('En cours', 'In progress'),
  real: L('Réalisée', 'Completed'), recep: L('Réceptionnée', 'Accepted'), annul: L('Annulée', 'Cancelled'), projet: L('Transmise en projet (porte PIP)', 'Referred to a project (PIP gate)'),
};
export const OPEN = ['prog', 'os', 'cours', 'real'];
export const STATUS_C = { prog: '#5B7DB1', os: '#3B5FC0', cours: '#E0A100', real: '#7A5BB1', recep: '#2E7D32', annul: '#8A9BB0', projet: '#B5651D' };

/* --- category of an asset */
export const catOf = (a) => ((a.code || '').startsWith('PR') ? 'pr' : (a.code || '').startsWith('RN') ? 'rn' : 'oa');
export const ownerOf = (a) => a.moa || (catOf(a) === 'pr' ? 'agri' : 'tp');

/* --- preventive maintenance: operations, base intervals (months) and who carries them out */
export const OPS = [
  { k: 'vc', n: L('Visite courante', 'Routine visit'), base: { oa: 12, rn: 12, pr: 12 }, by: 'ansr', cost: 0, f: ['age', 'note', 'traffic'] },
  { k: 'idp', n: L('Inspection détaillée périodique', 'Periodic detailed inspection'), base: { oa: 36, rn: 24, pr: 24 }, by: 'ansr', cost: { oa: 30e6, rn: 20e6, pr: 10e6 }, f: ['age', 'note'] },
  { k: 'cur', n: L('Curage et nettoyage des ouvrages hydrauliques', 'Cleaning of drainage structures'), base: { oa: 12, rn: 12, pr: 12 }, by: 'owner', cost: 15e6, f: ['flood'], win: 'before', needs: (a, els) => catOf(a) === 'oa' || els.some((e) => e.p === 'hydro') },
  { k: 'eqp', n: L('Entretien des équipements (garde-corps, joints, signalisation)', 'Upkeep of equipment (railings, joints, signs)'), base: { oa: 24, rn: 24, pr: 24 }, by: 'owner', cost: 25e6, f: ['traffic'], needs: (a, els) => els.some((e) => e.p === 'equip') },
  { k: 'pat', n: L('Point-à-temps et colmatage des fissures', 'Patching and crack sealing'), base: { rn: 12 }, by: 'owner', cost: 60e6, f: ['traffic', 'note'] },
  { k: 'rep', n: L('Reprofilage léger après la saison des pluies', 'Light reshaping after the rainy season'), base: { pr: 12 }, by: 'owner', cost: 80e6, f: ['note'], win: 'after' },
  { k: 'post', n: L('Visite post-hivernage', 'Post-rainy-season visit'), base: { oa: 12, rn: 12, pr: 12 }, by: 'ansr', cost: 0, f: [], win: 'nov', needs: (a) => (a.flood || 0) >= 0.6 },
];
export const opOf = (k) => OPS.find((o) => o.k === k);
// expected service life of components (years): beyond « life − 2 » a replacement study is due
export const LIFE = [
  { m: /Acier ondulé/, life: 30, n: L('Buse métallique', 'Corrugated steel culvert') },
  { m: /Élastomère/, life: 25, n: L('Appareils d’appui', 'Bearings') },
  { m: /Enrobé/, life: 18, n: L('Couche de roulement', 'Wearing course') },
  { m: /Acier galvanisé/, life: 25, n: L('Équipements en acier', 'Steel equipment') },
];

/** Factors applied to the base interval of an operation (criterion 2.C): service life, condition, traffic, flood hazard. */
export function factors(op, a, now) {
  const out = [];
  const age = Number.isFinite(Number(a.annee)) ? now.getFullYear() - Number(a.annee) : null;
  if (op.f.includes('age') && age != null && age >= 25) out.push({ x: 0.75, why: L(`ouvrage de ${age} ans (≥ 25 ans)`, `${age}-year-old asset (≥ 25 years)`) });
  if (op.f.includes('note') && a.note === 3) out.push({ x: 0.5, why: L('état Dégradé', 'Poor condition') });
  if (op.f.includes('note') && a.note === 4) out.push({ x: op.k === 'vc' ? 0 : 0.5, why: L(op.k === 'vc' ? 'état Critique : surveillance mensuelle' : 'état Critique', op.k === 'vc' ? 'Critical: monthly monitoring' : 'Critical condition') });
  if (op.f.includes('traffic') && (a.tmja || 0) >= 20000) out.push({ x: 0.75, why: L(`trafic élevé (TMJA ${Math.round(a.tmja).toLocaleString('fr-FR')} ≥ 20 000)`, `heavy traffic (AADT ${Math.round(a.tmja).toLocaleString('en-GB')} ≥ 20,000)`) });
  if (op.f.includes('flood') && (a.flood || 0) >= 0.6) out.push({ x: 0.5, why: L('aléa inondation fort : deux curages par an', 'high flood hazard: twice a year') });
  return out;
}

/** Interval (months) of an operation for an asset, with the reasons. */
export function intervalOf(op, a, now) {
  const base = op.base[catOf(a)];
  if (!base) return null;
  const fx = factors(op, a, now);
  let m = base;
  for (const f of fx) m = f.x === 0 ? 1 : m * f.x;
  return { base, months: Math.max(1, Math.round(m)), fx };
}

/** Aligns a due month with the rainy season (cleaning before June, reshaping after October, post-season visit in November). */
function seasonal(op, due, months) {
  const mo = monthNo(due), y = due.slice(0, 4);
  if (op.win === 'before' && RAIN.includes(mo)) return months >= 12 ? { due: `${y}-05`, why: L('avancé avant la saison des pluies (fin mai)', 'brought forward before the rainy season (end of May)') } : { due: `${y}-11`, why: L('second passage après la saison des pluies (novembre)', 'second pass after the rainy season (November)') };
  if (op.win === 'after' && RAIN.includes(mo)) return { due: `${y}-11`, why: L('reporté après la saison des pluies (novembre)', 'postponed after the rainy season (November)') };
  if (op.win === 'nov' && mo !== 11) return { due: mo < 11 ? `${y}-11` : `${Number(y) + 1}-11`, why: L('après chaque saison des pluies (novembre)', 'after each rainy season (November)') };
  return { due, why: null };
}

/* --- records */
export const cur = (r) => r.vers[r.vers.length - 1];
export const stOf = (r) => cur(r).st;
export const isOpen = (r) => OPEN.includes(stOf(r)) && !(r.kind === 'visit' && stOf(r) === 'real');

/** Last completion month of an operation on an asset (visits: completed; works: accepted). */
export function lastDone(M, code, k) {
  let best = null;
  for (const r of M.recs) {
    if (r.asset !== code || (r.op !== k && !(k === 'vc' && r.op === 'idp'))) continue; // a detailed inspection includes a routine visit
    for (const v of r.vers) if ((v.st === 'recep' || (v.st === 'real' && r.kind === 'visit')) && (!best || v.when > best)) best = v.when;
  }
  return best;
}

/** Preventive alerts of the network. */
export function preventive(M, assets, elsOf, now) {
  const today = ymOf(now);
  const out = [];
  for (const a of assets) {
    const els = elsOf(a.code);
    const integ = (M.integ[a.code] || GO_LIVE).slice(0, 7);
    for (const op of OPS) {
      if (!op.base[catOf(a)] || (op.needs && !op.needs(a, els))) continue;
      const iv = intervalOf(op, a, now);
      const last = (lastDone(M, a.code, op.k) || (op.k === 'vc' ? a.inspection : null) || integ).slice(0, 7);
      const s = seasonal(op, addMonths(last, iv.months), iv.months);
      const due = s.due;
      const open = M.recs.find((r) => r.asset === a.code && r.op === op.k && isOpen(r));
      const gap = monthsBetween(today, due);
      const status = open ? 'planned' : gap < -2 ? 'late' : gap <= 0 ? 'due' : gap <= 3 ? 'soon' : 'ok';
      out.push({ code: a.code, a, op, last, due, months: iv.months, base: iv.base, fx: iv.fx, season: s.why, status, open, by: op.by === 'ansr' ? 'ansr' : ownerOf(a) });
    }
    // end of service life of components
    const age = Number(a.annee) ? now.getFullYear() - Number(a.annee) : null;
    if (age != null) {
      for (const lf of LIFE) {
        const hit = els.filter((e) => lf.m.test(e.m || ''));
        if (!hit.length || age < lf.life - 2) continue;
        const open = M.recs.find((r) => r.asset === a.code && r.op === 'eol' && isOpen(r));
        const done = lastDone(M, a.code, 'eol');
        if (done) continue;
        out.push({ code: a.code, a, op: { k: 'eol', n: L(`Étude de remplacement — ${lf.n.fr} (durée de vie ${lf.life} ans)`, `Replacement study — ${lf.n.en} (${lf.life}-year life)`), by: 'owner', cost: 40e6 },
          last: String(a.annee), due: `${Number(a.annee) + lf.life - 2}-01`, months: null, base: lf.life * 12, fx: [{ x: 1, why: L(`âge ${age} ans pour une durée de vie de ${lf.life} ans`, `age ${age} years for a ${lf.life}-year life`) }],
          season: null, status: open ? 'planned' : age >= lf.life ? 'late' : 'due', open, by: ownerOf(a), els: hit.map((e) => e.c) });
      }
    }
  }
  return out;
}

/* --- repair needs (curative) */
export const elNote = (M, e) => { const v = M.elv[e.c]; return v && v.length ? v[v.length - 1].nt : e.nt; };
const EARTH = /Terre|Grave latéritique|Enrobé|Enrochement/;
const PLANT = /Curage mécanisé|Reprofilage|plateforme|enrochement|corps de chaussée/i;
export const durOf = (cost) => (cost <= 150e6 ? 1 : cost <= HEAVY ? 2 : 3);
export const needsPlant = (e) => EARTH.test(e.m || '') || PLANT.test(e.a || '');
export const earthwork = (e) => needsPlant(e) || ['chaus', 'hydro', 'fond'].includes(e.p);

/** Open repair needs: elements rated Poor or Critical with no open intervention; needs of assets covered by a project are flagged. */
export function needs(M, assets, elsOf, projectOf) {
  const out = [];
  for (const a of assets) {
    const P = projectOf(a.code);
    for (const e of elsOf(a.code)) {
      const nt = elNote(M, e);
      if (nt < 3) continue;
      if (M.recs.some((r) => (r.el === e.c || (r.els || []).includes(e.c)) && ['cur', 'bascule'].includes(r.kind) && (isOpen(r) || stOf(r) === 'projet'))) continue;
      out.push({ key: e.c, a, code: a.code, el: e.c, n: e.n, p: e.p, m: e.m, nt, d: e.d, act: e.a, cost: e.k || 0, safety: nt === 4, proj: P ? (P.code || P.id) : null, owner: ownerOf(a), heavy: (e.k || 0) > HEAVY });
    }
  }
  const byAsset = {};
  for (const n of out) byAsset[n.code] = (byAsset[n.code] || 0) + n.cost;
  for (const n of out) n.big = !n.proj && byAsset[n.code] > PROJECT_LIMIT;
  return out.sort((x, y) => (y.safety - x.safety) || ((y.a.score || 0) - (x.a.score || 0)) || ((y.a.inaction || 0) - (x.a.inaction || 0)) || (x.cost - y.cost));
}

/**
 * Proposes a 12-month repair programme under constraints (criterion 3.B): yearly budget, crews and plant per month,
 * no earthworks in the rainy season (except imminent safety risk, flagged as emergency works). Manual placements
 * (locks: element → month or 'out') are kept.
 */
export function plan(list, P, locks = {}) {
  const start = P.start;
  const months = Array.from({ length: 12 }, (_, i) => addMonths(start, i));
  const crews = months.map(() => P.crews), plant = months.map(() => P.plant);
  let budget = P.budget;
  const items = [], out = [];
  const fits = (n, i, dur) => {
    for (let j = i; j < i + dur; j++) {
      if (j >= 12) return 'horizon';
      if (crews[j] < 1) return 'crews';
      if (needsPlant(n) && plant[j] < 1) return 'plant';
      if (earthwork(n) && !n.safety && RAIN.includes(monthNo(months[j]))) return 'rain';
    }
    return null;
  };
  const take = (n, i, dur) => { for (let j = i; j < Math.min(12, i + dur); j++) { crews[j] -= 1; if (needsPlant(n)) plant[j] -= 1; } budget -= n.cost; };
  for (const n of list) {
    if (n.proj || n.big) { out.push({ ...n, why: n.proj ? 'proj' : 'big' }); continue; }
    const dur = durOf(n.cost);
    const lock = locks[n.key];
    if (lock === 'out') { out.push({ ...n, why: 'manual' }); continue; }
    if (lock && months.includes(lock)) {
      const i = months.indexOf(lock);
      const over = fits(n, i, dur) || (budget < n.cost ? 'budget' : null);
      take(n, i, dur);
      items.push({ ...n, start: lock, dur, months: months.slice(i, i + dur), manual: true, over, urgent: n.safety && earthwork(n) && months.slice(i, i + dur).some((m) => RAIN.includes(monthNo(m))) });
      continue;
    }
    if (budget < n.cost) { out.push({ ...n, why: 'budget' }); continue; }
    let placed = false, lastWhy = 'crews';
    for (let i = 0; i < 12; i++) {
      const w = fits(n, i, dur);
      if (w) { lastWhy = w; continue; }
      take(n, i, dur);
      items.push({ ...n, start: months[i], dur, months: months.slice(i, i + dur), urgent: n.safety && earthwork(n) && months.slice(i, i + dur).some((m) => RAIN.includes(monthNo(m))) });
      placed = true; break;
    }
    if (!placed) out.push({ ...n, why: lastWhy });
  }
  const spent = items.reduce((x, n) => x + n.cost, 0);
  return { months, items, out, spent, left: P.budget - spent, crewsUse: months.map((_, j) => P.crews - crews[j]), plantUse: months.map((_, j) => P.plant - plant[j]) };
}

/* --- history of an asset (and optionally of one element) */
export function historyOf(M, code, { el = null, regVers = [], projects = [], steps = [], integ, newAssetProj = null }) {
  const ev = [];
  const fromProj = newAssetProj ? projects.find((p) => p.id === newAssetProj) : null;
  const start = fromProj ? `${fromProj.start}-01` : (integ || GO_LIVE);
  if (!el) {
    if (!fromProj) ev.push({ when: integ || GO_LIVE, kind: 'integ', t: L('Intégration de l’ouvrage dans le système — version 1 (état initial)', 'Asset integrated in the system — version 1 (initial condition)'), who: 'ONDRG' });
    for (const v of regVers) if (v.v > 1) ev.push({ when: v.when, kind: 'reg', t: L(`Fiche du registre — version ${v.v} : ${v.why}`, `Register record — version ${v.v}: ${v.why}`), who: v.who, v });
    for (const p of projects) {
      if (!(p.codes || []).includes(code) && p !== fromProj) continue;
      const pc = p.code || p.id;
      ev.push({ when: `${p.start}-01`, kind: 'proj', t: L(`Projet ${pc} — programmation (identification et faisabilité)`, `Project ${pc} — programming (identification and feasibility)`), who: '', pid: p.id });
      (p.steps || []).forEach((s, i) => { if (s.v && steps[i]) ev.push({ when: s.v.when, kind: 'proj', t: L(`Projet ${pc} — étape validée : ${steps[i].n.fr}`, `Project ${pc} — step validated: ${steps[i].n.en}`), who: s.v.by, pid: p.id }); });
      for (const h of p.hist || []) ev.push({ when: h.when, kind: 'proj', t: L(`Projet ${pc} — ${h.what}`, `Project ${pc} — ${h.what}`), who: h.who, pid: p.id });
    }
  }
  for (const r of M.recs) {
    if (r.asset !== code || (el && r.el !== el && !(r.els || []).includes(el))) continue;
    for (const v of r.vers) ev.push({ when: v.when, kind: r.kind, t: L(`${r.id} · ${r.title.fr} — ${STATUS[v.st].fr}${v.note ? ` (${v.note})` : ''}`, `${r.id} · ${r.title.en} — ${STATUS[v.st].en}${v.note ? ` (${v.note})` : ''}`), who: v.who, rid: r.id, v });
  }
  for (const [ec, vs] of Object.entries(M.elv)) {
    if (!ec.startsWith(`${code}-`) || (el && ec !== el)) continue;
    for (const v of vs) if (v.v > 1) ev.push({ when: v.when, kind: 'el', t: L(`Élément ${ec.slice(code.length + 1)} — version ${v.v} : note ${v.nt} (${v.src.fr})`, `Element ${ec.slice(code.length + 1)} — version ${v.v}: rating ${v.nt} (${v.src.en})`), who: v.who });
  }
  for (const s of M.sigs) {
    if (s.asset !== code || (el && s.el !== el)) continue;
    for (const v of s.vers) ev.push({ when: v.when, kind: 'sig', t: L(`Signalement ${s.id} — ${SIG_ST[v.st].fr}${v.note ? ` (${v.note})` : ''}`, `Report ${s.id} — ${SIG_ST[v.st].en}${v.note ? ` (${v.note})` : ''}`), who: v.who, sid: s.id });
  }
  ev.forEach((e, i) => { e.i = i; });
  return ev.filter((e) => e.when >= start.slice(0, 10)).sort((x, y) => (x.when < y.when ? 1 : x.when > y.when ? -1 : y.i - x.i));
}

/* --- user reports */
export const SIG_ST = {
  recu: L('Reçu', 'Received'), interp: L('Interprété par l’IA — en attente de contrôle', 'Interpreted by AI — awaiting review'),
  valide: L('Validé par un technicien — intégré', 'Validated by a technician — integrated'), rejete: L('Rejeté', 'Rejected'), visite: L('Visite demandée', 'Visit requested'),
};
export const SIG_C = { recu: '#8A9BB0', interp: '#E0A100', valide: '#2E7D32', rejete: '#A33A3A', visite: '#3B5FC0' };
export const LANGS = [
  ['fr', L('Français', 'French')], ['sus', L('Soussou', 'Susu')], ['fuf', L('Pular (peul)', 'Pular (Fula)')], ['man', L('Maninka (malinké)', 'Maninka')],
  ['kss', L('Kissi', 'Kissi')], ['tom', L('Toma (loma)', 'Toma (Loma)')], ['gkp', L('Kpèlè (guerzé)', 'Kpelle (Guerze)')],
];

/* --- deterministic seed: integration dates, past visits and works, reports, draft programmes */
export function seed({ assets, elsOf, now, who, today }) {
  const M = { ver: MAINT_VER, seq: 0, integ: {}, recs: [], elv: {}, sigs: [], prog: { tp: [], agri: [] }, params: null, locks: { tp: {}, agri: {} }, ai: 'rules' };
  const id = (y) => { M.seq += 1; return `INT-${y}-${String(M.seq).padStart(3, '0')}`; };
  const W = (role, moa) => who(role, moa);
  const go = new Date(`${GO_LIVE}T00:00:00`);
  assets.forEach((a, i) => {
    const d = new Date(go.getTime() + (a.code === 'OA-01' ? 0 : Math.round(hash(a.code) * 85)) * 86400000);
    M.integ[a.code] = dayOf(d);
  });
  const rec = (o) => { M.recs.push(o); return o; };
  const ver = (st, when, w, note = '', extra = {}) => ({ v: 0, st, when, who: w.name, org: w.org, role: w.role, note, ...extra });
  const finish = (r) => { r.vers.forEach((v, i) => { v.v = i + 1; }); return r; };
  for (const a of assets) {
    const own = ownerOf(a), els = elsOf(a.code), integ = M.integ[a.code];
    // routine visits: the one recorded in the register, and the previous one when it falls after integration
    const vDates = [a.inspection, addMonths(a.inspection, -12)].filter((x) => x && `${x}-15` > integ);
    for (const x of vDates.reverse()) {
      const y = x.slice(0, 4);
      finish(rec({ id: id(y), kind: 'visit', op: 'vc', asset: a.code, el: null, title: opOf('vc').n, cost: 0, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
        vers: [ver('prog', `${addMonths(x, -1)}-05`, W('ansr')), ver('real', `${x}-15`, W('ansr'), x === a.inspection ? L('note constatée', 'rating observed').fr + ` ${a.note}` : '')] }));
    }
    if (catOf(a) === 'oa') {
      const x = addMonths(integ, 1);
      finish(rec({ id: id(x.slice(0, 4)), kind: 'visit', op: 'idp', asset: a.code, el: null, title: opOf('idp').n, cost: 30e6, mod: null, owner: own, src: L('Intégration de l’ouvrage', 'Asset integration'),
        vers: [ver('prog', `${integ}`, W('ansr')), ver('real', `${x}-20`, W('ansr'), 'inspection initiale à l’intégration')] }));
    }
    if (a.note >= 3 && a.inspection && `${a.inspection}-15` > integ && hash(`${a.code}idp`) > 0.25) {
      finish(rec({ id: id(a.inspection.slice(0, 4)), kind: 'visit', op: 'idp', asset: a.code, el: null, title: opOf('idp').n, cost: (opOf('idp').cost || {})[catOf(a)] || 0, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
        vers: [ver('prog', `${addMonths(a.inspection, -1)}-10`, W('ansr')), ver('real', `${a.inspection}-16`, W('ansr'), `note ${a.note} établie`)] }));
    }
    // closer monitoring of Critical (monthly) and Poor assets, post-rainy-season visits, upkeep of equipment
    const extra = [];
    if (a.note === 4) extra.push('2026-10', '2026-11');
    if (a.note === 3 && hash(`${a.code}v`) > 0.4) extra.push(hash(`${a.code}w`) > 0.5 ? '2026-09' : '2026-07');
    for (const x of extra.filter((m) => !vDates.includes(m) && m > (a.inspection || ''))) {
      finish(rec({ id: id(x.slice(0, 4)), kind: 'visit', op: 'vc', asset: a.code, el: null, title: opOf('vc').n, cost: 0, mod: null, owner: own, src: L('Surveillance renforcée', 'Closer monitoring'),
        vers: [ver('prog', `${x}-02`, W('ansr')), ver('real', `${x}-14`, W('ansr'), 'surveillance renforcée')] }));
    }
    if ((a.flood || 0) >= 0.6) {
      for (const y of ['2025', '2026']) {
        if (y === '2026' && hash(`${a.code}post`) < 0.3) continue;
        finish(rec({ id: id(y), kind: 'visit', op: 'post', asset: a.code, el: null, title: opOf('post').n, cost: 0, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
          vers: [ver('prog', `${y}-11-03`, W('ansr')), ver('real', `${y}-11-19`, W('ansr'))] }));
      }
    }
    if (opOf('eqp').needs(a, els) && hash(`${a.code}eq`) > 0.2) {
      const w = W('sect', own);
      finish(rec({ id: id('2025'), kind: 'prev', op: 'eqp', asset: a.code, el: null, title: opOf('eqp').n, cost: 25e6, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
        vers: [ver('prog', '2025-07-07', w), ver('os', '2025-08-04', w), ver('cours', '2025-08-25', W('entreprise')), ver('real', '2025-09-12', W('entreprise')), ver('recep', '2025-09-19', W('ansr'))] }));
    }
    // cleaning before the rainy season: done in 2025 for most, in 2026 for some (the others are due)
    if (opOf('cur').needs(a, els)) {
      for (const y of ['2025', '2026']) {
        if (y === '2026' && hash(`${a.code}c`) < 0.3) continue;
        if (y === '2025' && hash(`${a.code}c25`) < 0.15) continue;
        const w = W('sect', own);
        finish(rec({ id: id(y), kind: 'prev', op: 'cur', asset: a.code, el: null, title: opOf('cur').n, cost: 15e6, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
          vers: [ver('prog', `${y}-02-10`, w), ver('os', `${y}-03-02`, w), ver('cours', `${y}-03-20`, W('entreprise')), ver('real', `${y}-04-18`, W('entreprise')), ver('recep', `${y}-04-25`, W('ansr'))] }));
      }
    }
    if (catOf(a) === 'rn' && hash(`${a.code}p`) > 0.3) {
      const w = W('sect', own);
      finish(rec({ id: id('2026'), kind: 'prev', op: 'pat', asset: a.code, el: null, title: opOf('pat').n, cost: 60e6, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
        vers: [ver('prog', '2026-01-12', w), ver('os', '2026-02-02', w), ver('cours', '2026-02-16', W('entreprise')), ver('real', '2026-03-13', W('entreprise')), ver('recep', '2026-03-20', W('ansr'))] }));
    }
    if (catOf(a) === 'pr' && hash(`${a.code}r`) > 0.25) {
      const w = W('sect', own);
      finish(rec({ id: id('2025'), kind: 'prev', op: 'rep', asset: a.code, el: null, title: opOf('rep').n, cost: 80e6, mod: null, owner: own, src: L('Programme préventif', 'Preventive programme'),
        vers: [ver('prog', '2025-10-06', w), ver('os', '2025-11-03', w), ver('cours', '2025-11-17', W('entreprise')), ver('real', '2025-12-12', W('entreprise')), ver('recep', '2025-12-19', W('ansr'))] }));
    }
    // element versions: version 1 = condition at integration (or at the first inspection)
    for (const e of els) M.elv[e.c] = [{ v: 1, when: integ, nt: e.nt, src: L('état à l’intégration', 'condition at integration'), who: 'ONDRG' }];
  }
  // past repairs, accepted: elements now in fair condition were poor at integration
  const fair = assets.flatMap((a) => elsOf(a.code).filter((e) => e.nt === 2 && ['equip', 'hydro', 'appui'].includes(e.p)).map((e) => ({ a, e }))).filter((x) => hash(x.e.c) > 0.55).slice(0, 6);
  fair.forEach(({ a, e }, i) => {
    const own = ownerOf(a), w = W('sect', own), y = i % 2 ? '2025' : '2026', mo = 2 + (i % 5);
    const cost = Math.max(20e6, Math.round((e.k || 50e6) * 0.6 / 1e6) * 1e6);
    const heavy = cost > HEAVY;
    const r = finish(rec({ id: id(y), kind: 'cur', op: null, asset: a.code, el: e.c, title: L(`Remise en état — ${e.n}`, `Repair — ${e.n}`), cost, mod: heavy ? 'ageroute' : null, owner: own, src: L('Programme curatif', 'Repair programme'),
      vers: [ver('prog', `${y}-0${mo}-05`, w, '', { month: `${y}-0${mo}` }), ver('os', `${y}-0${mo}-20`, heavy ? W('ageroute') : w), ver('cours', `${y}-0${mo + 1}-03`, W('entreprise')), ver('real', `${y}-0${mo + 2}-10`, W('entreprise'), 'travaux déclarés achevés'), ver('recep', `${y}-0${mo + 2}-18`, heavy ? W('controle') : W('ansr'), 'contrôle contradictoire conforme')] }));
    const v1 = M.elv[e.c][0];
    v1.nt = 3;
    M.elv[e.c].push({ v: 2, when: cur(r).when, nt: e.nt, src: L(`réception ${r.id}`, `acceptance ${r.id}`), who: cur(r).who });
  });
  // works in progress on poor elements (one light, one heavy under delegated ownership)
  const poor = assets.flatMap((a) => elsOf(a.code).filter((e) => e.nt === 3).map((e) => ({ a, e })));
  const light = poor.find((x) => (x.e.k || 0) <= 300e6 && catOf(x.a) === 'rn');
  const heavyEl = poor.find((x) => (x.e.k || 0) > HEAVY && catOf(x.a) !== 'pr' && x.a.code !== 'OA-01');
  if (light) {
    const own = ownerOf(light.a), w = W('sect', own);
    finish(rec({ id: id('2026'), kind: 'cur', op: null, asset: light.a.code, el: light.e.c, title: L(`Remise en état — ${light.e.n}`, `Repair — ${light.e.n}`), cost: light.e.k, mod: null, owner: own, src: L('Programme curatif', 'Repair programme'),
      vers: [ver('prog', '2026-09-15', w, '', { month: '2026-11' }), ver('os', '2026-11-04', w), ver('cours', '2026-11-18', W('entreprise'))] }));
  }
  if (heavyEl) {
    const own = ownerOf(heavyEl.a);
    finish(rec({ id: id('2026'), kind: 'cur', op: null, asset: heavyEl.a.code, el: heavyEl.e.c, title: L(`Remise en état — ${heavyEl.e.n}`, `Repair — ${heavyEl.e.n}`), cost: heavyEl.e.k, mod: 'ageroute', owner: own, src: L('Programme curatif', 'Repair programme'),
      vers: [ver('prog', '2026-10-01', W('sect', own), '', { month: '2027-01' }), ver('os', '2026-11-25', W('ageroute'), 'marché attribué')] }));
  }
  M.today = today;
  return M;
}
