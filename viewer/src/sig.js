// GIN²CO — GIS decision-support demo (Leaflet + OpenStreetMap basemap, fictitious asset data)
import L from 'leaflet';
import { createAssistant } from './assistant.js';
import { iriTxt } from './hdm.js';
import { safetyAlert, safetyAlertHtml } from './safety.js';
import { autoAlerts } from './tele.js';
import { ownerOf } from './maintcore.js';
import { append as traceAppend, diff as traceDiff, rightFor, seedTrace, verify as traceVerify, ISO, RIGHT_T } from './trace.js';
import { createStore, MEMBERS, ACCESS, useProfileSet, MOA } from './store.js';
import { impactGN, throughFrom } from './impact_gn.js';

/* ------------------------------------------------------------------ i18n */
const T = {
  fr: {
    colorBy: 'Ouvrages colorés par', base: 'Couche de fond', none: 'Aucune', traffic: 'Trafic', facilities: 'Équipements',
    weights: 'Pondération des critères', reset: 'Réinitialiser', budget: 'Enveloppe budgétaire',
    funded: 'Ouvrages financés', committed: 'Montant engagé', avoided: 'Coût de l’inaction évité / an',
    legend: 'Légende', rank: 'Rang', code: 'Code', asset: 'Ouvrage', family: 'Famille', condition: 'État', score: 'Score',
    cost: 'Coût ({CUR})', cum: 'Cumul ({CUR})', fin: 'Financé', source: 'Financement envisagé',
    open3d: 'Voir en 3D', loading: 'Chargement de la carte…', back: '← Retour à la carte', loading3d: 'Chargement de la maquette…',
    popDens: 'Densité de population (maille)', noLayer: 'Aucune couche de contexte n’était active sur la carte.',
    impact: 'Impact', eff: 'Efficacité', effNow: 'Efficacité actuelle', effRehab: 'Après réhabilitation', verdict: 'Verdict',
    complement: 'Complément proposé', rule: 'Règle de calcul', basins: 'Bassins agricoles', zoneServed: 'Zone desservie ou protégée',
    zoneResid: 'Zone inondable non protégée', flowsLeg: 'Flux de produits agricoles (t/an)', queryChip: 'Requête', clear: 'Effacer',
    results: (n) => `${n} résultat${n > 1 ? 's' : ''}`, effLeg: ['≥ 85 %', '60 – 85 %', '< 60 %'], estCost: 'coût estimé',
    depth: 'Lame d’eau de référence', within: 'à moins de 500 m', none500: 'aucun à moins de 500 m', ctxNote: 'Couches reprises de la carte',
    disclaimer: 'Fond de carte réel utilisé à titre d’illustration. Ouvrages, états, couches et montants sont fictifs et ne décrivent pas le patrimoine de cette ville.',
    tmja: 'Trafic (TMJA, véh./j)', pop: 'Population à proximité (600 m)', flood: 'Aléa inondation', sol: 'Sol', equip: 'Équipements à moins de 500 m',
    inaction: 'Coût de l’inaction ({CUR}/an)', year: 'Mise en service', insp: 'Dernière inspection', type: 'Type',
    breakdown: 'Contribution au score', yes: 'Oui', no: 'Non', perKm: 'hab./km²',
    fundedLeg: 'Financé dans l’enveloppe', notFundedLeg: 'Hors enveloppe', sizeLeg: 'Taille du cercle : coût',
    floodCls: ['Faible', 'Modéré', 'Élevé', 'Très élevé'], fac: { 'École': 'École', 'Centre de santé': 'Centre de santé', 'Marché': 'Marché' },
    vpj: 'véh./j', hint: 'Cliquez sur un ouvrage ou sur une ligne du tableau.', noTraffic: 'non applicable',
    budgetNote: 'Les ouvrages sont retenus par ordre de score ; un ouvrage qui dépasse le reliquat est sauté au profit des suivants.',
    navHome: 'Accueil', navMaint: 'Entretien', navReports: 'Rapports', navHelp: 'Aide', helpHere: 'Aide sur cet espace', navPat: 'Patrimoine', subMap: 'Carte', subAssets: 'Registre', subDash: 'Priorisation', myDash: 'Mon tableau de bord', navMap: 'Carte', navDash: 'Scénarios', navProf: 'Tableaux de bord', navAssets: 'Patrimoine', navProj: 'Projets', navCollab: 'Collaboration', spaces: 'Espaces accessibles', views: 'Vues de tableau de bord', noView: 'aucune', search: 'Rechercher un ouvrage', demoBadge: 'Démonstration · données fictives', switchProfile: 'Changer de profil', rights: 'Vos droits', readOnly: 'consultation et commentaires', ranking: 'Classement détaillé', site: 'Site DigitInfra', otherZone: 'Démonstrateur Bénin', menu: 'Menu', tabMap: 'Carte et classement', tabDash: 'Tableau de bord des scénarios', tabProf: 'Vues par profil', tabAssets: 'Patrimoine et mises à jour', tabProj: 'Projets et qualité', tabCollab: 'Espace collaboratif', talk: 'Échanges', pickMsg: 'Cliquez sur la carte pour placer le nouvel ouvrage (Échap pour annuler).', modNote: 'Données mises à jour après la production de la maquette : les coûts des éléments peuvent différer.', addNote: 'Ouvrage ajouté : sa maquette IFC reste à produire.', navGed: 'Documents (GED)', projLayer: 'Projets en cours', projOf: 'Projet en cours', neufL: 'Ouvrage projeté', stepL: 'Étape', progress: 'Avancement des étapes', docsL: 'Documents du projet', noDocs: 'Aucun document.', ver3d: 'Maquette 3D', verPick: 'Version de la maquette', openProj: 'Espace projet', openGed: 'Tous les documents', moreDocs: (n) => `+ ${n} autre(s)`, open3dV: 'Ouvrir la version en 3D',
  },
  en: {
    colorBy: 'Colour assets by', base: 'Base layer', none: 'None', traffic: 'Traffic', facilities: 'Facilities',
    weights: 'Criteria weights', reset: 'Reset', budget: 'Budget envelope',
    funded: 'Assets funded', committed: 'Amount committed', avoided: 'Avoided cost of inaction / yr',
    legend: 'Legend', rank: 'Rank', code: 'Code', asset: 'Asset', family: 'Family', condition: 'Condition', score: 'Score',
    cost: 'Cost ({CUR})', cum: 'Cumulative ({CUR})', fin: 'Funded', source: 'Intended funding',
    open3d: 'View in 3D', loading: 'Loading the map…', back: '← Back to the map', loading3d: 'Loading the model…',
    popDens: 'Population density (grid cell)', noLayer: 'No context layer was active on the map.',
    impact: 'Impact', eff: 'Efficiency', effNow: 'Current efficiency', effRehab: 'After rehabilitation', verdict: 'Verdict',
    complement: 'Proposed complement', rule: 'Calculation rule', basins: 'Farm basins', zoneServed: 'Area served or protected',
    zoneResid: 'Flood-prone area not protected', flowsLeg: 'Farm produce flows (t/yr)', queryChip: 'Query', clear: 'Clear',
    results: (n) => `${n} result${n > 1 ? 's' : ''}`, effLeg: ['≥ 85%', '60 – 85%', '< 60%'], estCost: 'estimated cost',
    depth: 'Reference water depth', within: 'within 500 m', none500: 'none within 500 m', ctxNote: 'Layers carried over from the map',
    disclaimer: 'Real basemap used for illustration only. Assets, conditions, layers and amounts are fictitious and do not describe this city’s assets.',
    tmja: 'Traffic (AADT, veh./day)', pop: 'Population nearby (600 m)', flood: 'Flood hazard', sol: 'Soil', equip: 'Facilities within 500 m',
    inaction: 'Cost of inaction ({CUR}/yr)', year: 'In service since', insp: 'Last inspection', type: 'Type',
    breakdown: 'Score contribution', yes: 'Yes', no: 'No', perKm: 'pop./km²',
    fundedLeg: 'Funded within envelope', notFundedLeg: 'Outside envelope', sizeLeg: 'Circle size: cost',
    floodCls: ['Low', 'Moderate', 'High', 'Very high'], fac: { 'École': 'School', 'Centre de santé': 'Health centre', 'Marché': 'Market' },
    vpj: 'veh./day', hint: 'Click an asset or a table row.', noTraffic: 'not applicable',
    budgetNote: 'Assets are selected by score; an asset exceeding the remaining amount is skipped in favour of the next ones.',
    navHome: 'Home', navMaint: 'Maintenance', navReports: 'Reports', navHelp: 'Help', helpHere: 'Help on this space', navPat: 'Assets', subMap: 'Map', subAssets: 'Register', subDash: 'Prioritisation', myDash: 'My dashboard', navMap: 'Map', navDash: 'Scenarios', navProf: 'Dashboards', navAssets: 'Assets', navProj: 'Projects', navCollab: 'Collaboration', spaces: 'Available spaces', views: 'Dashboard views', noView: 'none', search: 'Search an asset', demoBadge: 'Demonstration · fictitious data', switchProfile: 'Switch profile', rights: 'Your rights', readOnly: 'view and comment', ranking: 'Detailed ranking', site: 'DigitInfra website', otherZone: 'Benin demonstrator', menu: 'Menu', tabMap: 'Map and ranking', tabDash: 'Scenario dashboard', tabProf: 'Profile views', tabAssets: 'Assets and updates', tabProj: 'Projects and quality', tabCollab: 'Collaborative space', talk: 'Discussions', pickMsg: 'Click on the map to place the new asset (Esc to cancel).', modNote: 'Data updated after the model was produced: element costs may differ.', addNote: 'Added asset: its IFC model is still to be produced.', navGed: 'Documents (EDMS)', projLayer: 'Ongoing projects', projOf: 'Ongoing project', neufL: 'Planned asset', stepL: 'Step', progress: 'Step progress', docsL: 'Project documents', noDocs: 'No document.', ver3d: '3D model', verPick: 'Model version', openProj: 'Project space', openGed: 'All documents', moreDocs: (n) => `+ ${n} more`, open3dV: 'Open this version in 3D',
  },
};
const CRIT = [
  ['etat', ['État de l’ouvrage', 'Asset condition'], 5],
  ['pop', ['Population desservie', 'Population served'], 3],
  ['trafic', ['Trafic', 'Traffic'], 3],
  ['flood', ['Aléa inondation', 'Flood hazard'], 3],
  ['sol', ['Sensibilité du sol', 'Soil sensitivity'], 1],
  ['equip', ['Équipements sensibles', 'Sensitive facilities'], 2],
  ['fin', ['Rentabilité (inaction / coût)', 'Return (inaction / cost)'], 3],
];
const EN = {
  'Voirie & ouvrages d’art': 'Roads & structures', 'Drainage & assainissement': 'Drainage & sanitation', 'Bâtiments publics': 'Public buildings',
  Bon: 'Good', Moyen: 'Fair', 'Dégradé': 'Poor', Critique: 'Critical',
  'Sables littoraux': 'Coastal sands', 'Argiles et vases compressibles': 'Compressible clays and silts', 'Terre de barre (sols latéritiques)': 'Lateritic soils',
  'Fonds d’entretien routier': 'Road maintenance fund', 'Budget communal': 'Municipal budget', 'Bailleur (programme)': 'Lender (programme)',
  'Dalot double cellule': 'Double box culvert', 'Dalot simple': 'Box culvert', 'Dalot triple cellule': 'Triple box culvert', Ponceau: 'Small culvert',
  'Collecteur principal': 'Main storm sewer', 'Collecteur secondaire': 'Secondary storm sewer', 'Caniveau maçonné': 'Masonry drain', Exutoire: 'Outfall',
  'Bassin de rétention': 'Retention basin', 'Station de relevage': 'Pumping station', 'École primaire': 'Primary school', 'Centre de santé': 'Health centre',
  'Mairie d’arrondissement': 'District town hall', 'Marché couvert': 'Covered market', 'Collège': 'Secondary school',
  'Voie express': 'Expressway', 'Voie principale': 'Main road', 'Voie secondaire': 'Secondary road',
  Suffisant: 'Sufficient', 'À renforcer': 'To be reinforced', 'À compléter': 'To be complemented',
  'Ouvrages d’art': 'Bridges & culverts', 'Routes revêtues': 'Paved roads', 'Pistes rurales': 'Rural tracks',
  'Pont à poutres en béton armé': 'Reinforced concrete girder bridge', 'Buse métallique': 'Corrugated steel culvert', 'Radier submersible': 'Submersible drift',
  'Section de route bitumée': 'Paved road section', 'Section en remblai sur zone basse': 'Embankment section over low ground',
  'Piste en latérite': 'Laterite track', 'Piste en terre': 'Earth track', 'Vases de mangrove': 'Mangrove muds',
  'Alluvions argilo-sableuses': 'Clay-sand alluvium', 'Sols ferrallitiques (latérite)': 'Ferralitic soils (laterite)',
  'Budget national d’investissement': 'National investment budget', 'Collectivité locale': 'Local authority',
  'Route nationale': 'National road', 'Route secondaire': 'Secondary road', 'Piste rurale': 'Rural track',
};
const ETAT_C = { Bon: '#2E9E6B', Moyen: '#E0A100', 'Dégradé': '#E07A3F', Critique: '#D64545' };
/* zone profiles: what differs between demonstrators (currency, families, soils, facilities, funding sources) */
const ZONES = {
  bj: {
    cur: 'FCFA', div: 1e6, sfx: ['M', 'M'], step: 1e6, minZoom: 12,
    fam: { 'Voirie & ouvrages d’art': '#0D2B5C', 'Drainage & assainissement': '#00A3AD', 'Bâtiments publics': '#7A5CC2' },
    fin: { 'Fonds d’entretien routier': '#0D2B5C', 'Budget communal': '#4CA64C', 'Bailleur (programme)': '#E07A3F' },
    sol: { 'Sables littoraux': '#E9D38C', 'Argiles et vases compressibles': '#9C8AC9', 'Terre de barre (sols latéritiques)': '#C9784A' },
    solv: { 'Argiles et vases compressibles': 1, 'Sables littoraux': 0.6, 'Terre de barre (sols latéritiques)': 0.2 },
    fac: { 'École': ['#00C2CB', 'École', 'School'], 'Centre de santé': ['#C24C7A', 'Centre de santé', 'Health centre'], 'Marché': ['#7A5CC2', 'Marché', 'Market'] },
    basins: ['Bassins agricoles', 'Farm basins'],
  },
  gn: {
    cur: 'GNF', div: 1e9, sfx: ['Md', 'bn'], step: 1e8, minZoom: 11, platform: ['prof', 'assets', 'proj', 'collab'],
    fam: { 'Ouvrages d’art': '#3B5FC0', 'Routes revêtues': '#0E9AA5', 'Pistes rurales': '#A8762E' },
    fin: { 'Fonds d’entretien routier': '#3B5FC0', 'Budget national d’investissement': '#C4622D', 'Collectivité locale': '#0E9AA5', 'Bailleur (programme)': '#9C5BB5' },
    sol: { 'Vases de mangrove': '#9C8AC9', 'Alluvions argilo-sableuses': '#E9D38C', 'Sols ferrallitiques (latérite)': '#C9784A' },
    solv: { 'Vases de mangrove': 1, 'Alluvions argilo-sableuses': 0.6, 'Sols ferrallitiques (latérite)': 0.2 },
    fac: { 'Marché': ['#7A5CC2', 'Marché', 'Market'], 'Point de collecte': ['#2E7D32', 'Point de collecte', 'Collection point'], 'Centre de santé': ['#C24C7A', 'Centre de santé', 'Health centre'] },
    basins: ['Bassins de production et flux', 'Production basins and flows'],
  },
};
let Z = ZONES.bj;
let FAM_C = Z.fam, FIN_C = Z.fin, SOL_C = Z.sol, SOL_V = Z.solv, FAC_C = {};
const VERDICT_C = { Suffisant: '#2E9E6B', 'À renforcer': '#E0A100', 'À compléter': '#D64545' };
const EFF_BREAKS = [[0.85, '#2E9E6B'], [0.6, '#E0A100'], [0, '#D64545']];

const SCORE_BREAKS = [[70, '#D64545'], [55, '#E07A3F'], [40, '#E0A100'], [25, '#A6B83A'], [0, '#2E9E6B']];
const POP_BREAKS = [[22000, '#0D2B5C'], [16000, '#234A7A'], [10000, '#5C83B5'], [5000, '#A9C3E0'], [0, '#E3ECF6']];
const FLOOD_BREAKS = [[0.75, '#08519C'], [0.5, '#3182BD'], [0.25, '#9ECAE1'], [0, '#E6F2F8']];

const lang = () => (document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'fr');
const t = (k) => { const v = T[lang()][k]; return typeof v === 'string' ? v.replace('{CUR}', Z.cur) : v; };
const facName = (k) => (Z.fac[k] ? Z.fac[k][lang() === 'en' ? 2 : 1] : k);
const tv = (v) => (v == null ? '—' : lang() === 'en' ? (EN[v] || v) : v);
const fmt = (n) => (n == null ? '—' : new Intl.NumberFormat(lang() === 'en' ? 'en-GB' : 'fr-FR').format(n));
const fmt2 = (n) => new Intl.NumberFormat(lang() === 'en' ? 'en-GB' : 'fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
const pct = (x) => (lang() === 'en' ? `${Math.round(x * 100)}%` : `${Math.round(x * 100)} %`);
const fmtM = (n) => (lang() === 'en' ? `${(n / Z.div).toFixed(1)} ${Z.sfx[1]}` : `${(n / Z.div).toFixed(1).replace('.', ',')} ${Z.sfx[0]}`);
const money = (n) => `${fmtM(n)} ${Z.cur}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const brk = (v, b) => b.find(([x]) => v >= x)[1];
const floodCls = (f) => t('floodCls')[f >= 0.75 ? 3 : f >= 0.5 ? 2 : f >= 0.25 ? 1 : 0];

export async function mount(root, { dataUrl, viewerUrl, wasmPath, modelsBase, app = null }) {
  root.innerHTML = `<p class="bv-status mono">${esc(t('loading'))}</p>`;
  const data = await (await fetch(dataUrl)).json();
  Z = ZONES[data.meta?.zone] || ZONES.bj;
  FAM_C = Z.fam; FIN_C = Z.fin; SOL_C = Z.sol; SOL_V = Z.solv;
  FAC_C = Object.fromEntries(Object.entries(Z.fac).map(([k, v]) => [k, v[0]]));
  const FP = Object.fromEntries((data.flowpaths || []).map((f) => [f.id, f]));
  const flowGeom = (f, a) => (f.id != null && FP[f.id] ? FP[f.id] : { ...f, path: [f.from, [a.lat, a.lon], f.to] });
  root.classList.add('bv-ready');
  root.innerHTML = '';
  const GIP = !!(app && app.profileSet === 'gip');
  const GOUVSET = !!(app && (app.profileSet === 'gouv' || GIP)); // institutional profile sets: perimeters and ISO 19650 visibility
  if (GOUVSET) useProfileSet(app.profileSet);
  const ui = buildUI(root, Z.platform || [], app);

  const A = [];
  const ORIG = data.assets.map((a) => JSON.parse(JSON.stringify(a)));
  const NOTE_ETAT = { 1: 'Bon', 2: 'Moyen', 3: 'Dégradé', 4: 'Critique' };
  const GN = data.meta?.zone === 'gn';
  const store = (Z.platform || []).length ? createStore(data.meta?.zone || 'bj', GIP ? '-gip' : GOUVSET ? '-gouv' : '') : null;
  /* --- perimeters and ISO 19650 visibility (institutional profile set only) */
  const ALL = [];
  const meP = () => (store ? store.me() : null);
  const assetMoa = (a) => a.moa || ((a.code || '').startsWith('PR') ? 'agri' : 'tp');
  const projList = () => (store && store.state.projects) || [];
  const seeProject = (p) => {
    const m = meP(); if (!GOUVSET || !m) return true;
    if (m.perim === 'all') return true;
    if (m.perim === 'grands') return !!p.grand;
    if (m.perim === 'team') return (p.team || []).includes(m.id);
    if (m.perim === 'ptf') return !!(p.fin && p.fin.ptf);
    if (m.perim === 'mod') return p.mod === m.role;
    return p.moa === m.perim;
  };
  const seeAssetObj = (a) => {
    const m = meP(); if (!GOUVSET || !m) return true;
    if (m.perim === 'all' || m.perim === 'grands' || m.perim === 'ptf') return true;
    if (m.perim === 'team') return projList().some((p) => seeProject(p) && p.codes.includes(a.code));
    if (m.perim === 'mod') return assetMoa(a) === 'tp';
    return assetMoa(a) === m.perim;
  };
  const seeLink = (l) => {
    if (!GOUVSET || !l) return true;
    const p = projList().find((x) => x.id === l); if (p) return seeProject(p);
    const a = ALL.find((x) => x.code === l); return a ? seeAssetObj(a) : true;
  };
  const orgOf = (name) => (MEMBERS.find((m) => m.name === name) || {}).org || '';
  // ISO 19650 CDE: work in progress stays in the author's team, shared goes to the project team, published / archived to every authorised profile
  const seeDoc = (d) => {
    if (!GOUVSET) return true;
    if (GIP) { // co-branded demonstrator: the State sees every document; contributors only the projects they are contracted on
      const m = meP(); if (!m || m.role === 'usager') return false;
      if ([1, 2, 3, 4].includes(m.level)) return true;
      const p = projList().find((x) => x.id === d.link);
      if (m.level === 'int') return !!p && (p.team || []).includes(m.id) && (d.status !== 'wip' || (d.versions[0].org || orgOf(d.versions[0].author)) === m.org);
      if (m.level === 'ptf') return d.status === 'published' && seeLink(d.link);
      return false;
    }
    const m = meP(); if (!m || !seeLink(d.link)) return false;
    if (d.status === 'published' || d.status === 'archived') return true;
    if (d.status === 'wip') return orgOf(d.versions[0].author) === m.org;
    const p = projList().find((x) => x.id === d.link);
    if (m.level === 2) return true;
    if (m.level === 1) return false;
    if (m.level === 3) return m.perim === 'grands' ? !!(p && p.grand) : true;
    if (m.level === 'ptf') return false;
    if (m.perim === 'mod') return p ? p.mod === m.role : true;
    if (m.level === 4) return p ? p.moa === m.perim : true;
    return p ? (p.team || []).includes(m.id) : false;
  };
  if (store && app && app.user) store.state.user = app.user;
  const R_E = 6371000;
  const dist = (p, q) => { const dl = (q.lat - p.lat) * Math.PI / 180, dn = (q.lon - p.lon) * Math.PI / 180 * Math.cos(p.lat * Math.PI / 180); return R_E * Math.hypot(dl, dn); };
  const cellOf = (p) => data.cells.reduce((b, c) => { const d = dist(p, { lat: (c.b[0] + c.b[2]) / 2, lon: (c.b[1] + c.b[3]) / 2 }); return !b || d < b.d ? { c, d } : b; }, null).c;
  const segDist = (p, a, b) => { // metres, local planar approximation
    const k = Math.cos(p.lat * Math.PI / 180) * Math.PI / 180 * R_E, kl = Math.PI / 180 * R_E;
    const ax = (a[1] - p.lon) * k, ay = (a[0] - p.lat) * kl, bx = (b[1] - p.lon) * k, by = (b[0] - p.lat) * kl;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const u = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
    return Math.hypot(ax + u * dx, ay + u * dy);
  };
  // context of a point: same proxies as the generator (cell values, nearest count point, facilities within 500 m, flows passing)
  function contextAt(p) {
    const c = cellOf(p);
    const area = (data.meta?.cell_m || 600) ** 2 / 1e6;
    const pop = Math.round(data.cells.reduce((acc, x) => { const d = dist(p, { lat: (x.b[0] + x.b[2]) / 2, lon: (x.b[1] + x.b[3]) / 2 }); return d < 600 ? acc + x.pop * area * (1 - d / 600) : acc; }, 0) / 100) * 100;
    const tp = data.traffic.map((q) => ({ q, d: dist(p, q) })).sort((x, y) => x.d - y.d)[0];
    const equip = data.facilities.filter((f) => dist(p, f) <= 500).length;
    const flows = (data.flowpaths || []).filter((f) => f.path.some((pt, i) => i && segDist(p, f.path[i - 1], pt) < 120));
    return { flood: c.flood, sol: c.sol, pop, tmjaHint: tp && tp.d <= 900 ? tp.q.tmja : null, equip, flows };
  }
  function makeAdded(def) {
    const cx = contextAt(def);
    const through = cx.flows.reduce((acc, f) => acc + f.t, 0);
    const names = (k) => [...new Set(cx.flows.map((f) => f[k]))].sort().join(', ');
    const a = {
      code: def.code, name: `${def.type} ${def.code}`, famille: def.famille, type: def.type, lat: def.lat, lon: def.lon,
      note: def.note, etat: NOTE_ETAT[def.note], annee: def.annee || '—', cout: def.cout, financement: def.financement,
      tmja: def.tmja, pop: cx.pop, flood: cx.flood, sol: cx.sol, equip: cx.equip, inspection: def.inspection, obs: def.obs || '', iri: def.iri ?? null,
      proj: def.proj || null, _added: true, _through: through, _hh: through / 3.2, _flows: cx.flows.map((f) => ({ id: f.id, t: f.t })),
      _origin: cx.flows.length ? { fr: names('bname'), en: names('bname_en') } : null,
    };
    if (GN) Object.assign(a, impactGN(a));
    return a;
  }
  function prepGN(a) {
    const o = (a.impact.kpis || []).find((k) => /^Origines/.test(k.fr));
    Object.assign(a, { _through: throughFrom(a), _hh: a.impact.hh, _hhKpi: (a.impact.kpis[3] || {}).v, _flows: a.impact.flows, _origin: o ? { fr: o.txt, en: o.txt_en } : null });
  }
  function applyFields(a, f) {
    for (const k of ['note', 'cout', 'tmja', 'inspection', 'financement', 'obs', 'iri']) if (f[k] !== undefined) a[k] = f[k];
    a.etat = NOTE_ETAT[a.note];
    if (GN) Object.assign(a, impactGN(a));
  }
  function previewAsset(code, fields, def) {
    if (def) return makeAdded(def);
    const a = JSON.parse(JSON.stringify(A.find((x) => x.code === code)));
    applyFields(a, fields);
    return a;
  }
  let totalCost = 0, maxCost = 1;
  function rebuild() {
    A.length = 0;
    for (const o of ORIG) {
      const a = JSON.parse(JSON.stringify(o));
      if (GN) prepGN(a);
      const ed = store && store.state.edits[a.code];
      if (ed) { applyFields(a, ed); a._mod = true; }
      A.push(a);
    }
    if (store) for (const d of store.state.added) A.push(makeAdded(d));
    ALL.length = 0; ALL.push(...A);
    if (GOUVSET) { const keep = A.filter(seeAssetObj); A.length = 0; A.push(...keep); }
    const max = {
      pop: Math.max(1, ...A.map((a) => a.pop)), tmja: Math.max(1, ...A.map((a) => a.tmja || 0)),
      equip: Math.max(1, ...A.map((a) => a.equip)), fin: Math.max(1e-9, ...A.map((a) => Math.log1p(a.inaction / a.cout))),
    };
    for (const a of A) {
      a.crit = {
        etat: (a.note - 1) / 3, pop: a.pop / max.pop, trafic: (a.tmja || 0) / max.tmja, flood: a.flood,
        sol: SOL_V[a.sol], equip: a.equip / max.equip, fin: Math.log1p(a.inaction / a.cout) / max.fin,
      };
    }
    totalCost = A.reduce((s_, a) => s_ + a.cout, 0);
    maxCost = Math.max(...A.map((a) => a.cout));
  }
  rebuild();
  const state = {
    w: Object.fromEntries(CRIT.map(([k, , d]) => [k, d])), color: 'score', base: 'none',
    traffic: false, facilities: false, basins: false, query: null, queryLabel: '', budget: Math.round(totalCost * 0.3 / Z.step) * Z.step, selected: null,
  };

  /* --- map */
  const [[s, w], [n, e]] = data.bounds;
  const bounds = L.latLngBounds([s, w], [n, e]);
  const map = L.map(ui.map, { minZoom: Z.minZoom || 12, maxZoom: 16, maxBounds: bounds.pad(0.25), zoomSnap: 0.5, attributionControl: true });
  map.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 16, attribution: `© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · ${GIP ? 'données fictives' : 'GIN²CO (données fictives)'}`,
  }).addTo(map);
  map.fitBounds(A.length ? L.latLngBounds(A.map((a) => [a.lat, a.lon])).pad(0.08) : bounds);

  const baseLayer = L.layerGroup().addTo(map);
  const trafficLayer = L.layerGroup();
  const facLayer = L.layerGroup();
  const basinLayer = L.layerGroup();
  const floodLayer = L.layerGroup();
  const impactLayer = L.layerGroup().addTo(map);
  const assetLayer = L.layerGroup().addTo(map);
  const markers = new Map();

  const cellColor = (c) => (state.base === 'pop' ? brk(c.pop, POP_BREAKS) : state.base === 'flood' ? brk(c.flood, FLOOD_BREAKS) : SOL_C[c.sol]);
  function fillBase(group) {
    if (state.base === 'none') return;
    for (const c of data.cells) {
      const col = cellColor(c);
      const r = L.rectangle([[c.b[0], c.b[1]], [c.b[2], c.b[3]]], { stroke: false, fillColor: col, fillOpacity: 0.5, interactive: true });
      const label = state.base === 'pop' ? `${fmt(c.pop)} ${t('perKm')}` : state.base === 'flood' ? `${floodCls(c.flood)} (${fmt2(c.flood)})` : tv(c.sol);
      r.bindTooltip(label, { sticky: true, direction: 'top', className: 'sg-tip' });
      group.addLayer(r);
    }
  }
  function drawBase() { baseLayer.clearLayers(); fillBase(baseLayer); }
  function fillTraffic(group) {
    for (const p of data.traffic) {
      L.circleMarker([p.lat, p.lon], { radius: 3 + Math.sqrt(p.tmja) / 26, color: '#234A7A', weight: 1, fillColor: '#5C83B5', fillOpacity: 0.45 })
        .bindTooltip(`${esc(tv(p.cls))} — ${fmt(p.tmja)} ${t('vpj')}`, { className: 'sg-tip' }).addTo(group);
    }
  }
  function fillFac(group) {
    for (const f of data.facilities) {
      L.circleMarker([f.lat, f.lon], { radius: 4.5, color: '#fff', weight: 1.5, fillColor: FAC_C[f.type], fillOpacity: 1 })
        .bindTooltip(esc(facName(f.type)), { className: 'sg-tip' }).addTo(group);
    }
  }
  const EN_NAMES = Object.fromEntries([...(data.basins || []), ...(data.flowpaths || []).flatMap((f) => [{ name: f.bname, name_en: f.bname_en }, { name: f.dname, name_en: f.dname_en }])]
    .filter((b) => b.name_en).map((b) => [b.name, b.name_en]));
  const basinName = (n) => (lang() === 'en' ? EN_NAMES[n] || n.replace('Bassin maraîcher', 'Market-garden basin').replace('Arrière-pays nord-ouest', 'North-western hinterland').replace('Arrière-pays ouest', 'Western hinterland').replace('Zone portuaire', 'Port area').replace('Marché couvert', 'Covered market').replace('Marché (fictif)', 'Market (fictitious)') : n);
  function fillBasins(group) {
    const fmax = Math.max(1, ...(data.flowpaths || []).map((f) => f.t));
    for (const f of data.flowpaths || []) {
      L.polyline(f.path, { color: '#2E7D32', weight: 1.5 + 5 * Math.sqrt(f.t / fmax), opacity: 0.45, lineCap: 'round' })
        .bindTooltip(`${esc(basinName(f.bname))} → ${esc(basinName(f.dname))} : ${fmt(f.t)} t/${lang() === 'en' ? 'yr' : 'an'}`, { className: 'sg-tip', sticky: true })
        .addTo(group);
    }
    for (const b of data.basins) {
      if (b.kind === 'marche') {
        L.circleMarker([b.lat, b.lon], { radius: 7, color: '#fff', weight: 2, fillColor: '#7A5CC2', fillOpacity: 1 })
          .bindTooltip(esc(basinName(b.name)), { className: 'sg-tip' }).addTo(group);
        continue;
      }
      L.circleMarker([b.lat, b.lon], { radius: 6 + Math.sqrt(b.t) / 14, color: '#2E7D32', weight: 1.5, fillColor: '#7BC47F', fillOpacity: 0.55 })
        .bindTooltip(`${esc(basinName(b.name))} — ${fmt(b.t)} t/${lang() === 'en' ? 'yr' : 'an'}`, { className: 'sg-tip' })
        .addTo(group);
    }
  }
  /* areas under water detected by satellite radar (co-branded demonstrator, fictitious) */
  function fillFloods(group) {
    if (!GIP || !state.floods) return;
    getBoard('maint').then((b) => {
      if (!b || !state.floods) return;
      group.clearLayers();
      const T = b.tele();
      T.passes.forEach((p, k) => {
        for (const code of p.assets) {
          const a = A.find((x) => x.code === code); if (!a) continue;
          const r = (code.charCodeAt(code.length - 1) % 5) / 10, ry = 0.0035 + r * 0.004, rx = 0.006 + r * 0.006, rot = 0.5 + r;
          const pts = Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * Math.PI * 2, x = Math.cos(t) * rx * (1 + 0.15 * Math.sin(3 * t)), y = Math.sin(t) * ry; return [a.lat + x * Math.sin(rot) + y * Math.cos(rot), a.lon + x * Math.cos(rot) - y * Math.sin(rot)]; });
          L.polygon(pts, { color: p.live ? '#D64545' : '#1F5FA8', weight: p.live ? 2 : 1, dashArray: p.live ? '6 4' : null, fillColor: '#2B6CB0', fillOpacity: k === 0 ? 0.42 : 0.25 })
            .bindTooltip(`${esc(lang() === 'en' ? 'Water detected' : 'Zone en eau détectée')} — ${esc(p.sensor)}, ${esc(p.date)} — ${esc(code)}`, { className: 'sg-tip', sticky: true })
            .addTo(group);
        }
      });
    }).catch((err) => console.error(err));
  }
  function drawContext() {
    floodLayer.clearLayers(); fillFloods(floodLayer);
    state.floods ? floodLayer.addTo(map) : floodLayer.remove();
    trafficLayer.clearLayers(); facLayer.clearLayers(); basinLayer.clearLayers();
    fillTraffic(trafficLayer); fillFac(facLayer); fillBasins(basinLayer);
    state.basins ? basinLayer.addTo(map) : basinLayer.remove();
    state.traffic ? trafficLayer.addTo(map) : trafficLayer.remove();
    state.facilities ? facLayer.addTo(map) : facLayer.remove();
  }

  /* --- scoring & budget */
  function compute() {
    const sw = Object.values(state.w).reduce((x, y) => x + y, 0) || 1;
    for (const a of A) {
      a.parts = {};
      let s = 0;
      for (const [k] of CRIT) { a.parts[k] = (state.w[k] * a.crit[k]) / sw * 100; s += a.parts[k]; }
      a.score = Math.round(s);
    }
    const ranked = [...A].sort((x, y) => y.score - x.score || y.inaction - x.inaction);
    let left = state.budget, cum = 0;
    ranked.forEach((a, i) => {
      a.rank = i + 1;
      a.funded = a.cout <= left;
      if (a.funded) { left -= a.cout; cum += a.cout; }
      a.cum = a.funded ? cum : null;
    });
    return ranked;
  }

  function colorOf(a) {
    if (state.color === 'score') return brk(a.score, SCORE_BREAKS);
    if (state.color === 'etat') return ETAT_C[a.etat];
    if (state.color === 'famille') return FAM_C[a.famille];
    if (state.color === 'eff') return brk(a.impact.eff, EFF_BREAKS);
    if (state.color === 'verdict') return VERDICT_C[a.impact.verdict];
    return FIN_C[a.financement];
  }

  function drawAssets() {
    for (const a of A) {
      const dim = state.query && !state.query.has(a.code);
      const style = {
        radius: 6 + 10 * Math.sqrt(a.cout / maxCost), fillColor: colorOf(a), fillOpacity: dim ? 0.12 : 0.92,
        color: a.funded ? '#0D2B5C' : '#ffffff', weight: a.funded ? 3 : 1.5, dashArray: null, opacity: dim ? 0.2 : 1,
      };
      let m = markers.get(a.code);
      if (!m) {
        m = L.circleMarker([a.lat, a.lon], style).addTo(assetLayer);
        m.on('click', () => select(a.code, false));
        m.bindTooltip(() => { const x = A.find((y) => y.code === a.code) || a; return `<strong>${esc(x.code)}</strong> — ${esc(tv(x.type))}<br>${esc(t('score'))} ${x.score}/100`; }, { className: 'sg-tip', direction: 'top' });
        markers.set(a.code, m);
      } else m.setStyle(style);
      if (state.selected === a.code) m.setStyle({ color: '#00C2CB', weight: 4 });
    }
  }

  const kv = (k) => {
    const L_ = lang() === 'en';
    if (k.txt) return `<tr><th>${esc(L_ ? k.en : k.fr)}</th><td>${esc(L_ ? k.txt_en : k.txt)}</td></tr>`;
    const v = k.d ? new Intl.NumberFormat(L_ ? 'en-GB' : 'fr-FR', { minimumFractionDigits: k.d, maximumFractionDigits: k.d }).format(k.v) : fmt(k.v);
    return `<tr><th>${esc(L_ ? k.en : k.fr)}</th><td class="mono">${v} ${esc(L_ ? k.uen : k.ufr)}</td></tr>`;
  };
  function impactHtml(a) {
    const im = a.impact;
    const bar = (lab, x) => `<div class="sg-eff"><span>${esc(lab)}</span><i><b style="width:${Math.round(x * 100)}%;background:${brk(x, EFF_BREAKS)}"></b><u></u></i><em class="mono">${pct(x)}</em></div>`;
    return `<div class="sg-imp">
      <p class="sg-pop-h">${esc(t('impact'))} — ${esc(lang() === 'en' ? im.label.en : im.label.fr)}</p>
      <table class="bv-kv">${im.kpis.map(kv).join('')}</table>
      ${bar(t('effNow'), im.eff)}${bar(t('effRehab'), im.eff_rehab)}
      <p><span class="bv-badge" style="--c:${VERDICT_C[im.verdict]}">${esc(t('verdict'))} : ${esc(tv(im.verdict))}</span></p>
      ${im.complement ? `<p class="sg-comp"><strong>${esc(t('complement'))} :</strong> ${esc(lang() === 'en' ? im.complement.en : im.complement.fr)} — ${esc(t('estCost'))} ${money(im.complement.cost)}</p>` : ''}
      <details class="sg-rule"><summary>${esc(t('rule'))}</summary><p>${esc(lang() === 'en' ? im.rule.en : im.rule.fr)}</p></details>
    </div>`;
  }
  function popupHtml(a) {
    const bar = (k, lab) => `<div class="sg-bar"><span>${esc(lab)}</span><i style="width:${Math.max(a.parts[k], 0.5) * 2.2}px"></i><b class="mono">${a.parts[k].toFixed(1)}</b></div>`;
    return `<div class="sg-pop">
      <p class="sg-pop-t">${esc(a.code)} — ${esc(tv(a.type))}</p>
      <p class="sg-pop-s">${esc(tv(a.famille))}</p>
      <p><span class="bv-badge" style="--c:${ETAT_C[a.etat]}">${esc(tv(a.etat))}</span>
         <span class="bv-badge" style="--c:${brk(a.score, SCORE_BREAKS)}">${esc(t('score'))} ${a.score}/100 · #${a.rank}</span></p>
      ${GIP ? safetyAlertHtml(a, lang(), esc) : ''}${GIP ? autoAlertHtml(a) : ''}
      <table class="bv-kv">
        <tr><th>${esc(t('cost'))}</th><td class="mono">${fmt(a.cout)}</td></tr>
        <tr><th>${esc(t('inaction'))}</th><td class="mono">${fmt(a.inaction)}</td></tr>
        <tr><th>${esc(t('source'))}</th><td>${esc(tv(a.financement))}</td></tr>
        <tr><th>${esc(t('fin'))}</th><td>${a.funded ? esc(t('yes')) : esc(t('no'))}</td></tr>
        <tr><th>${esc(t('tmja'))}</th><td class="mono">${a.tmja == null ? esc(t('noTraffic')) : fmt(a.tmja)}</td></tr>
        ${GIP ? `<tr><th>IRI</th><td class="mono">${esc(iriTxt(a, lang()))}</td></tr>` : ''}
        <tr><th>${esc(t('pop'))}</th><td class="mono">${fmt(a.pop)}</td></tr>
        <tr><th>${esc(t('flood'))}</th><td>${esc(floodCls(a.flood))}</td></tr>
        <tr><th>${esc(t('sol'))}</th><td>${esc(tv(a.sol))}</td></tr>
        <tr><th>${esc(t('equip'))}</th><td class="mono">${a.equip}</td></tr>
        <tr><th>${esc(t('year'))} · ${esc(t('insp'))}</th><td class="mono">${a.annee} · ${a.inspection}</td></tr>
      </table>
      ${impactHtml(a)}
      <p class="sg-pop-h">${esc(t('breakdown'))}</p>
      ${CRIT.map(([k, lab]) => bar(k, lab[lang() === 'en' ? 1 : 0])).join('')}
      ${a.obs ? `<p class="sg-pop-s">${esc(a.obs)}</p>` : ''}
      ${app && projOfAsset(a.code) ? `<p class="sg-pop-cta"><button type="button" class="sg-link sg-proj" data-pid="${esc(projOfAsset(a.code).id)}" title="${esc(projOfAsset(a.code).name[lang()])}">${esc(t('projOf'))} ${esc(projOfAsset(a.code).code || projOfAsset(a.code).id)} →</button></p>` : ''}
      ${app && GIP ? pastProjects(a.code).map((p) => `<p class="sg-pop-s">${esc(lang() === 'en' ? 'Works received under' : 'Travaux réceptionnés au titre de')} <button type="button" class="sg-link sg-proj mono" data-pid="${esc(p.id)}" title="${esc(p.name[lang()])}">${esc(p.code)}</button> (${esc(p.closed.when)})</p>`).join('') : ''}
      ${app && GIP && store.can('proposeIdea') && !a._added ? `<p class="sg-pop-cta"><button type="button" class="sg-link sg-idea" data-code="${esc(a.code)}">${esc(lang() === 'en' ? 'Propose a project idea' : 'Proposer une idée de projet')} →</button></p>` : ''}
      ${app && GIP && allowed('maint') && !a._added ? `<div class="sg-mtsum" data-mtsum="${esc(a.code)}"></div>` : ''}
      ${app && GIP && store && allowed('assets') ? traceSumHtml(a.code) : ''}
      ${(Z.platform || []).includes('collab') ? `<p class="sg-pop-cta"><button type="button" class="sg-link sg-talk" data-code="${esc(a.code)}">${esc(t('talk'))}${collabRef ? ` (${collabRef.count(a.code)})` : ''} →</button></p>` : ''}
      ${a._added ? `<p class="sg-pop-s">${esc(t('addNote'))}</p>` : `<p class="sg-pop-cta"><button type="button" class="btn btn-primary sg-3d" data-code="${esc(a.code)}">${esc(t('open3d'))} →</button></p>${a._mod ? `<p class="sg-pop-s">${esc(t('modNote'))}</p>` : ''}`}
    </div>`;
  }

  function drawImpact() {
    impactLayer.clearLayers();
    if (!state.selected) return;
    const a = A.find((x) => x.code === state.selected);
    const im = a.impact;
    const rect = (i, col, dash) => {
      const c = data.cells[i];
      L.rectangle([[c.b[0], c.b[1]], [c.b[2], c.b[3]]], { color: col, weight: 1, dashArray: dash, fillColor: col, fillOpacity: 0.28, interactive: false }).addTo(impactLayer);
    };
    im.zone.forEach((i) => rect(i, '#00C2CB', null));
    im.residual.forEach((i) => rect(i, '#D64545', '4 3'));
    const tmax = Math.max(1, ...im.flows.map((f) => f.t));
    for (const f0 of im.flows) {
      const f = { ...flowGeom(f0, a), t: f0.t };
      const w = 2 + 8 * (f.t / tmax);
      L.polyline(f.path, { color: '#2E7D32', weight: w, opacity: 0.75, lineCap: 'round' })
        .bindTooltip(`${esc(basinName(f.bname))} → ${esc(basinName(f.dname))} : ${fmt(f.t)} t/${lang() === 'en' ? 'yr' : 'an'}`, { className: 'sg-tip', sticky: true })
        .addTo(impactLayer);
      L.circleMarker(f.path[0], { radius: 6, color: '#2E7D32', weight: 2, fillColor: '#7BC47F', fillOpacity: 1 }).addTo(impactLayer);
      L.circleMarker(f.path[f.path.length - 1], { radius: 5, color: '#2E7D32', weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(impactLayer);
    }
  }

  function select(code, fly) {
    state.selected = code;
    const a = A.find((x) => x.code === code);
    const m = markers.get(code);
    m.unbindPopup();
    m.bindPopup(popupHtml(a), { maxWidth: 320, maxHeight: 420, autoPanPadding: [20, 20] });
    const sz = map.getSize();
    if (fly && sz.x && sz.y) { // a hidden map (size 0) cannot animate: jump instead
      map.once('moveend', () => m.openPopup());
      map.flyTo([a.lat, a.lon], Math.max(map.getZoom(), 14), { duration: 0.6 });
    } else { if (fly) map.setView([a.lat, a.lon], Math.max(map.getZoom(), 14), { animate: false }); m.openPopup(); }
    drawAssets();
    drawImpact();
    renderLegend();
    renderTable();
  }
  let collabRef = null;
  map.on('popupopen', (e) => {
    const tb = e.popup.getElement().querySelector('.sg-talk');
    if (tb) tb.addEventListener('click', () => { const c = tb.getAttribute('data-code'); showTab('collab').then((b) => b && b.filterLink(c)); });
    e.popup.getElement().querySelectorAll('.sg-proj').forEach((pb) => pb.addEventListener('click', () => { const id = pb.getAttribute('data-pid'); map.stop(); map.closePopup(); openProjectSpace(id); }));
    const ib = e.popup.getElement().querySelector('.sg-idea');
    if (ib) ib.addEventListener('click', () => { const c = ib.getAttribute('data-code'); map.stop(); map.closePopup(); showTab('proj').then((b) => b && b.proposeFrom && b.proposeFrom(c)); });
    const trb = e.popup.getElement().querySelector('.sg-trace');
    if (trb) trb.addEventListener('click', () => { const c = trb.getAttribute('data-code'); map.stop(); map.closePopup(); showTab('assets').then((b) => b && b.showTrace && setTimeout(() => b.showTrace(c), 60)); });
    const btn = e.popup.getElement().querySelector('.sg-3d');
    if (btn) btn.addEventListener('click', () => open3d(A.find((x) => x.code === btn.getAttribute('data-code'))));
    const ms = e.popup.getElement().querySelector('[data-mtsum]');
    if (ms) {
      const code = ms.dataset.mtsum;
      getBoard('maint').then((b) => {
        const box = b && document.querySelector(`.leaflet-popup [data-mtsum="${code}"]`); if (!box) return;
        box.innerHTML = maintSumHtml(b, code);
        box.querySelector('button')?.addEventListener('click', () => { map.stop(); map.closePopup(); showTab('maint').then((x) => x && x.open({ tab: 'hist', code })); });
      }).catch((err) => console.error(err));
    }
  });
  // last recorded change to the asset record: who, ISO 19650 role and right used
  function traceSumHtml(code) {
    const T = traceLog().filter((e) => e.code === code), e = T[T.length - 1];
    const E_ = lang() === 'en';
    return `<p class="sg-pop-h">${E_ ? 'Traceability' : 'Traçabilité'}</p><p class="sg-pop-s">${e ? `${E_ ? 'Last change' : 'Dernière modification'} : ${esc(e.when.slice(0, 10))} · ${esc(e.who)} (${esc(e.org)}) · ${esc((ISO[e.role] || { t: {} }).t[lang()] || '')} · ${E_ ? 'right' : 'droit'} « ${esc((RIGHT_T[e.right] || { t: {} }).t[lang()] || e.right)} »` : (E_ ? 'No change since the initial import.' : 'Aucune modification depuis l’import initial.')}${T.length ? ` · ${T.length} ${E_ ? 'change(s)' : 'modification(s)'}` : ''}</p>
      <p class="sg-pop-cta"><button type="button" class="sg-link sg-trace" data-code="${esc(code)}">${E_ ? 'Full change journal' : 'Journal complet des modifications'} →</button></p>`;
  }
  function maintSumHtml(b, code) {
    const m = b.summary(code); if (!m) return '';
    const E_ = lang() === 'en';
    return `<p class="sg-pop-h">${E_ ? 'Maintenance' : 'Entretien'}</p><p class="sg-pop-s">${m.alerts ? `<b class="mt-warn">${m.alerts} ${E_ ? 'preventive alert(s)' : 'alerte(s) préventive(s)'}${m.late ? ` (${m.late} ${E_ ? 'overdue' : 'en retard'})` : ''}</b> · ` : ''}${m.next ? `${E_ ? 'Next due' : 'Prochaine échéance'} : ${esc(m.next.t)} — ${esc(m.next.due)}` : ''}</p>
      <p class="sg-pop-s">${m.last ? `${E_ ? 'Last intervention' : 'Dernière intervention'} : ${esc(m.last.t)} (${esc(String(m.last.when).slice(0, 10))})` : (E_ ? 'No intervention recorded since integration.' : 'Aucune intervention depuis l’intégration.')}${m.open ? ` · ${m.open} ${E_ ? 'open' : 'en cours'}` : ''}${m.sigs ? ` · ${m.sigs} ${E_ ? 'report(s) to review' : 'signalement(s) à contrôler'}` : ''}</p>
      <p class="sg-pop-cta"><button type="button" class="sg-link">${E_ ? 'History and maintenance' : 'Historique et entretien'} →</button></p>`;
  }

  /* --- ongoing projects on the map: step, documents (GED) and versioned 3D model */
  const projLayer = L.layerGroup();
  const PJ_C = { done: '#2E9E6B', cur: '#3B5FC0', todo: '#C9D2DE' };
  const projOfAsset = (code) => (store && store.state.projects ? store.state.projects.find((p) => p.codes.includes(code) && !p.steps.every((x) => x.v) && !p.closed && !p.rejected) : null);
  const pastProjects = (code) => (store && store.state.projects ? store.state.projects.filter((p) => p.closed && (p.closed.codes || p.codes).includes(code)) : []);
  let projSeq = 0;
  async function drawProjects() {
    const my = ++projSeq;
    if (!app || !ui.projCb) return;
    if (!ui.projCb.checked) { projLayer.clearLayers(); projLayer.remove(); return; }
    const [pb, { STEPS }] = await Promise.all([getBoard('proj'), import('./projects.js'), getBoard('ged')]);
    if (my !== projSeq || !pb) return;
    projLayer.clearLayers();
    projLayer.addTo(map);
    for (const p of pb.ensure()) {
      if (p.steps.every((x) => x.v) || p.closed || p.rejected) continue;
      const pts = p.codes.map((c) => A.find((a) => a.code === c)).filter(Boolean);
      if (p.neuf) { // « ouvrages projetés » layer: planned asset of a new-asset project
        const nk = L.marker([p.neuf.lat, p.neuf.lon], { icon: L.divIcon({ className: 'pj-neuf', html: `<span title="${esc(t('neufL'))}">◇</span>`, iconSize: [22, 22], iconAnchor: [11, 11] }), keyboard: true, title: `${t('neufL')} — ${p.code} · ${tv(p.neuf.type)}` }).addTo(projLayer);
        nk.bindTooltip(`${t('neufL')} · ${p.code}`, { direction: 'top' });
        pts.push({ lat: p.neuf.lat, lon: p.neuf.lon });
      }
      if (!pts.length) continue;
      const lat = pts.reduce((x, a) => x + a.lat, 0) / pts.length, lon = pts.reduce((x, a) => x + a.lon, 0) / pts.length;
      if (pts.length > 1) for (const a of pts) L.polyline([[lat, lon], [a.lat, a.lon]], { color: '#9C5BB5', weight: 2, dashArray: '4 4', interactive: false }).addTo(projLayer);
      const st = STEPS[Math.min(p.step, STEPS.length - 1)];
      const icon = L.divIcon({ className: 'pj-pin', html: `<span><b>${esc(p.code || p.id)}</b><i>${Math.min(p.step + 1, STEPS.length)}/${STEPS.length}</i></span>`, iconSize: [p.code ? 84 : 52, 26], iconAnchor: [p.code ? 42 : 26, 40] });
      const m = L.marker([lat, lon], { icon, zIndexOffset: 800, keyboard: true, title: `${p.code || p.id} — ${p.name[lang()]} · ${st.n[lang()]}` }).addTo(projLayer);
      m.bindPopup(() => projPopup(p.id, STEPS), { maxWidth: 330, maxHeight: 440, autoPanPadding: [20, 20], className: 'pj-popup' });
      m._pid = p.id;
    }
  }
  function projPopup(id, STEPS) {
    const p = boards.proj.ensure().find((x) => x.id === id);
    const nm = (o) => o[lang()];
    const cur = Math.min(p.step, STEPS.length - 1);
    const ged = boards.ged;
    const docs = ged ? ged.docsFor(id) : [];
    const models = ged ? ged.models(id) : [];
    const seg = STEPS.map((st, i) => `<i style="background:${p.steps[i].v ? PJ_C.done : i === cur ? PJ_C.cur : PJ_C.todo}" title="${esc(nm(st.n))}"></i>`).join('');
    const issues = p.steps.reduce((a, x) => a + x.c.filter((c) => c.s === 'nc' || c.s === 'res').length, 0);
    return `<div class="sg-pop pj-pop">
      <p class="sg-pop-t">${esc(p.code || p.id)} — ${esc(nm(p.name))}</p>
      <p class="sg-pop-s">${esc(t('projOf'))} · ${p.codes.map((c) => `<span class="mono">${esc(c)}</span>`).join(', ')}</p>
      <p class="sg-pop-h">${esc(t('stepL'))} ${cur + 1}/${STEPS.length} — ${esc(nm(STEPS[cur].n))}${STEPS[cur].k === 'travaux' && p.pct ? ` · <span class="mono">${p.pct} %</span>` : ''}</p>
      <div class="pj-seg" role="img" aria-label="${esc(t('progress'))}">${seg}</div>
      ${issues ? `<p class="sg-pop-s pj-warn">${issues} ${lang() === 'en' ? 'open non-conformity(ies) or snag(s)' : 'non-conformité(s) ou réserve(s) ouverte(s)'}</p>` : ''}
      ${models.length ? `<p class="sg-pop-h">${esc(t('ver3d'))}</p>
        <div class="pj-3d"><select data-pver aria-label="${esc(t('verPick'))}">${models.map((m, i) => `<option value="${i}"${i === models.length - 1 ? ' selected' : ''}>${esc(`${m.v.ver} · ${m.v.date}`)}</option>`).join('')}</select>
        <button type="button" class="btn btn-primary pj-open3d" data-pid="${esc(id)}">${esc(t('open3dV'))} →</button></div>
        <p class="sg-pop-s" data-pvnote>${esc(models.at(-1).v.note || '')}</p>` : ''}
      <p class="sg-pop-h">${esc(t('docsL'))} (${docs.length})</p>
      ${docs.length ? `<ul class="pj-docs">${docs.slice(0, 4).map((d) => `<li><button type="button" class="sg-link" data-pdoc="${esc(d.id)}">${esc(nm(d.title))}</button><small class="mono">${esc(d.code)} · ${esc(d.versions.at(-1).ver)} · ${esc(ged.label(d.status))}</small></li>`).join('')}</ul>${docs.length > 4 ? `<p class="sg-pop-s">${esc(t('moreDocs')(docs.length - 4))}</p>` : ''}` : `<p class="sg-pop-s">${esc(t('noDocs'))}</p>`}
      <p class="sg-pop-cta pj-cta">${allowed('proj') ? `<button type="button" class="sg-link" data-pproj="${esc(id)}">${esc(t('openProj'))} →</button>` : ''}<button type="button" class="sg-link" data-pged="${esc(id)}">${esc(t('openGed'))} →</button></p>
    </div>`;
  }
  map.on('popupopen', async (e) => {
    const el = e.popup.getElement();
    const pp = el.querySelector('[data-pproj]');
    if (pp) pp.addEventListener('click', () => { const id = pp.dataset.pproj; map.closePopup(); openProjectSpace(id); });
    const pg = el.querySelector('[data-pged]');
    if (pg) pg.addEventListener('click', () => { const id = pg.dataset.pged; map.closePopup(); showTab('ged').then((b) => b && b.openFolder(id)); });
    el.querySelectorAll('[data-pdoc]').forEach((b_) => b_.addEventListener('click', () => { map.closePopup(); showTab('ged').then((b) => b && b.openDoc(b_.dataset.pdoc)); }));
    const sel = el.querySelector('[data-pver]');
    const o3 = el.querySelector('.pj-open3d');
    if (sel && o3) {
      const id = o3.dataset.pid;
      sel.addEventListener('change', () => { const m = boards.ged.models(id)[Number(sel.value)]; el.querySelector('[data-pvnote]').textContent = m.v.note || ''; });
      o3.addEventListener('click', async () => {
        const p = boards.proj.ensure().find((x) => x.id === id);
        const m = boards.ged.models(id)[Number(sel.value)];
        const url = await boards.ged.urlOf(m.d, m.v);
        open3dVersions(A.find((x) => x.code === p.codes[0]), id, m.v.ver, url);
      });
    }
  });
  async function open3dVersions(a, link, ver, url) {
    if (!a) return;
    const ged = await getBoard('ged');
    const models = ged ? ged.models(link) : [];
    const versions = await Promise.all(models.map(async (m) => ({ label: `${m.v.ver} · ${m.v.date}`, note: m.v.note || '', ver: m.v.ver, url: m.v.ver === ver && url ? url : await ged.urlOf(m.d, m.v) })));
    const idx = Math.max(0, versions.findIndex((v) => v.ver === ver));
    if (overlay) overlay.close();
    open3d(a, versions.length ? { versions, idx } : {});
  }
  function openProjectSpace(id, t, ver) {
    if (allowed('proj')) return showTab('proj').then((b) => b && b.open(id, t, ver));
    return focusProject(id);
  }
  function focusProject(id) {
    if (!ui.projCb) { const p = (store.state.projects || []).find((x) => x.id === id); if (p) focusMap(p.codes[0]); return; }
    showTab('map').then(async () => {
      if (!ui.projCb.checked) { ui.projCb.checked = true; }
      await drawProjects();
      let mk = null; projLayer.eachLayer((l) => { if (l._pid === id) mk = l; });
      if (!mk) return;
      setTimeout(() => { map.invalidateSize(); map.once('moveend', () => mk.openPopup()); map.flyTo(mk.getLatLng(), Math.max(map.getZoom(), 14), { duration: 0.6 }); }, 80);
    });
  }

  /* --- map → 3D overlay (carries the active layers) */
  const R_EARTH = 6371000;
  const geo = (a, b) => {
    const p1 = (a.lat * Math.PI) / 180, p2 = (b.lat * Math.PI) / 180, dl = ((b.lon - a.lon) * Math.PI) / 180;
    const d = 2 * R_EARTH * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2));
    const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return { d, bearing: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
  };
  const cellAt = (a) => data.cells.find((c) => a.lat >= c.b[0] && a.lat <= c.b[2] && a.lon >= c.b[1] && a.lon <= c.b[3])
    || data.cells.reduce((best, c) => {
      const d = Math.hypot((c.b[0] + c.b[2]) / 2 - a.lat, (c.b[1] + c.b[3]) / 2 - a.lon);
      return !best || d < best.d ? { c, d } : best;
    }, null).c;

  function contextFor(a, snap) {
    return () => {
      const items = [
        { label: t('score'), value: `${a.score}/100 · #${a.rank}`, color: brk(a.score, SCORE_BREAKS) },
        { label: t('condition'), value: tv(a.etat), color: ETAT_C[a.etat] },
        { label: t('cost'), value: fmt(a.cout) },
        { label: t('inaction'), value: fmt(a.inaction) },
        { label: t('impact'), value: lang() === 'en' ? a.impact.label.en : a.impact.label.fr },
        { label: t('effNow'), value: pct(a.impact.eff), color: brk(a.impact.eff, EFF_BREAKS) },
        { label: t('effRehab'), value: pct(a.impact.eff_rehab), color: brk(a.impact.eff_rehab, EFF_BREAKS) },
        { label: t('verdict'), value: tv(a.impact.verdict), color: VERDICT_C[a.impact.verdict] },
      ];
      if (a.impact.complement) items.push({ label: t('complement'), value: `${lang() === 'en' ? a.impact.complement.en : a.impact.complement.fr} (${money(a.impact.complement.cost)})` });
      const sc = { facilities: [], impact: { label: `${lang() === 'en' ? a.impact.label.en : a.impact.label.fr} · ${t('eff')} ${pct(a.impact.eff)}`, color: VERDICT_C[a.impact.verdict] } };
      const cell = cellAt(a);
      if (snap.base === 'pop') {
        items.push({ label: t('popDens'), value: `${fmt(cell.pop)} ${t('perKm')}`, color: brk(cell.pop, POP_BREAKS) });
        sc.ground = { color: brk(cell.pop, POP_BREAKS), label: `${fmt(cell.pop)} ${t('perKm')}` };
      }
      if (snap.base === 'flood') {
        const depth = Math.round((0.2 + a.flood * 1.2) * 10) / 10;
        items.push({ label: t('flood'), value: `${floodCls(a.flood)} (${fmt2(a.flood)})`, color: brk(a.flood, FLOOD_BREAKS) });
        items.push({ label: t('depth'), value: `≈ ${String(depth).replace('.', lang() === 'en' ? '.' : ',')} m` });
        sc.ground = { color: brk(a.flood, FLOOD_BREAKS), label: `${t('flood')} : ${floodCls(a.flood)}` };
        sc.flood = { depth, label: `${t('depth')} ≈ ${String(depth).replace('.', lang() === 'en' ? '.' : ',')} m` };
      }
      if (snap.base === 'sol') {
        items.push({ label: t('sol'), value: tv(a.sol), color: SOL_C[a.sol] });
        sc.soil = { color: SOL_C[a.sol], label: tv(a.sol) };
        sc.ground = { color: SOL_C[a.sol], label: `${t('sol')} : ${tv(a.sol)}` };
      }
      if (snap.traffic) {
        items.push({ label: t('tmja'), value: a.tmja == null ? t('noTraffic') : fmt(a.tmja) });
        if (a.tmja != null) sc.traffic = { label: `TMJA ${fmt(a.tmja)} ${t('vpj')}` };
      }
      if (snap.facilities) {
        const near = data.facilities.map((f) => ({ f, ...geo(a, f) })).filter((x) => x.d <= 500).sort((x, y) => x.d - y.d);
        items.push({ label: t('facilities'), value: near.length ? near.map((x) => `${facName(x.f.type)} ${Math.round(x.d)} m`).join(' · ') : t('none500') });
        sc.facilities = near.map((x) => ({ label: `${facName(x.f.type)} · ${Math.round(x.d)} m`, dist: x.d, bearing: x.bearing, color: FAC_C[x.f.type] }));
      }
      if (snap.base === 'none' && !snap.traffic && !snap.facilities) items.push({ label: t('ctxNote'), value: t('noLayer') });
      return {
        items, scene: sc, alert: GIP ? [safetyAlert(a, lang()), autoAlertTxt(a)].filter(Boolean).join(' ') || null : null,
        mini: (el) => {
          const mm = L.map(el, { zoomControl: false, attributionControl: false, scrollWheelZoom: false, minZoom: 13, maxZoom: 16 })
            .setView([a.lat, a.lon], 15);
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 16 }).addTo(mm);
          const g = L.layerGroup().addTo(mm);
          const saved = state.base; state.base = snap.base; fillBase(g); state.base = saved;
          if (snap.traffic) fillTraffic(g);
          if (snap.facilities) fillFac(g);
          a.impact.zone.forEach((i) => { const c = data.cells[i]; L.rectangle([[c.b[0], c.b[1]], [c.b[2], c.b[3]]], { color: '#00C2CB', weight: 1, fillOpacity: 0.25, interactive: false }).addTo(g); });
          a.impact.residual.forEach((i) => { const c = data.cells[i]; L.rectangle([[c.b[0], c.b[1]], [c.b[2], c.b[3]]], { color: '#D64545', weight: 1, dashArray: '4 3', fillOpacity: 0.25, interactive: false }).addTo(g); });
          a.impact.flows.forEach((f) => L.polyline(flowGeom(f, a).path, { color: '#2E7D32', weight: 3, opacity: 0.7 }).addTo(g));
          L.circle([a.lat, a.lon], { radius: 500, color: '#0D2B5C', weight: 1, dashArray: '4 4', fill: false, interactive: false }).addTo(mm);
          L.circleMarker([a.lat, a.lon], { radius: 8, fillColor: colorOf(a), fillOpacity: 1, color: '#00C2CB', weight: 3 }).addTo(mm);
          setTimeout(() => mm.invalidateSize(), 50);
        },
      };
    };
  }

  function autoAlertTxt(a) {
    const al = autoAlerts(store.state.maint, a.code); if (!al.length) return null;
    const x = al[0], src = x.src === 'drone' ? 'drone' : x.src === 'terrain' ? (lang() === 'en' ? 'field collection' : 'collecte terrain') : x.sensor;
    return lang() === 'en' ? `Automatic alert (${src}, ${x.alert.when}): restriction or closure recommended — waiting for a technician’s inspection.`
      : `Alerte automatique (${src}, ${x.alert.when}) : restriction ou fermeture recommandée — en attente du constat d’un technicien.`;
  }
  // pending automatic alerts on the home page of the actors who receive them: ANSR and the network manager, AGEROUTE in copy
  function autoHome() {
    const me = store.me();
    if (!['ansr', 'ageroute', 'sect'].includes(me.role) || !store.state.maint) return [];
    const mine = (x) => { if (me.role !== 'sect') return true; const a = ALL.find((y) => y.code === x.asset); return !a || ownerOf(a) === me.perim; }; // a ministry manages its own network
    return autoAlerts(store.state.maint).filter(mine).map((x) => ({ k: 'conf', asset: x.asset,
      txt: lang() === 'en' ? `${x.asset} · automatic alert (${x.src === 'drone' ? 'drone' : x.src === 'terrain' ? 'field collection' : x.sensor}, ${x.alert.when}): imminent risk, restriction or closure recommended`
        : `${x.asset} · alerte automatique (${x.src === 'drone' ? 'drone' : x.src === 'terrain' ? 'collecte terrain' : x.sensor}, ${x.alert.when}) : risque imminent, restriction ou fermeture recommandée` }));
  }
  function autoAlertHtml(a) { const t = autoAlertTxt(a); return t ? `<p class="sf-alert sf-auto" role="alert"><span aria-hidden="true">⚠</span> ${esc(t)}</p>` : ''; }

  /* documents of an asset, its parts of works and elements, across all projects and the asset folder of the GED */
  async function docLinks(a) {
    const [g, c, mb] = await Promise.all([getBoard('ged'), loadCatalog(), allowed('maint') ? getBoard('maint') : null]);
    if (!g || !c || !c.has(a.code)) return null;
    const E = () => lang() === 'en';
    const L = (fr, en) => (E() ? en : fr);
    const canOpen = allowed('ged');
    const at = (k) => g.visible().filter((d) => g.targetsOf(d).includes(k));
    const under = (k) => g.visible().filter((d) => g.targetsOf(d).some((t) => c.inside(t, k)));
    const nm = (d) => (typeof d.title === 'object' ? d.title[lang()] || d.title.fr : d.title);
    const li = (d, why) => `<li>${canOpen ? `<button type="button" class="sg-link" data-ovdoc="${esc(d.id)}">${esc(nm(d))}</button>` : `<span>${esc(nm(d))}</span>`}<small class="mono">${esc(g.codeOf(d))} · ${esc(g.revOf(d, d.versions.length - 1))}${why ? ` · ${esc(why)}` : ''}</small></li>`;
    const assetHtml = () => {
      const own = at(a.code), parts = c.partsOf(a.code);
      const n = under(a.code).length;
      return `<div class="ov-docs"><h4 class="bv-h">${esc(L('Documents de l’ouvrage', 'Asset documents'))} (${n})</h4>
        ${own.length ? `<ul class="ov-dl">${own.map((d) => li(d, '')).join('')}</ul>` : ''}
        <p class="bv-muted">${esc(L('Par partie d’ouvrage — cliquez pour la voir dans la maquette :', 'By part of works — click to show it in the model:'))}</p>
        ${parts.map((p) => { const D = under(p.key); return `<details class="ov-part"><summary><button type="button" class="sg-link" data-ovhl="${esc(p.key)}">${esc(c.partName(p.k, lang()))}</button> <small>${D.length} ${esc(L('doc.', 'doc.'))} · ${p.els.length} ${esc(L('élém.', 'elem.'))}</small></summary>
          ${D.length ? `<ul class="ov-dl">${D.map((d) => li(d, g.targetsOf(d).includes(p.key) ? '' : L('élément', 'element'))).join('')}</ul>` : `<p class="bv-muted">${esc(L('Aucun document.', 'No document.'))}</p>`}</details>`; }).join('')}
        ${n ? '' : `<p class="bv-muted">${esc(L('Aucun document rattaché à cet ouvrage.', 'No document attached to this asset.'))}</p>`}</div>${mb ? `<div class="ov-docs ov-mt">${maintSumHtml(mb, a.code).replace('class="sg-link"', 'class="sg-link" data-ovmt="1"')}</div>` : ''}`;
    };
    const elementHtml = (code) => {
      if (!c.elIndex.has(code)) return '';
      const part = c.parentOf(code);
      const direct = at(code), viaPart = at(part).filter((d) => !direct.includes(d)), viaAsset = at(a.code).filter((d) => !direct.includes(d) && !viaPart.includes(d));
      const n = direct.length + viaPart.length + viaAsset.length;
      return `<div class="ps-eldocs"><h4 class="bv-h">${esc(L('Documents de l’élément', 'Element documents'))} (${n})</h4>
        ${n ? `<ul>${direct.map((d) => li(d, '')).join('')}${viaPart.map((d) => li(d, `${L('via', 'via')} ${c.partName(part.split('#')[1], lang())}`)).join('')}${viaAsset.map((d) => li(d, `${L('via', 'via')} ${a.code}`)).join('')}</ul>` : `<p class="bv-muted">${esc(L('Aucun document pour cet élément.', 'No document for this element.'))}</p>`}</div>${mb ? elHist(mb, code) : ''}`;
    };
    const elHist = (b, code) => {
      const h = b.elementHistory(a.code, code);
      return `<div class="ps-eldocs ov-elh"><h4 class="bv-h">${esc(L('Historique de l’élément', 'Element history'))}</h4>
        <ul>${h.vers.slice().reverse().map((v) => `<li><span class="mono">v${v.v} · ${esc(String(v.when).slice(0, 10))}</span> — ${esc(L('note', 'rating'))} ${v.nt} <small>(${esc(v.src)})</small></li>`).join('')}
        ${h.recs.map((r) => `<li><span class="mono">${esc(r.id)}</span> ${esc(r.t)} — ${esc(r.st)} <small>(v${r.v}, ${esc(String(r.when).slice(0, 10))})</small></li>`).join('')}</ul>
        ${(h.obs || []).length ? `<h5 class="pl-h5">${esc(L('Observations et signalements', 'Observations and reports'))} (${h.obs.length})</h5><ul class="ov-obs">${h.obs.map((o) => `<li>${o.img ? `<img src="${o.img}" alt="">` : ''}<span><span class="mono">${esc(o.id)}</span> ${esc(o.src)} — ${esc(o.st)}${o.alert ? ' <b class="mt-warn">⚠</b>' : ''} <small>${esc(String(o.when).slice(0, 10))}</small></span></li>`).join('')}</ul>` : ''}
        <p><button type="button" class="sg-link" data-ovmt="1" data-ovel="${esc(code)}">${esc(L('Historique complet et entretien', 'Full history and maintenance'))} →</button></p></div>`;
    };
    return { assetHtml, elementHtml };
  }

  let overlay = null;
  async function open3d(a, opt = {}) {
    if (overlay) return;
    const snap = { base: state.base, traffic: state.traffic, facilities: state.facilities };
    NAV.busy = true; setTimeout(() => { NAV.busy = false; }, 4000); // the selection closes while the map flies to the asset
    map.closePopup();
    await new Promise((res) => { map.once('moveend', res); map.flyTo([a.lat, a.lon], 16, { duration: 0.9 }); });
    const ov = document.createElement('div');
    ov.className = 'sg-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div class="sg-ov-bar">
        <button type="button" class="bv-btn sg-ov-back"></button>
        <p class="sg-ov-title"><span class="mono">${esc(a.code)}</span> — <span data-o="type"></span></p>
        <p class="sg-ov-badges"><span class="bv-badge" style="--c:${ETAT_C[a.etat]}" data-o="etat"></span>
          <span class="bv-badge" style="--c:${brk(a.score, SCORE_BREAKS)}">${a.score}/100</span></p>
        ${opt.versions ? `<label class="sg-ov-ver"><span data-o="vlab"></span><select data-o="ver">${opt.versions.map((v, i) => `<option value="${i}"${i === opt.idx ? ' selected' : ''}>${esc(v.label)}</option>`).join('')}</select></label>` : ''}
      </div>
      ${opt.versions ? '<p class="sg-ov-vnote" data-o="vnote"></p>' : ''}
      <div class="sg-ov-body"><div class="sg-ov-viewer"><p class="bv-status mono" data-o="load"></p></div></div>`;
    document.body.append(ov);
    document.documentElement.classList.add('sg-ov-open');
    const labels = () => {
      ov.querySelector('.sg-ov-back').textContent = t('back');
      ov.querySelector('[data-o=type]').textContent = tv(a.type);
      ov.querySelector('[data-o=etat]').textContent = tv(a.etat);
      const l = ov.querySelector('[data-o=load]'); if (l) l.textContent = t('loading3d');
      const vl = ov.querySelector('[data-o=vlab]'); if (vl) vl.textContent = t('verPick');
    };
    labels();
    const lmo = new MutationObserver(labels);
    lmo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
    requestAnimationFrame(() => ov.classList.add('is-in'));
    const back = ov.querySelector('.sg-ov-back');
    back.focus();
    let viewer = null;
    const close = () => {
      lmo.disconnect();
      document.removeEventListener('keydown', onKey);
      viewer?.destroy();
      ov.remove();
      document.documentElement.classList.remove('sg-ov-open');
      overlay = null;
      if (GIP && app && !NAV.restoring && NAV.last.startsWith('3d/')) { NAV.hold = true; history.back(); }
      select(a.code, false);
      assistant.refresh();
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', close);
    overlay = { close, code: a.code };
    NAV.busy = false;
    if (!NAV.restoring) navSync();
    // documents attached to the asset, its parts and elements (co-branded demonstrator)
    ov.addEventListener('click', (e) => {
      const d = e.target.closest('[data-ovdoc]');
      if (d) { const id = d.dataset.ovdoc; close(); showTab('ged').then((b) => b && b.openDoc(id)); return; }
      const m = e.target.closest('[data-ovmt]');
      if (m) { const el = m.dataset.ovel || ''; close(); showTab('maint').then((b) => b && b.open({ tab: 'hist', code: a.code, el })); return; }
      const h = e.target.closest('[data-ovhl]');
      if (h && viewer) { viewer.highlight(catalog.expand(h.dataset.ovhl)); }
    });
    const loadModel = async (ifcUrl) => {
      try {
        const { mount: mountViewer } = await import(/* @vite-ignore */ viewerUrl);
        const dx = GIP ? await docLinks(a) : null;
        const ctxFn = contextFor(a, snap);
        viewer = await mountViewer(ov.querySelector('.sg-ov-viewer'), { ifcUrl, wasmPath, photos: photoOpt, hidePset,
          context: dx ? () => { const c = ctxFn(); return c && { ...c, docs: dx.assetHtml }; } : ctxFn,
          extraProps: dx ? dx.elementHtml : undefined });
        if (overlay) overlay.viewer = viewer;
        assistant.refresh();
      } catch (err) {
        console.error(err);
        ov.querySelector('.sg-ov-viewer').innerHTML = `<p class="bv-status">${lang() === 'en' ? 'The 3D model could not be loaded.' : 'La maquette 3D n’a pas pu être chargée.'}</p>`;
      }
    };
    const vsel = ov.querySelector('[data-o=ver]');
    const vnote = () => { const n = ov.querySelector('[data-o=vnote]'); if (n) { const v = opt.versions[Number(vsel.value)]; n.textContent = `${v.label}${v.note ? ` — ${v.note}` : ''}`; } };
    if (vsel) {
      vnote();
      vsel.addEventListener('change', async () => {
        vnote();
        viewer?.destroy(); viewer = null;
        ov.querySelector('.sg-ov-viewer').innerHTML = `<p class="bv-status mono">${esc(t('loading3d'))}</p>`;
        await loadModel(opt.versions[Number(vsel.value)].url);
      });
    }
    await loadModel(opt.versions ? opt.versions[opt.idx].url : `${modelsBase}${a.code}.ifc`);
  }
  map.on('popupclose', () => { if (overlay) return; state.selected = null; drawAssets(); drawImpact(); renderLegend(); renderTable(); });

  /* --- panels */
  function renderControls() {
    const L_ = lang() === 'en' ? 1 : 0;
    ui.colorLabel.textContent = t('colorBy');
    ui.baseLabel.textContent = t('base');
    ui.trafficLabel.textContent = t('traffic');
    ui.facLabel.textContent = t('facilities');
    const opts = [['score', t('score')], ['etat', t('condition')], ['eff', t('eff')], ['verdict', t('verdict')], ['famille', t('family')], ['fin', t('source')]];
    ui.color.innerHTML = opts.map(([v, l]) => `<option value="${v}"${v === state.color ? ' selected' : ''}>${esc(l)}</option>`).join('');
    const bopts = [['none', t('none')], ['pop', lang() === 'en' ? 'Population density' : 'Densité de population'], ['flood', t('flood')], ['sol', lang() === 'en' ? 'Geotechnics' : 'Géotechnique']];
    ui.base.innerHTML = bopts.map(([v, l]) => `<option value="${v}"${v === state.base ? ' selected' : ''}>${esc(l)}</option>`).join('');
    ui.trafficCb.checked = state.traffic; ui.facCb.checked = state.facilities; ui.basinCb.checked = state.basins;
    if (ui.floodCb) { ui.floodCb.checked = !!state.floods; ui.floodLab(); }
    ui.basinLabel.textContent = Z.basins[lang() === 'en' ? 1 : 0];
    if (ui.projLabel) ui.projLabel.textContent = t('projLayer');
    ui.weightsH.textContent = t('weights');
    ui.resetBtn.textContent = t('reset');
    ui.weights.innerHTML = CRIT.map(([k, lab]) => `<label class="sg-w"><span>${esc(lab[L_])}</span>
      <input type="range" min="0" max="5" step="1" value="${state.w[k]}" data-w="${k}" aria-label="${esc(lab[L_])}"><b class="mono">${state.w[k]}</b></label>`).join('');
    ui.budgetH.textContent = t('budget');
    ui.budget.max = String(Math.ceil(totalCost / Z.step) * Z.step);
    ui.budget.step = String(Z.step);
    ui.budget.value = String(state.budget);
    ui.budgetNote.textContent = t('budgetNote');
    if (!app) for (const b of ui.tabBtns) b.textContent = t(b.dataset.lab);
    for (const d of ui.discl) d.textContent = t('disclaimer');
  }

  function renderStats(ranked) {
    const f = ranked.filter((a) => a.funded);
    ui.budgetVal.textContent = `${fmt(state.budget)} ${Z.cur}`;
    ui.stats.innerHTML = `
      <div><span>${esc(t('funded'))}</span><b class="mono">${f.length} / ${A.length}</b></div>
      <div><span>${esc(t('committed'))}</span><b class="mono">${money(f.reduce((s, a) => s + a.cout, 0))}</b></div>
      <div><span>${esc(t('avoided'))}</span><b class="mono">${money(f.reduce((s, a) => s + a.inaction, 0))}</b></div>`;
  }

  function renderLegend() {
    const item = (c, l, extra = '') => `<li><span class="bv-sw" style="background:${c}${extra}"></span>${esc(l)}</li>`;
    let html = `<h4 class="bv-h">${esc(t('legend'))}</h4><ul class="bv-legend-list sg-leg">`;
    if (state.color === 'score') html += ['70–100', '55–69', '40–54', '25–39', '0–24'].map((l, i) => item(SCORE_BREAKS[i][1], `${t('score')} ${l}`)).join('');
    if (state.color === 'etat') html += Object.entries(ETAT_C).map(([k, c]) => item(c, tv(k))).join('');
    if (state.color === 'famille') html += Object.entries(FAM_C).map(([k, c]) => item(c, tv(k))).join('');
    if (state.color === 'fin') html += Object.entries(FIN_C).map(([k, c]) => item(c, tv(k))).join('');
    if (state.color === 'eff') html += EFF_BREAKS.map(([, c], i) => item(c, `${t('eff')} ${t('effLeg')[i]}`)).join('');
    if (state.color === 'verdict') html += Object.entries(VERDICT_C).map(([k, c]) => item(c, tv(k))).join('');
    html += `<li><span class="sg-ring sg-ring-f"></span>${esc(t('fundedLeg'))}</li><li><span class="sg-ring"></span>${esc(t('notFundedLeg'))}</li>`;
    html += `<li class="bv-muted">${esc(t('sizeLeg'))}</li></ul>`;
    if (state.base !== 'none') {
      html += '<ul class="bv-legend-list sg-leg">';
      if (state.base === 'pop') html += ['≥ 22 000', '16 000 – 22 000', '10 000 – 16 000', '5 000 – 10 000', '< 5 000'].map((l, i) => item(POP_BREAKS[i][1], `${l} ${t('perKm')}`)).join('');
      if (state.base === 'flood') html += [3, 2, 1, 0].map((i, j) => item(FLOOD_BREAKS[j][1], t('floodCls')[i])).join('');
      if (state.base === 'sol') html += Object.entries(SOL_C).map(([k, c]) => item(c, tv(k))).join('');
      html += '</ul>';
    }
    if (state.selected) {
      const im = A.find((x) => x.code === state.selected).impact;
      html += '<ul class="bv-legend-list sg-leg">';
      if (im.zone.length) html += item('#00C2CB', t('zoneServed'));
      if (im.residual.length) html += item('#D64545', t('zoneResid'));
      if (im.flows.length) html += item('#2E7D32', t('flowsLeg'));
      html += '</ul>';
    }
    if (state.basins) html += `<ul class="bv-legend-list sg-leg">${item('#7BC47F', Z.basins[lang() === 'en' ? 1 : 0], ';border-radius:50%')}${data.flowpaths ? item('#2E7D32', t('flowsLeg')) + item('#7A5CC2', lang() === 'en' ? 'Markets and exits' : 'Marchés et sorties', ';border-radius:50%') : ''}</ul>`;
    if (state.floods) html += `<ul class="bv-legend-list sg-leg">${item('#2B6CB0', lang() === 'en' ? 'Water detected by radar (Sentinel-1)' : 'Zone en eau détectée par radar (Sentinel-1)')}${item('#D64545', lang() === 'en' ? 'Latest pass (dashed outline)' : 'Dernier passage (contour pointillé)')}</ul>`;
    if (state.traffic || state.facilities) {
      html += '<ul class="bv-legend-list sg-leg">';
      if (state.traffic) html += item('#5C83B5', `${t('traffic')} (TMJA)`, ';border-radius:50%');
      if (state.facilities) html += Object.entries(FAC_C).map(([k, c]) => item(c, facName(k), ';border-radius:50%')).join('');
      html += '</ul>';
    }
    ui.legend.innerHTML = html;
  }

  let ranked = [];
  function renderTable() {
    const head = [t('rank'), t('code'), t('asset'), t('family'), t('condition'), t('score'), t('eff'), t('verdict'), t('cost'), t('cum'), t('fin')];
    const rows = state.query ? ranked.filter((a) => state.query.has(a.code)) : ranked;
    ui.qchip.hidden = !state.query;
    if (state.query) ui.qchip.innerHTML = `<span class="mono">${esc(t('queryChip'))}</span> « ${esc(state.queryLabel)} » — ${esc(t('results')(rows.length))} <button type="button" class="sg-link" data-act="clearq">${esc(t('clear'))}</button>`;
    ui.table.innerHTML = `<thead><tr>${head.map((h, i) => `<th${[0, 5, 6, 8, 9].includes(i) ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${
      rows.map((a) => `<tr data-code="${a.code}" tabindex="0" class="${a.code === state.selected ? 'is-sel' : ''}${a.funded ? '' : ' sg-out'}">
        <td class="num mono">${a.rank}</td><td class="mono">${esc(a.code)}</td><td>${esc(tv(a.type))}</td><td>${esc(tv(a.famille))}</td>
        <td><span class="bv-badge" style="--c:${ETAT_C[a.etat]}">${esc(tv(a.etat))}</span></td>
        <td class="num"><span class="bv-badge" style="--c:${brk(a.score, SCORE_BREAKS)}">${a.score}</span></td>
        <td class="num mono">${pct(a.impact.eff)}</td>
        <td><span class="bv-badge" style="--c:${VERDICT_C[a.impact.verdict]}">${esc(tv(a.impact.verdict))}</span></td>
        <td class="num mono">${fmt(a.cout)}</td><td class="num mono">${a.cum == null ? '—' : fmt(a.cum)}</td>
        <td>${a.funded ? '✓' : '—'}</td></tr>`).join('')}</tbody>`;
  }

  function update() {
    ranked = compute();
    drawAssets();
    renderStats(ranked);
    renderLegend();
    renderTable();
    if (tab !== 'map' && tab !== 'dash' && boards[tab]) boards[tab].render();
  }

  let pending = 0; // coalesce slider events: one recalculation per frame
  function updateSoon() { if (!pending) pending = requestAnimationFrame(() => { pending = 0; update(); }); }

  /* --- events */
  ui.color.addEventListener('change', () => { state.color = ui.color.value; update(); });
  ui.base.addEventListener('change', () => { state.base = ui.base.value; drawBase(); renderLegend(); });
  ui.trafficCb.addEventListener('change', () => { state.traffic = ui.trafficCb.checked; drawContext(); renderLegend(); });
  ui.facCb.addEventListener('change', () => { state.facilities = ui.facCb.checked; drawContext(); renderLegend(); });
  ui.basinCb.addEventListener('change', () => { state.basins = ui.basinCb.checked; drawContext(); renderLegend(); });
  if (GIP) {
    const lab = document.createElement('label'); lab.className = 'bv-field sg-cb';
    lab.innerHTML = '<input type="checkbox" data-r="floodCb"><span data-flood-lab></span>';
    ui.basinCb.closest('label').after(lab);
    ui.floodCb = lab.querySelector('input');
    const setLab = () => { lab.querySelector('[data-flood-lab]').textContent = lang() === 'en' ? 'Water detected by satellite (radar)' : 'Zones en eau détectées (satellite radar)'; };
    setLab(); ui.floodLab = setLab;
    ui.floodCb.addEventListener('change', () => { state.floods = ui.floodCb.checked; drawContext(); renderLegend(); });
  }
  if (ui.projCb) ui.projCb.addEventListener('change', () => drawProjects());
  ui.weights.addEventListener('input', (e) => {
    const k = e.target.getAttribute('data-w');
    if (!k) return;
    state.w[k] = Number(e.target.value);
    e.target.nextElementSibling.textContent = e.target.value;
    updateSoon();
  });
  ui.resetBtn.addEventListener('click', () => {
    state.w = Object.fromEntries(CRIT.map(([k, , d]) => [k, d]));
    renderControls(); update();
  });
  ui.budget.addEventListener('input', () => { state.budget = Number(ui.budget.value); updateSoon(); });
  ui.qchip.addEventListener('click', (e) => { if (e.target.closest('[data-act=clearq]')) setQuery(null); });
  function setQuery(codes, label = '') {
    state.query = codes ? new Set(codes) : null;
    state.queryLabel = label;
    drawAssets(); renderTable();
    if (codes && codes.length) map.flyToBounds(L.latLngBounds(A.filter((a) => state.query.has(a.code)).map((a) => [a.lat, a.lon])).pad(0.3), { maxZoom: 15, duration: 0.6 });
  }
  ui.table.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-code]'); if (tr) select(tr.getAttribute('data-code'), true); });
  ui.table.addEventListener('keydown', (e) => {
    const tr = e.target.closest('tr[data-code]');
    if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(tr.getAttribute('data-code'), true); }
  });
  /* --- boards: each module is downloaded the first time its space is opened */
  const boards = {};
  const loading = {};
  // parts of works and IFC elements of each asset (document targets)
  let catalog = null, catalogP = null;
  function pickOnMap(cb, back = 'assets') {
    showTab('map');
    ui.pickmsg.textContent = t('pickMsg'); ui.pickmsg.hidden = false;
    map.getContainer().classList.add('pl-picking');
    const done = () => { ui.pickmsg.hidden = true; map.getContainer().classList.remove('pl-picking'); map.off('click', onClick); document.removeEventListener('keydown', onKey); };
    const onClick = (e) => { done(); showTab(back).then(() => cb(e.latlng)); };
    const onKey = (e) => { if (e.key === 'Escape') { done(); showTab(back); } };
    setTimeout(() => { map.on('click', onClick); document.addEventListener('keydown', onKey); }, 50);
    if (!app) ui.map.scrollIntoView({ block: 'center' });
  }
  /* --- versions of the register records: an update adds a version, the previous ones are kept */
  const VF = ['note', 'cout', 'tmja', 'inspection', 'financement', 'obs', 'iri'];
  const snap = (code) => { const a = A.find((x) => x.code === code) || ALL.find((x) => x.code === code); return a ? Object.fromEntries(VF.map((k) => [k, a[k] ?? null])) : {}; };
  function regVers(code) {
    const V = (store && store.state.vers && store.state.vers[code]) || null;
    if (V && V.length) return V;
    const o = ORIG.find((x) => x.code === code), d = store && store.state.added.find((x) => x.code === code);
    const integ = (store && store.state.maint && store.state.maint.integ[code]) || '2024-12-02';
    const base = o ? Object.fromEntries(VF.map((k) => [k, o[k] ?? null])) : d ? Object.fromEntries(VF.map((k) => [k, d[k] ?? null])) : {};
    const out = [{ v: 1, when: o ? integ : (d && d.inspection) || '', who: o ? 'ONDRG' : (lang() === 'en' ? 'Put into service' : 'Mise en service'), why: o ? (lang() === 'en' ? 'initial condition at integration' : 'état initial à l’intégration') : (d && d.obs) || '', data: base }];
    if (o && store && store.state.edits[code]) out.push({ v: 2, when: (store.state.log.filter((l) => l.code === code).pop() || {}).when || '', who: (store.state.log.filter((l) => l.code === code).pop() || {}).who || '—', why: lang() === 'en' ? 'changes recorded before versioning' : 'modifications enregistrées avant le versionnement', data: snap(code) });
    return out;
  }
  function addVersion(code, why) {
    if (!store) return;
    if (!store.state.vers) store.state.vers = {};
    const V = store.state.vers[code] || (store.state.vers[code] = regVers(code).map((v) => ({ ...v })));
    rebuild();
    const me = store.me();
    V.push({ v: V.length + 1, when: store.stamp(), who: `${me.name} (${me.org || ''})`, why, data: snap(code) });
  }
  /* --- traceability (GIP set): append-only, hash-chained journal of every change to asset data */
  const traceLog = () => { if (!store.state.trace) store.state.trace = seedTrace(ALL, MEMBERS); return store.state.trace; };
  function trace(code, before, after, why, meta = {}) {
    if (!GIP || !store) return;
    const me = store.me(), src = meta.src || 'form';
    const changes = traceDiff(before, after);
    if (!changes.length && !meta.always) return;
    traceAppend(traceLog(), { when: store.stamp(), who: me.name, org: me.org || '', role: me.role, right: meta.right || rightFor(me.role, src), src, code, changes, why: String(why || '') });
  }
  function updateAsset(code, fields, why, meta = {}) {
    const d = store.state.added.find((x) => x.code === code);
    if (!GIP) { if (d) Object.assign(d, fields); else store.state.edits[code] = { ...(store.state.edits[code] || {}), ...fields }; store.log(code, why); return; }
    if (!store.state.vers || !store.state.vers[code]) { if (!store.state.vers) store.state.vers = {}; store.state.vers[code] = regVers(code).map((v) => ({ ...v })); }
    const before = snap(code);
    if (d) Object.assign(d, fields); else store.state.edits[code] = { ...(store.state.edits[code] || {}), ...fields };
    store.log(code, why);
    addVersion(code, why);
    trace(code, before, snap(code), why, meta);
  }
  // hand-over to maintenance (GIP set): as-built model loaded into the register, condition and inspection date updated,
  // a new asset put into service; returns the asset codes now in service
  function toService(p, what) {
    const ym = new Date().toISOString().slice(0, 7);
    const out = [];
    for (const code of p.codes) {
      const a = ALL.find((x) => x.code === code); if (!a) continue;
      const f = { inspection: ym, iri: null, obs: `${lang() === 'en' ? 'Works received under' : 'Travaux réceptionnés au titre de'} ${p.code}` };
      if (a.note !== 1) { f.note = 1; f.cout = Math.round(a.cout * 0.65 / (0.35 + 0.3 * a.note) / 1e7) * 1e7; }
      const d = store.state.added.find((x) => x.code === code);
      updateAsset(code, f, `${what} (${tv(a.etat)} → ${tv('Bon')} ; ${lang() === 'en' ? 'inspection' : 'inspection'} ${ym})`, { src: 'service', right: 'receive' });
      out.push(code);
    }
    if (p.neuf) {
      const pre = /Piste/.test(p.neuf.type) ? 'PR' : /route|Section/i.test(p.neuf.type) ? 'RN' : 'OA';
      const n = Math.max(0, ...ALL.concat(store.state.added).map((x) => x.code).filter((c) => c.startsWith(`${pre}-`)).map((c) => Number(c.slice(3)) || 0)) + 1;
      const code = `${pre}-${String(n).padStart(2, '0')}`;
      store.state.added.push({ code, proj: p.id, famille: p.neuf.famille, type: p.neuf.type, lat: p.neuf.lat, lon: p.neuf.lon, note: 1, annee: new Date().getFullYear(), cout: (p.fiche && p.fiche.cout) || 0,
        financement: 'Budget national d’investissement', tmja: null, inspection: ym, obs: `${lang() === 'en' ? 'Put into service under' : 'Mis en service au titre de'} ${p.code}` });
      store.log(code, what);
      trace(code, {}, snap(code), what, { src: 'service', right: 'receive', always: true });
      out.push(code);
    }
    return out;
  }
  // inspection pictures in the 3D model (co-branded demonstrator); field photos are listed in photos/manifest.json
  const photoOpt = GIP ? { manifestUrl: dataUrl.replace(/[^/]*$/, 'photos/manifest.json') } : null;
  const hidePset = GIP; // the co-branded demonstrator does not show the property-set names of the models
  const loadCatalog = () => (catalogP ||= Promise.all([import('./parts.js'), fetch(dataUrl.replace(/[^/]*$/, 'parts.json')).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))])
    .then(([m, d]) => { catalog = m.createCatalog(d); return catalog; }));
  const showFloods = () => showTab('map').then(() => setTimeout(() => {
    map.invalidateSize(); state.floods = true; if (ui.floodCb) ui.floodCb.checked = true; drawContext(); renderLegend();
    getBoard('maint').then((b) => { const T = b && b.tele(); const codes = T ? [...new Set(T.passes.flatMap((p) => p.assets))] : []; const pts = codes.map((c) => A.find((x) => x.code === c)).filter(Boolean).map((a) => [a.lat, a.lon]); if (pts.length) map.fitBounds(pts, { padding: [60, 60], maxZoom: 12 }); });
  }, 80));
  const focusMap = (code) => { showTab('map').then(() => setTimeout(() => { map.invalidateSize(); select(code, true); }, 80)); };
  const FACT = {
    dash: async () => (await import('./scenarios.js')).createScenarioBoard(ui.dash, {
      A, CRIT, Z, lang, tv, money, fmt, pct, esc, FAM_C, ETAT_C, totalCost, defaultBudget: state.budget,
      getMap: () => ({ w: { ...state.w }, budget: state.budget }),
      apply: (w, budget) => { state.w = w; state.budget = budget; renderControls(); update(); showTab('map'); },
    }),
    prof: async () => (await import('./profiles.js')).createProfileBoard(ui.body_prof, {
      lang, tv, money, fmt, pct, esc, Z, ETAT_C, VERDICT_C, FAM_C: () => FAM_C, FIN_C: () => FIN_C, bounds: data.bounds,
      views: () => (access() ? access().views : ['ministre', 'mo', 'tech', 'bailleur', 'audit']),
      gip: GIP,
      ranked: () => ranked, budget: () => state.budget, getLog: () => (store ? store.state.log.filter((l) => l.kind === 'asset') : []),
      focus: focusMap,
    }),
    assets: async () => {
      const typesOf = (fam) => [...new Set(ORIG.filter((a) => a.famille === fam).map((a) => a.type))];
      return (await import('./assets.js')).createAssetBoard(ui.body_assets, {
        lang, tv, fmt, money, esc, Z, ETAT_C, VERDICT_C, store, FAM_C: () => FAM_C, FIN_C: () => FIN_C,
        assets: () => A, typesOf, preview: previewAsset, contextAt, focus: focusMap, gip: GIP,
        openReports: GIP ? (o) => showTab('reports').then((b) => b && b.open(o)) : null,
        projectOf: (code) => { const p = projOfAsset(code); return p ? p.code || p.id : ''; },
        saveEdit: (code, fields, what) => { updateAsset(code, fields, what, { src: 'form', right: store.can('editAsset') ? 'editAsset' : 'inspect' }); store.commit('asset'); },
        versionsOf: GIP ? (code) => regVers(code) : null,
        openHistory: GIP ? (code) => showTab('maint').then((b) => b && b.open({ tab: 'hist', code })) : null,
        addAsset: (def, what) => { store.state.added.push(def); store.log(def.code, what); rebuild(); trace(def.code, {}, snap(def.code), what, { src: 'form', right: 'addAsset', always: true }); store.commit('asset'); },
        removeAdded: (code, what) => { const before = snap(code); store.state.added = store.state.added.filter((x) => x.code !== code); store.log(code, what); trace(code, before, {}, what, { src: 'form', right: 'addAsset', always: true }); store.commit('asset'); },
        trace: GIP ? { all: () => traceLog(), verify: () => traceVerify(traceLog()), members: () => MEMBERS,
          // demonstration only: alters one stored value without re-sealing it, as an attacker with database access would; the copy kept aside restores it
          tamper: () => { const T = traceLog(), e = T.find((x) => x.changes && x.changes.length && x.code !== '*') || T[0]; const c = e.changes[0];
            store.state.traceTamper = { n: e.n, a: c ? c.a : null, why: e.why };
            if (c) c.a = typeof c.a === 'number' ? c.a + 1 : `${c.a ?? ''}*`; else e.why += ' *'; store.commit('asset'); return e.n; },
          tampered: () => store.state.traceTamper || null,
          repair: () => { const t = store.state.traceTamper; if (!t) return; const e = traceLog().find((x) => x.n === t.n); if (e) { if (e.changes[0]) e.changes[0].a = t.a; e.why = t.why; } delete store.state.traceTamper; store.commit('asset'); } } : null,
        pickOnMap,
      });
    },
    proj: async () => { await Promise.all([getBoard('ged'), loadCatalog()]); return (await (GIP ? import('./gip.js') : import('./projects.js'))).createProjectBoard(ui.body_proj, {
      contextAt, pickOnMap,
      toService: (p, what) => toService(p, what),
      openReports: GIP ? (o) => showTab('reports').then((b) => b && b.open(o)) : null,
      lang, esc, fmt, money, store, tv, pct, assets: () => A, ranked: () => ranked, focus: focusMap, modelsBase,
      allAssets: () => ALL, seeProject, myPerim: () => meP()?.perim, moaLabel: GOUVSET ? (k) => (MOA[k] || {})[lang()] || k : null,
      ged: () => boards.ged || null, focusProject: (id) => focusProject(id),
      openDoc: (id) => showTab('ged').then((b) => b && b.openDoc(id)),
      mount3d: async (host, a, url, opts = {}) => {
        const { mount: mountViewer } = await import(/* @vite-ignore */ viewerUrl);
        return mountViewer(host, { ...opts, ifcUrl: url, wasmPath, photos: photoOpt, hidePset, context: contextFor(a, { base: state.base, traffic: state.traffic, facilities: state.facilities }) });
      },
      catalog: () => catalog,
      fullscreen3d: (p, cv, url) => (cv.d ? open3dVersions(cv.asset, p.id, cv.v.ver, url) : open3d(cv.asset)),
      resetCondition: (code, what) => {
        const d = store.state.added.find((x) => x.code === code);
        const a = A.find((x) => x.code === code);
        if (!a || a.note === 1) return;
        const cout = Math.round(a.cout * 0.65 / (0.35 + 0.3 * a.note) / 1e7) * 1e7; // same note→cost factor as the generator
        updateAsset(code, { note: 1, cout }, `${what} (${tv(a.etat)} → ${tv('Bon')} ; ${money(a.cout)} → ${money(cout)})`, { src: 'service', right: 'receive' });
      },
      showProj: () => showTab('proj'),
    }); },
    collab: async () => {
      const proj = await getBoard('proj');
      const b = (await import('./collab.js')).createCollabBoard(ui.body_collab, {
        lang, esc, store, tv, assets: () => A, projects: () => (proj ? proj.ensure() : []), focus: focusMap,
        openProject: (id) => openProjectSpace(id), seeLink,
      });
      collabRef = b;
      return b;
    },
    reports: async () => { await Promise.all([getBoard('proj'), getBoard('ged')]); return (await import('./reports.js')).createReportsBoard(ui.body_reports, {
      lang, esc, store, tv, fmt, money, allowed, assets: () => A, ranked: () => ranked, budget: () => state.budget,
      projects: () => (boards.proj ? boards.proj.ensure() : []), projApi: () => boards.proj.report(), ged: () => boards.ged,
      maint: GIP && allowed('maint') ? () => getBoard('maint') : null, regVersOf: GIP ? (c) => regVers(c) : null,
      moaLabel: (k) => (MOA[k] || {})[lang()] || k, logoUrl: app && app.cobrand && app.cobrand.logos && app.cobrand.logos[0] ? app.cobrand.logos[0].src : 'assets/ondrg-logo.png',
    }); },
    maint: async () => {
      const [proj] = await Promise.all([getBoard('proj'), getBoard('ged'), loadCatalog()]);
      const [cond, { createMaintBoard }, { GIP_STEPS }, ph, sf] = await Promise.all([
        fetch(dataUrl.replace(/[^/]*$/, 'conditions.json')).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
        import('./maint.js'), import('./projects.js'), import('./photos.js'), import('./safety.js')]);
      return createMaintBoard(ui.body_maint, {
        lang, esc, store, tv, fmt, money, ETAT_C, assets: () => A, allAssets: () => ALL.map((a) => A.find((x) => x.code === a.code) || a), seeAsset: seeAssetObj, members: () => MEMBERS,
        parts: () => (catalog ? catalog.cat : {}), cond: () => cond,
        projects: () => (proj ? proj.ensure() : (store.state.projects || [])), steps: GIP_STEPS, projectOf: (code) => projOfAsset(code),
        isolating: sf.isolating, photo: (rec, view) => ph.renderPhoto(rec, view, lang()),
        updateAsset, regVers, traceOf: GIP ? (code) => traceLog().filter((e) => e.code === code) : null,
        // element-level change (condition of one element of the model), traced like a record field
        traceEl: GIP ? (code, el, b, a, why, meta) => { const me = store.me(); traceAppend(traceLog(), { when: store.stamp(), who: me.name, org: me.org || '', role: me.role, right: meta.right, src: meta.src, code, changes: [{ f: 'el', k: el, b, a }], why: String(why || '') }); } : null,
        report: (id, arg) => getBoard('reports').then((b) => b && b.generate(id, arg)),
        canReport: () => allowed('reports'), canMap: () => allowed('map'),
        focus: focusMap, showFloods, open3d: (code) => { const a = A.find((x) => x.code === code); if (a) showTab('map').then(() => setTimeout(() => open3d(a), 120)); },
        publicUrl: (code) => new URL(`signaler.html${code ? `?o=${encodeURIComponent(code)}` : ''}`, location.href).href,
      });
    },
    help: async () => (await import('./help.js')).createHelpBoard(ui.body_help, {
      lang, esc, store, access: () => access(), openProject: (id) => openProjectSpace(id), startTour: () => import('./help.js').then((m) => m.startTour(lang)),
    }),
    ged: async () => {
      await loadCatalog();
      const projList = () => (boards.proj ? boards.proj.ensure() : (store.state.projects || []));
      return (await import('./ged.js')).createGedBoard(ui.body_ged, {
        lang, esc, store, tv, modelsBase, assets: () => A, projects: projList,
        openProject: (id) => openProjectSpace(id), catalog: () => catalog, seeDoc, iso: GOUVSET, orgOf, gip: GIP,
        open3d: (d, vv, url) => {
          const p = projList().find((x) => x.id === d.link);
          const a = A.find((x) => x.code === (p ? p.codes[0] : d.link));
          if (a) open3dVersions(a, d.link, vv.ver, url);
        },
      });
    },
    home: async () => {
      const [proj, collab, ged] = await Promise.all([getBoard('proj'), getBoard('collab'), getBoard('ged')]);
      if (collab) collab.count('');
      return (await import('./home.js')).createHomeBoard(ui.body_home, {
        topEl: GIP ? ui.body_homeTop : null,
        lang, esc, store, tv, money, pct, ranked: () => ranked, allowed, scoped: GOUVSET,
        projects: () => (proj ? proj.ensure() : []), docs: () => (ged ? ged.visible() : []), codeOf: (d) => (ged ? ged.codeOf(d) : d.code), revOf: (d, i) => (ged ? ged.revOf(d, i) : d.versions[i].ver),
        go: (k) => showTab(k), focus: focusMap,
        openProject: (id, tb) => openProjectSpace(id, tb),
        openDoc: (id) => showTab('ged').then((b) => b && b.openDoc(id)),
        alerts: GIP && proj && proj.alerts ? () => proj.alerts().concat(autoHome()) : null,
        projView: GIP ? (v) => showTab('proj').then((b) => b && b.showView && b.showView(v)) : null,
      });
    },
  };
  function getBoard(k) {
    if (boards[k]) return Promise.resolve(boards[k]);
    // a board needs its pane, or its body inside another pane (the role dashboard lives in the home page)
    if (!FACT[k] || !(ui.panes.some((p_) => p_.dataset.pane === k) || ui[`body_${k}`])) return Promise.resolve(null);
    if (!loading[k]) loading[k] = FACT[k]().then((b) => { boards[k] = b; return b; });
    return loading[k];
  }
  if (store) {
    store.subscribe((what) => {
      if (what !== 'user' || GOUVSET) {
        map.closePopup(); // before rebuild: the close handler redraws markers from the current ranking
        rebuild();
        for (const [code, m] of markers) if (!A.some((a) => a.code === code)) { m.remove(); markers.delete(code); }
        if (state.selected && !A.some((a) => a.code === state.selected)) state.selected = null;
        map.closePopup(); impactLayer.clearLayers();
        state.budget = Math.min(state.budget, Math.ceil(totalCost / Z.step) * Z.step);
        renderControls(); update();
        drawProjects();
      }
      if (boards[tab] && tab !== 'map') boards[tab].render();
      if (app && tab === 'home' && boards.prof && !ui.dashWrap?.hidden) boards.prof.render();
    });
  }
  let tab = 'map';
  /* --- browser history (co-branded demonstrator): back and forward buttons, phone back gesture and direct links
     to each screen (#/space/detail). Clicks are synced after their handlers; restoring a state pushes nothing. */
  const NAV = { last: '', restoring: false, hold: false, busy: false };
  function navKey() {
    if (overlay && overlay.code) return `3d/${overlay.code}`;
    if (tab === 'proj') { const r = boards.proj && boards.proj.route ? boards.proj.route() : ''; return r ? `proj/${r}` : 'proj'; }
    if (tab === 'maint') { const r = boards.maint && boards.maint.route ? boards.maint.route() : ''; return r ? `maint/${r}` : 'maint'; }
    if (tab === 'map' && state.selected) return `map/${state.selected}`;
    return tab;
  }
  const navUrl = (k) => { const u = new URL(location.href); u.hash = `/${k}`; return u.href; };
  function navSync() {
    if (!GIP || !app || NAV.restoring || NAV.hold || NAV.busy) return;
    const k = navKey(); if (!k || k === NAV.last) return;
    const soft = !NAV.last || (NAV.last.split('/')[0] === 'map' && k.split('/')[0] === 'map');
    try { if (soft) history.replaceState({ gin: k }, '', navUrl(k)); else history.pushState({ gin: k }, '', navUrl(k)); } catch { /* sandboxed frame */ }
    NAV.last = k;
  }
  async function navApply(k) {
    NAV.restoring = true;
    try {
      const [s0, s1, s2] = String(k || '').split('/');
      if (overlay && (s0 !== '3d' || overlay.code !== s1)) overlay.close();
      if (s0 === '3d') {
        const a = A.find((x) => x.code === s1);
        if (a && !overlay) { await showTab('map'); await open3d(a); }
      } else if (s0 === 'map') {
        await showTab('map');
        if (s1 && A.some((x) => x.code === s1)) setTimeout(() => select(s1, true), 150); else map.closePopup();
      } else if (s0 === 'proj') {
        const b = await showTab('proj');
        if (b) { if (s1 && b.open) b.open(s1, s2 || 'summary'); else if (b.list) b.list(); }
      } else if (s0 === 'maint') {
        const b = await showTab('maint');
        if (b && s1) b.open({ tab: s1 });
      } else if (s0) await showTab(s0);
    } catch (err) { console.error(err); } finally { NAV.last = String(k || ''); NAV.restoring = false; }
  }
  const navFromHash = () => (location.hash.startsWith('#/') ? decodeURIComponent(location.hash.slice(2)) : '');
  if (GIP && app) {
    window.addEventListener('popstate', (e) => {
      const k = (e.state && e.state.gin) || navFromHash();
      if (NAV.hold) { NAV.hold = false; NAV.last = k; setTimeout(navSync, 0); return; }
      if (k) navApply(k);
    });
    document.addEventListener('click', () => setTimeout(navSync, 80));
  }
  const PAT = ['map', 'assets', 'dash'];
  let patLast = 'map';
  async function showTab(k) {
    if (app && k === 'prof') k = 'home'; // the role dashboard lives in the home page
    if (!allowed(k)) return null;
    if (tab === 'proj' && k !== 'proj') boards.proj?.leave();
    tab = k;
    if (app && PAT.includes(k)) patLast = k;
    for (const p_ of ui.panes) p_.hidden = p_.dataset.pane !== k;
    for (const b of ui.tabBtns) {
      const on = b.dataset.tab === k || (app && b.dataset.tab === 'map' && PAT.includes(k));
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      if (app) b.classList.toggle('is-on', on);
    }
    if (app) {
      ui.home?.classList.toggle('is-on', k === 'home');
      ui.patBar.hidden = !PAT.includes(k);
      for (const b of ui.subBtns) { const on = b.dataset.sub === k; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); }
      if (k === 'home') showRoleDash();
    }
    if (k === 'map') { setTimeout(() => map.invalidateSize(), 30); return null; }
    const pane = ui.panes.find((p_) => p_.dataset.pane === k);
    if (!boards[k] && pane) pane.setAttribute('aria-busy', 'true');
    const b = await getBoard(k);
    pane?.removeAttribute('aria-busy');
    if (b && tab === k) b.render();
    return b;
  }
  async function showRoleDash() {
    if (!ui.dashWrap) return;
    const has = !!(access() && access().views.length);
    ui.dashWrap.hidden = !has;
    if (!has) return;
    const b = await getBoard('prof');
    if (b && tab === 'home') b.render();
  }
  if (app) ui.subBtns.forEach((b) => b.addEventListener('click', () => showTab(b.dataset.sub)));
  ui.tabBtns.forEach((b, i) => {
    b.addEventListener('click', () => showTab(app && b.dataset.tab === 'map' ? (allowed(patLast) ? patLast : 'map') : b.dataset.tab));
    b.addEventListener('keydown', (e) => {
      const fwd = app ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight'], back = app ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft'];
      if (!fwd.includes(e.key) && !back.includes(e.key)) return;
      e.preventDefault();
      const o = ui.tabBtns[(i + (fwd.includes(e.key) ? 1 : ui.tabBtns.length - 1)) % ui.tabBtns.length];
      o.focus(); showTab(o.dataset.tab);
    });
  });
  /* --- application shell (full-screen platform) */
  const access = () => (app && store ? ACCESS[store.me().role] || ACCESS.admin : null);
  const allowed = (k) => { if (k === 'help') return GIP; if (k === 'reports') return GIP && store.me().role !== 'usager'; const a = access(); return !a || a.spaces.includes(k); };
  function applyAccess() {
    if (!app) return;
    for (const b of ui.tabBtns) b.hidden = !allowed(b.dataset.tab);
    for (const b of ui.subBtns) b.hidden = !allowed(b.dataset.sub);
    if (ui.home) ui.home.hidden = !allowed('home');
    if (!allowed(tab) || tab === 'home') land();
  }
  async function land() {
    const k = allowed('home') && ui.panes.some((p_) => p_.dataset.pane === 'home') ? 'home' : allowed('map') ? 'map' : (ui.tabBtns.find((b) => allowed(b.dataset.tab)) || {}).dataset?.tab || 'map';
    return showTab(k);
  }
  function renderShell() {
    if (!app) return;
    ui.home.querySelector('span').textContent = t('navHome');
    const SUB = { map: 'subMap', assets: 'subAssets', dash: 'subDash' };
    for (const b of ui.subBtns) b.querySelector('span').textContent = t(SUB[b.dataset.sub]);
    if (ui.dashH) ui.dashH.textContent = t('myDash');
    for (const b of ui.tabBtns) { b.querySelector('span').textContent = t(b.dataset.nav); b.title = t(b.dataset.nav); }
    if (ui.helpBtn) { ui.helpBtn.title = t('helpHere'); ui.helpBtn.setAttribute('aria-label', t('helpHere')); }
    ui.search.placeholder = t('search'); ui.search.setAttribute('aria-label', t('search'));
    ui.searchList.innerHTML = A.map((a) => `<option value="${esc(a.code)}">${esc(tv(a.type))}</option>`).join('');
    ui.demo.textContent = GIP ? `${lang() === 'en' ? 'Confidential' : 'Confidentiel'} · ${t('demoBadge')}` : t('demoBadge'); ui.demo.title = t('disclaimer');
    ui.rankSum.textContent = t('ranking');
    ui.siteLink.textContent = t('site'); if (ui.zoneLink) ui.zoneLink.textContent = t('otherZone');
    if (store) {
      const me = store.me();
      const ini = initials(me.name);
      ui.who.innerHTML = `<span class="ga-av">${esc(ini)}</span><span class="ga-who-t"><b>${esc(me.name)}</b><small>${esc(me[lang()])}</small></span>`;
      const names = { editAsset: ['modifier les ouvrages', 'update assets'], addAsset: ['ajouter des ouvrages', 'add assets'], manageProject: ['piloter les projets', 'run projects'], delegate: ['maîtrise d’ouvrage déléguée', 'delegated ownership'], inspect: ['inspections (état, IRI)', 'inspections (condition, IRI)'], proposeIdea: ['proposer des idées de projet', 'propose project ideas'], keepPPT: ['tenir le PPT', 'keep the PPT'], avisBTAP: ['avis BTAP', 'BTAP opinion'], avisACGP: ['avis ACGP, suspension', 'ACGP opinion, suspension'], decidePIP: ['inscription au PIP', 'PIP entry'], publishReport: ['rapport semestriel', 'half-yearly report'], arbitrate: ['arbitrer les conflits', 'arbitrate disputes'], validateStep: ['valider les étapes', 'validate steps'], checkQuality: ['contrôles qualité', 'quality checks'], assignTask: ['attribuer des tâches', 'assign tasks'] };
      const r = Object.keys(names).filter((k) => store.can(k)).map((k) => names[k][lang() === 'en' ? 1 : 0]);
      const ac = access();
      const vn = { ministre: ['Ministre', 'Minister'], mo: ['Maître d’ouvrage', 'Asset owner'], tech: ['Technicien', 'Technician'], bailleur: ['Bailleur', 'Funder'], audit: ['Auditeur', 'Auditor'] };
      if (GIP) Object.assign(vn, { ministre: ['Vue stratégique', 'Strategic view'], mo: ['Programmation', 'Programming'], tech: ['État technique', 'Technical condition'], bailleur: ['Bancabilité', 'Bankability'], audit: ['Contrôle des données', 'Data control'] });
      const L_ = lang() === 'en' ? 1 : 0;
      const SUBL = { map: 'subMap', assets: 'subAssets', dash: 'subDash' };
      const pat = PAT.filter((k) => ac.spaces.includes(k)).map((k) => t(SUBL[k]).toLowerCase());
      const sp = ['home', 'map', 'proj', 'collab', 'ged'].filter((k) => ac.spaces.includes(k)).map((k) => (k === 'map' ? `${t('navPat')} (${pat.join(', ')})` : t(NAV_LAB[k])));
      ui.whoMenu.innerHTML = `<p class="ga-menu-h">${esc(t('spaces'))}</p><p class="ga-menu-r">${esc(sp.join(' · '))}</p>
        <p class="ga-menu-h">${esc(t('views'))}</p><p class="ga-menu-r">${esc(ac.views.length ? ac.views.map((v) => vn[v][L_]).join(' · ') : t('noView'))}</p>
        <p class="ga-menu-h">${esc(t('rights'))}</p><p class="ga-menu-r">${esc(r.length ? r.join(' · ') : t('readOnly'))}</p>
        <button type="button" class="ga-menu-b" data-act="switch">${esc(t('switchProfile'))}</button>`;
    }
  }
  if (app) {
    ui.home.addEventListener('click', () => showTab('home'));
    const go = () => {
      const q = ui.search.value.trim().toUpperCase();
      const a = A.find((x) => x.code.toUpperCase() === q) || A.find((x) => x.code.toUpperCase().startsWith(q) || tv(x.type).toUpperCase().includes(q));
      if (a) { ui.search.value = ''; focusMap(a.code); }
    };
    // language toggle of the app bar (the site script only wires the first toggle of the page)
    const syncLang = () => document.querySelectorAll('[data-lang-btn]').forEach((b) => b.classList.toggle('active', b.dataset.langBtn === lang()));
    root.querySelectorAll('.ga-lang [data-lang-btn]').forEach((b) => b.addEventListener('click', () => {
      const l = b.dataset.langBtn;
      document.documentElement.setAttribute('data-lang', l); document.documentElement.setAttribute('lang', l);
      try { const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState({}, '', u); } catch { /* ignore */ }
      syncLang();
    }));
    syncLang();
    new MutationObserver(syncLang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
    ui.search.addEventListener('change', go);
    ui.search.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    ui.who.addEventListener('click', () => { const open = ui.whoMenu.hidden; ui.whoMenu.hidden = !open; ui.who.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.ga-prof')) { ui.whoMenu.hidden = true; ui.who.setAttribute('aria-expanded', 'false'); } });
    ui.whoMenu.addEventListener('click', (e) => { if (e.target.closest('[data-act=switch]')) { ui.whoMenu.hidden = true; app.onSwitch && app.onSwitch(); } });
    if (store) store.subscribe((w) => { renderShell(); if (w === 'user') applyAccess(); });
    if (GIP && ui.helpBtn) { // contextual help: opens the help section of the current space
      const SEC = { home: 'home', map: 'map', assets: 'assets', dash: 'dash', proj: 'proj', collab: 'collab', ged: 'ged', maint: 'maint', reports: 'reports', help: 'role' };
      ui.helpBtn.addEventListener('click', () => { const sec = SEC[tab] || 'role'; showTab('help').then((b) => b && b.open(sec)); });
    }
    if (GIP && store) { // guided tour at a profile's first sign-in in this browser
      const tourKey = () => `gin2co-tour-gip-${store.me().id}`;
      const maybeTour = () => setTimeout(() => {
        if (tab !== 'home' || root.closest('[hidden]') || document.querySelector('.tour')) return;
        try { if (localStorage.getItem(tourKey())) return; localStorage.setItem(tourKey(), '1'); } catch { return; }
        import('./help.js').then((m) => m.startTour(lang));
      }, 1200);
      store.subscribe((w) => { if (w === 'user') maybeTour(); });
      maybeTour();
    }
  }
  new MutationObserver(() => {
    renderShell();
    renderControls(); drawBase(); drawContext(); update();
    if (boards[tab]) boards[tab].render();
    if (app && tab === 'home' && boards.prof && !ui.dashWrap?.hidden) boards.prof.render();
    drawProjects();
    map.closePopup();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  new ResizeObserver(() => map.invalidateSize()).observe(ui.map);

  /* --- request assistant */
  const nearCache = new Map();
  const nearest = (a, ftype) => {
    const key = `${a.code}|${ftype}`;
    if (!nearCache.has(key)) nearCache.set(key, Math.min(Infinity, ...data.facilities.filter((f) => f.type === ftype).map((f) => geo(a, f).d)));
    return nearCache.get(key);
  };
  const budgetSummary = () => {
    const f = ranked.filter((a) => a.funded);
    return lang() === 'en'
      ? `${f.length} assets funded, ${money(f.reduce((s_, a) => s_ + a.cout, 0))} committed, ${money(f.reduce((s_, a) => s_ + a.inaction, 0))}/yr of inaction avoided.`
      : `${f.length} ouvrages financés, ${money(f.reduce((s_, a) => s_ + a.cout, 0))} engagés, ${money(f.reduce((s_, a) => s_ + a.inaction, 0))}/an d’inaction évités.`;
  };
  const assistant = createAssistant({
    projectByCode: GIP && store ? (code) => {
      const p = (store.state.projects || []).find((x) => x.code === code);
      if (p) { openProjectSpace(p.id); return lang() === 'en' ? `${code} — ${p.name.en}: project space opened.` : `${code} — ${p.name.fr} : espace projet ouvert.`; }
      const i = (store.state.ideas || []).find((x) => x.code === code);
      if (i) { showTab('proj').then((b) => b && b.showView && b.showView('ppt')); return lang() === 'en' ? `${code} — ${i.name.en}: idea in the three-year programme (PPT).` : `${code} — ${i.name.fr} : idée au programme triennal (PPT).`; }
      return null;
    } : null,
    lang, tv, zone: data.meta?.zone || 'bj', cur: Z.cur, fmtM, money, unit: Z.div, basinsLabel: Z.basins,
    assets: () => ranked,
    viewer: () => (overlay && overlay.viewer) || null,
    close3d: () => overlay && overlay.close(),
    open3d: async (code) => {
      if (overlay) overlay.close();
      await open3d(A.find((x) => x.code === code));
      return (overlay && overlay.viewer) || null;
    },
    focus: (code) => { if (overlay) overlay.close(); select(code, true); },
    setQuery: (codes, label) => setQuery(codes, label),
    setBudget: (v) => {
      state.budget = Math.max(0, Math.min(Math.ceil(totalCost / Z.step) * Z.step, Math.round(v / Z.step) * Z.step));
      ui.budget.value = String(state.budget); update(); return state.budget;
    },
    budgetSummary,
    setWeight: (k, v) => { state.w[k] = Math.max(0, Math.min(5, v)); renderControls(); update(); },
    resetWeights: () => { state.w = Object.fromEntries(CRIT.map(([k, , d]) => [k, d])); renderControls(); update(); },
    topSummary: (n) => `${lang() === 'en' ? 'New top' : 'Nouveau top'} ${n} : ${ranked.slice(0, n).map((a) => a.code).join(', ')}`,
    setColor: (c) => { state.color = c; renderControls(); update(); },
    setLayer: (key, val) => {
      if (key === 'base') { state.base = val; drawBase(); } else { state[key] = val; drawContext(); }
      renderControls(); renderLegend();
    },
    nearest,
  });
  new IntersectionObserver((entries) => {
    const vis = entries.some((e) => e.isIntersecting);
    assistant.show(vis || !!overlay);
  }, { threshold: 0.05 }).observe(root);

  renderControls();
  drawBase();
  drawContext();
  update();
  renderShell();
  if (app) {
    applyAccess();
    land().then(() => { if (!GIP) return; const h = navFromHash(); if (h) navApply(h); else navSync(); });
    drawProjects();
  }
  if (GOUVSET && store) getBoard('proj').then((b) => { if (b) { b.all(); store.commit('projects'); } }); // perimeters need the projects
  return {
    map, state, assets: A, assistant, showTab, land,
    setUser: (id) => { if (store) { store.setUser(id); land().then(() => navSync()); } }, open3d: (code) => open3d(A.find((x) => x.code === code)), get overlay() { return overlay; } };
}

const initials = (n) => { const w = n.replace(/[()]/g, ' ').split(/\s+/).filter((x) => x.length > 2 && !/^(fictif|fictive)$/i.test(x)); return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase(); };
const TAB_LAB = { map: 'tabMap', dash: 'tabDash', prof: 'tabProf', assets: 'tabAssets', proj: 'tabProj', collab: 'tabCollab' };
const NAV_LAB = { maint: 'navMaint', reports: 'navReports', help: 'navHelp', home: 'navHome', ged: 'navGed', map: 'navMap', dash: 'navDash', prof: 'navProf', assets: 'navAssets', proj: 'navProj', collab: 'navCollab' };
const ico = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  home: ico('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  map: ico('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'),
  dash: ico('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
  prof: ico('<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>'),
  assets: ico('<path d="M3 20h18"/><path d="M4 20v-6a8 8 0 0 1 16 0v6"/><path d="M9 20v-5a3 3 0 0 1 6 0v5"/>'),
  proj: ico('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 12l2 2 4-4"/><path d="M9 17h6"/>'),
  collab: ico('<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>'),
  ged: ico('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8M8 16h5"/>'),
  maint: ico('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.1-.4-.4-2.1z"/>'),
  reports: ico('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 17v-3M13 17v-5M16 17v-2"/>'),
  help: ico('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/>'),
};
function buildAppUI(root, keys, app = {}) {
  const site = app.siteBase || '';
  const GIP = app.profileSet === 'gip';
  const co = app.cobrand;
  const wrap = document.createElement('div');
  wrap.className = `ga bv sg${co ? ' ga-cob' : ''}`;
  const mapPane = `
    <div class="ga-mapwrap" role="tabpanel" id="sg-pane-map" aria-labelledby="sg-tab-map" data-pane="map">
      <div class="ga-mapcol">
        <div class="bv-toolbar ga-tools">
          <label class="bv-field"><span class="bv-l" data-r="colorLabel"></span><select data-r="color"></select></label>
          <label class="bv-field"><span class="bv-l" data-r="baseLabel"></span><select data-r="base"></select></label>
          <label class="bv-field sg-cb"><input type="checkbox" data-r="trafficCb"><span data-r="trafficLabel"></span></label>
          <label class="bv-field sg-cb"><input type="checkbox" data-r="facCb"><span data-r="facLabel"></span></label>
          <label class="bv-field sg-cb"><input type="checkbox" data-r="basinCb"><span data-r="basinLabel"></span></label>
          <label class="bv-field sg-cb ga-projcb"><input type="checkbox" data-r="projCb" checked><span data-r="projLabel"></span></label>
        </div>
        <p class="pl-pickmsg" data-r="pickmsg" role="status" hidden></p>
        <div class="sg-map ga-map" data-r="map"></div>
        <details class="ga-drawer"><summary data-r="rankSum"></summary>
          <p class="sg-qchip" data-r="qchip" hidden></p>
          <div class="bv-table-wrap"><table class="bv-table sg-table" data-r="table"></table></div>
        </details>
      </div>
      <aside class="bv-side ga-side">
        <div class="sg-block">
          <h4 class="bv-h" data-r="budgetH"></h4>
          <input type="range" min="0" data-r="budget" class="sg-range" aria-label="budget">
          <p class="sg-budget mono" data-r="budgetVal"></p>
          <div class="sg-stats" data-r="stats"></div>
          <p class="bv-muted sg-small" data-r="budgetNote"></p>
        </div>
        <div class="sg-block" data-r="legend"></div>
        <div class="sg-block">
          <div class="sg-row"><h4 class="bv-h" data-r="weightsH"></h4><button type="button" class="sg-link" data-r="resetBtn"></button></div>
          <div data-r="weights"></div>
        </div>
      </aside>
    </div>`;
  wrap.innerHTML = `
    <nav class="ga-nav" aria-label="${co ? 'Navigation' : 'GIN²CO'}">
      ${co ? '' : `<a class="ga-brand" href="${site}index.html"><span class="b1">Digit</span><span class="b2">Infra</span><small>GIN²CO</small></a>`}
      <button type="button" class="ga-item ga-home" id="ga-home-l" data-r="home">${ICONS.home}<span></span></button>
      <div class="ga-items" role="tablist" aria-orientation="vertical">${keys.filter((k) => !['dash', 'prof', 'assets'].includes(k)).map((k, i) => `
        <button type="button" class="ga-item${i ? '' : ' is-on'}" role="tab" id="sg-tab-${k}" aria-controls="sg-pane-${k}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} data-tab="${k}" data-nav="${k === 'map' ? 'navPat' : NAV_LAB[k]}">${ICONS[k === 'map' ? 'assets' : k]}<span></span></button>`).join('')}
      </div>
      <div class="ga-foot">${co ? `<a class="ga-maker" href="${site}index.html" target="_blank" rel="noopener"><small><span data-fr-only>${co.creator.fr}</span><span data-en-only>${co.creator.en}</span></small>${co.creator.dark ? `<img src="${co.creator.dark}" alt="DigitInfra">` : '<b class="ga-maker-name">DigitInfra</b>'}</a>` : `<a href="${site}ginco-benin.html" data-r="zoneLink"></a>`}<a href="${site}ginco.html" data-r="siteLink"${co ? ' target="_blank" rel="noopener"' : ''}></a></div>
    </nav>
    <header class="ga-top">
      <div class="ga-title">${co ? '' : '<b>GIN²CO</b>'}<span data-fr-only>Guinée — routes et flux agricoles</span><span data-en-only>Guinea — roads and farm flows</span></div>
      ${co ? `<div class="ga-co">${co.fr ? `<small><span data-fr-only>${co.fr}</span><span data-en-only>${co.en}</span></small>` : ''}${co.logos.map((l) => `<img src="${l.src}" alt="${l.alt}">`).join('')}</div>` : ''}
      <div class="ga-search"><input type="search" list="ga-codes" data-r="search" autocomplete="off"><datalist id="ga-codes" data-r="searchList"></datalist></div>
      <span class="ga-demo" data-r="demo" tabindex="0"></span>
      ${GIP ? '<button type="button" class="ga-helpbtn" data-r="helpBtn">?</button>' : ''}
      <div class="lang-toggle ga-lang"><button data-lang-btn="fr" class="active">FR</button><button data-lang-btn="en">EN</button></div>
      <div class="ga-prof"><button type="button" class="ga-who" data-r="who" aria-haspopup="true" aria-expanded="false"></button><div class="ga-menu" data-r="whoMenu" hidden></div></div>
    </header>
    <main class="ga-main">
      <div class="ga-sub" data-r="patBar" role="tablist" hidden>${['map', 'assets', 'dash'].filter((k) => keys.includes(k)).map((k) => `<button type="button" role="tab" data-sub="${k}">${ICONS[k]}<span></span></button>`).join('')}</div>
      ${mapPane}
      <section class="sd ga-pane hm${GIP ? ' hm-gip' : ''}" data-pane="home" hidden aria-labelledby="ga-home-l"><div class="sd-body">${GIP ? '<div data-r="body_homeTop"></div>' : ''}${GIP ? '' : '<div data-r="body_home"></div>'}${keys.includes('prof') ? '<div class="hm-dash" data-r="dashWrap"><h3 class="hm-dash-h" data-r="dashH"></h3><div data-r="body_prof"></div></div>' : ''}${GIP ? '<div data-r="body_home"></div>' : ''}</div></section>
      ${keys.slice(1).filter((k) => k !== 'prof').map((k) => `<section role="tabpanel" id="sg-pane-${k}" aria-labelledby="sg-tab-${k}" class="sd ga-pane" data-pane="${k}" hidden>
        <div class="sd-body" data-r="${k === 'dash' ? 'dash' : `body_${k}`}"></div></section>`).join('')}
    </main>`;
  root.append(wrap);
  const ui = {};
  wrap.querySelectorAll('[data-r]').forEach((el) => { ui[el.getAttribute('data-r')] = el; });
  ui.tabBtns = [...wrap.querySelectorAll('[data-tab]')];
  ui.subBtns = [...wrap.querySelectorAll('[data-sub]')];
  ui.panes = [...wrap.querySelectorAll('[data-pane]')];
  ui.discl = [];
  return ui;
}
function buildUI(root, extras, app) {
  if (app) return buildAppUI(root, ['map', 'dash', ...(app.profileSet === 'gip' ? ['maint'] : []), ...extras, 'ged', ...(app.profileSet === 'gip' ? ['reports', 'help'] : [])], app);
  const wrap = document.createElement('div');
  wrap.className = 'bv sg';
  const keys = ['map', 'dash', ...extras];
  wrap.innerHTML = `
    <div class="sg-tabs" role="tablist">${keys.map((k, i) => `
      <button type="button" role="tab" id="sg-tab-${k}" aria-controls="sg-pane-${k}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} data-tab="${k}" data-lab="${TAB_LAB[k]}"></button>`).join('')}
    </div>
    <div role="tabpanel" id="sg-pane-map" aria-labelledby="sg-tab-map" data-pane="map">
    <div class="bv-toolbar">
      <label class="bv-field"><span class="bv-l" data-r="colorLabel"></span><select data-r="color"></select></label>
      <label class="bv-field"><span class="bv-l" data-r="baseLabel"></span><select data-r="base"></select></label>
      <label class="bv-field sg-cb"><input type="checkbox" data-r="trafficCb"><span data-r="trafficLabel"></span></label>
      <label class="bv-field sg-cb"><input type="checkbox" data-r="facCb"><span data-r="facLabel"></span></label>
      <label class="bv-field sg-cb"><input type="checkbox" data-r="basinCb"><span data-r="basinLabel"></span></label>
    </div>
    <p class="sg-disclaimer mono" data-discl></p>
    <p class="pl-pickmsg" data-r="pickmsg" role="status" hidden></p>
    <div class="bv-main">
      <div class="sg-map" data-r="map"></div>
      <aside class="bv-side">
        <div class="sg-block">
          <h4 class="bv-h" data-r="budgetH"></h4>
          <input type="range" min="0" data-r="budget" class="sg-range" aria-label="budget">
          <p class="sg-budget mono" data-r="budgetVal"></p>
          <div class="sg-stats" data-r="stats"></div>
          <p class="bv-muted sg-small" data-r="budgetNote"></p>
        </div>
        <div class="sg-block" data-r="legend"></div>
        <div class="sg-block">
          <div class="sg-row"><h4 class="bv-h" data-r="weightsH"></h4><button type="button" class="sg-link" data-r="resetBtn"></button></div>
          <div data-r="weights"></div>
        </div>
      </aside>
    </div>
    <p class="sg-qchip" data-r="qchip" hidden></p>
    <div class="bv-table-wrap"><table class="bv-table sg-table" data-r="table"></table></div>
    </div>
    ${keys.slice(1).map((k) => `<div role="tabpanel" id="sg-pane-${k}" aria-labelledby="sg-tab-${k}" class="sd" data-pane="${k}" hidden>
      <p class="sg-disclaimer mono" data-discl></p>
      <div class="sd-body" data-r="${k === 'dash' ? 'dash' : `body_${k}`}"></div>
    </div>`).join('')}`;
  root.append(wrap);
  const ui = {};
  wrap.querySelectorAll('[data-r]').forEach((el) => { ui[el.getAttribute('data-r')] = el; });
  ui.tabBtns = [...wrap.querySelectorAll('[data-tab]')];
  ui.panes = [...wrap.querySelectorAll('[data-pane]')];
  ui.discl = [...wrap.querySelectorAll('[data-discl]')];
  return ui;
}
