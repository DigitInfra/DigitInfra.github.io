// GIN²CO — projects under the « Cadre intégré des investissements publics en Guinée » (GIP set, demonstration):
// 10-step cycle in 4 phases, PIP gate with the BTAP and ACGP opinions and the DGIP decision, ISO 19650 deliverable circuit,
// project sheet (annex 3), ACGP suspension, hand-over to maintenance with the register update. Data are fictitious.
import { createSpace, SPACE_TABS } from './projspace.js';
import { kpis, donut, hbars } from './charts.js';
import { userStrip } from './assets.js';
import { STEPS, PHASES, plan, worksChecks, CST, L, pcode } from './projects.js';
import { MEMBERS, ACTOR } from './store.js';
import { createPPT } from './ppt.js';
import { createCCIP } from './ccip.js';
import { inHdm } from './hdm.js';

export const MIN = { tp: 'MTP', agri: 'MAG' };
export const ALIGN = {
  rabat: L('Simandou 2040 — rabattement vers le corridor (indicatif, fictif)', 'Simandou 2040 — feeder to the corridor (indicative, fictitious)'),
  desenc: L('Simandou 2040 — désenclavement des bassins de production (indicatif, fictif)', 'Simandou 2040 — opening up production basins (indicative, fictitious)'),
  autre: L('Autre priorité sectorielle', 'Other sector priority'),
};
const DST = { s0: '#8A9BB0', s1: '#3B5FC0', ver: '#0E9AA5', a1: '#2E9E6B', arch: '#6B7280' };
const AV_C = { conf: '#2E9E6B', res: '#E0A100', nc: '#D64545', fav: '#2E9E6B', def: '#D64545', ins: '#2E9E6B', ajourn: '#E0A100', rejet: '#D64545' };
export const GIP_VER = 5; // bump to reseed the stored projects (asset edits are kept)
const idx = (k) => STEPS.findIndex((x) => x.k === k);
// delegated project ownership (AGEROUTE for road projects): it takes the sector ministry's place for procurement, works and
// provisional acceptance; the ministry keeps identification, formulation, final acceptance and maintenance
export const need = (p, i, r) => (r === 'sect' && p && p.mod && STEPS[i].ph === 3 && STEPS[i].k !== 'rd' ? p.mod : r);
const SEED_DAY = '2026-11-30';

const S = {
  fr: {
    views: { ppt: 'Programme triennal (PPT)', list: 'Projets', ccip: 'CCIP — indicateurs et conflits' },
    intro: 'Cycle d’un projet d’investissement public selon le cadre intégré : identification, formulation, porte PIP, mise en œuvre et entretien. Une étape n’est validée que si ses livrables sont acceptés (A1), ses points de contrôle conformes ou en réserve planifiée, et par l’acteur qui en a la charge.',
    fict: 'Données fictives de démonstration ; avis, montants et dates sont inventés.',
    kProj: 'Projets suivis', kPip: 'Inscrits au PIP', kPend: 'Avis et décisions en attente', kSusp: 'Projets suspendus', kNc: 'Non-conformités et réserves ouvertes', kAmount: 'Montant inscrit au PIP',
    byPh: 'Projets par phase', progress: 'Avancement (étapes validées)', closedL: 'Clôturés (entretien)',
    step: 'Étape', deliv: 'Livrables et circuit de vérification', checks: 'Points de contrôle', status: 'Statut', note: 'Observation', ctrlBy: 'Contrôlé par',
    dCols: ['Livrable', 'Produit par', 'Vérifié par', 'Accepté par', 'Statut', 'Dernier avis', 'Action'],
    dst: { s0: 'S0 — en cours', s1: 'S1 — soumis pour vérification', ver: 'Vérifié — à accepter', a1: 'A1 — accepté et publié', arch: 'Archivé' },
    av: { conf: 'Conforme', res: 'Avec réserves', nc: 'Non conforme' },
    submit: 'Soumettre pour vérification', give: 'Rendre l’avis', accept: 'Accepter et publier (A1)', motif: 'Motif', motifReq: 'Un motif est demandé pour un avis avec réserves ou non conforme.',
    waitFor: (a) => `Attendu : ${a}`, frozen: 'Gelé (projet suspendu)',
    st: { todo: 'À contrôler', ok: 'Conforme', res: 'Réserve planifiée', nc: 'Non conforme' },
    validate: 'Valider l’étape', validateIdent: 'Valider la pertinence (DGIP)', validated: (who, when) => `Étape validée par ${who} le ${when}`, blockers: 'Pour valider : ',
    bD: (n) => `${n} livrable(s) non accepté(s)`, bC: (n) => `${n} point(s) de contrôle à contrôler ou non conforme(s)`, bS: 'projet suspendu par l’ACGP', bG: 'avis BTAP, avis ACGP et décision DGIP requis',
    noRight: (a) => `Cette étape est validée par : ${a}.`, current: 'en cours', done: 'validée', future: 'à venir',
    gateH: 'Porte PIP : inscription au programme d’investissements publics', gateIntro: 'Le BTAP rend un avis sur la maturité, l’ACGP un avis de conformité (bloquant). La DGIP décide l’inscription au PIP une fois les deux avis rendus et favorables. Un avis défavorable, une non-conformité ou un ajournement renvoie le projet en formulation.',
    avisBTAP: 'Avis du BTAP', avisACGP: 'Avis de l’ACGP (bloquant)', decDGIP: 'Décision de la DGIP',
    gv: { fav: 'Favorable', res: 'Favorable avec réserves', def: 'Défavorable', conf: 'Conforme', nc: 'Non conforme', ins: 'Inscrit au PIP', ajourn: 'Ajourné', rejet: 'Rejeté' },
    pending: 'En attente', record: 'Enregistrer', dgipWait: 'La décision est possible lorsque l’avis BTAP est favorable et l’avis ACGP conforme.',
    backForm: 'Projet renvoyé en formulation (étape APD et fiche projet) ; la fiche projet repart en révision.',
    suspH: 'Suspension (ACGP)', suspended: (w, d, m) => `Projet suspendu par ${w} le ${d} : ${m}`, doSusp: 'Suspendre le projet', lift: 'Lever la suspension', suspMot: 'Motif de la suspension',
    worksPct: 'Avancement physique des travaux', amount: 'Montant', assetsL: 'Ouvrages', neufL: 'Ouvrage projeté',
    entBtn: 'Passer en entretien', entIntro: 'Le passage en entretien verse la maquette « tel que construit » au registre, met à jour la note d’état et la date d’inspection (score et priorité recalculés), met en service un ouvrage neuf, relie la fiche de l’ouvrage au code du projet et clôt le projet.',
    entDone: (d, cs) => `Projet clôturé le ${d} ; ouvrage(s) en service au registre : ${cs}.`, rpNote: 'La remise à « Bon » de la note d’état se fait au passage en entretien, après la réception définitive.',
    rejected: (w, d, m) => `Projet rejeté par ${w} le ${d} : ${m}`,
    histH: 'Historique du projet', noHist: 'Aucun événement.', open: 'Ouvrir', ideaBtn: '+ Proposer une idée de projet',
    tabs: { fiche: 'Fiche projet', quality: 'Étapes, livrables et avis' },
    logValid: (st) => `Étape « ${st} » validée`, logCheck: (c, s1) => `Contrôle « ${c} » : ${s1}`, logPct: (p) => `Avancement des travaux porté à ${p} %`,
    logSub: (d, r) => `Livrable « ${d} » ${r} soumis pour vérification`, logAv: (d, a, v, m) => `Avis ${a} sur « ${d} » : ${v}${m ? ` (${m})` : ''}`, logAcc: (d) => `Livrable « ${d} » accepté et publié (A1, C01)`,
    logGate: (a, v, m) => `${a} : ${v}${m ? ` — ${m}` : ''}`, logSusp: (m) => `Projet suspendu par l’ACGP : ${m}`, logLift: 'Suspension levée par l’ACGP', logEnt: 'Passage en entretien : registre du patrimoine mis à jour, projet clôturé',
    entEdit: (c) => `Passage en entretien (${c}) : maquette « tel que construit » versée, état remis à Bon`,
    ministry: 'Ministère', owner: 'Maître d’ouvrage',
  },
  en: {
    views: { ppt: 'Three-year programme (PPT)', list: 'Projects', ccip: 'CCIP — indicators and disputes' },
    intro: 'Cycle of a public investment project under the integrated framework: identification, formulation, PIP gate, implementation and maintenance. A step is validated only when its deliverables are accepted (A1), its checkpoints compliant or with a scheduled snag, and by the actor in charge.',
    fict: 'Fictitious demonstration data; opinions, amounts and dates are made up.',
    kProj: 'Projects monitored', kPip: 'In the PIP', kPend: 'Pending opinions and decisions', kSusp: 'Suspended projects', kNc: 'Open non-conformities and snags', kAmount: 'Amount entered in the PIP',
    byPh: 'Projects by phase', progress: 'Progress (steps validated)', closedL: 'Closed (maintenance)',
    step: 'Step', deliv: 'Deliverables and checking circuit', checks: 'Checkpoints', status: 'Status', note: 'Note', ctrlBy: 'Checked by',
    dCols: ['Deliverable', 'Produced by', 'Checked by', 'Accepted by', 'Status', 'Last opinion', 'Action'],
    dst: { s0: 'S0 — work in progress', s1: 'S1 — submitted for checking', ver: 'Checked — to accept', a1: 'A1 — accepted and published', arch: 'Archived' },
    av: { conf: 'Compliant', res: 'With reservations', nc: 'Non-compliant' },
    submit: 'Submit for checking', give: 'Give opinion', accept: 'Accept and publish (A1)', motif: 'Reason', motifReq: 'A reason is required for an opinion with reservations or non-compliant.',
    waitFor: (a) => `Expected: ${a}`, frozen: 'Frozen (project suspended)',
    st: { todo: 'To check', ok: 'Compliant', res: 'Scheduled snag', nc: 'Non-compliant' },
    validate: 'Validate the step', validateIdent: 'Validate relevance (DGIP)', validated: (who, when) => `Step validated by ${who} on ${when}`, blockers: 'To validate: ',
    bD: (n) => `${n} deliverable(s) not accepted`, bC: (n) => `${n} checkpoint(s) to check or non-compliant`, bS: 'project suspended by ACGP', bG: 'BTAP opinion, ACGP opinion and DGIP decision required',
    noRight: (a) => `This step is validated by: ${a}.`, current: 'in progress', done: 'validated', future: 'upcoming',
    gateH: 'PIP gate: entry into the public investment programme', gateIntro: 'BTAP gives an opinion on maturity, ACGP a compliance opinion (blocking). DGIP decides the PIP entry once both opinions are given and positive. An unfavourable opinion, a non-compliance or a deferral sends the project back to formulation.',
    avisBTAP: 'BTAP opinion', avisACGP: 'ACGP opinion (blocking)', decDGIP: 'DGIP decision',
    gv: { fav: 'Favourable', res: 'Favourable with reservations', def: 'Unfavourable', conf: 'Compliant', nc: 'Non-compliant', ins: 'Entered in the PIP', ajourn: 'Deferred', rejet: 'Rejected' },
    pending: 'Pending', record: 'Record', dgipWait: 'The decision is possible once the BTAP opinion is favourable and the ACGP opinion compliant.',
    backForm: 'Project sent back to formulation (detailed design and project sheet step); the project sheet goes back into revision.',
    suspH: 'Suspension (ACGP)', suspended: (w, d, m) => `Project suspended by ${w} on ${d}: ${m}`, doSusp: 'Suspend the project', lift: 'Lift the suspension', suspMot: 'Reason for suspension',
    worksPct: 'Physical progress of works', amount: 'Amount', assetsL: 'Assets', neufL: 'Planned asset',
    entBtn: 'Hand over to maintenance', entIntro: 'Handing over to maintenance loads the as-built model into the register, updates the condition rating and inspection date (score and priority recalculated), puts a new asset into service, links the asset record to the project code and closes the project.',
    entDone: (d, cs) => `Project closed on ${d}; asset(s) in service in the register: ${cs}.`, rpNote: 'The condition rating is reset to “Good” at the hand-over to maintenance, after final acceptance.',
    rejected: (w, d, m) => `Project rejected by ${w} on ${d}: ${m}`,
    histH: 'Project history', noHist: 'No event.', open: 'Open', ideaBtn: '+ Propose a project idea',
    tabs: { fiche: 'Project sheet', quality: 'Steps, deliverables and opinions' },
    logValid: (st) => `Step “${st}” validated`, logCheck: (c, s1) => `Check “${c}”: ${s1}`, logPct: (p) => `Works progress set to ${p}%`,
    logSub: (d, r) => `Deliverable “${d}” ${r} submitted for checking`, logAv: (d, a, v, m) => `${a} opinion on “${d}”: ${v}${m ? ` (${m})` : ''}`, logAcc: (d) => `Deliverable “${d}” accepted and published (A1, C01)`,
    logGate: (a, v, m) => `${a}: ${v}${m ? ` — ${m}` : ''}`, logSusp: (m) => `Project suspended by ACGP: ${m}`, logLift: 'Suspension lifted by ACGP', logEnt: 'Hand-over to maintenance: asset register updated, project closed',
    entEdit: (c) => `Hand-over to maintenance (${c}): as-built model loaded, condition reset to Good`,
    ministry: 'Ministry', owner: 'Project owner',
  },
};

/* --- seed: 6 projects (the 7th code, MAG-26-002, is an idea in the PPT) */
const NAME = { ageroute: 'Mariam Soumah', ansr: 'Alseny Camara', sect: { tp: 'Fatoumata Camara', agri: 'Mamadou Sylla' }, btap: 'Aminata Touré', acgp: 'Jean Haba', dgip: 'Oumar Bangoura', ccip: 'Secrétariat du CCIP (fictif)', controle: 'Bureau de contrôle (fictif)', entreprise: 'Entreprise de travaux (fictive)', bet: 'Bureau d’études (fictif)' };
export const whoOf = (role, moa = 'tp') => (role === 'sect' ? NAME.sect[moa] : NAME[role] || role);
const blankDeliv = (def) => def.deliv.map(() => ({ st: 's0', idx: 1, vi: 0, av: [], acc: null }));
export function blankSteps(types) {
  return STEPS.map((st) => ({ d: blankDeliv(st), c: (st.checks || worksChecks(types)).map(() => ({ s: 'todo', note: '' })), v: null }));
}
const accepted = (def, i, moa, when, mod) => def.deliv.map((d) => ({ st: 'a1', idx: 1, vi: d.ver.length, av: d.ver.map((r) => ({ role: r, v: 'conf', by: whoOf(r, moa), when, motif: '' })), acc: { by: whoOf(need({ mod }, i, d.acc), moa), when } }));

function seed(assets) {
  const byCode = Object.fromEntries(assets.map((a) => [a.code, a]));
  const cost = (codes) => codes.reduce((x, c) => x + ((byCode[c] || {}).cout || 0), 0);
  const mk = (o) => {
    const types = o.codes.map((c) => (byCode[c] || {}).type).filter(Boolean).concat(o.neuf ? [o.neuf.type] : []);
    const steps = blankSteps(types);
    const dates = plan(o.start);
    for (let i = 0; i < o.upto; i++) {
      const when = `${dates[i + 1]}-15` <= SEED_DAY ? `${dates[i + 1]}-15` : `2026-11-${String(2 + i).padStart(2, '0')}`; // seeded validations never in the future
      steps[i].d = accepted(STEPS[i], i, o.moa, when, o.mod);
      steps[i].c = steps[i].c.map(() => ({ s: 'ok', note: '' }));
      steps[i].v = { by: whoOf(need({ mod: o.mod }, i, STEPS[i].val), o.moa), when };
    }
    const pipI = idx('pip');
    const avis = {};
    if (o.upto > pipI) {
      const w = `${dates[pipI + 1]}-10` <= SEED_DAY ? `${dates[pipI + 1]}-10` : '2026-11-20';
      Object.assign(avis, { btap: { v: 'fav', by: NAME.btap, when: w, motif: '' }, acgp: { v: 'conf', by: NAME.acgp, when: w, motif: '' }, dgip: { v: 'ins', by: NAME.dgip, when: w, motif: '' } });
    }
    const p = { id: o.id, mod: o.mod || null, code: o.code, name: o.name, codes: o.codes, moa: o.moa, start: o.start, step: o.upto, pct: 0, steps, hist: [], grand: !!o.grand, team: o.team || ['m13'],
      align: o.align || 'autre', alignOk: o.upto > idx('faisa'), neuf: o.neuf || null, avis, avisHist: [], susp: null, closed: null, rejected: null,
      fin: { src: o.ptf ? 'ptf' : 'bnd', ptf: o.ptf || null, annee: o.upto > pipI ? Number((avis.dgip ? avis.dgip.when : dates[pipI + 1]).slice(0, 4)) : null, inscrit: 0, engage: 0, decaisse: 0, ...(o.fin || {}) },
      fiche: { obj: o.obj || '', compl: o.compl || '', risk: o.risk || '', cout: o.cout || 0 }, anneeCible: o.anneeCible || null, hdm: o.hdm || null };
    if (p.fin.annee && !p.fin.inscrit) p.fin.inscrit = cost(o.codes) || p.fiche.cout;
    if (o.partial) o.partial(p, steps[o.upto]);
    return p;
  };
  const ti = idx('travaux'), pi = idx('pip');
  return [
    mk({ id: 'P1', mod: 'ageroute', code: 'MTP-25-001', name: L('Réhabilitation du pont OA-01', 'Rehabilitation of bridge OA-01'), codes: ['OA-01'], moa: 'tp', start: '2025-01', upto: ti, grand: true, team: ['m13', 'm6', 'm7'], align: 'autre', ptf: 'BAD',
      fin: { engage: 11800000000, decaisse: 7100000000 }, obj: 'Rétablir la circulation des poids lourds sur le franchissement et supprimer les limitations de charge.', risk: 'Travaux en site estuarien : accès aux appuis selon la marée.',
      partial: (p, s) => {
        p.pct = 60;
        s.d = [
          { st: 'a1', idx: 1, vi: 2, av: [{ role: 'controle', v: 'conf', by: NAME.controle, when: '2026-05-20', motif: '' }, { role: 'acgp', v: 'conf', by: NAME.acgp, when: '2026-05-28', motif: '' }], acc: { by: NAME.ageroute, when: '2026-06-02' } },
          { st: 's1', idx: 3, vi: 0, av: [], acc: null },
          { st: 'ver', idx: 1, vi: 2, av: [{ role: 'controle', v: 'conf', by: NAME.controle, when: '2026-10-02', motif: '' }, { role: 'acgp', v: 'res', by: NAME.acgp, when: '2026-10-09', motif: 'Essais à 90 jours à joindre' }], acc: null },
          { st: 's0', idx: 2, vi: 0, av: [{ role: 'controle', v: 'nc', by: NAME.controle, when: '2026-11-03', motif: 'Quantités de la situation n° 4 supérieures au métré contradictoire' }], acc: null },
        ];
        s.c = s.c.map((c, i) => ({ s: ['ok', 'ok', 'res', 'todo'][i] || 'todo', note: i === 2 ? 'Réserve ACGP : appareils d’appui posés avec un défaut de calage côté aval ; reprise planifiée avant le 15/12.' : '' }));
      } }),
    mk({ id: 'P3', mod: 'ageroute', hdm: { van: 6100000000, trie: 17.2, scen: 'Renforcement en béton bitumineux, comparé à l’entretien courant seul', when: '2025-08-20', by: NAME.btap }, code: 'MTP-25-002', name: L('Renforcement de la section RN-03', 'Strengthening of road section RN-03'), codes: ['RN-03'], moa: 'tp', start: '2025-01', upto: idx('dao'), grand: true, team: ['m13'], align: 'autre', ptf: 'Banque mondiale',
      fin: { engage: 900000000, decaisse: 800000000 }, obj: 'Remettre la chaussée à niveau sur la section la plus dégradée de l’axe.',
      partial: (p, s) => { s.d[0] = { st: 's1', idx: 1, vi: 0, av: [], acc: null }; s.c[1] = { s: 'todo', note: 'Contrôle ACGP de la procédure avant l’avis de non-objection du partenaire.' }; } }),
    mk({ id: 'P2', code: 'MTP-26-001', name: L('Remplacement des buses OA-02 et OA-04', 'Replacing culverts OA-02 and OA-04'), codes: ['OA-02', 'OA-04'], moa: 'tp', start: '2026-01', upto: idx('apd'), team: ['m13', 'm7'], align: 'autre',
      obj: 'Remplacer les buses métalliques corrodées par des dalots pour supprimer les coupures en saison des pluies.',
      partial: (p, s) => {
        s.d = [
          { st: 'a1', idx: 1, vi: 1, av: [{ role: 'acgp', v: 'conf', by: NAME.acgp, when: '2026-10-28', motif: '' }], acc: { by: NAME.sect.tp, when: '2026-11-02' } },
          { st: 's1', idx: 1, vi: 0, av: [], acc: null },
          { st: 's0', idx: 1, vi: 0, av: [], acc: null }, { st: 's0', idx: 1, vi: 0, av: [], acc: null }, { st: 's0', idx: 1, vi: 0, av: [], acc: null },
        ];
        s.c = s.c.map((c, i) => ({ s: i === 1 ? 'nc' : i === 0 ? 'ok' : 'todo', note: i === 1 ? 'Propriétés d’état et de coût absentes sur 6 éléments de la maquette.' : '' }));
      } }),
    mk({ id: 'P5', mod: 'ageroute', hdm: { van: 21400000000, trie: 24.8, scen: 'Rechargement et reprise de l’assainissement, comparé au statu quo', when: '2026-11-12', by: NAME.btap }, code: 'MTP-26-002', name: L('Remise à niveau de l’axe RN-05 / RN-07', 'Upgrading of the RN-05 / RN-07 axis'), codes: ['RN-05', 'RN-07'], moa: 'tp', start: '2026-01', upto: pi, grand: true, team: ['m13'], align: 'rabat', ptf: 'BID',
      obj: 'Remettre à niveau l’axe de rabattement des flux vers le corridor ; supprimer les coupures de la section en remblai sur zone basse.', risk: 'Section en remblai sur vases : tassements ; emprises à libérer.',
      partial: (p) => { p.avis = { btap: { v: 'fav', by: NAME.btap, when: '2026-11-18', motif: 'Maturité suffisante ; étude de faisabilité et APD complets.' }, acgp: { v: 'conf', by: NAME.acgp, when: '2026-11-25', motif: 'Études et estimation contrôlées.' } }; } }),
    mk({ id: 'P4', code: 'MAG-26-001', name: L('Aménagement de la piste PR-07', 'Upgrading of rural track PR-07'), codes: ['PR-07'], moa: 'agri', start: '2026-07', upto: idx('faisa'), team: ['m13'], align: 'desenc',
      obj: 'Rendre la piste praticable toute l’année pour l’évacuation des récoltes.', partial: (p, s) => { s.d[0] = { st: 's1', idx: 1, vi: 0, av: [], acc: null }; } }),
    mk({ id: 'P6', code: 'MTP-26-003', name: L('Nouveau pont de franchissement sur la piste PR-03', 'New crossing bridge on track PR-03'), codes: [], moa: 'tp', start: '2026-08', upto: idx('faisa'), team: ['m13'], align: 'desenc',
      neuf: { lat: 9.62224, lon: -13.46409, type: 'Pont à poutres en béton armé', famille: 'Ouvrages d’art' }, cout: 6500000000,
      obj: 'Créer un franchissement permanent à la place du gué emprunté par la piste PR-03.', risk: 'Hypothèses à confirmer par les levés et la reconnaissance géotechnique.' }),
  ];
}

export function createProjectBoard(el, ctx) {
  const { lang, esc, money, store, tv } = ctx;
  const s = (k) => S[lang()][k];
  const nm = (o) => (o ? o[lang()] : '');
  const act = (r) => nm(ACTOR[r]) || r;
  const acts = (rs) => rs.map(act).join(lang() === 'en' ? ' then ' : ' puis ');
  const myRole = () => store.me().role;
  let sel = null, viewStep = null, tab = 'summary', view = null;
  const defView = () => ({ ccip: 'ccip', gouv: 'ccip', bet: 'list', entreprise: 'list', controle: 'list', ptf: 'list' }[myRole()] || 'ppt');
  const views = () => ['ppt', 'list', 'ccip'].filter((v) => (v === 'ppt' ? !['bet', 'entreprise', 'controle', 'ptf'].includes(myRole()) : v === 'ccip' ? !['bet', 'entreprise', 'controle', 'ptf'].includes(myRole()) : true));

  const projects = () => {
    const st = store.state;
    if (!st.projects || st.gipVer !== GIP_VER) { st.projects = seed(ctx.allAssets ? ctx.allAssets() : ctx.assets()); st.gipVer = GIP_VER; st.ideas = null; st.conflicts = null; st.reports = null; st.protocols = null; st.codeSeq = null; }
    return st.projects;
  };
  const vis = () => projects().filter((p) => (ctx.seeProject ? ctx.seeProject(p) : true));
  const find = (id) => projects().find((x) => x.id === id || x.code === id);
  const assetOf = (c) => ctx.assets().find((a) => a.code === c);
  const amountOf = (p) => p.codes.reduce((acc, c) => acc + ((assetOf(c) || {}).cout || 0), 0) || (p.fiche && p.fiche.cout) || 0;
  const typesOf = (p) => p.codes.map((c) => (assetOf(c) || {}).type).filter(Boolean).concat(p.neuf ? [p.neuf.type] : []);
  const checksOf = (p, i) => STEPS[i].checks || worksChecks(typesOf(p));
  const openIssues = (p) => p.steps.reduce((acc, st) => acc + st.c.filter((c) => c.s === 'nc' || c.s === 'res').length, 0);
  const validatedCount = (p) => p.steps.filter((x) => x.v).length;
  const closed = (p) => !!(p.closed || p.rejected);
  const hdmScope = (p) => { const A_ = p.codes.map(assetOf).filter(Boolean); return { inn: A_.filter(inHdm), out: A_.filter((a) => !inHdm(a)), neufOut: !!(p.neuf && p.neuf.famille === 'Ouvrages d’art') }; };
  const canHdm = (p) => !closed(p) && (store.can('avisBTAP') || store.can('manageProject'));
  const hdmLine = (p) => { const L_ = lang() === 'en', h = p.hdm; if (!h) return '';
    return `${L_ ? 'NPV' : 'VAN'} <b class="mono">${esc(money(h.van))}</b> · ${L_ ? 'EIRR' : 'TRIE'} <b class="mono">${esc(h.trie.toLocaleString(L_ ? 'en-GB' : 'fr-FR'))} %</b> · ${esc(h.scen)} <small class="bv-muted">(${esc(h.by)}, <span class="mono">${esc(h.when)}</span>)</small>`; };
  const phaseOf = (p) => (p.closed ? 4 : STEPS[Math.min(p.step, STEPS.length - 1)].ph);
  const inPIP = (p) => !!(p.avis && p.avis.dgip && p.avis.dgip.v === 'ins');
  const rev = (d) => (d.st === 'a1' || d.st === 'arch' ? 'C01' : `P${String(d.idx).padStart(2, '0')}`);
  const editable = (p, i) => !closed(p) && !p.steps[i].v && i === p.step;
  const blockers = (p, i) => {
    const st = p.steps[i], def = STEPS[i], out = [];
    if (def.gate) { if (!inPIP(p)) out.push(s('bG')); return out; }
    const nd = st.d.filter((d) => d.st !== 'a1').length; if (nd) out.push(s('bD')(nd));
    const oc = st.c.filter((c) => c.s === 'todo' || c.s === 'nc').length; if (oc) out.push(s('bC')(oc));
    if (p.susp) out.push(s('bS'));
    return out;
  };
  const space = createSpace(ctx, { STEPS, plan, blockers, openIssues, validatedCount, amountOf });
  const hist = (p, what) => { p.hist.push({ when: store.stamp(), who: store.me().name, what }); store.activity(p.id, what, 'project'); };
  const commit = () => store.commit('projects');
  const today = () => new Date().toISOString().slice(0, 10);

  /* --- shared API for the PPT and CCIP views */
  const api = { S, s, nm, act, projects, vis, find, amountOf, inPIP, phaseOf, closed, hist, commit, money, esc, tv, lang, store, today, assetOf, whoOf, MIN, ALIGN,
    open: (id) => { sel = id; viewStep = null; tab = 'summary'; render(); el.scrollIntoView?.({ block: 'start' }); },
    newProject: (o) => {
      const p = { id: `P${projects().length + 1}${Date.now() % 1000}`, code: o.code, name: o.name, codes: o.codes, moa: o.moa, start: today().slice(0, 7), step: 0, pct: 0, steps: blankSteps(o.codes.map((c) => (assetOf(c) || {}).type).filter(Boolean).concat(o.neuf ? [o.neuf.type] : [])),
        hist: [], grand: false, team: ['m13'], align: o.align || 'autre', alignOk: false, neuf: o.neuf || null, avis: {}, avisHist: [], susp: null, closed: null, rejected: null,
        fin: { src: 'bnd', ptf: null, annee: null, inscrit: 0, engage: 0, decaisse: 0 }, fiche: { obj: '', compl: '', risk: '', cout: o.cout || 0 }, anneeCible: o.annee, hdm: null };
      projects().push(p); return p;
    },
    render: () => render(), openReports: ctx.openReports,
  };
  const ppt = createPPT(ctx, api);
  let lastUser = null;
  const ccip = createCCIP(ctx, api);

  function stepper(p, interactive) {
    const dates = plan(p.start);
    const cols = STEPS.length;
    const phases = [1, 2, 3, 4].map((ph) => ({ ph, n: STEPS.filter((x) => x.ph === ph).length }));
    return `<div class="gp-ph" style="grid-template-columns:${phases.map((x) => `${x.n}fr`).join(' ')}">${phases.map((x) => `<span class="${phaseOf(p) === x.ph && !closed(p) ? 'is-cur' : ''}">${esc(nm(PHASES[x.ph]))}</span>`).join('')}</div>
      <ol class="pj-steps gp-steps" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${STEPS.map((st, i) => {
      const cls = p.steps[i].v ? 'is-done' : i === p.step && !closed(p) ? 'is-cur' : '';
      const lab = p.steps[i].v ? s('done') : i === p.step ? s('current') : s('future');
      const inner = `<span class="pj-dot${st.gate ? ' gp-gate' : ''}">${p.steps[i].v ? '✓' : i + 1}</span><span class="pj-sl">${esc(nm(st.n))}</span><span class="pj-sd mono">${dates[i]}</span>`;
      return `<li class="${cls}${interactive && viewStep === i ? ' is-view' : ''}" title="${esc(`${nm(st.n)} — ${lab}`)}">${interactive ? `<button type="button" data-step="${i}" aria-label="${esc(`${nm(st.n)} — ${lab}`)}">${inner}</button>` : inner}</li>`;
    }).join('')}</ol>`;
  }

  function portfolio() {
    const P = vis();
    const byPh = [1, 2, 3].map((ph) => P.filter((p) => !closed(p) && phaseOf(p) === ph).length);
    const nClosed = P.filter((p) => p.closed).length;
    const pend = P.reduce((acc, p) => acc + (STEPS[p.step] && STEPS[p.step].gate && !closed(p) ? 3 - Object.keys(p.avis || {}).length : 0) + p.steps.reduce((a, x) => a + x.d.filter((d) => d.st === 's1' || d.st === 'ver').length, 0), 0);
    const col = ['#A9BFE6', '#6286CC', '#2D4A99'];
    return kpis([
      { v: String(P.length), l: s('kProj') },
      { v: String(P.filter(inPIP).length), l: s('kPip') },
      { v: money(P.filter(inPIP).reduce((a, p) => a + (p.fin.inscrit || 0), 0)), l: s('kAmount') },
      { v: String(pend), l: s('kPend'), tone: pend ? 'warn' : 'ok' },
      { v: String(P.filter((p) => p.susp).length), l: s('kSusp'), tone: P.some((p) => p.susp) ? 'alert' : '' },
      { v: String(P.reduce((acc, p) => acc + openIssues(p), 0)), l: s('kNc'), tone: 'warn' },
    ]) + `<div class="pf-grid">
      ${donut(s('byPh'), [1, 2, 3].map((ph, i) => ({ label: nm(PHASES[ph]), value: byPh[i], color: col[i], display: String(byPh[i]) })).concat(nClosed ? [{ label: s('closedL'), value: nClosed, color: '#2E9E6B', display: String(nClosed) }] : []),
        { center: String(P.length), centerSub: lang() === 'en' ? 'projects' : 'projets', pctFmt: ctx.pct })}
      ${hbars(s('progress'), P.map((p) => ({ label: pcode(p), sub: '', value: validatedCount(p), color: '#3B5FC0', display: `${validatedCount(p)} / ${STEPS.length}` })))}
    </div>`;
  }

  const badges = (p) => `${p.susp ? `<span class="gp-tag gp-susp">${esc(lang() === 'en' ? 'Suspended' : 'Suspendu')}</span>` : ''}${p.closed ? `<span class="gp-tag gp-ok">${esc(lang() === 'en' ? 'In maintenance' : 'En entretien')}</span>` : ''}${p.rejected ? `<span class="gp-tag gp-susp">${esc(s('gv').rejet)}</span>` : ''}${inPIP(p) ? `<span class="gp-tag">PIP ${p.fin.annee || ''}</span>` : ''}`;
  function list() {
    return `<div class="pj-list">${vis().map((p) => `<article class="pj-card${sel === p.id ? ' is-sel' : ''}">
      <header><b class="mono gp-code" title="${esc(nm(p.name))}">${esc(pcode(p))}</b> <span class="gp-sub">${esc(MIN[p.moa] || '')} · ${esc(nm(PHASES[phaseOf(p)]))}${closed(p) ? '' : ` — ${esc(nm(STEPS[p.step].n))}`}</span>${badges(p)}<button type="button" class="sg-link" data-open="${p.id}">${esc(s('open'))}</button></header>
      ${stepper(p, false)}
      <p class="pj-meta">${p.codes.length ? `${esc(s('assetsL'))} : ${p.codes.map((c) => `<button type="button" class="sg-link mono" data-go="${esc(c)}">${esc(c)}</button>`).join(' ')}` : `${esc(s('neufL'))} : ${esc(tv(p.neuf.type))}`} · ${esc(s('amount'))} : <span class="mono">${esc(money(amountOf(p)))}</span>${openIssues(p) ? ` · <span class="pj-warn">${openIssues(p)} ${esc(s('st').nc.toLowerCase())} / ${esc(lang() === 'en' ? 'snag' : 'réserve')}</span>` : ''}</p>
    </article>`).join('')}</div>`;
  }

  /* --- deliverables circuit */
  function delivRow(p, i, j) {
    const def0 = STEPS[i].deliv[j], d = p.steps[i].d[j], role = myRole();
    const def = { ...def0, prod: def0.prod.map((r) => need(p, i, r)), acc: need(p, i, def0.acc) };
    const ed = editable(p, i);
    const last = d.av.at(-1);
    let action = '';
    if (d.st === 'a1' || d.st === 'arch') action = `<span class="bv-muted">—</span>`;
    else if (ed && p.susp) action = `<span class="bv-muted">${esc(s('frozen'))}</span>`;
    else if (ed && d.st === 's0' && def.prod.includes(role)) action = `<button type="button" class="bv-btn" data-dsub="${j}">${esc(s('submit'))}</button>`;
    else if (ed && d.st === 's1' && def.ver[d.vi] === role) action = `<div class="gp-av"><select data-davv="${j}" aria-label="${esc(s('give'))}">${Object.keys(s('av')).map((k) => `<option value="${k}">${esc(s('av')[k])}</option>`).join('')}</select><input type="text" data-davm="${j}" placeholder="${esc(s('motif'))}" maxlength="160"><button type="button" class="bv-btn" data-dav="${j}">${esc(s('give'))}</button></div>`;
    else if (ed && d.st === 'ver' && def.acc === role) action = `<button type="button" class="btn btn-primary" data-dacc="${j}">${esc(s('accept'))}</button>`;
    else action = `<small class="bv-muted">${esc(s('waitFor')(d.st === 's0' ? def.prod.map(act).join(' / ') : d.st === 's1' ? act(def.ver[d.vi]) : act(def.acc)))}</small>`;
    return `<tr><td class="pf-wrap">${esc(nm(def))}</td><td>${esc(def.prod.map(act).join(' / '))}</td><td>${esc(acts(def.ver))}</td><td>${esc(act(def.acc))}</td>
      <td><span class="bv-badge" style="--c:${DST[d.st]}">${esc(s('dst')[d.st])}</span> <span class="mono">${rev(d)}</span></td>
      <td class="pf-wrap">${last ? `<span class="bv-badge" style="--c:${AV_C[last.v]}">${esc(act(last.role))} · ${esc(s('av')[last.v])}</span>${last.motif ? `<br><small>${esc(last.motif)}</small>` : ''}<br><small class="mono">${esc(last.when)}</small>` : '—'}</td>
      <td>${action}<p class="pl-err" data-derr="${j}" role="alert"></p></td></tr>`;
  }

  function gate(p, i) {
    const a = p.avis || {}, role = myRole(), ed = editable(p, i);
    const card = (key, title, right, opts, enabled, why) => {
      const cur = a[key];
      return `<section class="hm-card gp-gatecard"><header><h4 class="bv-h">${esc(title)}</h4></header>
        <p>${cur ? `<span class="bv-badge" style="--c:${AV_C[cur.v]}">${esc(s('gv')[cur.v])}</span> <small>${esc(cur.by)} · <span class="mono">${esc(cur.when)}</span></small>${cur.motif ? `<br><small>${esc(cur.motif)}</small>` : ''}` : `<span class="bv-badge" style="--c:#8A9BB0">${esc(s('pending'))}</span>`}</p>
        ${ed && store.can(right) ? (enabled ? `<div class="gp-av"><select data-gv="${key}">${opts.map((k) => `<option value="${k}"${cur && cur.v === k ? ' selected' : ''}>${esc(s('gv')[k])}</option>`).join('')}</select><input type="text" data-gm="${key}" placeholder="${esc(s('motif'))}" maxlength="200"><button type="button" class="btn btn-primary" data-gset="${key}">${esc(s('record'))}</button></div><p class="pl-err" data-gerr="${key}" role="alert"></p>` : `<p class="bv-muted">${esc(why)}</p>`) : ''}
      </section>`;
    };
    const okAvis = a.btap && ['fav', 'res'].includes(a.btap.v) && a.acgp && a.acgp.v === 'conf';
    const L_ = lang() === 'en', sc = hdmScope(p);
    const piece = sc.inn.length ? (p.hdm ? `<p class="gp-piece">${esc(L_ ? 'Supporting document — economic appraisal:' : 'Pièce — évaluation économique :')} ${hdmLine(p)}</p>`
      : `<p class="gp-piece pj-warn">${esc(L_ ? `Economic appraisal (NPV, EIRR) not entered for the road sections (${sc.inn.map((x) => x.code).join(', ')}); see the project sheet.` : `Évaluation économique (VAN, TRIE) non renseignée pour les sections routières (${sc.inn.map((x) => x.code).join(', ')}) ; voir la fiche projet.`)}</p>`)
      : `<p class="gp-piece bv-muted">${esc(L_ ? 'No road section: impact analysis in the project sheet.' : 'Aucune section routière : analyse d’impact dans la fiche projet.')}</p>`;
    return `<h5 class="pl-h5">${esc(s('gateH'))}</h5><p class="cc-note">${esc(s('gateIntro'))}</p>
      ${piece}
      <div class="ps-grid gp-gate">${card('btap', s('avisBTAP'), 'avisBTAP', ['fav', 'res', 'def'], true)}${card('acgp', s('avisACGP'), 'avisACGP', ['conf', 'nc'], true)}${card('dgip', s('decDGIP'), 'decidePIP', ['ins', 'ajourn', 'rejet'], okAvis, s('dgipWait'))}</div>
      ${(p.avisHist || []).length ? `<p class="bv-muted">${esc(lang() === 'en' ? 'Earlier passages at the gate:' : 'Passages antérieurs à la porte :')} ${p.avisHist.map((h) => Object.entries(h).map(([k, v]) => `${act(k)} ${s('gv')[v.v]} (${v.when})`).join(', ')).join(' | ')}</p>` : ''}`;
  }

  function suspBox(p, i) {
    if (STEPS[i].ph !== 3 || i !== p.step || closed(p)) return '';
    if (p.susp) return `<div class="gp-suspbox" role="status"><p><b>${esc(s('suspended')(p.susp.by, p.susp.when, p.susp.motif))}</b></p>${store.can('suspend') ? `<button type="button" class="bv-btn" data-lift>${esc(s('lift'))}</button>` : ''}</div>`;
    return store.can('suspend') ? `<details class="gp-suspform"><summary>${esc(s('doSusp'))}</summary><div class="gp-av"><input type="text" data-suspm placeholder="${esc(s('suspMot'))}" maxlength="200"><button type="button" class="bv-btn" data-susp>${esc(s('doSusp'))}</button></div><p class="pl-err" data-serr role="alert"></p></details>` : '';
  }

  function detail(p) {
    if (viewStep == null) viewStep = Math.min(p.step, STEPS.length - 1);
    const i = viewStep, st = p.steps[i], def = STEPS[i];
    const role = myRole();
    const canChk = def.chk.includes(role) && editable(p, i);
    const bl = blockers(p, i);
    const checks = checksOf(p, i);
    const head = `${stepper(p, true)}
      ${p.rejected ? `<p class="pj-warn">${esc(s('rejected')(p.rejected.by, p.rejected.when, p.rejected.motif))}</p>` : ''}
      ${p.closed ? `<p class="pf-msg">${esc(s('entDone')(p.closed.when, (p.closed.codes || p.codes).join(', ')))}</p>` : ''}
      ${p.susp ? `<p class="gp-suspbox" role="status"><b>${esc(s('suspended')(p.susp.by, p.susp.when, p.susp.motif))}</b></p>` : ''}
      <h5 class="pl-h5">${esc(nm(PHASES[def.ph]))} · ${esc(s('step'))} ${i + 1} — ${esc(nm(def.n))}</h5>`;
    if (def.gate) return `<section class="pj-detail">${head}${gate(p, i)}${histBlock(p)}</section>`;
    if (def.k === 'ent') return `<section class="pj-detail">${head}<p class="cc-note">${esc(s('entIntro'))}</p>${histBlock(p)}</section>`;
    let valid = '';
    if (st.v) valid = `<p class="pj-ok">✓ ${esc(s('validated')(st.v.by, st.v.when))}</p>`;
    else if (i === p.step && !closed(p)) {
      const label = def.k === 'ident' ? s('validateIdent') : def.k === 'rd' ? s('entBtn') : s('validate');
      valid = `${bl.length ? `<p class="pj-warn">${esc(s('blockers'))}${esc(bl.join(' ; '))}</p>` : ''}
        ${def.k === 'rd' ? `<p class="cc-note">${esc(s('entIntro'))}</p>` : ''}
        ${role === need(p, i, def.val) ? `<button type="button" class="btn btn-primary" ${def.k === 'rd' ? 'data-ent' : 'data-validate'}${bl.length ? ' disabled' : ''}>${esc(label)}</button>` : `<p class="bv-muted">${esc(s('noRight')(act(need(p, i, def.val))))}</p>`}`;
    }
    const canPct = def.k === 'travaux' && editable(p, i) && !p.susp && store.can('reportProgress');
    return `<section class="pj-detail" aria-label="${esc(pcode(p))}">${head}
      ${suspBox(p, i)}
      <h5 class="pl-h5">${esc(s('deliv'))}</h5>
      <div class="bv-table-wrap"><table class="bv-table pf-table gp-deliv"><thead><tr>${s('dCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${def.deliv.map((_, j) => delivRow(p, i, j)).join('')}</tbody></table></div>
      ${def.k === 'travaux' ? `<label class="sd-f pj-pct"><span class="bv-l">${esc(s('worksPct'))}</span><input type="range" min="0" max="100" step="5" value="${p.pct}" data-pct${canPct ? '' : ' disabled'}><b class="mono">${p.pct} %</b></label>` : ''}
      ${def.k === 'rp' ? `<p class="cc-note">${esc(s('rpNote'))}</p>` : ''}
      <h5 class="pl-h5">${esc(s('checks'))} — ${esc(s('ctrlBy'))} ${esc(def.chk.map(act).join(', '))}</h5>
      <table class="bv-table pf-table pj-checks"><thead><tr><th>${esc(s('checks'))}</th><th>${esc(s('status'))}</th><th>${esc(s('note'))}</th></tr></thead><tbody>
      ${checks.map((c, j) => `<tr><td class="pf-wrap">${esc(nm(c))}</td><td>${canChk
        ? `<select data-check="${j}" aria-label="${esc(nm(c))}">${Object.keys(CST).map((k) => `<option value="${k}"${st.c[j].s === k ? ' selected' : ''}>${esc(s('st')[k])}</option>`).join('')}</select>`
        : `<span class="bv-badge" style="--c:${CST[st.c[j].s]}">${esc(s('st')[st.c[j].s])}</span>`}</td>
        <td>${canChk ? `<input type="text" data-cnote="${j}" value="${esc(st.c[j].note)}" maxlength="200">` : esc(st.c[j].note || '—')}</td></tr>`).join('')}
      </tbody></table>
      <div class="pj-valid">${valid}</div>
      ${histBlock(p)}</section>`;
  }
  const histBlock = (p) => `<h5 class="pl-h5">${esc(s('histH'))}</h5>${p.hist.length ? `<ul class="pj-hist">${p.hist.slice().reverse().slice(0, 14).map((h) => `<li><span class="mono">${esc(h.when)}</span> · ${esc(h.who)} · ${esc(h.what)}</li>`).join('')}</ul>` : `<p class="bv-muted">${esc(s('noHist'))}</p>`}`;

  /* --- project sheet (annex 3) */
  const kpiOf = (a, re) => ((a.impact && a.impact.kpis) || []).find((k) => re.test(k.fr));
  function fiche(p) {
    const A_ = p.codes.map(assetOf).filter(Boolean);
    const L_ = lang() === 'en', H = L_ ? '[ASSUMPTION]' : '[HYPOTHÈSE]';
    const cx = p.neuf && ctx.contextAt ? ctx.contextAt(p.neuf) : null;
    const loc = p.neuf ? `${p.neuf.lat.toFixed(4)}, ${p.neuf.lon.toFixed(4)}` : A_.map((a) => `${a.code} (${a.lat.toFixed(4)}, ${a.lon.toFixed(4)})`).join(' ; ');
    const hh = A_.reduce((x, a) => x + ((a.impact && a.impact.hh) || 0), 0);
    const ton = A_.reduce((x, a) => x + ((kpiOf(a, /^Produits agricoles/) || {}).v || 0), 0);
    const through = cx ? cx.flows.reduce((x, f) => x + f.t, 0) : 0;
    const remaining = STEPS.slice(closed(p) ? STEPS.length : p.step).reduce((x, st) => x + st.m, 0);
    const docsF = ctx.ged && ctx.ged() ? ctx.ged().docsFor(p.id).filter((d) => d.phase === 'faisa') : [];
    const fin = p.fin || {};
    const a = p.avis || {};
    const canEd = store.can('manageProject') && !closed(p);
    const row = (k, v, src) => `<tr><th>${esc(k)}</th><td class="pf-wrap">${v}</td><td><small class="bv-muted">${esc(src || '')}</small></td></tr>`;
    const txt = (key) => (canEd ? `<textarea data-fiche="${key}" rows="2" maxlength="400">${esc(p.fiche[key] || '')}</textarea>` : esc(p.fiche[key] || '—'));
    const av = (k) => (a[k] ? `<span class="bv-badge" style="--c:${AV_C[a[k].v]}">${esc(s('gv')[a[k].v])}</span> ${esc(a[k].by)} · <span class="mono">${esc(a[k].when)}</span>${a[k].motif ? ` — ${esc(a[k].motif)}` : ''}` : `<span class="bv-muted">${esc(s('pending'))}</span>`);
    const effTxt = A_.map((x) => `${x.code} : ${Math.round(x.impact.eff * 100)} % → ${Math.round((x.impact.eff_rehab || x.impact.eff) * 100)} %`).join(' ; ');
    const cut = A_.map((x) => `${x.code} : ${(kpiOf(x, /^Jours de coupure/) || {}).v ?? '—'} j`).join(' ; ');
    const S2 = L_ ? { src: 'Source', auto: 'automatic', reg: 'register', map: 'map', ged: 'documents', step: 'cycle', sect: 'sector ministry', btap: 'checked by BTAP', journal: 'journal' }
      : { src: 'Source', auto: 'automatique', reg: 'registre', map: 'carte', ged: 'GED', step: 'cycle', sect: 'ministère sectoriel', btap: 'vérifié par le BTAP', journal: 'journal' };
    return `<section class="gp-fiche"><p class="cc-note">${esc(L_ ? 'Project sheet (annex 3 of the manual): fields filled in from the register, the map, the documents and the cycle; free text by the sector ministry.' : 'Fiche projet (annexe 3 du manuel) : champs alimentés par le registre, la carte, la GED et le cycle ; textes libres saisis par le ministère sectoriel.')} ${esc(s('fict'))}</p>
      <div class="bv-table-wrap"><table class="bv-table bv-kv gp-kv"><tbody>
      ${row(L_ ? 'Code' : 'Code', `<b class="mono">${esc(pcode(p))}</b>`, S2.auto)}
      ${row(L_ ? 'Title' : 'Intitulé', esc(nm(p.name)), S2.sect)}
      ${row(L_ ? 'Sector' : 'Secteur', esc(ctx.moaLabel ? ctx.moaLabel(p.moa) : p.moa), S2.auto)}
      ${row(s('owner'), esc(ctx.moaLabel ? ctx.moaLabel(p.moa) : p.moa), S2.auto)}
      ${p.moa === 'tp' ? row(L_ ? 'Delegated project owner' : 'Maîtrise d’ouvrage déléguée', canEd ? `<select data-mod><option value="">${esc(L_ ? 'None' : 'Aucune')}</option><option value="ageroute"${p.mod === 'ageroute' ? ' selected' : ''}>AGEROUTE</option></select> <small class="bv-muted">${esc(L_ ? 'procurement, works and provisional acceptance' : 'passation, travaux et réception provisoire')}</small>` : esc(p.mod ? 'AGEROUTE' : (L_ ? 'None' : 'Aucune')), S2.sect) : ''}
      ${row(L_ ? 'Location' : 'Localisation', `<span class="mono">${esc(loc)}</span>`, S2.map)}
      ${row(L_ ? 'Objectives' : 'Objectifs', txt('obj'), S2.sect)}
      ${row(L_ ? 'Components' : 'Composantes', `${A_.length ? A_.map((x) => `<button type="button" class="sg-link mono" data-go="${esc(x.code)}">${esc(x.code)}</button> ${esc(tv(x.type))}`).join(' ; ') : `${esc(s('neufL'))} : ${esc(tv(p.neuf.type))} ${H}`}<br>${txt('compl')}`, `${S2.reg} + ${S2.sect}`)}
      ${row(L_ ? 'Beneficiaries' : 'Bénéficiaires', p.neuf ? `${esc(ctx.fmt(Math.round(through / 3.2)))} ${L_ ? 'households' : 'ménages'} · ${esc(ctx.fmt(through))} t/${L_ ? 'yr' : 'an'} ${H}` : `${esc(ctx.fmt(hh))} ${L_ ? 'farm households' : 'ménages agricoles'} · ${esc(ctx.fmt(ton))} t/${L_ ? 'yr' : 'an'}`, p.neuf ? S2.map : L_ ? 'impact (register)' : 'impact (registre)')}
      ${row(L_ ? 'Total cost' : 'Coût total', `<span class="mono">${esc(money(amountOf(p)))}</span>${p.neuf ? ` ${H}` : ''}`, p.neuf ? S2.sect : S2.reg)}
      ${row(L_ ? 'Funding' : 'Financement', `${esc(fin.src === 'ptf' ? `${L_ ? 'Financial partner' : 'Partenaire financier'} : ${fin.ptf}` : (L_ ? 'National investment budget' : 'Budget national de développement'))}${fin.annee ? ` · PIP ${fin.annee} · ${L_ ? 'entered' : 'inscrit'} <span class="mono">${esc(money(fin.inscrit))}</span> · ${L_ ? 'committed' : 'engagé'} <span class="mono">${esc(money(fin.engage))}</span> · ${L_ ? 'disbursed' : 'décaissé'} <span class="mono">${esc(money(fin.decaisse))}</span>` : ''}`, 'DGIP')}
      ${row(L_ ? 'Duration' : 'Durée', `${remaining} ${L_ ? 'months (remaining steps)' : 'mois (étapes restantes)'}`, S2.step)}
      ${row(L_ ? 'Maturity' : 'État de maturation', `${esc(nm(PHASES[phaseOf(p)]))}${closed(p) ? '' : ` — ${esc(nm(STEPS[p.step].n))}`}`, S2.step)}
      ${row(L_ ? 'Feasibility study' : 'Étude de faisabilité', docsF.length ? docsF.map((d) => `<button type="button" class="sg-link" data-ps-open="${esc(d.id)}">${esc(nm(d.title))}</button>`).join(' ; ') : '—', S2.ged)}
      ${row(L_ ? 'Strategic alignment' : 'Alignement stratégique', `${canEd ? `<select data-align>${Object.keys(ALIGN).map((k) => `<option value="${k}"${p.align === k ? ' selected' : ''}>${esc(nm(ALIGN[k]))}</option>`).join('')}</select>` : esc(nm(ALIGN[p.align]))} ${p.alignOk ? `<span class="bv-badge" style="--c:#2E9E6B">${esc(L_ ? 'checked by BTAP' : 'vérifié BTAP')}</span>` : store.can('avisBTAP') && !closed(p) ? `<button type="button" class="sg-link" data-alignok>${esc(L_ ? 'Confirm (BTAP)' : 'Confirmer (BTAP)')}</button>` : `<span class="bv-muted">${esc(L_ ? 'to be checked by BTAP' : 'à vérifier par le BTAP')}</span>`}`, S2.btap)}
      ${row(L_ ? 'Result indicators' : 'Indicateurs de résultats', p.neuf ? `${L_ ? 'Flows that would use the crossing' : 'Flux qui emprunteraient le franchissement'} : ${esc(ctx.fmt(through))} t/${L_ ? 'yr' : 'an'} ${H}` : `${L_ ? 'Efficiency before → after' : 'Efficacité avant → après'} : ${esc(effTxt)}<br>${L_ ? 'Closure days' : 'Jours de coupure'} : ${esc(cut)}<br>${L_ ? 'Tonnage carried' : 'Tonnage acheminé'} : ${esc(ctx.fmt(ton))} t/${L_ ? 'yr' : 'an'}`, L_ ? 'impact (register)' : 'impact (registre)')}
      ${row(L_ ? 'Risks' : 'Risques', `${p.neuf && cx ? `${L_ ? 'Flood hazard' : 'Aléa inondation'} ${Math.round(cx.flood * 100)} % · ${esc(tv(cx.sol))}` : A_.map((x) => `${x.code} : ${L_ ? 'flood' : 'aléa'} ${Math.round(x.flood * 100)} % · ${esc(tv(x.sol))}`).join(' ; ')}<br>${txt('risk')}`, `${S2.map} + ${S2.sect}`)}
      ${p.neuf && cx ? row(L_ ? 'Territorial context' : 'Contexte territorial', `${L_ ? 'Population (600 m)' : 'Population (maille 600 m)'} ${esc(ctx.fmt(cx.pop))} · ${L_ ? 'facilities within 500 m' : 'équipements à 500 m'} ${cx.equip} · ${L_ ? 'traffic' : 'trafic'} ${cx.tmjaHint == null ? '—' : esc(ctx.fmt(cx.tmjaHint))} · ${L_ ? 'flows' : 'flux'} ${cx.flows.length} ${H}`, S2.map) : ''}
      ${(() => { const sc = hdmScope(p);
        const form = canHdm(p) && (sc.inn.length) ? `<div class="gp-av gp-hdmf"><input type="number" step="0.1" data-hdm="van" placeholder="${esc(L_ ? 'NPV (bn GNF)' : 'VAN (Md GNF)')}" value="${p.hdm ? p.hdm.van / 1e9 : ''}"><input type="number" step="0.1" data-hdm="trie" placeholder="${esc(L_ ? 'EIRR (%)' : 'TRIE (%)')}" value="${p.hdm ? p.hdm.trie : ''}"><input type="text" data-hdm="scen" maxlength="160" placeholder="${esc(L_ ? 'Option retained (vs. base case)' : 'Scénario retenu (comparé au scénario de référence)')}" value="${esc(p.hdm ? p.hdm.scen : '')}"><button type="button" class="bv-btn" data-hdmsave>${esc(L_ ? 'Record' : 'Enregistrer')}</button></div><p class="pl-err" data-hdmerr role="alert"></p>` : '';
        const val = sc.inn.length ? `${p.hdm ? hdmLine(p) : `<span class="bv-muted">${esc(L_ ? 'Not entered yet' : 'Non renseignée')}</span>`}${form}` : `<span class="bv-muted">${esc(L_ ? 'Not applicable: no road section in this project' : 'Sans objet : aucune section routière dans ce projet')}</span>`;
        const outs = [...sc.out.map((x) => `${x.code} (${tv(x.type)})`), ...(sc.neufOut ? [`${s('neufL')} (${tv(p.neuf.type)})`] : [])];
        const comp = `${outs.length ? `${esc(L_ ? 'Structures' : 'Ouvrages d’art')} : ${esc(outs.join(' ; '))} — ${esc(L_ ? 'followed by condition rating, cost of inaction and 3D model' : 'suivis par la note d’état, le coût de l’inaction et la maquette 3D')}.<br>` : ''}${esc(L_ ? 'Farm flows and households served: see beneficiaries above.' : 'Flux agricoles et ménages desservis : voir les bénéficiaires ci-dessus.')}<br>${esc(L_ ? `Governance and traceability: ${Object.keys(p.avis || {}).length} gate opinion(s), ${p.hist.length} journal entr${p.hist.length > 1 ? 'ies' : 'y'}.` : `Gouvernance et traçabilité : ${Object.keys(p.avis || {}).length} avis à la porte PIP, ${p.hist.length} entrée(s) au journal.`)}`;
        return row(L_ ? 'Economic appraisal (NPV, EIRR)' : 'Évaluation économique (VAN, TRIE)', val, L_ ? 'economic study, e.g. HDM (fictitious)' : 'étude économique, par ex. HDM (fictive)') + row(L_ ? 'GIN²CO analysis' : 'Apport GIN²CO', comp, 'GIN²CO');
      })()}
      ${row(s('avisBTAP'), av('btap'), 'BTAP')}
      ${row(s('avisACGP'), av('acgp'), 'ACGP')}
      ${row(s('decDGIP'), av('dgip'), 'DGIP')}
      ${row(L_ ? 'Dates and signatures' : 'Dates et signatures', p.steps.map((x, i) => (x.v ? `${esc(nm(STEPS[i].n))} : ${esc(x.v.by)} · <span class="mono">${esc(x.v.when)}</span>` : '')).filter(Boolean).join('<br>') || '—', S2.journal)}
      </tbody></table></div></section>`;
  }

  function workspace(p) {
    const T = { ...space.tabs(), ...s('tabs') }, n = space.counts(p);
    const tabs = ['summary', 'fiche', 'quality', ...SPACE_TABS.filter((k) => !['summary', 'quality'].includes(k))];
    const cur = Math.min(p.step, STEPS.length - 1);
    return `<div class="ps">
      <header class="ps-head"><button type="button" class="sg-link" data-ps-back>${esc(space.label('back'))}</button>
        <div class="ps-title"><span class="ps-id mono">${esc(pcode(p))}</span><h2>${esc(nm(p.name))}</h2><span class="ps-moa">${esc(s('ministry'))} : ${esc(ctx.moaLabel ? ctx.moaLabel(p.moa) : p.moa)}</span>${badges(p)}</div>
        <p class="ps-meta">${p.codes.length ? `${esc(s('assetsL'))} : ${p.codes.map((c) => `<button type="button" class="sg-link mono" data-go="${esc(c)}">${esc(c)}</button>`).join(' ')}` : `${esc(s('neufL'))} : ${esc(tv(p.neuf.type))}`} · ${esc(nm(PHASES[phaseOf(p)]))}${closed(p) ? '' : ` — ${esc(s('step'))} ${cur + 1}/${STEPS.length} ${esc(nm(STEPS[cur].n))}`} · ${esc(s('amount'))} <span class="mono">${esc(money(amountOf(p)))}</span>
          · ${esc(nm(ALIGN[p.align]))} · <button type="button" class="sg-link" data-ps-map>${esc(space.label('onMap'))}</button>${ctx.openReports ? ` · <button type="button" class="sg-link" data-ps-rep>${esc(lang() === 'en' ? 'Project reports' : 'Rapports du projet')}</button>` : ''}</p>
        ${stepper(p, false)}</header>
      <nav class="ps-tabs" role="tablist">${tabs.map((k) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'is-on' : ''}" data-ps-tab="${k}">${esc(T[k])}${n[k] ? ` <span>${n[k]}</span>` : ''}</button>`).join('')}</nav>
      <div class="ps-body">${tab === 'quality' ? detail(p) : tab === 'fiche' ? fiche(p) : space.body(tab, p)}</div></div>`;
  }

  function render() {
    projects();
    const p = sel && vis().find((x) => x.id === sel);
    if (p) { el.innerHTML = workspace(p); space.after(el, p, tab); return; }
    space.leave();
    if (store.me().id !== lastUser) { lastUser = store.me().id; view = null; }
    if (!view || !views().includes(view)) view = defView();
    const nav = `<nav class="ps-tabs gp-views" role="tablist">${views().map((k) => `<button type="button" role="tab" aria-selected="${view === k}" class="${view === k ? 'is-on' : ''}" data-gview="${k}">${esc(s('views')[k])}</button>`).join('')}</nav>`;
    const strip = userStrip(store, lang, esc, ['proposeIdea', 'keepPPT', 'avisBTAP', 'avisACGP', 'suspend', 'decidePIP', 'manageProject', 'reportProgress', 'checkQuality', 'publishReport', 'seizeCCIP', 'arbitrate', 'comment']);
    let body;
    if (view === 'ppt') body = ppt.html();
    else if (view === 'ccip') body = ccip.html();
    else body = `<p class="sd-intro">${esc(s('intro'))}</p><p class="cc-note">${esc(s('fict'))}</p>${portfolio()}
      <div class="pl-bar sd-h">${store.can('proposeIdea') ? `<button type="button" class="btn btn-primary" data-gview="ppt" data-newidea>${esc(s('ideaBtn'))}</button>` : ''}</div>${list()}`;
    el.innerHTML = `${strip}${nav}${body}`;
    if (view === 'ppt') ppt.after(el);
  }
  const rerender = (t) => { if (t) tab = t; render(); };

  /* --- actions */
  const val = (sel_) => { const x = el.querySelector(sel_); return x ? x.value.trim() : ''; };
  function backToFormulation(p, why) {
    const ai = idx('apd');
    p.avisHist = [...(p.avisHist || []), p.avis];
    p.avis = {};
    p.steps[ai].v = null;
    const fd = p.steps[ai].d.at(-1); Object.assign(fd, { st: 's0', idx: fd.idx + 1, vi: 0, acc: null });
    p.step = ai; viewStep = ai;
    hist(p, `${s('backForm')} ${why}`);
  }
  function gateSet(p, key) {
    const v = val(`[data-gv="${key}"]`), m = val(`[data-gm="${key}"]`);
    const neg = ['res', 'def', 'nc', 'ajourn', 'rejet'].includes(v);
    if (neg && !m) { el.querySelector(`[data-gerr="${key}"]`).textContent = s('motifReq'); return; }
    p.avis = p.avis || {};
    p.avis[key] = { v, by: store.me().name, when: store.stamp().slice(0, 10), motif: m };
    hist(p, s('logGate')(key === 'dgip' ? s('decDGIP') : key === 'btap' ? s('avisBTAP') : s('avisACGP'), s('gv')[v], m));
    const pi = idx('pip');
    if ((key === 'btap' && v === 'def') || (key === 'acgp' && v === 'nc') || (key === 'dgip' && v === 'ajourn')) backToFormulation(p, `(${act(key)} : ${s('gv')[v]})`);
    else if (key === 'dgip' && v === 'rejet') { p.rejected = { by: store.me().name, when: store.stamp().slice(0, 10), motif: m }; }
    else if (key === 'dgip' && v === 'ins') {
      p.steps[pi].v = { by: store.me().name, when: store.stamp() };
      p.fin.annee = Number(today().slice(0, 4)); p.fin.inscrit = amountOf(p);
      p.step = pi + 1; viewStep = p.step;
    }
    commit();
  }
  function passToService(p) {
    const ri = idx('rd'), ei = idx('ent');
    const when = store.stamp();
    const codes = ctx.toService ? ctx.toService(p, s('entEdit')(pcode(p))) : p.codes;
    p.steps[ri].v = { by: store.me().name, when };
    p.steps[ei].v = { by: store.me().name, when };
    for (const st of p.steps) for (const d of st.d) if (d.st === 'a1') d.st = 'arch';
    p.closed = { by: store.me().name, when: when.slice(0, 10), codes };
    if (p.neuf && codes.length) p.codes = codes;
    p.step = ei; viewStep = ei;
    hist(p, s('logEnt'));
    store.commit('asset');
  }

  el.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'); if (go) { ctx.focus(go.dataset.go); return; }
    const gv = e.target.closest('[data-gview]'); if (gv) { view = gv.dataset.gview; render(); if (gv.hasAttribute('data-newidea')) ppt.startIdea(); return; }
    if (!sel && view === 'ppt' && ppt.onClick(e)) return;
    if (!sel && view === 'ccip' && ccip.onClick(e)) return;
    const op = e.target.closest('[data-open]');
    if (op) { sel = op.dataset.open; viewStep = null; tab = 'summary'; render(); el.scrollIntoView?.({ block: 'start' }); return; }
    if (e.target.closest('[data-ps-back]')) { sel = null; render(); return; }
    if (e.target.closest('[data-ps-map]')) { ctx.focusProject(sel); return; }
    if (e.target.closest('[data-ps-rep]')) { ctx.openReports({ id: 'avancement', pid: sel }); return; }
    const tb = e.target.closest('[data-ps-tab]'); if (tb) { tab = tb.dataset.psTab; render(); return; }
    const p = sel && find(sel);
    if (!p) return;
    if (space.onClick(e, p, el, rerender)) return;
    const sb = e.target.closest('[data-step]'); if (sb) { viewStep = Number(sb.dataset.step); render(); return; }
    const i = viewStep ?? p.step, def = STEPS[i], st = p.steps[i];
    const ds = e.target.closest('[data-dsub]');
    if (ds) { const j = Number(ds.dataset.dsub), d = st.d[j]; Object.assign(d, { st: 's1', vi: 0 }); hist(p, s('logSub')(nm(def.deliv[j]), rev(d))); commit(); return; }
    const da = e.target.closest('[data-dav]');
    if (da) {
      const j = Number(da.dataset.dav), d = st.d[j], dv = def.deliv[j];
      const v = val(`[data-davv="${j}"]`), m = val(`[data-davm="${j}"]`);
      if (v !== 'conf' && !m) { el.querySelector(`[data-derr="${j}"]`).textContent = s('motifReq'); return; }
      d.av.push({ role: dv.ver[d.vi], v, by: store.me().name, when: store.stamp().slice(0, 10), motif: m });
      hist(p, s('logAv')(nm(dv), act(dv.ver[d.vi]), s('av')[v], m));
      if (v === 'nc') Object.assign(d, { st: 's0', idx: d.idx + 1, vi: 0 });
      else if (d.vi < dv.ver.length - 1) d.vi += 1;
      else Object.assign(d, { st: 'ver', vi: dv.ver.length });
      commit(); return;
    }
    const dc = e.target.closest('[data-dacc]');
    if (dc) { const j = Number(dc.dataset.dacc), d = st.d[j]; Object.assign(d, { st: 'a1', acc: { by: store.me().name, when: store.stamp().slice(0, 10) } }); hist(p, s('logAcc')(nm(def.deliv[j]))); commit(); return; }
    const gs = e.target.closest('[data-gset]'); if (gs) { gateSet(p, gs.dataset.gset); return; }
    if (e.target.closest('[data-susp]')) {
      const m = val('[data-suspm]'); if (!m) { el.querySelector('[data-serr]').textContent = s('motifReq'); return; }
      p.susp = { by: store.me().name, when: store.stamp().slice(0, 10), motif: m }; hist(p, s('logSusp')(m)); commit(); return;
    }
    if (e.target.closest('[data-lift]')) { p.susp = null; hist(p, s('logLift')); commit(); return; }
    if (e.target.closest('[data-hdmsave]')) {
      const g = (k) => el.querySelector(`[data-hdm="${k}"]`).value.trim();
      const van = Number(g('van').replace(',', '.')), trie = Number(g('trie').replace(',', '.')), scen = g('scen');
      if (!g('van') || !g('trie') || !scen || !Number.isFinite(van) || !Number.isFinite(trie)) { el.querySelector('[data-hdmerr]').textContent = lang() === 'en' ? 'Enter the NPV, the EIRR and the option retained.' : 'Indiquez la VAN, le TRIE et le scénario retenu.'; return; }
      p.hdm = { van: Math.round(van * 1e9), trie, scen, when: store.stamp().slice(0, 10), by: store.me().name };
      hist(p, lang() === 'en' ? `Economic appraisal recorded: NPV ${money(p.hdm.van)}, EIRR ${trie} %` : `Évaluation économique enregistrée : VAN ${money(p.hdm.van)}, TRIE ${trie} %`); commit(); return;
    }
    if (e.target.closest('[data-alignok]')) { p.alignOk = true; hist(p, lang() === 'en' ? 'Strategic alignment confirmed by BTAP' : 'Alignement stratégique confirmé par le BTAP'); commit(); return; }
    if (e.target.closest('[data-validate]')) {
      p.steps[p.step].v = { by: store.me().name, when: store.stamp() };
      hist(p, s('logValid')(nm(STEPS[p.step].n)));
      if (p.step < STEPS.length - 1) { p.step += 1; viewStep = p.step; }
      commit(); return;
    }
    if (e.target.closest('[data-ent]')) { passToService(p); return; }
  });
  el.addEventListener('change', (e) => {
    if (e.target.matches('[data-user]')) { store.setUser(e.target.value); return; }
    if (!sel && view === 'ppt' && ppt.onChange(e)) return;
    if (!sel && view === 'ccip' && ccip.onChange(e)) return;
    const p = sel && find(sel); if (!p) return;
    if (space.onChange(e, p, el, rerender)) return;
    const i = viewStep ?? p.step, st = p.steps[i];
    if (e.target.dataset.check != null) {
      const j = Number(e.target.dataset.check); st.c[j].s = e.target.value;
      hist(p, s('logCheck')(nm(checksOf(p, i)[j]), s('st')[e.target.value])); commit();
    } else if (e.target.dataset.cnote != null) { st.c[Number(e.target.dataset.cnote)].note = e.target.value; commit(); }
    else if (e.target.hasAttribute('data-pct')) { p.pct = Number(e.target.value); hist(p, s('logPct')(p.pct)); commit(); }
    else if (e.target.dataset.fiche) { p.fiche[e.target.dataset.fiche] = e.target.value; commit(); }
    else if (e.target.hasAttribute('data-mod')) { p.mod = e.target.value || null; hist(p, `${lang() === 'en' ? 'Delegated project owner' : 'Maîtrise d’ouvrage déléguée'} : ${p.mod ? 'AGEROUTE' : '—'}`); commit(); }
    else if (e.target.hasAttribute('data-align')) { p.align = e.target.value; p.alignOk = false; hist(p, `${lang() === 'en' ? 'Alignment' : 'Alignement'} : ${nm(ALIGN[p.align])}`); commit(); }
  });
  el.addEventListener('input', (e) => { if (e.target.hasAttribute('data-pct')) e.target.nextElementSibling.textContent = `${e.target.value} %`; });

  /* --- alerts by role, for the home page */
  function alerts() {
    const role = myRole(), out = [];
    const L_ = lang() === 'en';
    for (const p of vis()) {
      if (closed(p)) continue;
      const i = p.step, def = STEPS[i];
      p.steps[i].d.forEach((d, j) => {
        const dv0 = def.deliv[j], dv = { ...dv0, prod: dv0.prod.map((r) => need(p, i, r)), acc: need(p, i, dv0.acc) };
        if (d.st === 's1' && dv.ver[d.vi] === role) out.push({ k: 'ver', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'deliverable to check' : 'livrable à vérifier'} : ${nm(dv)} (${rev(d)})` });
        if (d.st === 'ver' && dv.acc === role) out.push({ k: 'acc', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'deliverable to accept' : 'livrable à accepter'} : ${nm(dv)}` });
        if (d.st === 's0' && dv.prod.includes(role) && d.idx > 1) out.push({ k: 'rev', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'deliverable to revise' : 'livrable à reprendre'} : ${nm(dv)} (${rev(d)})` });
      });
      if (def.gate) {
        const a = p.avis || {};
        if (role === 'btap' && !a.btap) out.push({ k: 'pip', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'project sheet to examine (BTAP opinion)' : 'fiche projet à instruire (avis BTAP)'}` });
        if (role === 'acgp' && !a.acgp) out.push({ k: 'pip', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'project sheet to examine (ACGP opinion)' : 'fiche projet à instruire (avis ACGP)'}` });
        if (role === 'dgip' && !a.dgip) out.push({ k: 'pip', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'PIP decision pending' : 'décision d’inscription au PIP en attente'}` });
      }
      if (role === need(p, i, def.val) && !def.gate && !blockers(p, i).length && !p.steps[i].v) out.push({ k: 'val', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'step ready to validate' : 'étape prête à valider'} : ${nm(def.n)}` });
      if (p.susp && ['sect', 'acgp', 'dgip'].includes(role)) out.push({ k: 'susp', pid: p.id, txt: `${pcode(p)} · ${L_ ? 'suspended by ACGP' : 'suspendu par l’ACGP'} : ${p.susp.motif}` });
    }
    return out.concat(ccip.alerts(role), ppt.alerts(role));
  }

  // plain-text project sheet (annex 3) and cycle data, for the Word and workbook reports
  function ficheRows(p) {
    const L_ = lang() === 'en', H = L_ ? '[ASSUMPTION]' : '[HYPOTHÈSE]';
    const A_ = p.codes.map(assetOf).filter(Boolean);
    const cx = p.neuf && ctx.contextAt ? ctx.contextAt(p.neuf) : null;
    const hh = A_.reduce((x, a) => x + ((a.impact && a.impact.hh) || 0), 0);
    const ton = A_.reduce((x, a) => x + ((kpiOf(a, /^Produits agricoles/) || {}).v || 0), 0);
    const through = cx ? cx.flows.reduce((x, f) => x + f.t, 0) : 0;
    const remaining = STEPS.slice(closed(p) ? STEPS.length : p.step).reduce((x, st) => x + st.m, 0);
    const docsF = ctx.ged && ctx.ged() ? ctx.ged().docsFor(p.id).filter((d) => d.phase === 'faisa') : [];
    const fin = p.fin || {}, a = p.avis || {};
    const av = (k) => (a[k] ? `${s('gv')[a[k].v]} — ${a[k].by}, ${a[k].when}${a[k].motif ? ` — ${a[k].motif}` : ''}` : s('pending'));
    const moa = ctx.moaLabel ? ctx.moaLabel(p.moa) : p.moa;
    const sc = hdmScope(p);
    return [
      ['Code', pcode(p)], [L_ ? 'Title' : 'Intitulé', nm(p.name)], [L_ ? 'Sector' : 'Secteur', moa], [s('owner'), moa],
      ...(p.moa === 'tp' ? [[L_ ? 'Delegated project owner' : 'Maîtrise d’ouvrage déléguée', p.mod ? 'AGEROUTE' : (L_ ? 'None' : 'Aucune')]] : []),
      [L_ ? 'Location' : 'Localisation', p.neuf ? `${p.neuf.lat.toFixed(4)}, ${p.neuf.lon.toFixed(4)}` : A_.map((x) => `${x.code} (${x.lat.toFixed(4)}, ${x.lon.toFixed(4)})`).join(' ; ')],
      [L_ ? 'Objectives' : 'Objectifs', p.fiche.obj || '—'],
      [L_ ? 'Components' : 'Composantes', `${A_.length ? A_.map((x) => `${x.code} ${tv(x.type)}`).join(' ; ') : `${s('neufL')} : ${tv(p.neuf.type)} ${H}`}${p.fiche.compl ? ` — ${p.fiche.compl}` : ''}`],
      [L_ ? 'Beneficiaries' : 'Bénéficiaires', p.neuf ? `${ctx.fmt(Math.round(through / 3.2))} ${L_ ? 'households' : 'ménages'} · ${ctx.fmt(through)} t/${L_ ? 'yr' : 'an'} ${H}` : `${ctx.fmt(hh)} ${L_ ? 'farm households' : 'ménages agricoles'} · ${ctx.fmt(ton)} t/${L_ ? 'yr' : 'an'}`],
      [L_ ? 'Total cost' : 'Coût total', `${money(amountOf(p))}${p.neuf ? ` ${H}` : ''}`],
      [L_ ? 'Funding' : 'Financement', `${fin.src === 'ptf' ? `${L_ ? 'Financial partner' : 'Partenaire financier'} : ${fin.ptf}` : (L_ ? 'National investment budget' : 'Budget national de développement')}${fin.annee ? ` · PIP ${fin.annee} · ${L_ ? 'entered' : 'inscrit'} ${money(fin.inscrit)} · ${L_ ? 'committed' : 'engagé'} ${money(fin.engage)} · ${L_ ? 'disbursed' : 'décaissé'} ${money(fin.decaisse)}` : ''}`],
      [L_ ? 'Duration' : 'Durée', `${remaining} ${L_ ? 'months (remaining steps)' : 'mois (étapes restantes)'}`],
      [L_ ? 'Maturity' : 'État de maturation', `${nm(PHASES[phaseOf(p)])}${closed(p) ? '' : ` — ${nm(STEPS[p.step].n)}`}`],
      [L_ ? 'Feasibility study' : 'Étude de faisabilité', docsF.map((d) => nm(d.title)).join(' ; ') || '—'],
      [L_ ? 'Strategic alignment' : 'Alignement stratégique', `${nm(ALIGN[p.align])}${p.alignOk ? (L_ ? ' — checked by BTAP' : ' — vérifié par le BTAP') : ''}`],
      [L_ ? 'Economic appraisal (NPV, EIRR)' : 'Évaluation économique (VAN, TRIE)', sc.inn.length ? (p.hdm ? `${L_ ? 'NPV' : 'VAN'} ${money(p.hdm.van)} · ${L_ ? 'EIRR' : 'TRIE'} ${p.hdm.trie.toLocaleString(L_ ? 'en-GB' : 'fr-FR')} % · ${p.hdm.scen} (${p.hdm.by}, ${p.hdm.when})` : (L_ ? 'Not entered' : 'Non renseignée')) : (L_ ? 'Not applicable (no road section)' : 'Sans objet (aucune section routière)')],
      [L_ ? 'Result indicators' : 'Indicateurs de résultats', p.neuf ? `${ctx.fmt(through)} t/${L_ ? 'yr' : 'an'} ${H}` : A_.map((x) => `${x.code} : ${L_ ? 'efficiency' : 'efficacité'} ${Math.round(x.impact.eff * 100)} % → ${Math.round((x.impact.eff_rehab || x.impact.eff) * 100)} % ; ${L_ ? 'closure' : 'coupure'} ${(kpiOf(x, /^Jours de coupure/) || {}).v ?? '—'} j`).join(' | ')],
      [L_ ? 'Risks' : 'Risques', `${p.neuf && cx ? `${L_ ? 'flood' : 'aléa'} ${Math.round(cx.flood * 100)} % · ${tv(cx.sol)}` : A_.map((x) => `${x.code} : ${L_ ? 'flood' : 'aléa'} ${Math.round(x.flood * 100)} % · ${tv(x.sol)}`).join(' ; ')}${p.fiche.risk ? ` — ${p.fiche.risk}` : ''}`],
      [s('avisBTAP'), av('btap')], [s('avisACGP'), av('acgp')], [s('decDGIP'), av('dgip')],
      [L_ ? 'Dates and signatures' : 'Dates et signatures', p.steps.map((x, i) => (x.v ? `${nm(STEPS[i].n)} : ${x.v.by}, ${String(x.v.when).slice(0, 10)}` : '')).filter(Boolean).join(' ; ') || '—'],
    ];
  }
  const reportApi = () => ({ ficheRows, need, blockers, rev, closed, inPIP, phaseOf, amountOf, openIssues, checksOf, alertsFor: (p) => alerts().filter((x) => x.pid === p.id),
    ccip: () => ccip.data(), ideas: () => ppt.ideas(), DST_L: s('dst'), AV_L: s('av'), GV_L: s('gv'), ST_L: s('st'), act, plan });

  return {
    report: reportApi,
    render, ensure: vis, all: projects, leave: () => space.leave(), alerts, code: (id) => pcode(find(id)), find,
    route() { return sel ? `${sel}/${tab}` : ''; },
    list() { sel = null; render(); },
    open(id, t = 'summary', ver = null) { const p = find(id); sel = p ? p.id : id; viewStep = null; tab = SPACE_TABS.includes(t) || t === 'fiche' ? t : 'summary'; if (ver) space.setVersion(ver); render(); },
    proposeFrom(code) { sel = null; view = 'ppt'; render(); ppt.startIdea(code); },
    showView(v) { sel = null; view = v; render(); },
  };
}
