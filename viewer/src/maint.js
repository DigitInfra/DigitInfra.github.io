// GIN²CO — « Entretien » space of the co-branded demonstrator: preventive alerts, 12-month repair programme, follow-up of
// interventions, history and user reports. Roles follow the integrated framework (observe · decide · execute · control):
//   ANSR observes (visits, alerts, review of user reports) and accepts routine works; the owner ministry programmes its
//   network (DNI for Public Works, BSD for Agriculture); AGEROUTE runs works above the threshold; contractors execute;
//   the supervision engineer accepts heavy works; needs beyond the maintenance envelope go to the PIP gate (BTAP).
// Every update adds a version; nothing is overwritten.
import { L, MAINT_VER, GO_LIVE, RAIN, HEAVY, PROJECT_LIMIT, STATUS, STATUS_C, OPEN, OPS, opOf, catOf, ownerOf, ymOf, addMonths, monthsBetween,
  cur, stOf, isOpen, preventive, needs, plan, durOf, needsPlant, historyOf, elNote, SIG_ST, SIG_C, LANGS, seed } from './maintcore.js';
import { interpret, rules, PROVIDERS, remoteConfig, SAMPLES, SCHEMA_VERSION } from './ai.js';
import { seedTele, simulate, autoAlerts, satImage, insarChart, OBS_PROVIDERS, isObs } from './tele.js';
import { createField } from './field.js';
import { readInbox, clearInbox, putMedia, mediaUrl, shrinkImage } from './sigbox.js';

const T = {
  fr: {
    title: 'Entretien', intro: 'Programmation et suivi de l’entretien : alertes de visite pour l’entretien préventif, programme curatif sur 12 mois selon l’état, les moyens et les priorités, suivi des interventions, historique et surveillance (signalements des usagers, drones, satellites). Chaque mise à jour crée une version : rien n’est écrasé.',
    tabs: { prev: 'Préventif — alertes', cur: 'Curatif — programme 12 mois', suivi: 'Suivi des interventions', hist: 'Historique', surv: 'Surveillance' },
    roles: 'Qui fait quoi', roleTxt: 'Observer : ANSR (visites, alertes, contrôle des signalements, réception de l’entretien courant). Décider : ministère propriétaire du réseau (DNI pour les Travaux publics, BSD pour l’Agriculture) ; AGEROUTE au-delà de 1 milliard GNF. Exécuter : entreprises ou régie. Contrôler : ANSR, ou bureau de contrôle pour les gros travaux. Au-delà de l’enveloppe d’entretien : idée de projet transmise au BTAP (porte PIP).',
    st: { late: 'En retard', due: 'Échue', soon: 'À venir (3 mois)', ok: 'À jour', planned: 'Programmée' },
    asset: 'Ouvrage', op: 'Opération', last: 'Dernière', interval: 'Intervalle', due: 'Échéance', status: 'Statut', why: 'Pourquoi', act: 'Action', all: 'Tous', months: 'mois',
    program: 'Programmer', visitDone: 'Enregistrer la visite', month: 'Mois', save: 'Enregistrer', cancel: 'Annuler', obs: 'Observation', newNote: 'Nouvelle note de l’ouvrage (facultatif)', keep: 'inchangée',
    prevIntro: 'L’échéance d’une opération = dernière réalisation + intervalle. L’intervalle de base dépend du type d’ouvrage ; il est réduit selon la durée de service (≥ 25 ans), l’état (Dégradé, Critique), le trafic (TMJA ≥ 20 000) et l’aléa inondation, puis aligné sur la saison des pluies (juin–octobre).',
    by: { ansr: 'ANSR', tp: 'DNI (Travaux publics)', agri: 'BSD Agriculture', ageroute: 'AGEROUTE + bureau de contrôle' },
    curIntro: 'Les besoins viennent des éléments notés Dégradé ou Critique dans les maquettes et des signalements validés. Ils sont classés : risque sécuritaire imminent, puis score de l’ouvrage, puis coût de l’inaction. La proposition automatique respecte le budget, les équipes et ateliers d’engins disponibles et l’arrêt des terrassements en saison des pluies ; vous pouvez fixer un mois ou retirer une ligne.',
    perim: 'Réseau', perimTp: 'Travaux publics (routes nationales, ouvrages d’art)', perimAgri: 'Agriculture (pistes rurales)',
    budget: 'Budget curatif sur 12 mois (GNF)', crews: 'Équipes disponibles par mois', plant: 'Ateliers d’engins par mois', start: 'Premier mois', rain: 'Saison des pluies : juin à octobre (pas de terrassement, sauf urgence sécuritaire).',
    rank: 'Rang', el: 'Élément', cond: 'État', defect: 'Désordre', cost: 'Coût (GNF)', lead: 'Pilotage', place: 'Placement', auto: 'automatique', outProg: 'hors programme',
    spent: 'Programmé', left: 'Reste', useCrews: 'Équipes mobilisées', usePlant: 'Ateliers d’engins mobilisés', urgent: 'travaux d’urgence en saison des pluies', over: 'dépassement de capacité',
    outH: 'Besoins non programmés', why2: { budget: 'budget insuffisant', crews: 'équipes indisponibles', plant: 'ateliers d’engins indisponibles', rain: 'saison des pluies', horizon: 'durée au-delà de l’horizon', proj: 'couvert par un projet en cours', big: 'relève d’un projet d’investissement (> 6 milliards GNF de besoins sur l’ouvrage)', manual: 'retiré du programme' },
    toBtap: 'Transmettre au BTAP (porte PIP)', versions: 'Versions du programme', vSave: (n) => `Enregistrer comme version ${n} (proposition)`, vValidate: (n) => `Valider la version ${n}`, proposed: 'proposée', validated: 'validée',
    vNone: 'Aucune version enregistrée.', vRule: 'La validation est faite par un autre membre du ministère que l’auteur de la proposition ; elle crée les interventions programmées.', readOnly: 'Consultation seule pour votre profil.',
    suiviIntro: 'Chaque intervention suit : programmée → ordre de service → en cours → réalisée → réceptionnée. Chaque changement ajoute une version datée et signée.',
    kind: { prev: 'Préventif', cur: 'Curatif', visit: 'Visite', bascule: 'Projet' }, num: 'N°', type: 'Type', planned: 'Mois prévu', ver: 'Version', mine: 'Mes actions seulement',
    next: { os: 'Émettre l’ordre de service', cours: 'Démarrer les travaux', real: 'Déclarer réalisée', recep: 'Réceptionner (contrôle contradictoire)' }, visitReal: 'Visite réalisée', doCancel: 'Annuler l’intervention', note: 'Commentaire', go: 'Valider',
    nothing: 'Aucune intervention.', histIntro: 'L’historique commence à l’intégration de l’ouvrage dans le système (ouvrages existants) ou à la programmation du projet (ouvrages créés par un projet).',
    pickAsset: 'Ouvrage', pickEl: 'Élément (facultatif)', allEls: 'Tout l’ouvrage', since: (d) => `Historique depuis le ${d}`, sinceProj: (p, d) => `Historique depuis la programmation du projet ${p} (${d})`,
    regVers: 'Versions de la fiche du registre', expXlsx: 'Exporter l’historique (Excel)', expDocx: 'Fiche historique de l’ouvrage (Word)', expAll: 'Exporter tout le réseau (Excel)', noEv: 'Aucun événement.', who: 'Par',
    survIntro: 'Tout ce qui renseigne sur l’état des ouvrages en dehors des visites programmées : signalements des usagers et des populations (photos, message, note vocale, en français ou en langue locale), détections des drones et des satellites. L’IA propose des données techniques ; un technicien de l’ANSR contrôle chaque proposition avant intégration. Un risque imminent détecté automatiquement déclenche une alerte immédiate à l’ANSR et au gestionnaire du réseau, avec copie à AGEROUTE.',
    sigIntro: 'Usagers et populations signalent une dégradation : photos, message écrit ou note vocale, en français ou en langue locale. L’IA propose une interprétation en données techniques ; un technicien de l’ANSR la contrôle et la valide avant intégration.',
    sigNew: 'Signaler une dégradation', sigAsset: 'Ouvrage ou route concerné', sigLang: 'Langue', sigText: 'Message (facultatif)', sigPhotos: 'Photos (jusqu’à 3)', sigVoice: 'Note vocale', rec: 'Enregistrer', stop: 'Arrêter', sigSend: 'Envoyer le signalement', sigMine: 'Mes signalements', sigThanks: (id) => `Merci : signalement ${id} enregistré. Un technicien le contrôlera.`,
    sigNoMic: 'Micro indisponible dans ce navigateur.', sigEmpty: 'Ajoutez une photo, un message ou une note vocale.', consent: 'J’accepte que ce signalement (photos, message, note vocale) soit utilisé pour l’entretien des routes. Ne montrez pas de visages ni de plaques.',
    pipeline: { recu: 'Reçus', interp: 'À contrôler', valide: 'Validés', rejete: 'Rejetés', visite: 'Visite demandée' }, voiceFict: (s) => `Note vocale de ${s} s (enregistrement fictif)`, voice: 'Note vocale',
    aiH: 'Interprétation par l’IA', aiProv: 'Moteur', conf: 'Confiance', transl: 'Traduction (français)', tech: 'Données techniques proposées', risk: 'Risque sécuritaire imminent', yes: 'oui', no: 'non', action: 'Action recommandée', reasons: 'Raisons',
    ctrl: 'Contrôle du technicien', vValid: 'Valider et intégrer', vReject: 'Rejeter', vVisit: 'Demander une visite', motif: 'Motif ou constat', sigVers: 'Versions du signalement', from: 'Source',
    srcPublic: 'page publique (QR code)', srcApp: 'application', qrH: 'QR codes des ouvrages', qrIntro: 'À coller sur les ouvrages : le QR code ouvre la page publique de signalement, ouvrage déjà renseigné, sans compte.', print: 'Imprimer', openPublic: 'Ouvrir la page publique',
    archH: 'Architecture de l’IA', provSel: 'Moteur d’interprétation', remoteOff: 'non configuré (aucun service déclaré)', archTxt: 'Capture (page publique, application, à terme WhatsApp ou serveur vocal) → stockage des médias → reconnaissance vocale multilingue (soussou, pular, maninka, kissi, toma, kpèlè, français) → traduction en français → extraction des données techniques par un modèle de langage avec schéma imposé → contrôle et validation par un technicien → intégration (élément, note, besoin, historique). Les clés d’accès restent sur le serveur ; la page n’appelle qu’un point d’accès de l’organisation.',
    schema: 'Schéma de sortie', none: '—', alerts: (n) => `${n} alerte${n > 1 ? 's' : ''}`, mod: 'Pilotage',
    reg: 'régie/entreprise', heavy: 'gros travaux', back: '← Retour',
  },
  en: {
    title: 'Maintenance', intro: 'Maintenance programming and follow-up: visit alerts for preventive maintenance, a 12-month repair programme based on condition, resources and priorities, follow-up of interventions, history and monitoring (user reports, drones, satellites). Every update creates a version: nothing is overwritten.',
    tabs: { prev: 'Preventive — alerts', cur: 'Repairs — 12-month programme', suivi: 'Intervention follow-up', hist: 'History', surv: 'Monitoring' },
    roles: 'Who does what', roleTxt: 'Observe: ANSR (visits, alerts, review of user reports, acceptance of routine works). Decide: ministry owning the network (DNI for Public Works, BSD for Agriculture); AGEROUTE above GNF 1 billion. Execute: contractors or direct labour. Control: ANSR, or the supervision engineer for heavy works. Beyond the maintenance envelope: project idea referred to BTAP (PIP gate).',
    st: { late: 'Overdue', due: 'Due', soon: 'Upcoming (3 months)', ok: 'Up to date', planned: 'Scheduled' },
    asset: 'Asset', op: 'Operation', last: 'Last', interval: 'Interval', due: 'Due', status: 'Status', why: 'Why', act: 'Action', all: 'All', months: 'months',
    program: 'Schedule', visitDone: 'Record the visit', month: 'Month', save: 'Save', cancel: 'Cancel', obs: 'Observation', newNote: 'New asset rating (optional)', keep: 'unchanged',
    prevIntro: 'Due date of an operation = last completion + interval. The base interval depends on the asset type; it is shortened by service life (≥ 25 years), condition (Poor, Critical), traffic (AADT ≥ 20,000) and flood hazard, then aligned with the rainy season (June–October).',
    by: { ansr: 'ANSR', tp: 'DNI (Public Works)', agri: 'Agriculture BSD', ageroute: 'AGEROUTE + supervision engineer' },
    curIntro: 'Needs come from the elements rated Poor or Critical in the models and from validated user reports. They are ranked: imminent safety risk, then asset score, then cost of inaction. The automatic proposal respects the budget, the crews and plant available and the stop of earthworks in the rainy season; you can fix a month or remove a line.',
    perim: 'Network', perimTp: 'Public Works (national roads, structures)', perimAgri: 'Agriculture (rural tracks)',
    budget: 'Repair budget over 12 months (GNF)', crews: 'Crews available per month', plant: 'Plant units per month', start: 'First month', rain: 'Rainy season: June to October (no earthworks, except imminent safety risk).',
    rank: 'Rank', el: 'Element', cond: 'Condition', defect: 'Defect', cost: 'Cost (GNF)', lead: 'Lead', place: 'Placement', auto: 'automatic', outProg: 'out of programme',
    spent: 'Scheduled', left: 'Left', useCrews: 'Crews used', usePlant: 'Plant units used', urgent: 'emergency works in the rainy season', over: 'capacity exceeded',
    outH: 'Needs not scheduled', why2: { budget: 'budget insufficient', crews: 'no crew available', plant: 'no plant available', rain: 'rainy season', horizon: 'duration beyond the horizon', proj: 'covered by an ongoing project', big: 'falls under an investment project (> GNF 6 billion of needs on the asset)', manual: 'removed from the programme' },
    toBtap: 'Refer to BTAP (PIP gate)', versions: 'Programme versions', vSave: (n) => `Save as version ${n} (proposal)`, vValidate: (n) => `Validate version ${n}`, proposed: 'proposed', validated: 'validated',
    vNone: 'No version saved.', vRule: 'Validation is done by another member of the ministry than the author of the proposal; it creates the scheduled interventions.', readOnly: 'Read only for your profile.',
    suiviIntro: 'Each intervention goes: scheduled → work order → in progress → completed → accepted. Each change adds a dated and signed version.',
    kind: { prev: 'Preventive', cur: 'Repair', visit: 'Visit', bascule: 'Project' }, num: 'No.', type: 'Type', planned: 'Planned month', ver: 'Version', mine: 'My actions only',
    next: { os: 'Issue the work order', cours: 'Start the works', real: 'Declare completed', recep: 'Accept (joint inspection)' }, visitReal: 'Visit completed', doCancel: 'Cancel the intervention', note: 'Comment', go: 'Confirm',
    nothing: 'No intervention.', histIntro: 'History starts when the asset was integrated in the system (existing assets) or when the project was programmed (assets created by a project).',
    pickAsset: 'Asset', pickEl: 'Element (optional)', allEls: 'Whole asset', since: (d) => `History since ${d}`, sinceProj: (p, d) => `History since project ${p} was programmed (${d})`,
    regVers: 'Register record versions', expXlsx: 'Export the history (workbook)', expDocx: 'Asset history sheet (Word)', expAll: 'Export the whole network (workbook)', noEv: 'No event.', who: 'By',
    survIntro: 'Everything that informs on the condition of the assets outside scheduled visits: reports from users and residents (photos, message, voice note, in French or a local language), drone and satellite detections. AI proposes technical data; an ANSR technician reviews each proposal before integration. An imminent risk detected automatically triggers an immediate alert to ANSR and the network manager, copied to AGEROUTE.',
    sigIntro: 'Users and residents report damage: photos, a written message or a voice note, in French or a local language. AI proposes an interpretation as technical data; an ANSR technician reviews and validates it before integration.',
    sigNew: 'Report damage', sigAsset: 'Asset or road concerned', sigLang: 'Language', sigText: 'Message (optional)', sigPhotos: 'Photos (up to 3)', sigVoice: 'Voice note', rec: 'Record', stop: 'Stop', sigSend: 'Send the report', sigMine: 'My reports', sigThanks: (id) => `Thank you: report ${id} recorded. A technician will review it.`,
    sigNoMic: 'No microphone available in this browser.', sigEmpty: 'Add a photo, a message or a voice note.', consent: 'I agree that this report (photos, message, voice note) is used for road maintenance. Do not show faces or number plates.',
    pipeline: { recu: 'Received', interp: 'To review', valide: 'Validated', rejete: 'Rejected', visite: 'Visit requested' }, voiceFict: (s) => `${s}-second voice note (fictitious recording)`, voice: 'Voice note',
    aiH: 'AI interpretation', aiProv: 'Engine', conf: 'Confidence', transl: 'Translation (French)', tech: 'Proposed technical data', risk: 'Imminent safety risk', yes: 'yes', no: 'no', action: 'Recommended action', reasons: 'Reasons',
    ctrl: 'Technician review', vValid: 'Validate and integrate', vReject: 'Reject', vVisit: 'Request a visit', motif: 'Reason or finding', sigVers: 'Report versions', from: 'Source',
    srcPublic: 'public page (QR code)', srcApp: 'application', qrH: 'Asset QR codes', qrIntro: 'To be fixed on the assets: the QR code opens the public report page with the asset filled in, no account needed.', print: 'Print', openPublic: 'Open the public page',
    archH: 'AI architecture', provSel: 'Interpretation engine', remoteOff: 'not configured (no service declared)', archTxt: 'Capture (public page, application, later WhatsApp or voice server) → media storage → multilingual speech recognition (Susu, Pular, Maninka, Kissi, Toma, Kpelle, French) → translation into French → extraction of technical data by a language model with an enforced schema → review and validation by a technician → integration (element, rating, need, history). Access keys stay on the server; the page only calls an endpoint of the organisation.',
    schema: 'Output schema', none: '—', alerts: (n) => `${n} alert${n > 1 ? 's' : ''}`, mod: 'Lead',
    reg: 'direct labour/contractor', heavy: 'heavy works', back: '← Back',
  },
};

export function createMaintBoard(el, ctx) {
  const { lang, esc, store, money } = ctx;
  const s = (k) => T[lang()][k];
  const nm = (o) => (o ? o[lang()] || o.fr : '');
  const E = () => lang() === 'en';
  const me = () => store.me();
  const R = () => me().role;
  const now = () => new Date();
  let simRun = null, srcF = '';
  let tab = 'prev', prevF = 'act', kindF = '', stF = 'open', mine = false, histCode = null, histEl = '', perimSel = null, open = null, msg = '', sigDraft = null;
  let elsCache = null;

  /* --- data */
  const assets = () => ctx.allAssets(); // the whole network: programmes and records do not depend on who is looking
  const elsOf = (code) => {
    if (!elsCache) {
      const parts = ctx.parts() || {}, cond = ctx.cond() || {};
      elsCache = {};
      for (const [k, arr] of Object.entries(parts)) { const cm = Object.fromEntries((cond[k] || []).map((e) => [e.c, e])); elsCache[k] = arr.map((e) => ({ ...(cm[e.c] || {}), ...e })); }
    }
    const M = state();
    return (elsCache[code] || []).map((e) => { const v = M.elv[e.c]; const last = v && v.length ? v[v.length - 1] : null; return last ? { ...e, nt: last.nt, k: last.k ?? e.k, d: last.d || e.d } : e; });
  };
  // contractors and supervision engineers follow maintenance works on the whole network; road users report anywhere
  const visibleAssets = () => (['team', 'none'].includes(me().perim) ? assets() : ctx.assets());
  const who = (role, moa = 'tp') => {
    const pick = { sect: moa === 'agri' ? 'm12' : 'm17', ageroute: 'm18', ansr: 'm19', entreprise: 'm6', controle: 'm7', btap: 'm5' }[role];
    const m = ctx.members().find((x) => x.id === pick) || me();
    return { name: m.name, org: m.org, role: m.role };
  };
  function state() {
    const st = store.state;
    if (!st.maint || st.maint.ver !== MAINT_VER) {
      st.maint = seed({ assets: assets().filter((a) => !a._added), elsOf: (c) => { const parts = ctx.parts() || {}, cond = ctx.cond() || {}; const cm = Object.fromEntries((cond[c] || []).map((e) => [e.c, e])); return (parts[c] || []).map((e) => ({ ...(cm[e.c] || {}), ...e })); }, now: now(), who, today: ymOf(now()) });
      seedSigs(st.maint);
      seedProg(st.maint);
    }
    if (!st.maint.tele) seedTele(st.maint, { elsOf, who, nm, E, stamp: () => store.stamp() });
    if (!st.maint.neutral) { // the platform is no longer named in stored records (data saved by earlier versions)
      for (const sg of st.maint.sigs || []) for (const v of sg.vers || []) { if (v.org === 'GIN²CO') v.org = 'Plateforme'; if (v.who === 'GIN²CO') v.who = 'Plateforme'; }
      st.maint.neutral = true;
    }
    return st.maint;
  }
  const stamp = () => store.stamp();
  let fieldRef = null;
  const fieldUi = () => fieldRef || (fieldRef = createField({ lang, esc, store, tv: ctx.tv, state, assets, elsOf, elName: (c, e) => elName(c, e), photo: ctx.photo,
    regV: (c) => (ctx.regVers ? ctx.regVers(c).length : 1), commit: () => store.commit('maint'), onClose: () => render() }));
  const sign = () => ({ who: me().name, org: me().org, role: me().role });

  /* --- user reports seeded from the samples */
  function seedSigs(M) {
    SAMPLES.forEach((x, i) => {
      const sg = { id: `S-2026-${String(i + 1).padStart(3, '0')}`, asset: x.asset, lang: x.lang, text: x.text || null, voice: x.voice || null, photos: [], photoSpec: x.photo, by: x.by, src: 'public', sim: x.sim || null, interp: null, vers: [] };
      const add = (st, when, w, note = '') => sg.vers.push({ v: sg.vers.length + 1, st, when, ...w, note });
      add('recu', x.when, { who: x.by, org: '—', role: 'usager' });
      M.sigs.push(sg);
      if (x.flow.includes('interp')) {
        const els = elsOf(x.asset);
        sg.interp = x.sim ? { provider: 'simulated', ok: true, ...x.sim } : rules(sg, els, iso(x.asset));
        add('interp', addMin(x.when, 1), { who: 'IA', org: 'Plateforme', role: 'ia' }, nm(PROVIDERS[sg.interp.provider]));
      }
      if (x.flow.includes('valide') || x.flow.includes('rejete')) {
        const ok = x.flow.includes('valide');
        const tch = who('ansr');
        if (ok) {
          const nt = x.tech && x.tech.nt != null ? x.tech.nt : sg.interp.nt;
          sg.result = { el: sg.interp.element, nt, risk: x.tech && x.tech.risk != null ? x.tech.risk : sg.interp.risk, defect: sg.interp.defect };
          const e = sg.interp.element;
          if (e && M.elv[e]) { const prev = M.elv[e][M.elv[e].length - 1]; if (nt > prev.nt) M.elv[e].push({ v: M.elv[e].length + 1, when: x.when.slice(0, 10), nt, d: sg.interp.defect.fr, src: L(`signalement ${sg.id} validé`, `report ${sg.id} validated`), who: tch.name }); }
        }
        add(ok ? 'valide' : 'rejete', `${addDays(x.when, 2)} 10:20`, tch, nm(x.tech.note));
        sg.el = sg.result ? sg.result.el : null;
      }
    });
  }
  const addMin = (w, n) => { const d = new Date(w.replace(' ', 'T')); d.setMinutes(d.getMinutes() + n); return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`; };
  const addDays = (w, n) => { const d = new Date(w.slice(0, 10)); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const iso = (code) => { const a = assets().find((x) => x.code === code); return a ? ctx.isolating(a) : false; };
  function seedProg(M) {
    M.params = { tp: { budget: 3e9, crews: 4, plant: 2, start: addMonths(ymOf(now()), 1) }, agri: { budget: 2e9, crews: 2, plant: 1, start: addMonths(ymOf(now()), 1) } };
    for (const p of ['tp', 'agri']) {
      const r = computePlan(M, p);
      const w = who('sect', p);
      M.prog[p].push({ v: 1, when: '2026-11-20 16:10', who: w.name, org: w.org, role: w.role, status: 'proposed', params: { ...M.params[p] }, items: r.items.map((n) => ({ el: n.el, start: n.start, cost: n.cost })), total: r.spent, note: E() ? 'automatic proposal' : 'proposition automatique' });
    }
  }
  function computePlan(M, perim) {
    const As = assets().filter((a) => ownerOf(a) === perim);
    const list = needs(M, As, elsOf, ctx.projectOf).filter((n) => !M.recs.some((r) => (r.els || []).includes(n.el) && stOf(r) === 'projet'));
    return plan(list, M.params[perim], M.locks[perim] || {});
  }

  /* --- rights (4.C) */
  const perimOK = (owner) => me().perim === owner;
  const can = {
    program: (owner) => R() === 'sect' && perimOK(owner),
    validate: (owner, last) => R() === 'sect' && perimOK(owner) && last && last.who !== me().name && last.status === 'proposed',
    progPrev: (al) => (al.by === 'ansr' ? R() === 'ansr' : R() === 'sect' && perimOK(al.by)),
    next: (r) => {
      const st = stOf(r);
      if (r.kind === 'visit') return st === 'prog' && R() === 'ansr' ? 'real' : null;
      if (st === 'prog') return (r.mod === 'ageroute' ? R() === 'ageroute' : R() === 'sect' && perimOK(r.owner)) ? 'os' : null;
      if (st === 'os' || st === 'cours') return (R() === 'entreprise' || (R() === 'sect' && perimOK(r.owner) && !r.mod)) ? (st === 'os' ? 'cours' : 'real') : null;
      if (st === 'real') return (r.mod === 'ageroute' ? R() === 'controle' : R() === 'ansr') ? 'recep' : null;
      return null;
    },
    cancel: (r) => ['prog', 'os'].includes(stOf(r)) && ((r.mod === 'ageroute' && R() === 'ageroute') || (R() === 'sect' && perimOK(r.owner)) || (r.kind === 'visit' && R() === 'ansr')),
    review: () => R() === 'ansr',
    report: () => ['usager', 'ansr'].includes(R()),
    ai: () => R() === 'admin',
    sim: () => ['ansr', 'admin', 'sect'].includes(R()),
  };

  /* --- mutations (all append-only) */
  function newRec(M, o) {
    M.seq += 1;
    const y = ymOf(now()).slice(0, 4);
    const r = { id: `INT-${y}-${String(M.seq).padStart(3, '0')}`, kind: o.kind, op: o.op || null, asset: o.asset, el: o.el || null, els: o.els || null, title: o.title, cost: o.cost || 0, mod: o.mod || null, owner: o.owner, src: o.src, vers: [] };
    r.vers.push({ v: 1, st: o.st || 'prog', when: stamp(), ...sign(), note: o.note || '', month: o.month || null });
    M.recs.push(r);
    return r;
  }
  function step(r, st, note = '') { r.vers.push({ v: r.vers.length + 1, st, when: stamp(), ...sign(), note, month: cur(r).month || null }); }
  function onAccept(M, r) {
    if (r.kind !== 'cur' || !r.el) return;
    const e = elsOf(r.asset).find((x) => x.c === r.el);
    if (e && (e.nt || 1) !== 1 && ctx.traceEl) ctx.traceEl(r.asset, elName(r.asset, r.el), e.nt || null, 1, nm(L(`réception ${r.id}`, `acceptance ${r.id}`)), { src: 'maint', right: 'acceptWorks' });
    const v = M.elv[r.el] || (M.elv[r.el] = []);
    v.push({ v: v.length + 1, when: stamp(), nt: 1, k: 0, d: E() ? 'No significant defect (after works)' : 'Aucun désordre significatif (après travaux)', src: L(`réception ${r.id}`, `acceptance ${r.id}`), who: me().name });
    refreshAsset(M, r.asset, L(`réception ${r.id} — ${e ? e.n : r.el}`, `acceptance ${r.id} — ${e ? e.n : r.el}`), { src: 'maint', right: 'acceptWorks' });
  }
  // asset rating = worst element rating; repair cost = sum of the element costs (same rules as the models)
  function refreshAsset(M, code, why, meta) {
    const els = elsOf(code); if (!els.length) return;
    const a = assets().find((x) => x.code === code); if (!a) return;
    const note = Math.max(...els.map((e) => e.nt || 1)), cout = els.reduce((x, e) => x + (e.k || 0), 0);
    if (note !== a.note || cout !== a.cout) ctx.updateAsset(code, { note, cout }, nm(why), meta);
  }

  /* --- inbox of the public page */
  async function ingest() {
    const M = state();
    const box = readInbox();
    if (!box.length) return;
    for (const it of box) {
      const id = `S-${it.when.slice(0, 4)}-${String(M.sigs.length + 1).padStart(3, '0')}`;
      const sg = { id, asset: it.asset, lang: it.lang, text: it.text || null, voice: it.audioSec || null, audio: it.audio || null, photos: it.photos || [], by: it.by || (E() ? 'Anonymous' : 'Anonyme'), byId: it.byId || null, src: it.src || 'public', geo: it.geo || null, sim: null, interp: null, vers: [] };
      sg.vers.push({ v: 1, st: 'recu', when: it.when, who: sg.by, org: '—', role: 'usager', note: '' });
      M.sigs.push(sg);
      await runAI(M, sg);
    }
    clearInbox(box.map((x) => x.tmp));
    store.commit('maint');
  }
  async function runAI(M, sg) {
    const r = await interpret(sg, elsOf(sg.asset), { provider: M.ai || 'rules', isolating: iso(sg.asset) });
    sg.interp = r;
    sg.vers.push({ v: sg.vers.length + 1, st: 'interp', when: stamp(), who: 'IA', org: 'Plateforme', role: 'ia', note: `${nm(PROVIDERS[r.provider])}${r.ok ? '' : ` — ${E() ? 'incomplete' : 'incomplète'}`}` });
  }

  /* --- small UI helpers */
  const badge = (txt, c) => `<span class="bv-badge" style="--c:${c}">${esc(txt)}</span>`;
  const ST_C = { late: '#A33A3A', due: '#D64545', soon: '#E0A100', ok: '#2E7D32', planned: '#3B5FC0' };
  const ETAT = ['', 'Bon', 'Moyen', 'Dégradé', 'Critique'];
  const ETAT_C = ctx.ETAT_C;
  const etat = (nt) => badge(ctx.tv(ETAT[nt] || '—'), ETAT_C[ETAT[nt]] || '#8A9BB0');
  const aName = (code) => { const a = assets().find((x) => x.code === code); return a ? `${code} — ${ctx.tv(a.type)}` : code; };
  const elName = (code, c) => { const e = elsOf(code).find((x) => x.c === c); return e ? `${c.slice(code.length + 1)} — ${e.n}` : c; };
  const monthLab = (ym) => { if (!ym) return '—'; const d = new Date(`${ym.slice(0, 7)}-01T00:00:00`); return d.toLocaleDateString(E() ? 'en-GB' : 'fr-FR', { month: 'short', year: 'numeric' }); };
  const leadOf = (r) => (r.mod === 'ageroute' ? s('by').ageroute : r.kind === 'visit' ? s('by').ansr : s('by')[r.owner]);
  const ownerSel = () => {
    if (me().perim === 'tp' || me().perim === 'agri') return me().perim;
    return perimSel || 'tp';
  };
  const statusSel = (name, val, opts) => `<select data-mt-f="${name}">${opts.map(([v, l]) => `<option value="${v}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;

  /* --- tab: preventive alerts */
  function renderPrev(M) {
    const all = preventive(M, visibleAssets(), elsOf, now());
    const cnt = (k) => all.filter((x) => x.status === k).length;
    const rows = all.filter((x) => (prevF === 'act' ? ['late', 'due', 'soon', 'planned'].includes(x.status) : !prevF || x.status === prevF) && (!kindF || x.op.k === kindF))
      .sort((x, y) => ['late', 'due', 'soon', 'planned', 'ok'].indexOf(x.status) - ['late', 'due', 'soon', 'planned', 'ok'].indexOf(y.status) || (x.due < y.due ? -1 : 1));
    const months6 = Array.from({ length: 6 }, (_, i) => addMonths(ymOf(now()), i));
    const row = (x) => {
      const key = `${x.code}|${x.op.k}`;
      const form = open === `p:${key}`;
      const act = x.open ? `<button type="button" class="sg-link" data-mt-goto="${esc(x.open.id)}">${esc(x.open.id)} →</button>`
        : can.progPrev(x) ? (form ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-mt-open="p:${esc(key)}">${esc(x.by === 'ansr' && ['vc', 'idp', 'post'].includes(x.op.k) ? s('visitDone') : s('program'))}</button>`) : '';
      const isVisit = ['vc', 'idp', 'post'].includes(x.op.k);
      return `<tr class="${x.status === 'late' ? 'mt-late' : ''}"><td><button type="button" class="sg-link" data-mt-hist="${esc(x.code)}">${esc(x.code)}</button><small class="mt-sub">${esc(ctx.tv(x.a.type))}</small></td>
        <td>${esc(nm(x.op.n))}<small class="mt-sub">${esc(s('by')[x.by] || x.by)}</small></td><td class="mono">${esc(x.last || '—')}</td>
        <td class="mono">${x.months ? `${x.base} → <b>${x.months}</b> ${esc(s('months'))}` : '—'}</td><td class="mono">${esc(monthLab(x.due))}</td><td>${badge(s('st')[x.status], ST_C[x.status])}</td>
        <td><ul class="mt-why">${x.fx.map((f) => `<li>${esc(nm(f.why))}${f.x && f.x !== 1 ? ` (× ${String(f.x).replace('.', E() ? '.' : ',')})` : ''}</li>`).join('')}${x.season ? `<li>${esc(nm(x.season))}</li>` : ''}${!x.fx.length && !x.season ? `<li class="bv-muted">${E() ? 'base interval' : 'intervalle de base'}</li>` : ''}</ul></td>
        <td>${act}${form ? `<div class="mt-form" data-mt-pform="${esc(key)}">
          ${isVisit && R() === 'ansr' ? `<label>${esc(s('obs'))}<input type="text" data-mt-in="obs" maxlength="160"></label>
            <label>${esc(s('newNote'))}<select data-mt-in="note"><option value="">${esc(s('keep'))}</option>${[1, 2, 3, 4].map((n) => `<option value="${n}">${n} — ${esc(ctx.tv(ETAT[n]))}</option>`).join('')}</select></label>
            <div class="mt-row"><button type="button" class="btn btn-primary btn-sm" data-mt-visit="${esc(key)}">${esc(s('save'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-close>${esc(s('cancel'))}</button></div>`
          : `<label>${esc(s('month'))}<select data-mt-in="month">${months6.map((m) => `<option value="${m}">${esc(monthLab(m))}</option>`).join('')}</select></label>
            <div class="mt-row"><button type="button" class="btn btn-primary btn-sm" data-mt-prog="${esc(key)}">${esc(s('save'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-close>${esc(s('cancel'))}</button></div>`}</div>` : ''}</td></tr>`;
    };
    return `<p class="sd-intro">${esc(s('prevIntro'))}</p>
      <div class="mt-kpis">${['late', 'due', 'soon', 'planned'].map((k) => `<button type="button" class="mt-kpi${prevF === k ? ' is-on' : ''}" data-mt-kpi="${k}" style="--c:${ST_C[k]}"><b>${cnt(k)}</b><span>${esc(s('st')[k])}</span></button>`).join('')}</div>
      <div class="pl-bar mt-filters"><label>${esc(s('status'))} ${statusSel('prev', prevF, [['act', E() ? 'To handle' : 'À traiter'], ['', s('all')], ...['late', 'due', 'soon', 'planned', 'ok'].map((k) => [k, s('st')[k]])])}</label>
        <label>${esc(s('op'))} ${statusSel('kind', kindF, [['', s('all')], ...OPS.map((o) => [o.k, nm(o.n)]), ['eol', E() ? 'End of service life' : 'Fin de durée de vie']])}</label></div>
      <div class="bv-table-wrap"><table class="bv-table mt-table"><thead><tr><th>${esc(s('asset'))}</th><th>${esc(s('op'))}</th><th>${esc(s('last'))}</th><th>${esc(s('interval'))}</th><th>${esc(s('due'))}</th><th>${esc(s('status'))}</th><th>${esc(s('why'))}</th><th>${esc(s('act'))}</th></tr></thead>
      <tbody>${rows.map(row).join('') || `<tr><td colspan="8" class="bv-muted">${esc(s('nothing'))}</td></tr>`}</tbody></table></div>`;
  }

  /* --- tab: 12-month repair programme */
  function renderCur(M) {
    const P = ownerSel();
    const r = computePlan(M, P);
    const prm = M.params[P];
    const editable = can.program(P);
    const V = M.prog[P] || [];
    const last = V[V.length - 1];
    const lab = (n) => (n.heavy ? (E() ? 'AGEROUTE + supervision' : 'AGEROUTE + contrôle') : `${P === 'tp' ? 'DNI' : (E() ? 'Agri. BSD' : 'BSD Agri.')} · ${s('reg')}`);
    const cells = (n) => r.months.map((m) => { const on = n.months && n.months.includes(m); const rain = RAIN.includes(Number(m.slice(5))); return `<td class="mt-cell${rain ? ' is-rain' : ''}${on ? (n.urgent ? ' is-urg' : ' is-on') : ''}" title="${esc(monthLab(m))}"></td>`; }).join('');
    const sel = (n) => `<select data-mt-lock="${esc(n.key)}"${editable ? '' : ' disabled'} aria-label="${esc(s('place'))}"><option value="">${esc(s('auto'))}</option>${r.months.map((m) => `<option value="${m}"${n.manual && n.start === m ? ' selected' : ''}>${esc(monthLab(m))}</option>`).join('')}<option value="out">${esc(s('outProg'))}</option></select>`;
    const row = (n, i) => `<tr><td class="num">${i + 1}</td><td><button type="button" class="sg-link" data-mt-hist="${esc(n.code)}" data-mt-histel="${esc(n.el)}">${esc(n.code)}</button> · ${esc(elName(n.code, n.el))}${n.safety ? ' <span class="sf-ico" title="' + esc(E() ? 'Imminent safety risk' : 'Risque sécuritaire imminent') + '">⚠</span>' : ''}</td>
      <td>${etat(n.nt)}</td><td class="mt-def">${esc(n.d || '')}</td><td class="num mono">${esc(ctx.fmt(n.cost))}</td><td><small>${esc(lab(n))}</small></td>${cells(n)}<td>${sel(n)}${n.urgent ? `<small class="mt-warn">${esc(s('urgent'))}</small>` : ''}${n.over ? `<small class="mt-warn">${esc(s('over'))}</small>` : ''}</td></tr>`;
    const head = `<tr><th>${esc(s('rank'))}</th><th>${esc(s('el'))}</th><th>${esc(s('cond'))}</th><th>${esc(s('defect'))}</th><th>${esc(s('cost'))}</th><th>${esc(s('lead'))}</th>${r.months.map((m) => `<th class="mt-mh${RAIN.includes(Number(m.slice(5))) ? ' is-rain' : ''}">${esc(monthLab(m).replace(/\.? \d{4}$/, '').slice(0, 4))}<small>${m.slice(2, 4)}</small></th>`).join('')}<th>${esc(s('place'))}</th></tr>`;
    const use = (lab2, arr, max) => `<tr class="mt-use"><td></td><td colspan="5">${esc(lab2)} (max ${max})</td>${arr.map((x) => `<td class="mt-cell mono${x > max ? ' is-over' : ''}">${x || ''}</td>`).join('')}<td></td></tr>`;
    const outBy = {};
    for (const n of r.out) (outBy[n.why] = outBy[n.why] || []).push(n);
    const bigAssets = [...new Set((outBy.big || []).map((n) => n.code))];
    const vrow = (v) => `<tr><td class="mono">v${v.v}</td><td class="mono">${esc(v.when)}</td><td>${esc(v.who)} <small>(${esc(v.org)})</small></td><td>${badge(v.status === 'validated' ? s('validated') : s('proposed'), v.status === 'validated' ? '#2E7D32' : '#E0A100')}</td><td class="num">${v.items.length}</td><td class="num mono">${esc(money(v.total))}</td><td>${esc(v.note || '')}</td></tr>`;
    return `<p class="sd-intro">${esc(s('curIntro'))}</p>
      ${['tp', 'agri'].includes(me().perim) ? `<p class="mt-perim"><b>${esc(s('perim'))} :</b> ${esc(P === 'tp' ? s('perimTp') : s('perimAgri'))}</p>` : `<div class="pl-bar"><label>${esc(s('perim'))} <select data-mt-f="perim"><option value="tp"${P === 'tp' ? ' selected' : ''}>${esc(s('perimTp'))}</option><option value="agri"${P === 'agri' ? ' selected' : ''}>${esc(s('perimAgri'))}</option></select></label></div>`}
      <div class="mt-params">
        <label>${esc(s('budget'))}<input type="number" step="500000000" min="0" data-mt-p="budget" value="${prm.budget}"${editable ? '' : ' disabled'}><small>${esc(money(prm.budget))}</small></label>
        <label>${esc(s('crews'))}<input type="number" min="0" max="20" data-mt-p="crews" value="${prm.crews}"${editable ? '' : ' disabled'}></label>
        <label>${esc(s('plant'))}<input type="number" min="0" max="10" data-mt-p="plant" value="${prm.plant}"${editable ? '' : ' disabled'}></label>
        <label>${esc(s('start'))}<input type="month" data-mt-p="start" value="${prm.start}"${editable ? '' : ' disabled'}></label>
      </div>
      <p class="bv-muted mt-rain">☔ ${esc(s('rain'))}${editable ? '' : ` · ${esc(s('readOnly'))}`}</p>
      <div class="mt-sum"><span><b>${esc(s('spent'))}</b> ${esc(money(r.spent))} · ${r.items.length}</span><span><b>${esc(s('left'))}</b> ${esc(money(r.left))}</span><span><b>${esc(s('outH'))}</b> ${r.out.length}</span></div>
      <div class="bv-table-wrap"><table class="bv-table mt-gantt"><thead>${head}</thead><tbody>${r.items.map(row).join('') || `<tr><td colspan="${7 + r.months.length}" class="bv-muted">${esc(s('nothing'))}</td></tr>`}
        ${use(s('useCrews'), r.crewsUse, prm.crews)}${use(s('usePlant'), r.plantUse, prm.plant)}</tbody></table></div>
      <h4 class="bv-h mt-h">${esc(s('outH'))} (${r.out.length})</h4>
      ${Object.entries(outBy).map(([k, arr]) => `<details class="mt-out"${k === 'big' ? ' open' : ''}><summary><b>${esc(s('why2')[k])}</b> — ${arr.length} · ${esc(money(arr.reduce((x, n) => x + n.cost, 0)))}</summary>
        <ul>${arr.map((n) => `<li>${esc(n.code)} · ${esc(elName(n.code, n.el))} ${etat(n.nt)} <span class="mono">${esc(ctx.fmt(n.cost))}</span>${n.proj ? ` — ${esc(n.proj)}` : ''}${k === 'manual' && editable ? ` <button type="button" class="sg-link" data-mt-unlock="${esc(n.key)}">${E() ? 'put back' : 'remettre'}</button>` : ''}</li>`).join('')}</ul>
        ${k === 'big' && editable ? bigAssets.map((c) => `<button type="button" class="btn btn-ghost btn-sm" data-mt-btap="${esc(c)}">${esc(s('toBtap'))} — ${esc(c)}</button>`).join(' ') : ''}</details>`).join('')}
      <h4 class="bv-h mt-h">${esc(s('versions'))}</h4>
      ${V.length ? `<div class="bv-table-wrap"><table class="bv-table"><thead><tr><th>${esc(s('ver'))}</th><th>Date</th><th>${esc(s('who'))}</th><th>${esc(s('status'))}</th><th>${E() ? 'Lines' : 'Lignes'}</th><th>${esc(s('spent'))}</th><th>${esc(s('note'))}</th></tr></thead><tbody>${V.slice().reverse().map(vrow).join('')}</tbody></table></div>` : `<p class="bv-muted">${esc(s('vNone'))}</p>`}
      <p class="bv-muted">${esc(s('vRule'))}</p>
      <div class="mt-row">${editable ? `<button type="button" class="btn btn-ghost" data-mt-vsave="${P}">${esc(s('vSave')(V.length + 1))}</button>` : ''}${can.validate(P, last) ? `<button type="button" class="btn btn-primary" data-mt-vok="${P}">${esc(s('vValidate')(last.v))}</button>` : ''}</div>`;
  }

  /* --- tab: follow-up */
  function renderSuivi(M) {
    const vis = new Set(visibleAssets().map((a) => a.code));
    const recs = M.recs.filter((r) => vis.has(r.asset) && (!kindF || r.kind === kindF) && (stF === 'open' ? isOpen(r) : !stF || stOf(r) === stF) && (!mine || can.next(r) || can.cancel(r)))
      .sort((x, y) => (cur(x).when < cur(y).when ? 1 : -1));
    const row = (r) => {
      const c = cur(r), nx = can.next(r), cn = can.cancel(r), isO = open === `r:${r.id}`;
      return `<tr id="mt-${esc(r.id)}" class="${isO ? 'is-open' : ''}"><td class="mono"><button type="button" class="sg-link" data-mt-open="r:${esc(r.id)}">${esc(r.id)}</button></td>
        <td><button type="button" class="sg-link" data-mt-hist="${esc(r.asset)}"${r.el ? ` data-mt-histel="${esc(r.el)}"` : ''}>${esc(r.asset)}</button>${r.el ? `<small class="mt-sub">${esc(elName(r.asset, r.el))}</small>` : ''}</td>
        <td>${esc(nm(r.title))}</td><td>${esc(s('kind')[r.kind])}</td><td><small>${esc(leadOf(r))}</small></td><td class="num mono">${r.cost ? esc(ctx.fmt(r.cost)) : '—'}</td>
        <td class="mono">${esc(monthLab(r.vers[0].month))}</td><td>${badge(nm(STATUS[c.st]), STATUS_C[c.st])}</td><td class="mono">v${c.v}</td>
        <td>${nx || cn ? `<button type="button" class="btn btn-ghost btn-sm" data-mt-open="r:${esc(r.id)}">${esc(nx ? (r.kind === 'visit' ? s('visitReal') : s('next')[nx]) : s('doCancel'))}</button>` : ''}</td></tr>
        ${isO ? `<tr class="mt-detail"><td colspan="10"><div class="mt-dgrid"><div><h5 class="pl-h5">${esc(E() ? 'Versions (none is overwritten)' : 'Versions (aucune n’est écrasée)')}</h5><ol class="mt-vers">${r.vers.map((v) => `<li><span class="mono">v${v.v} · ${esc(v.when)}</span> — ${badge(nm(STATUS[v.st]), STATUS_C[v.st])} ${esc(v.who)} <small>(${esc(v.org)})</small>${v.note ? ` — ${esc(v.note)}` : ''}</li>`).join('')}</ol>
          <p class="bv-muted">${esc(s('from'))} : ${esc(nm(r.src))}</p></div>
          ${nx || cn ? `<div class="mt-form"><label>${esc(s('note'))}<input type="text" data-mt-in="note" maxlength="160"></label>
            ${r.kind === 'visit' && nx ? `<label>${esc(s('newNote'))}<select data-mt-in="vnote"><option value="">${esc(s('keep'))}</option>${[1, 2, 3, 4].map((n) => `<option value="${n}">${n} — ${esc(ctx.tv(ETAT[n]))}</option>`).join('')}</select></label>` : ''}
            <div class="mt-row">${nx ? `<button type="button" class="btn btn-primary btn-sm" data-mt-next="${esc(r.id)}">${esc(r.kind === 'visit' ? s('visitReal') : s('next')[nx])}</button>` : ''}${cn ? `<button type="button" class="btn btn-ghost btn-sm" data-mt-cancel="${esc(r.id)}">${esc(s('doCancel'))}</button>` : ''}</div></div>` : ''}</div></td></tr>` : ''}`;
    };
    return `<p class="sd-intro">${esc(s('suiviIntro'))}</p>
      <div class="pl-bar mt-filters"><label>${esc(s('status'))} ${statusSel('st', stF, [['open', E() ? 'Open' : 'En cours de traitement'], ['', s('all')], ...Object.keys(STATUS).map((k) => [k, nm(STATUS[k])])])}</label>
        <label>${esc(s('type'))} ${statusSel('kind', kindF, [['', s('all')], ...['prev', 'cur', 'visit', 'bascule'].map((k) => [k, s('kind')[k]])])}</label>
        <label class="sg-cb"><input type="checkbox" data-mt-mine${mine ? ' checked' : ''}> ${esc(s('mine'))}</label></div>
      <div class="bv-table-wrap"><table class="bv-table mt-table"><thead><tr><th>${esc(s('num'))}</th><th>${esc(s('asset'))}</th><th>${E() ? 'Intervention' : 'Intervention'}</th><th>${esc(s('type'))}</th><th>${esc(s('lead'))}</th><th>${esc(s('cost'))}</th><th>${esc(s('planned'))}</th><th>${esc(s('status'))}</th><th>${esc(s('ver'))}</th><th>${esc(s('act'))}</th></tr></thead>
      <tbody>${recs.map(row).join('') || `<tr><td colspan="10" class="bv-muted">${esc(s('nothing'))}</td></tr>`}</tbody></table></div>`;
  }

  /* --- tab: history */
  function histData(code, el = '') {
    const M = state();
    const a = assets().find((x) => x.code === code);
    const regVers = ctx.regVers(code);
    return { a, ev: historyOf(M, code, { el: el || null, regVers, projects: ctx.projects(), steps: ctx.steps, integ: M.integ[code] || (a && a._added ? null : GO_LIVE), newAssetProj: a && a.proj }), regVers };
  }
  function renderHist() {
    const As = visibleAssets();
    if (!histCode || !As.some((a) => a.code === histCode)) histCode = As[0] ? As[0].code : null;
    if (!histCode) return `<p class="bv-muted">${esc(s('nothing'))}</p>`;
    const M = state();
    const { a, ev, regVers } = histData(histCode, histEl);
    const P = a.proj ? ctx.projects().find((p) => p.id === a.proj) : null;
    const KIND_C = { integ: '#0D2B5C', reg: '#5A6B82', proj: '#7A5BB1', cur: '#3B5FC0', prev: '#2E7D32', visit: '#00A0A8', el: '#B5651D', sig: '#E0A100' };
    const KIND_L = { integ: E() ? 'Integration' : 'Intégration', reg: E() ? 'Register' : 'Registre', proj: E() ? 'Project' : 'Projet', cur: s('kind').cur, prev: s('kind').prev, visit: s('kind').visit, el: E() ? 'Element' : 'Élément', sig: E() ? 'Report' : 'Signalement', bascule: s('kind').bascule };
    const fields = ['note', 'cout', 'inspection', 'tmja', 'iri', 'obs'];
    const fl = { note: E() ? 'Rating' : 'Note', cout: E() ? 'Cost' : 'Coût', inspection: 'Inspection', tmja: E() ? 'AADT' : 'TMJA', iri: 'IRI', obs: E() ? 'Notes' : 'Observation' };
    const val = (k, v) => (v == null || v === '' ? '—' : k === 'cout' || k === 'tmja' ? ctx.fmt(v) : String(v));
    return `<p class="sd-intro">${esc(s('histIntro'))}</p>
      <div class="pl-bar mt-filters"><label>${esc(s('pickAsset'))} <select data-mt-f="hist">${As.map((x) => `<option value="${esc(x.code)}"${x.code === histCode ? ' selected' : ''}>${esc(x.code)} — ${esc(ctx.tv(x.type))}</option>`).join('')}</select></label>
        <label>${esc(s('pickEl'))} <select data-mt-f="histel"><option value="">${esc(s('allEls'))}</option>${elsOf(histCode).map((e) => `<option value="${esc(e.c)}"${e.c === histEl ? ' selected' : ''}>${esc(elName(histCode, e.c))}</option>`).join('')}</select></label>
        <span class="mt-exp">${ctx.canReport() ? `<button type="button" class="btn btn-ghost btn-sm" data-mt-exp="historique" data-arg="${esc(histCode)}">${esc(s('expXlsx'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-exp="ficheHist" data-arg="${esc(histCode)}">${esc(s('expDocx'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-exp="historique" data-arg="">${esc(s('expAll'))}</button>` : ''}</span></div>
      <p class="mt-since">${esc(P ? s('sinceProj')(P.code || P.id, P.start) : s('since')((M.integ[histCode] || GO_LIVE)))} · ${ctx.canMap() ? `<button type="button" class="sg-link" data-mt-map="${esc(histCode)}">${E() ? 'Show on the map' : 'Voir sur la carte'}</button> · <button type="button" class="sg-link" data-mt-3d="${esc(histCode)}">${E() ? 'Open the 3D model' : 'Ouvrir la maquette 3D'}</button>` : ''}</p>
      <div class="mt-hgrid"><ol class="mt-tl">${ev.map((e) => `<li style="--c:${KIND_C[e.kind] || '#5A6B82'}"><span class="mt-tl-d mono">${esc(String(e.when).slice(0, 16))}</span><span class="mt-tl-k">${esc(KIND_L[e.kind] || e.kind)}</span><p>${esc(nm(e.t))}</p>${e.who ? `<small>${esc(s('who'))} : ${esc(e.who)}</small>` : ''}</li>`).join('') || `<li>${esc(s('noEv'))}</li>`}</ol>
      ${histEl ? '' : `<div><h5 class="pl-h5">${esc(s('regVers'))}</h5><div class="bv-table-wrap"><table class="bv-table mt-regv"><thead><tr><th>${esc(s('ver'))}</th><th>Date</th>${fields.map((k) => `<th>${esc(fl[k])}</th>`).join('')}<th>${E() ? 'Reason' : 'Motif'}</th></tr></thead><tbody>
        ${regVers.slice().reverse().map((v, i, arr) => { const prev = arr[i + 1]; return `<tr><td class="mono">v${v.v}</td><td class="mono">${esc(String(v.when).slice(0, 10))}</td>${fields.map((k) => `<td class="${prev && String(prev.data[k] ?? '') !== String(v.data[k] ?? '') ? 'mt-chg' : ''}">${esc(val(k, v.data[k]))}</td>`).join('')}<td><small>${esc(v.why)} — ${esc(v.who)}</small></td></tr>`; }).join('')}</tbody></table></div></div>`}</div>`;
  }

  /* --- tab: user reports */
  const photoUrl = (sg, i) => (sg.photoSpec ? ctx.photo({ code: `${sg.id}-${i}`, name: aName(sg.asset), props: sg.photoSpec }, i ? 'detail' : 'overview') : null);
  const srcLab = (sg) => (sg.src === 'terrain' ? (E() ? 'Field · smartphone, offline' : 'Terrain · smartphone, hors ligne') : sg.src === 'drone' ? `${E() ? 'Drone · campaign' : 'Drone · campagne'} ${sg.mission}` : `Satellite · ${sg.sensor}${sg.pass ? ` · ${sg.pass}` : ''}`);
  const isTer = (sg) => sg && sg.src === 'terrain';
  function sigCard(sg, M) {
    const c = sg.vers[sg.vers.length - 1];
    const ai = sg.interp;
    const els = elsOf(sg.asset);
    const isO = open === `s:${sg.id}`;
    const own = sg.byId ? sg.byId === me().id : sg.by === me().name; // nobody validates the data they collected
    const reviewing = can.review() && ['interp', 'recu'].includes(c.st) && !own;
    const lg = LANGS.find((x) => x[0] === sg.lang);
    const thumbs = sg.img ? `<img src="${sg.img}" alt="${esc(E() ? 'Field picture taken on the smartphone' : 'Photo prise sur le smartphone')}">` : sg.sat ? [0, 1].map((i) => `<img src="${satImage(sg.sat, sg.id, i)}" alt="${esc(E() ? 'Satellite image (fictitious illustration)' : 'Image satellite (illustration fictive)')}">`).join('') : sg.photoSpec ? [0, 1].map((i) => photoUrl(sg, i)).filter(Boolean).map((u) => `<img src="${u}" alt="${esc(E() ? 'Photo of the report (fictitious illustration)' : 'Photo du signalement (illustration fictive)')}">`).join('')
      : (sg.photos || []).map((k) => `<img data-mt-media="${esc(k)}" alt="${esc(E() ? 'Photo sent by the user' : 'Photo envoyée par l’usager')}">`).join('');
    const audio = sg.audio ? `<audio controls data-mt-media="${esc(sg.audio)}"></audio>` : sg.voice ? `<p class="mt-voice">🎙 ${esc(s('voiceFict')(sg.voice))}</p>` : '';
    return `<article class="hm-card mt-sig" id="mt-${esc(sg.id)}"><header><h4 class="bv-h">${esc(sg.id)} · ${esc(aName(sg.asset))}</h4>${badge(nm(SIG_ST[c.st]), SIG_C[c.st])}</header>
      <p class="mt-meta">${esc(sg.vers[0].when)} · ${isObs(sg) || isTer(sg) ? `<b class="mt-src mt-src-${esc(sg.src)}">${esc(srcLab(sg))}</b>` : `${esc(lg ? nm(lg[1]) : sg.lang)} · ${esc(sg.src === 'public' ? s('srcPublic') : s('srcApp'))}`} · ${esc(sg.by)}</p>
      ${sg.alert && c.st === 'interp' ? `<p class="sf-alert" role="alert"><span aria-hidden="true">⚠</span> ${esc(E() ? 'Automatic alert: restriction or closure recommended — waiting for a technician’s inspection' : 'Alerte automatique : restriction ou fermeture recommandée — en attente du constat d’un technicien')} (${esc(sg.alert.when)})</p>` : ''}
      ${sg.sum ? `<p class="mt-obs">${esc(nm(sg.sum))}</p>` : ''}
      <div class="mt-media">${thumbs}</div>${audio}${sg.text ? `<blockquote>${esc(sg.text)}</blockquote>` : ''}
      ${ai ? `<div class="mt-ai"><h5 class="pl-h5">${esc(s('aiH'))} <small>· ${esc(s('aiProv'))} : ${esc(nm(PROVIDERS[ai.provider] || OBS_PROVIDERS[ai.provider]))}${ai.confidence != null ? ` · ${esc(s('conf'))} ${Math.round(ai.confidence * 100)} %` : ''}</small></h5>
        ${ai.translation && sg.lang !== 'fr' ? `<p><b>${esc(s('transl'))} :</b> « ${esc(ai.translation)} »</p>` : ''}
        ${ai.ok ? `<table class="bv-kv"><tr><th>${esc(s('el'))}</th><td>${esc(ai.element ? elName(sg.asset, ai.element) : '—')}</td></tr><tr><th>${esc(s('defect'))}</th><td>${esc(nm(ai.defect))}</td></tr>${ai.measure ? `<tr><th>${esc(E() ? 'Measurement' : 'Mesure')}</th><td>${esc(nm(ai.measure))}</td></tr>` : ''}<tr><th>${esc(s('cond'))}</th><td>${ai.nt ? etat(ai.nt) : '—'}</td></tr><tr><th>${esc(s('risk'))}</th><td>${ai.risk ? `<b class="mt-warn">⚠ ${esc(s('yes'))}</b>` : esc(s('no'))}</td></tr><tr><th>${esc(s('action'))}</th><td>${esc(nm(ai.action))}</td></tr></table>` : ''}
        ${(ai.why || []).length ? `<details><summary>${esc(s('reasons'))}</summary><ul>${ai.why.map((w) => `<li>${esc(nm(w))}</li>`).join('')}</ul></details>` : ''}</div>` : ''}
      ${sg.result ? `<p class="mt-res">✔ ${esc(E() ? 'Integrated' : 'Intégré')} : ${esc(sg.result.el ? elName(sg.asset, sg.result.el) : sg.asset)} — ${etat(sg.result.nt)}${sg.result.risk ? ' ⚠' : ''}</p>` : ''}
      ${reviewing ? (isO ? `<div class="mt-form mt-review" data-mt-review="${esc(sg.id)}"><h5 class="pl-h5">${esc(s('ctrl'))}</h5>
          <label>${esc(s('el'))}<select data-mt-in="el">${els.map((e) => `<option value="${esc(e.c)}"${ai && ai.element === e.c ? ' selected' : ''}>${esc(elName(sg.asset, e.c))} (${e.nt})</option>`).join('')}</select></label>
          <label>${esc(s('defect'))}<input type="text" data-mt-in="def" value="${esc(ai && ai.defect ? nm(ai.defect) : '')}" maxlength="160"></label>
          <label>${esc(s('cond'))}<select data-mt-in="nt">${[1, 2, 3, 4].map((n) => `<option value="${n}"${(ai && ai.nt === n) || (!ai?.nt && n === 3) ? ' selected' : ''}>${n} — ${esc(ctx.tv(ETAT[n]))}</option>`).join('')}</select></label>
          <label class="sg-cb"><input type="checkbox" data-mt-in="risk"${ai && ai.risk ? ' checked' : ''}> ${esc(s('risk'))}</label>
          <label>${esc(s('motif'))}<input type="text" data-mt-in="note" maxlength="200"></label>
          <div class="mt-row"><button type="button" class="btn btn-primary btn-sm" data-mt-sok="${esc(sg.id)}">${esc(s('vValid'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-svisit="${esc(sg.id)}">${esc(s('vVisit'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-sno="${esc(sg.id)}">${esc(s('vReject'))}</button></div></div>`
        : `<button type="button" class="btn btn-primary btn-sm" data-mt-open="s:${esc(sg.id)}">${esc(s('ctrl'))}</button>`) : can.review() && own && ['interp', 'recu'].includes(c.st) ? `<p class="mt-own">${esc(E() ? 'You collected this observation: its review falls to another ANSR agent (nobody validates the data they collected).' : 'Vous avez collecté cette observation : son contrôle revient à un autre agent de l’ANSR (personne ne valide les données qu’il a collectées).')}</p>` : ''}
      <details class="mt-svers"><summary>${esc(s('sigVers'))} (${sg.vers.length})</summary><ol class="mt-vers">${sg.vers.map((v) => `<li><span class="mono">v${v.v} · ${esc(v.when)}</span> — ${esc(nm(SIG_ST[v.st]))} · ${esc(v.who)}${v.note ? ` — ${esc(v.note)}` : ''}</li>`).join('')}</ol></details></article>`;
  }
  function sigForm() {
    const As = assets();
    const d = sigDraft || (sigDraft = { asset: As[0] ? As[0].code : '', lang: 'fr', text: '', photos: [], audio: null, audioSec: 0 });
    return `<form class="hm-card mt-sigform" data-mt-sigform><h4 class="bv-h">${esc(s('sigNew'))}</h4>
      <label>${esc(s('sigAsset'))}<select data-mt-d="asset">${As.map((a) => `<option value="${esc(a.code)}"${a.code === d.asset ? ' selected' : ''}>${esc(a.code)} — ${esc(ctx.tv(a.type))}</option>`).join('')}</select></label>
      <label>${esc(s('sigLang'))}<select data-mt-d="lang">${LANGS.map(([k, l]) => `<option value="${k}"${k === d.lang ? ' selected' : ''}>${esc(nm(l))}</option>`).join('')}</select></label>
      <label>${esc(s('sigPhotos'))}<input type="file" accept="image/*" capture="environment" multiple data-mt-d="photos"></label><div class="mt-media" data-mt-prev>${d.photos.map((p) => `<img src="${p.url}" alt="">`).join('')}</div>
      <label>${esc(s('sigText'))}<textarea rows="3" maxlength="600" data-mt-d="text">${esc(d.text)}</textarea></label>
      <div class="mt-row"><span>${esc(s('sigVoice'))} :</span><button type="button" class="btn btn-ghost btn-sm" data-mt-rec>${esc(d.recording ? s('stop') : s('rec'))}</button>${d.audio ? `<audio controls src="${d.audio.url}"></audio>` : ''}</div>
      <label class="sg-cb"><input type="checkbox" data-mt-d="consent"${d.consent ? ' checked' : ''}> ${esc(s('consent'))}</label>
      <p class="pf-msg" data-mt-sigmsg${msg ? '' : ' hidden'}>${esc(msg)}</p>
      <button type="submit" class="btn btn-primary">${esc(s('sigSend'))}</button></form>`;
  }
  function renderSig(M) {
    const vis = new Set(visibleAssets().map((a) => a.code));
    if (R() === 'usager') {
      const mineS = M.sigs.filter((x) => x.byId === me().id);
      return `<p class="sd-intro">${esc(s('sigIntro'))}</p><div class="mt-sgrid">${sigForm()}<div><h4 class="bv-h">${esc(s('sigMine'))} (${mineS.length})</h4>${mineS.slice().reverse().map((x) => sigCard(x, M)).join('') || `<p class="bv-muted">${esc(s('nothing'))}</p>`}</div></div>`;
    }
    const TP = teleParts(M);
    const S = M.sigs.filter((x) => vis.has(x.asset) && (!srcF || (srcF === 'usager' ? !isObs(x) && !isTer(x) : x.src === srcF)));
    const by = (k) => S.filter((x) => x.vers[x.vers.length - 1].st === k);
    const order = ['interp', 'recu', 'visite', 'valide', 'rejete'];
    const cfg = remoteConfig();
    return `<p class="sd-intro">${esc(s('survIntro'))}</p>
      ${TP.alerts}
      ${R() === 'ansr' ? `<section class="mt-panel fd-entry"><h4 class="bv-h">${esc(E() ? 'Field collection on a smartphone' : 'Collecte terrain sur smartphone')}</h4>
        <p class="bv-muted">${esc(E() ? 'Without a network: picture, embedded AI that proposes the defect and the rating, records kept on the phone until synchronisation, then review by another agent.' : 'Sans réseau : photo, IA embarquée qui propose le désordre et la note, enregistrements gardés sur le téléphone jusqu’à la synchronisation, puis contrôle par un autre agent.')}</p>
        <button type="button" class="btn btn-primary btn-sm" data-mt-field>📱 ${esc(E() ? 'Open field mode' : 'Ouvrir le mode terrain')}</button></section>` : ''}
      <div class="mt-kpis">${order.map((k) => `<span class="mt-kpi" style="--c:${SIG_C[k]}"><b>${by(k).length}</b><span>${esc(s('pipeline')[k])}</span></span>`).join('')}<span class="mt-kpi" style="--c:#D64545"><b>${TP.nAlerts}</b><span>${esc(E() ? 'Automatic alerts' : 'Alertes automatiques')}</span></span></div>
      ${TP.sim}
      <h4 class="bv-h mt-qh">${esc(E() ? 'Review queue — all sources' : 'File de contrôle — toutes sources')}</h4>
      <div class="pl-bar mt-filters"><label>${esc(E() ? 'Source' : 'Source')} <select data-mt-f="src">${[['', E() ? 'All' : 'Toutes'], ['usager', E() ? 'Users and residents' : 'Usagers et populations'], ['terrain', E() ? 'Field (smartphone)' : 'Terrain (smartphone)'], ['drone', 'Drone'], ['satellite', 'Satellite']].map(([v, l]) => `<option value="${v}"${v === srcF ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
      <div class="mt-sgrid">${can.report() ? sigForm() : ''}<div class="mt-slist">${S.slice().sort((x, y) => order.indexOf(x.vers[x.vers.length - 1].st) - order.indexOf(y.vers[y.vers.length - 1].st) || (x.vers[0].when < y.vers[0].when ? 1 : -1)).map((x) => sigCard(x, M)).join('') || `<p class="bv-muted">${esc(s('nothing'))}</p>`}</div></div>
      ${TP.camps}${TP.sat}
      <details class="mt-panel"><summary>${esc(s('qrH'))}</summary><p>${esc(s('qrIntro'))} <a href="${esc(ctx.publicUrl(''))}" target="_blank" rel="noopener">${esc(s('openPublic'))} ↗</a> · <button type="button" class="sg-link" data-mt-print>${esc(s('print'))}</button></p><div class="mt-qrs" data-mt-qrs></div></details>
      <details class="mt-panel"><summary>${esc(s('archH'))}</summary><p>${esc(s('archTxt'))}</p>
        <label>${esc(s('provSel'))} <select data-mt-ai${can.ai() ? '' : ' disabled'}>${Object.entries(PROVIDERS).map(([k, v]) => `<option value="${k}"${(M.ai || 'rules') === k ? ' selected' : ''}${k === 'remote' && !cfg ? ' disabled' : ''}>${esc(nm(v))}${k === 'remote' && !cfg ? ` — ${esc(s('remoteOff'))}` : ''}</option>`).join('')}</select></label>
        <p class="bv-muted">${esc(s('schema'))} v${SCHEMA_VERSION} : transcript, translation_fr, element, part, defect, rating (1–4), imminent_risk, action, confidence, rationale[], model.</p></details>`;
  }

  /* --- tab: drone and satellite (remote sensing) */
  const lastSt = (x) => x.vers[x.vers.length - 1].st;
  function teleParts(M) {
    const vis = new Set(visibleAssets().map((a) => a.code));
    const obs = M.sigs.filter((x) => isObs(x) && vis.has(x.asset));
    const pend = obs.filter((x) => lastSt(x) === 'interp');
    const alerts = autoAlerts(M).filter((x) => vis.has(x.asset));
    const camps = M.tele.campaigns.filter((c) => vis.has(c.asset));
    const passes = M.tele.passes.filter((p) => p.assets.some((a) => vis.has(a)));
    const byId = (id) => M.sigs.find((x) => x.id === id);
    const L2 = (fr, en) => (E() ? en : fr);
    const pct = (v) => `${Math.round(v * 100)} %`;
    const stB = (x) => badge(nm(SIG_ST[lastSt(x)]), SIG_C[lastSt(x)]);
    const kpi = (n, l, c) => `<span class="mt-kpi" style="--c:${c}"><b>${n}</b><span>${esc(l)}</span></span>`;
    const sim = simRun ? `<div class="tl-run" aria-live="polite"><h5 class="pl-h5">${esc(simRun.kind === 'radar' ? L2('Nouveau passage radar Sentinel-1', 'New Sentinel-1 radar pass') : L2('Nouveau vol de drone', 'New drone flight'))}</h5>
        <ol class="tl-steps">${simRun.steps.map((st, i) => `<li class="${i < simRun.shown ? 'is-done' : i === simRun.shown ? 'is-now' : ''}">${i <= simRun.shown ? esc(nm(st)) : `<span class="bv-muted">${esc(L2('En attente', 'Waiting'))}…</span>`}</li>`).join('')}</ol>
        ${simRun.shown >= simRun.steps.length ? `<p class="mt-res">✔ ${esc(L2('Chaîne terminée en', 'Chain completed in'))} ${simRun.steps.length} ${esc(L2('étapes', 'steps'))} : ${simRun.ids.map((id) => `<button type="button" class="sg-link" data-mt-go="s:${esc(id)}">${esc(id)}</button>`).join(', ')}</p>` : ''}</div>` : '';
    const camp = (c) => {
      const first = byId(c.det[0]);
      const img = first && first.photoSpec ? photoUrl(first, 0) : null;
      return `<article class="hm-card tl-camp"><header><h4 class="bv-h">${esc(c.id)} · ${esc(aName(c.asset))}</h4>${c.live ? badge(L2('Nouveau', 'New'), '#3B5FC0') : ''}</header>
        <div class="tl-camp-b">${img ? `<img class="tl-ortho" src="${img}" alt="${esc(L2('Vue issue du vol (illustration fictive)', 'View from the flight (fictitious illustration)'))}">` : ''}
        <div><p class="mt-meta">${esc(c.date)} · ${esc(nm(c.op))} · ${esc(L2('autorisation', 'authorisation'))} ${esc(c.auth)} (${esc(L2('fictive', 'fictitious'))})</p>
        <p class="mt-meta">${c.imgs} ${esc(L2('images', 'images'))} · ${esc(c.gsd)} cm/pixel · ${esc(L2('orthophoto, nuage de points 3D, modèle maillé', 'orthophoto, 3D point cloud, mesh model'))}${c.prev ? ` · ${esc(L2('comparée à', 'compared with'))} ${esc(c.prev.id)} (${esc(c.prev.date)})` : ` · ${esc(L2('état de référence', 'baseline'))}`}</p>
        <div class="mt-row"><button type="button" class="btn btn-ghost btn-sm" data-mt-3d="${esc(c.asset)}">${esc(L2('Voir dans la maquette 3D', 'Show in the 3D model'))}</button></div></div></div>
        <div class="pf-tablewrap"><table class="bv-table"><thead><tr><th>${esc(s('el'))}</th><th>${esc(L2('Désordre détecté', 'Defect detected'))}</th><th>${esc(L2('Mesure sur les images', 'Measured on the images'))}</th><th>${esc(L2('Confiance', 'Confidence'))}</th><th>${esc(L2('Statut', 'Status'))}</th></tr></thead><tbody>
        ${c.det.map(byId).filter(Boolean).map((x) => `<tr><td>${esc(elName(x.asset, x.interp.element))}${x.alert ? ' <b class="mt-warn">⚠</b>' : ''}</td><td>${esc(nm(x.interp.defect))}</td><td>${esc(nm(x.interp.measure))}</td><td class="num">${pct(x.interp.confidence)}</td><td>${stB(x)} ${lastSt(x) === 'interp' ? `<button type="button" class="sg-link" data-mt-go="s:${esc(x.id)}">${esc(s('ctrl'))}</button>` : ''}</td></tr>`).join('')}</tbody></table></div></article>`;
    };
    const ins = M.tele.insar && vis.has(M.tele.insar.asset) ? M.tele.insar : null;
    const insObs = ins ? byId(ins.obs) : null;
    return {
      alerts: alerts.length ? `<section class="tl-alerts"><h4 class="bv-h">${esc(L2('Alertes automatiques en attente de constat', 'Automatic alerts waiting for inspection'))}</h4><ul>${alerts.map((x) => `<li class="sf-alert"><span aria-hidden="true">⚠</span> <b>${esc(aName(x.asset))}</b> — ${esc(nm(x.interp.defect))} · ${esc(srcLab(x))} · ${esc(x.alert.when)} <button type="button" class="sg-link" data-mt-go="s:${esc(x.id)}">${esc(s('ctrl'))}</button></li>`).join('')}</ul></section>` : '',
      nAlerts: alerts.length,
      sim: can.sim() ? `<section class="mt-panel tl-sim"><h4 class="bv-h">${esc(L2('Recevoir une nouvelle donnée (simulation)', 'Receive new data (simulation)'))}</h4>
        <p class="bv-muted">${esc(L2('En exploitation, les données des drones et des satellites arrivent seules. Ici, déclenchez une arrivée pour voir la chaîne complète : ingestion, stockage, rattachement, analyse, observation, tri, contrôle.', 'In operation, drone and satellite data arrive on their own. Here, trigger one to see the full chain: ingestion, storage, matching, analysis, observation, triage, review.'))}</p>
        <div class="mt-row"><button type="button" class="btn btn-primary btn-sm" data-mt-sim="radar">${esc(L2('Passage radar Sentinel-1 (saison des pluies)', 'Sentinel-1 radar pass (rainy season)'))}</button><button type="button" class="btn btn-ghost btn-sm" data-mt-sim="drone">${esc(L2('Vol de drone sur OA-04', 'Drone flight over OA-04'))}</button></div>${sim}</section>` : '',
      camps: `<details class="mt-panel tl-src" open><summary>${esc(L2('Campagnes de drone', 'Drone campaigns'))} (${camps.length})</summary>${camps.map(camp).join('') || `<p class="bv-muted">${esc(s('nothing'))}</p>`}</details>`,
      sat: `<details class="mt-panel tl-src" open><summary>${esc(L2('Satellite', 'Satellite'))} (${passes.length + (ins ? 1 : 0)})</summary>
        <div class="mt-row">${ctx.showFloods && ctx.canMap() ? `<button type="button" class="btn btn-ghost btn-sm" data-mt-floods>${esc(L2('Voir les zones inondées sur la carte', 'Show flooded areas on the map'))}</button>` : ''}</div>
        <div class="pf-tablewrap"><table class="bv-table"><thead><tr><th>${esc(L2('Passage', 'Pass'))}</th><th>${esc(L2('Ouvrage', 'Asset'))}</th><th>${esc(L2('Détection', 'Detection'))}</th><th>${esc(L2('Confiance', 'Confidence'))}</th><th>${esc(L2('Statut', 'Status'))}</th></tr></thead><tbody>
        ${passes.map((p) => p.obs.map(byId).filter((x) => x && vis.has(x.asset)).map((x, i) => `<tr>${i === 0 ? `<td rowspan="${p.obs.length}"><b>${esc(p.date)}</b><br><small>${esc(p.sensor)} · ${esc(L2('radar, à travers les nuages', 'radar, through clouds'))}</small></td>` : ''}<td>${esc(aName(x.asset))}</td><td>${esc(nm(x.interp.defect))}<br><small>${esc(nm(x.interp.measure))}</small></td><td class="num">${pct(x.interp.confidence)}</td><td>${stB(x)}${lastSt(x) !== 'interp' && x.vers[x.vers.length - 1].note ? `<br><small>${esc(x.vers[x.vers.length - 1].note)}</small>` : ''}${lastSt(x) === 'interp' ? ` <button type="button" class="sg-link" data-mt-go="s:${esc(x.id)}">${esc(s('ctrl'))}</button>` : ''}</td></tr>`).join('')).join('')}</tbody></table></div>
        ${ins ? `<article class="hm-card tl-insar"><header><h4 class="bv-h">${esc(L2('Tassement du remblai mesuré par radar', 'Embankment settlement measured by radar'))} · ${esc(aName(ins.asset))}</h4>${insObs ? stB(insObs) : ''}</header>
          <p class="mt-meta">${esc(L2('Interférométrie radar Sentinel-1, déplacement vertical cumulé depuis décembre 2025 (une mesure tous les 6 jours, moyenne mensuelle).', 'Sentinel-1 radar interferometry, cumulative vertical displacement since December 2025 (one measurement every 6 days, monthly mean).'))}</p>
          ${insarChart(ins, esc, E)}
          <p>${esc(L2('Le remblai a tassé de 14 mm en 12 mois, dont les trois quarts entre juin et octobre : le seuil de vigilance de −10 mm est franchi depuis septembre.', 'The embankment settled 14 mm in 12 months, three quarters of it between June and October: the −10 mm watch threshold has been crossed since September.'))}${insObs && lastSt(insObs) === 'interp' ? ` <button type="button" class="sg-link" data-mt-go="s:${esc(insObs.id)}">${esc(s('ctrl'))}</button>` : ''}</p></article>` : ''}
        <p class="bv-muted">${esc(L2('Données fictives générées pour la démonstration (images, mesures, autorisations). Format d’échange : ', 'Fictitious data generated for the demonstration (images, measurements, authorisations). Exchange format: '))}<span class="mono">observation/1.1</span>.</p></details>`,
    };
  }
  function runSim(kind) {
    const M = state();
    const r = simulate(M, kind, { elsOf, who, nm, E, stamp: () => store.stamp() });
    simRun = { kind, steps: r.steps, shown: 0, ids: r.created.map((x) => x.id) };
    open = null; msg = '';
    store.commit('maint');
    render();
    const tick = () => {
      if (!simRun) return;
      simRun.shown += 1;
      if (tab === 'surv') render();
      if (simRun.shown < simRun.steps.length) setTimeout(tick, 550);
    };
    setTimeout(tick, 550);
  }

  /* --- render */
  function render() {
    const M = state();
    if (tab === 'sig' || tab === 'tele') tab = 'surv';
    if (R() === 'usager') tab = 'surv';
    const tabs = R() === 'usager' ? ['surv'] : ['prev', 'cur', 'suivi', 'hist', 'surv'];
    const pend = M.sigs.filter((x) => x.vers[x.vers.length - 1].st === 'interp').length;
    const body = tab === 'prev' ? renderPrev(M) : tab === 'cur' ? renderCur(M) : tab === 'suivi' ? renderSuivi(M) : tab === 'hist' ? renderHist() : renderSig(M);
    el.innerHTML = `<div class="mt"><h2 class="hp-h">${esc(s('title'))}</h2><p class="sd-intro">${esc(s('intro'))}</p>
      ${R() === 'usager' ? '' : `<details class="mt-roles"><summary>${esc(s('roles'))}</summary><p>${esc(s('roleTxt'))}</p></details>`}
      <div class="ga-sub mt-tabs" role="tablist">${tabs.map((k) => `<button type="button" role="tab" aria-selected="${k === tab}" class="${k === tab ? 'is-on' : ''}" data-mt-tab="${k}"><span>${esc(k === 'surv' && R() === 'usager' ? (E() ? 'Report damage' : 'Signaler une dégradation') : s('tabs')[k])}${k === 'surv' && pend && can.review() ? ` <b class="mt-pill">${pend}</b>` : ''}</span></button>`).join('')}</div>
      <p class="pf-msg" role="status" data-mt-msg${msg && tab !== 'surv' ? '' : ' hidden'}>${esc(msg)}</p>
      <div class="mt-body">${body}</div></div>`;
    hydrate();
  }
  async function hydrate() {
    for (const m of el.querySelectorAll('[data-mt-media]')) { const u = await mediaUrl(m.dataset.mtMedia); if (u) m.src = u; }
    const q = el.querySelector('[data-mt-qrs]');
    if (q) {
      const qrcode = (await import('qrcode-generator')).default;
      q.innerHTML = visibleAssets().map((a) => { const qr = qrcode(0, 'M'); qr.addData(ctx.publicUrl(a.code)); qr.make(); return `<figure class="mt-qr">${qr.createSvgTag({ cellSize: 3, margin: 2, scalable: true })}<figcaption><b>${esc(a.code)}</b> ${esc(ctx.tv(a.type))}<small>${esc(E() ? 'Report damage' : 'Signaler une dégradation')}</small></figcaption></figure>`; }).join('');
    }
  }

  /* --- events */
  const findKey = (key) => { const [code, k] = key.split('|'); return preventive(state(), visibleAssets().filter((a) => a.code === code), elsOf, now()).find((x) => x.op.k === k); };
  const inVal = (box, k) => { const i = box && box.querySelector(`[data-mt-in="${k}"]`); return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : ''; };
  const done = (t) => { msg = t; open = null; store.commit('maint'); };
  el.addEventListener('click', async (e) => {
    const t = e.target.closest('button, [data-mt-kpi]'); if (!t) return;
    const d = t.dataset, M = state();
    if (d.mtTab) { tab = d.mtTab; open = null; msg = ''; render(); return; }
    if (d.mtSim && can.sim() && !(simRun && simRun.shown < simRun.steps.length)) { runSim(d.mtSim); return; }
    if (d.mt3d) { ctx.open3d && ctx.open3d(d.mt3d); return; }
    if ('mtFloods' in d) { ctx.showFloods && ctx.showFloods(); return; }
    if (d.mtGo) { open = d.mtGo; render(); setTimeout(() => el.querySelector(`#mt-${CSS.escape(d.mtGo.slice(2))}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 30); return; }
    if (d.mtKpi) { prevF = prevF === d.mtKpi ? 'act' : d.mtKpi; render(); return; }
    if (d.mtOpen) { open = open === d.mtOpen ? null : d.mtOpen; render(); return; }
    if ('mtClose' in d) { open = null; render(); return; }
    if (d.mtHist) { tab = 'hist'; histCode = d.mtHist; histEl = d.mtHistel || ''; open = null; render(); el.scrollIntoView({ block: 'start' }); return; }
    if (d.mtGoto) { tab = 'suivi'; stF = ''; kindF = ''; open = `r:${d.mtGoto}`; render(); el.querySelector(`#mt-${CSS.escape(d.mtGoto)}`)?.scrollIntoView({ block: 'center' }); return; }
    if (d.mtMap) { ctx.focus(d.mtMap); return; }
    if (d.mt3d) { ctx.open3d(d.mt3d); return; }
    if (d.mtExp) { t.disabled = true; try { await ctx.report(d.mtExp, d.arg || ''); } finally { t.disabled = false; } return; }
    if ('mtField' in d) { fieldUi().open(); return; }
    if ('mtPrint' in d) { const q = el.querySelector('[data-mt-qrs]'); const w = window.open('', '_blank'); if (w) { w.document.write(`<html><head><title>QR</title><style>body{font-family:sans-serif}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}figure{margin:0;text-align:center;border:1px solid #ccc;padding:8px}svg{width:150px;height:150px}small{display:block}</style></head><body><div class="g">${q ? q.innerHTML : ''}</div></body></html>`); w.document.close(); w.print(); } return; }
    if (d.mtProg) {
      const x = findKey(d.mtProg), box = t.closest('[data-mt-pform]'); if (!x) return;
      const a = x.a, own = ownerOf(a);
      newRec(M, { kind: ['vc', 'idp', 'post'].includes(x.op.k) ? 'visit' : 'prev', op: x.op.k, asset: a.code, els: x.els || null, title: x.op.n, cost: typeof x.op.cost === 'object' ? x.op.cost[catOf(a)] : x.op.cost || 0, owner: own, src: L('Alerte préventive', 'Preventive alert'), month: inVal(box, 'month') });
      done(E() ? 'Intervention scheduled.' : 'Intervention programmée.'); return;
    }
    if (d.mtVisit) {
      const x = findKey(d.mtVisit), box = t.closest('[data-mt-pform]'); if (!x) return;
      const r = newRec(M, { kind: 'visit', op: x.op.k, asset: x.code, title: x.op.n, cost: 0, owner: ownerOf(x.a), src: L('Alerte préventive', 'Preventive alert'), month: ymOf(now()) });
      const nt = Number(inVal(box, 'note')) || null, obs = inVal(box, 'obs');
      step(r, 'real', [obs, nt ? `${E() ? 'rating' : 'note'} ${nt}` : ''].filter(Boolean).join(' — '));
      const f = { inspection: ymOf(now()) }; if (nt && nt !== x.a.note) f.note = nt;
      ctx.updateAsset(x.code, f, `${nm(x.op.n)} ${r.id}${nt && nt !== x.a.note ? ` (${E() ? 'rating' : 'note'} ${x.a.note} → ${nt})` : ''}`, { src: 'visit', right: 'inspect' });
      done(E() ? 'Visit recorded.' : 'Visite enregistrée.'); return;
    }
    if (d.mtNext || d.mtCancel) {
      const r = M.recs.find((x) => x.id === (d.mtNext || d.mtCancel)); if (!r) return;
      const box = t.closest('.mt-form');
      if (d.mtCancel) { if (!can.cancel(r)) return; step(r, 'annul', inVal(box, 'note')); done(E() ? 'Intervention cancelled (new version).' : 'Intervention annulée (nouvelle version).'); return; }
      const nx = can.next(r); if (!nx) return;
      step(r, nx, inVal(box, 'note'));
      if (nx === 'recep') onAccept(M, r);
      if (r.kind === 'visit' && nx === 'real') { const nt = Number(inVal(box, 'vnote')) || null; const a = assets().find((x) => x.code === r.asset); const f = { inspection: ymOf(now()) }; if (nt && a && nt !== a.note) f.note = nt; ctx.updateAsset(r.asset, f, `${nm(r.title)} ${r.id}`, { src: 'visit', right: 'inspect' }); }
      done(`${r.id} : ${nm(STATUS[nx])}.`); return;
    }
    if (d.mtVsave || d.mtVok) {
      const P = d.mtVsave || d.mtVok, V = M.prog[P];
      if (d.mtVsave && can.program(P)) {
        const r = computePlan(M, P);
        V.push({ v: V.length + 1, when: stamp(), ...sign(), status: 'proposed', params: { ...M.params[P] }, items: r.items.map((n) => ({ el: n.el, start: n.start, cost: n.cost, heavy: n.heavy, code: n.code })), total: r.spent, note: Object.keys(M.locks[P] || {}).length ? (E() ? 'proposal adjusted by hand' : 'proposition ajustée à la main') : (E() ? 'automatic proposal' : 'proposition automatique') });
        done(E() ? `Programme version ${V.length} saved.` : `Version ${V.length} du programme enregistrée.`); return;
      }
      const last = V[V.length - 1];
      if (d.mtVok && can.validate(P, last)) {
        V.push({ ...JSON.parse(JSON.stringify(last)), v: V.length + 1, when: stamp(), ...sign(), status: 'validated', note: E() ? `validation of version ${last.v}` : `validation de la version ${last.v}` });
        let n = 0;
        for (const it of last.items) {
          if (M.recs.some((r) => r.el === it.el && isOpen(r))) continue;
          const code = it.code || it.el.split('-').slice(0, 2).join('-');
          const e = elsOf(code).find((x) => x.c === it.el);
          newRec(M, { kind: 'cur', asset: code, el: it.el, title: L(`Remise en état — ${e ? e.n : it.el}`, `Repair — ${e ? e.n : it.el}`), cost: it.cost, mod: it.cost > HEAVY ? 'ageroute' : null, owner: P, src: L(`Programme curatif v${V.length}`, `Repair programme v${V.length}`), month: it.start, note: `${E() ? 'planned' : 'prévue'} ${it.start}` });
          n += 1;
        }
        done(E() ? `Version ${last.v} validated: ${n} interventions scheduled.` : `Version ${last.v} validée : ${n} interventions programmées.`); return;
      }
      return;
    }
    if (d.mtUnlock) { const P = ownerSel(); delete M.locks[P][d.mtUnlock]; store.commit('maint'); return; }
    if (d.mtBtap) {
      const P = ownerSel(), code = d.mtBtap;
      const list = needs(M, assets().filter((a) => a.code === code), elsOf, ctx.projectOf);
      const r = newRec(M, { kind: 'bascule', asset: code, els: list.map((n) => n.el), title: L(`Réhabilitation de ${code} — idée de projet`, `Rehabilitation of ${code} — project idea`), cost: list.reduce((x, n) => x + n.cost, 0), owner: P, src: L('Programme curatif — enveloppe dépassée', 'Repair programme — envelope exceeded'), st: 'projet', note: E() ? 'referred to BTAP for preparation (PIP gate)' : 'transmise au BTAP pour maturation (porte PIP)' });
      ctx.notifyIdea && ctx.notifyIdea(code, r);
      done(E() ? `${code}: project idea referred to BTAP (${r.id}).` : `${code} : idée de projet transmise au BTAP (${r.id}).`); return;
    }
    if (d.mtSok || d.mtSno || d.mtSvisit) {
      const id = d.mtSok || d.mtSno || d.mtSvisit, sg = M.sigs.find((x) => x.id === id), box = t.closest('[data-mt-review]');
      if (!sg || !can.review() || (sg.byId ? sg.byId === me().id : sg.by === me().name)) return;
      const note = inVal(box, 'note');
      if (d.mtSno) { sg.vers.push({ v: sg.vers.length + 1, st: 'rejete', when: stamp(), ...sign(), note }); done(`${id} : ${nm(SIG_ST.rejete)}.`); return; }
      if (d.mtSvisit) {
        const a = assets().find((x) => x.code === sg.asset);
        const r = newRec(M, { kind: 'visit', op: 'vc', asset: sg.asset, title: L(`Visite suite au signalement ${id}`, `Visit following report ${id}`), cost: 0, owner: a ? ownerOf(a) : 'tp', src: L(`Signalement ${id}`, `Report ${id}`), month: ymOf(now()) });
        sg.vers.push({ v: sg.vers.length + 1, st: 'visite', when: stamp(), ...sign(), note: `${r.id}${note ? ` — ${note}` : ''}` });
        done(`${id} : ${nm(SIG_ST.visite)} (${r.id}).`); return;
      }
      const elc = inVal(box, 'el'), nt = Number(inVal(box, 'nt')), risk = inVal(box, 'risk'), def = inVal(box, 'def');
      sg.result = { el: elc, nt, risk, defect: L(def, def) }; sg.el = elc;
      sg.vers.push({ v: sg.vers.length + 1, st: 'valide', when: stamp(), ...sign(), note: `${elc.slice(sg.asset.length + 1)} · ${E() ? 'rating' : 'note'} ${nt}${risk ? ' · ⚠' : ''}${note ? ` — ${note}` : ''}` });
      const before = (elsOf(sg.asset).find((x) => x.c === elc) || {}).nt ?? null;
      const v = M.elv[elc] || (M.elv[elc] = []);
      const prev = v[v.length - 1];
      const wd = isTer(sg) ? L(`observation terrain ${id} (smartphone, collectée par ${sg.by}) validée`, `field observation ${id} (smartphone, collected by ${sg.by}) validated`) : isObs(sg) ? L(`observation ${id} (${sg.src === 'drone' ? 'drone' : 'satellite'}) validée`, `observation ${id} (${sg.src}) validated`) : L(`signalement ${id} validé`, `report ${id} validated`);
      if (!prev || prev.nt !== nt) v.push({ v: v.length + 1, when: stamp(), nt, d: def, src: wd, who: me().name });
      if (before !== nt && ctx.traceEl) ctx.traceEl(sg.asset, elName(sg.asset, elc), before, nt, nm(wd), { src: isTer(sg) || isObs(sg) ? sg.src : 'usager', right: 'observe' });
      refreshAsset(M, sg.asset, wd, { src: sg.src === 'terrain' || isObs(sg) ? sg.src : 'usager', right: 'observe' });
      done(`${id} : ${nm(SIG_ST.valide)}.`); return;
    }
    if ('mtRec' in d) { await toggleRec(); return; }
  });
  el.addEventListener('change', async (e) => {
    const t = e.target, d = t.dataset, M = state();
    if (d.mtF === 'prev') { prevF = t.value; render(); return; }
    if (d.mtF === 'src') { srcF = t.value; render(); return; }
    if (d.mtF === 'kind') { kindF = t.value; render(); return; }
    if (d.mtF === 'st') { stF = t.value; render(); return; }
    if (d.mtF === 'perim') { perimSel = t.value; render(); return; }
    if (d.mtF === 'hist') { histCode = t.value; histEl = ''; render(); return; }
    if (d.mtF === 'histel') { histEl = t.value; render(); return; }
    if ('mtMine' in d) { mine = t.checked; render(); return; }
    if (d.mtP) { const P = ownerSel(); if (!can.program(P)) return; M.params[P][d.mtP] = d.mtP === 'start' ? t.value : Number(t.value); store.commit('maint'); return; }
    if (d.mtLock) { const P = ownerSel(); if (!can.program(P)) return; if (t.value) M.locks[P][d.mtLock] = t.value; else delete M.locks[P][d.mtLock]; store.commit('maint'); return; }
    if ('mtAi' in d) { if (!can.ai()) return; M.ai = t.value; store.commit('maint'); return; }
    if (d.mtD) {
      const D = sigDraft;
      if (d.mtD === 'photos') {
        for (const f of [...t.files].slice(0, 3 - D.photos.length)) { const b = await shrinkImage(f); D.photos.push({ blob: b, url: URL.createObjectURL(b) }); }
        t.value = ''; render(); return;
      }
      if (d.mtD === 'consent') D.consent = t.checked; else D[d.mtD] = t.value;
    }
  });
  el.addEventListener('input', (e) => { const d = e.target.dataset; if (d.mtD === 'text' && sigDraft) sigDraft.text = e.target.value; });
  el.addEventListener('submit', async (e) => {
    if (!e.target.matches('[data-mt-sigform]')) return;
    e.preventDefault();
    const D = sigDraft, M = state();
    if (!D.photos.length && !D.text.trim() && !D.audio) { msg = s('sigEmpty'); render(); return; }
    if (!D.consent) { msg = s('consent'); render(); return; }
    const photos = []; for (const p of D.photos) photos.push(await putMedia(p.blob));
    const audio = D.audio ? await putMedia(D.audio.blob) : null;
    const id = `S-${ymOf(now()).slice(0, 4)}-${String(M.sigs.length + 1).padStart(3, '0')}`;
    const sg = { id, asset: D.asset, lang: D.lang, text: D.text.trim() || null, voice: D.audioSec || null, audio, photos, by: R() === 'usager' ? me().name : `${me().name} (${E() ? 'received by phone' : 'reçu par téléphone'})`, byId: me().id, src: 'app', sim: null, interp: null, vers: [] };
    sg.vers.push({ v: 1, st: 'recu', when: stamp(), who: sg.by, org: me().org, role: me().role, note: '' });
    M.sigs.push(sg);
    await runAI(M, sg);
    sigDraft = null; msg = s('sigThanks')(id);
    store.commit('maint');
  });
  let recorder = null, chunks = [], t0 = 0;
  async function toggleRec() {
    const D = sigDraft;
    if (recorder) { recorder.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { msg = s('sigNoMic'); render(); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder = new MediaRecorder(st); chunks = []; t0 = Date.now();
      recorder.ondataavailable = (ev) => chunks.push(ev.data);
      recorder.onstop = () => { const b = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }); D.audio = { blob: b, url: URL.createObjectURL(b) }; D.audioSec = Math.round((Date.now() - t0) / 1000); D.recording = false; st.getTracks().forEach((x) => x.stop()); recorder = null; render(); };
      recorder.start(); D.recording = true; render();
      setTimeout(() => { if (recorder) recorder.stop(); }, 60000);
    } catch { msg = s('sigNoMic'); render(); }
  }

  ingest();
  return {
    render,
    route() { return tab; },
    open(o = {}) { if (o.tab) tab = ['sig', 'tele'].includes(o.tab) ? 'surv' : o.tab; if (o.code) { histCode = o.code; histEl = o.el || ''; } open = null; msg = ''; render(); },
    // summaries for the map sheet, the 3D view and the reports
    summary(code) {
      const M = state(), a = assets().find((x) => x.code === code); if (!a) return null;
      const al = preventive(M, [a], elsOf, now()).filter((x) => ['late', 'due', 'soon'].includes(x.status));
      const recs = M.recs.filter((r) => r.asset === code);
      const lastR = recs.filter((r) => ['recep', 'real'].includes(stOf(r))).sort((x, y) => (cur(x).when < cur(y).when ? 1 : -1))[0];
      const next = preventive(M, [a], elsOf, now()).filter((x) => x.status !== 'planned').sort((x, y) => (x.due < y.due ? -1 : 1))[0];
      return { alerts: al.length, late: al.filter((x) => x.status === 'late').length, open: recs.filter(isOpen).length, last: lastR ? { id: lastR.id, t: nm(lastR.title), when: cur(lastR).when } : null, next: next ? { t: nm(next.op.n), due: monthLab(next.due) } : null, sigs: M.sigs.filter((x) => x.asset === code && x.vers[x.vers.length - 1].st === 'interp').length };
    },
    elementHistory(code, elc) {
      const M = state();
      const recs = M.recs.filter((r) => r.el === elc || (r.els || []).includes(elc));
      const vs = M.elv[elc] || [];
      const obs = M.sigs.filter((x) => (x.interp && x.interp.element === elc) || (x.result && x.result.el === elc));
      return { recs: recs.map((r) => ({ id: r.id, t: nm(r.title), st: nm(STATUS[stOf(r)]), when: cur(r).when, v: cur(r).v })), vers: vs.map((v) => ({ v: v.v, when: v.when, nt: v.nt, src: nm(v.src) })),
        obs: obs.map((x) => ({ id: x.id, src: isObs(x) ? srcLab(x) : (E() ? 'User report' : 'Signalement d’usager'), st: nm(SIG_ST[x.vers[x.vers.length - 1].st]), when: x.vers[0].when, alert: !!(x.alert && x.vers[x.vers.length - 1].st === 'interp'), img: x.sat ? satImage(x.sat, x.id, 0) : x.photoSpec ? photoUrl(x, 0) : null })) };
    },
    data() { return { M: state(), elsOf, histData, preventive: () => preventive(state(), visibleAssets(), elsOf, now()), plan: (P) => computePlan(state(), P), needs: () => needs(state(), visibleAssets(), elsOf, ctx.projectOf), visibleAssets, aName, elName, monthLab }; },
    pending() { const M = state(); return { alerts: preventive(M, visibleAssets(), elsOf, now()).filter((x) => ['late', 'due'].includes(x.status)).length, sigs: can.review() ? M.sigs.filter((x) => x.vers[x.vers.length - 1].st === 'interp').length : 0, acts: M.recs.filter((r) => can.next(r)).length }; },
    ingest,
    tele() { const M = state(); return { passes: M.tele.passes, alerts: autoAlerts(M).map((x) => ({ id: x.id, asset: x.asset, when: x.alert.when, src: srcLab(x), defect: nm(x.interp.defect) })) }; },
    openObs(id) { tab = 'surv'; open = `s:${id}`; msg = ''; render(); },
  };
}
