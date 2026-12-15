/* Remote sensing in the co-branded demonstrator: drone campaigns, satellite passes (radar flood mapping, InSAR),
   and the integration chain that turns every detection into an observation reviewed by an ANSR technician.
   Everything here is fictitious and generated deterministically; the observations reuse the record of user reports
   (same review, same append-only versions), with src = 'drone' | 'satellite'. */
const D = (fr, en) => ({ fr, en });

export const OBS_PROVIDERS = {
  drone: D('Détection automatique sur images de drone (démonstration)', 'Automatic detection on drone imagery (demonstration)'),
  radar: D('Cartographie radar des zones inondées, Sentinel-1 (démonstration)', 'Radar flood mapping, Sentinel-1 (demonstration)'),
  insar: D('Interférométrie radar (InSAR), Sentinel-1 (démonstration)', 'Radar interferometry (InSAR), Sentinel-1 (demonstration)'),
  edge: D('Modèle embarqué sur le smartphone, GIN²CO-Vision 1.2 (démonstration)', 'Model embedded in the smartphone, GIN²CO-Vision 1.2 (demonstration)'),
};
export const isObs = (sg) => !!sg && (sg.src === 'drone' || sg.src === 'satellite');
export const SCHEMA_OBS = 'gin2co.observation/1.1';
export const ISOLATION_HINT = 30;

const strip = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fr1 = (x) => x.toFixed(1).replace('.', ',');
function rnd(seed) {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

/* measurement read on the imagery, with the previous campaign when there is one */
function measure(e, seed, withPrev) {
  const r = rnd(seed), d = strip(e.d);
  const pair = (v, v0, unitFr, unitEn, labFr, labEn, dec = 1) => {
    const f = (x) => (dec ? fr1(x) : String(Math.round(x)));
    const g = (x) => (dec ? x.toFixed(1) : String(Math.round(x)));
    return D(`${labFr} : ${f(v)} ${unitFr}${withPrev ? ` (${f(v0)} ${unitFr} à la campagne précédente)` : ''}`,
      `${labEn}: ${g(v)} ${unitEn}${withPrev ? ` (${g(v0)} ${unitEn} at the previous campaign)` : ''}`);
  };
  if (/fissur/.test(d)) { const v = 0.4 + r() * 0.9; return pair(v, v * (0.45 + r() * 0.2), 'mm', 'mm', 'Ouverture maximale', 'Maximum opening'); }
  if (/affouill|fosse|erosion|emport|protection/.test(d)) { const v = 0.4 + r() * 0.8; return pair(v, v * (0.5 + r() * 0.2), 'm', 'm', 'Profondeur estimée', 'Estimated depth'); }
  if (/corros|ovalis/.test(d)) { const v = 12 + r() * 25; return pair(v, v * (0.6 + r() * 0.2), '% de section', '% of section', 'Perte de section estimée', 'Estimated section loss', 0); }
  if (/arrach|rompu|garde/.test(d)) { const v = 2 + r() * 6; return pair(v, v * 0.4, 'm', 'm', 'Longueur manquante', 'Missing length'); }
  if (/ensabl|obstru|envas|encombr/.test(d)) { const v = 20 + r() * 40; return pair(v, v * (0.5 + r() * 0.2), '% de la section', '% of the section', 'Section obstruée', 'Section obstructed', 0); }
  if (/appui/.test(d)) { const v = 8 + r() * 14; return pair(v, v * 0.5, 'mm', 'mm', 'Déplacement mesuré', 'Measured displacement', 0); }
  const v = 0.8 + r() * 5; return pair(v, v * (0.5 + r() * 0.25), 'm²', 'm²', 'Surface touchée', 'Affected area');
}

const ACTION = (e) => D(e.a || 'Inspection détaillée', e.a || 'Detailed inspection');
const pickEl = (els, re) => els.find((e) => re.test(strip(`${e.n} ${e.d}`))) || els[0];

/* --- seed: two drone campaigns, one radar flood pass, one InSAR series */
export function seedTele(M, h) {
  M.tele = { ver: 1, seq: 0, campaigns: [], passes: [], insar: null };
  const add = (sg) => { M.sigs.push(sg); return sg; };
  const tech = h.who('ansr');
  const ver = (sg, st, when, w, note = '') => sg.vers.push({ v: sg.vers.length + 1, st, when, who: w.name, org: w.org, role: w.role, note });
  const IA = { name: 'IA', org: 'GIN²CO', role: 'ia' };

  const CAMPAIGNS = [
    { id: 'DR-2026-014', asset: 'OA-01', date: '2026-11-20', prev: { id: 'DR-2025-009', date: '2025-11-18' }, op: D('Équipe drone de l’ANSR (fictive)', 'ANSR drone team (fictitious)'), auth: 'AGAC 2026-DR-031', imgs: 412, gsd: '1,1', n: 4, done: 2 },
    { id: 'DR-2026-015', asset: 'OA-06', date: '2026-11-27', prev: null, op: D('Prestataire agréé (fictif)', 'Approved contractor (fictitious)'), auth: 'AGAC 2026-DR-034', imgs: 268, gsd: '0,9', n: 4, done: 0 },
  ];
  for (const c of CAMPAIGNS) {
    const els = h.elsOf(c.asset).filter((e) => (e.nt || 1) >= 2).sort((x, y) => (y.nt - x.nt) || ((y.k || 0) - (x.k || 0))).slice(0, c.n);
    if (!els.length) continue;
    const det = [];
    els.forEach((e, i) => {
      M.tele.seq += 1;
      const r = rnd(e.c + c.id);
      const sg = add({
        id: `O-2026-${String(M.tele.seq).padStart(3, '0')}`, asset: c.asset, lang: 'fr', text: null, src: 'drone', mission: c.id, by: h.nm(c.op), photos: [],
        photoSpec: { Materiau: e.m, Desordre: e.d, Etat: ['', 'Bon', 'Moyen', 'Dégradé', 'Critique'][e.nt] },
        sum: D(`Détection automatique sur l’orthophoto et le nuage de points de la campagne ${c.id}.`, `Automatic detection on the orthophoto and point cloud of campaign ${c.id}.`),
        interp: { provider: 'drone', ok: true, element: e.c, defect: D(e.d, e.d), nt: e.nt, risk: e.nt === 4, action: ACTION(e), confidence: 0.78 + r() * 0.16,
          measure: measure(e, e.c + c.id, !!c.prev), why: [D(`Désordre repéré sur ${3 + Math.floor(r() * 9)} images, position recoupée avec la maquette 3D`, `Defect found on ${3 + Math.floor(r() * 9)} images, position matched with the 3D model`), D(c.prev ? `Évolution mesurée par rapport à la campagne ${c.prev.id}` : 'Première campagne sur cet ouvrage : état de référence', c.prev ? `Change measured against campaign ${c.prev.id}` : 'First campaign on this asset: baseline')] },
        vers: [],
      });
      ver(sg, 'recu', `${c.date} 16:${String(10 + i).padStart(2, '0')}`, { name: h.nm(c.op), org: '—', role: 'drone' }, c.id);
      ver(sg, 'interp', `${c.date} 18:${String(2 + i).padStart(2, '0')}`, IA, h.nm(OBS_PROVIDERS.drone));
      // an element already rated Critique is known and signed: the detection confirms it, no new alert
      if (sg.interp.risk) sg.interp.why.push(D('Élément déjà noté Critique dans le registre : pas de nouvelle alerte', 'Element already rated Critical in the register: no new alert'));
      if (i < c.done) {
        sg.result = { el: e.c, nt: e.nt, risk: e.nt === 4, defect: D(e.d, e.d) }; sg.el = e.c;
        ver(sg, 'valide', '2026-11-24 10:' + String(15 + i * 7).padStart(2, '0'), tech, h.E() ? 'consistent with the last inspection' : 'conforme à la dernière inspection');
      }
      det.push(sg.id);
    });
    M.tele.campaigns.push({ ...c, op: c.op, det });
  }

  /* radar pass of the rainy season: water detected on four assets, one false positive */
  const pass = { id: 'S1-2026-08-14', date: '2026-08-14', sensor: 'Sentinel-1', assets: [], obs: [] };
  const FLOOD = [
    { asset: 'OA-08', re: /dalle|radier|chaussee/, def: D('Submersion de la chaussée du radier', 'Causeway deck submerged'), act: D('Fermeture temporaire et balisage, constat après la décrue', 'Temporary closure and signs, inspection after the flood'), risk: true,
      out: ['valide', '2026-08-14 11:30', D('Radier submergé, circulation interrompue 30 h ; pas de dommage structurel constaté', 'Causeway under water, traffic stopped for 30 h; no structural damage found'), 'same'] },
    { asset: 'PR-07', re: /plateforme|pl1/, def: D('Plateforme coupée par l’eau sur environ 300 m', 'Running surface cut by water over about 300 m'), act: D('Signalisation de la coupure, accès de secours pour les villages isolés', 'Signs at the cut, emergency access for the isolated villages'), risk: true,
      out: ['valide', '2026-08-15 09:10', D('Coupure confirmée, villages isolés ; accès de secours organisé', 'Cut confirmed, villages isolated; emergency access organised'), 'same'] },
    { asset: 'OA-07', re: /dalle|radier|chaussee/, def: D('Eau détectée sur l’emprise du radier', 'Water detected on the causeway footprint'), act: D('Constat sur place', 'Site inspection'), risk: true,
      out: ['rejete', '2026-08-14 12:05', D('Eau en bordure de l’ouvrage, chaussée non submergée : fausse alerte', 'Water beside the structure, deck not submerged: false alarm')] },
    { asset: 'RN-05', re: /remblai|corps|forme|talus|chaussee/, def: D('Eau au pied du remblai sur environ 1,2 km', 'Water at the toe of the embankment over about 1.2 km'), act: D('Surveillance du remblai après la décrue', 'Monitor the embankment after the flood'), risk: false,
      out: ['valide', '2026-08-16 15:40', D('Remblai non submergé, pied de talus saturé : à surveiller', 'Embankment not submerged, saturated toe: to be monitored'), 'same'] },
  ];
  FLOOD.forEach((f, i) => {
    const els = h.elsOf(f.asset); if (!els.length) return;
    const e = pickEl(els, f.re);
    M.tele.seq += 1;
    const sg = add({
      id: `O-2026-${String(M.tele.seq).padStart(3, '0')}`, asset: f.asset, lang: 'fr', text: null, src: 'satellite', sensor: 'Sentinel-1', pass: pass.id, sat: 'radar', by: 'Copernicus · Sentinel-1', photos: [], photoSpec: null,
      sum: D(`Passage radar du ${pass.date} : zone d’eau détectée sur l’emprise de l’ouvrage, comparée à l’image de saison sèche.`, `Radar pass of ${pass.date}: water detected on the asset footprint, compared with the dry-season image.`),
      interp: { provider: 'radar', ok: true, element: e.c, defect: f.def, nt: f.risk ? 4 : 3, risk: f.risk, action: f.act, confidence: [0.93, 0.88, 0.64, 0.81][i],
        measure: D(`Surface en eau sur l’emprise : ${[2.1, 3.4, 0.6, 7.8][i].toFixed(1).replace('.', ',')} ha`, `Water area on the footprint: ${[2.1, 3.4, 0.6, 7.8][i].toFixed(1)} ha`),
        why: [D('Faible rétrodiffusion radar (eau libre) là où l’image de référence montre une chaussée', 'Low radar backscatter (open water) where the reference image shows a road'), D('Le radar voit à travers les nuages : seule source disponible pendant l’orage', 'Radar sees through clouds: the only source available during the storm')] },
      vers: [],
    });
    ver(sg, 'recu', `${pass.date} 06:0${i}`, { name: 'Copernicus', org: 'Sentinel-1', role: 'satellite' }, pass.id);
    ver(sg, 'interp', `${pass.date} 06:1${i}`, IA, h.nm(OBS_PROVIDERS.radar) + (f.risk ? (h.E() ? ' — automatic alert sent to ANSR and the network manager, copied to AGEROUTE' : ' — alerte automatique envoyée à l’ANSR et au gestionnaire du réseau, copie à AGEROUTE') : ''));
    if (f.risk) sg.alert = { when: `${pass.date} 06:1${i}` };
    const [st, when, note] = f.out;
    if (st === 'valide') { sg.result = { el: e.c, nt: e.nt, risk: e.nt === 4, defect: D(e.d, e.d) }; sg.el = e.c; }
    ver(sg, st, when, tech, h.nm(note));
    pass.assets.push(f.asset); pass.obs.push(sg.id);
  });
  M.tele.passes.push(pass);

  /* InSAR series on the embankment over low ground: settlement that speeds up in the rainy season */
  const ins = h.elsOf('RN-05');
  if (ins.length) {
    const e = pickEl(ins, /remblai|corps|forme|talus/);
    const series = [0, -0.6, -1.1, -1.5, -2.2, -3.4, -5.1, -7.0, -9.2, -11.0, -12.6, -14.1];
    const months = ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
    M.tele.seq += 1;
    const sg = add({
      id: `O-2026-${String(M.tele.seq).padStart(3, '0')}`, asset: 'RN-05', lang: 'fr', text: null, src: 'satellite', sensor: 'Sentinel-1 InSAR', sat: 'insar', by: 'Partenaire de télédétection (fictif)', photos: [], photoSpec: null,
      sum: D('Série interférométrique de 12 mois (un point de mesure tous les 6 jours) sur le remblai.', '12-month interferometric series (one measurement every 6 days) on the embankment.'),
      interp: { provider: 'insar', ok: true, element: e.c, defect: D('Tassement du remblai : −14 mm en 12 mois, accélération en saison des pluies', 'Embankment settlement: −14 mm in 12 months, faster in the rainy season'), nt: 3, risk: false,
        action: D('Inspection détaillée du remblai et suivi topographique', 'Detailed inspection of the embankment and topographic monitoring'), confidence: 0.71,
        measure: D('Déplacement vertical cumulé : −14,1 mm ; seuil de vigilance −10 mm franchi en septembre 2026', 'Cumulative vertical displacement: −14.1 mm; watch threshold of −10 mm crossed in September 2026'),
        why: [D('Tendance régulière sur 64 points de mesure du remblai', 'Consistent trend on 64 measurement points of the embankment'), D('Vitesse multipliée par 3 entre juin et octobre', 'Rate three times higher between June and October')] },
      vers: [],
    });
    ver(sg, 'recu', '2026-12-01 07:30', { name: 'Partenaire de télédétection', org: 'InSAR', role: 'satellite' }, 'S1-InSAR-2026-Q4');
    ver(sg, 'interp', '2026-12-01 07:32', IA, h.nm(OBS_PROVIDERS.insar));
    M.tele.insar = { asset: 'RN-05', el: e.c, obs: sg.id, months, series, threshold: -10 };
  }
}

/* --- simulated arrival of new data: returns the chain steps and the observations it creates */
export function simulate(M, kind, h) {
  const IA = { name: 'IA', org: 'GIN²CO', role: 'ia' };
  const stamp = h.stamp(), day = stamp.slice(0, 10);
  const created = [], steps = [];
  const mk = (o) => { M.tele.seq += 1; const sg = { id: `O-${day.slice(0, 4)}-${String(M.tele.seq).padStart(3, '0')}`, lang: 'fr', text: null, photos: [], vers: [], ...o }; M.sigs.push(sg); created.push(sg); return sg; };
  if (kind === 'radar') {
    const pass = { id: `S1-${day}`, date: day, sensor: 'Sentinel-1', assets: [], obs: [], live: true };
    const T = [
      { asset: 'OA-08', re: /dalle|radier|chaussee/, def: D('Submersion de la chaussée du radier', 'Causeway deck submerged'), act: D('Fermeture temporaire et balisage, constat après la décrue', 'Temporary closure and signs, inspection after the flood'), risk: true, area: 2.6 },
      { asset: 'PR-03', re: /plateforme|pl1/, def: D('Plateforme coupée par l’eau', 'Running surface cut by water'), act: D('Signalisation de la coupure, accès de secours pour les villages isolés', 'Signs at the cut, emergency access for the isolated villages'), risk: true, area: 1.8 },
    ];
    for (const f of T) {
      const els = h.elsOf(f.asset); if (!els.length) continue;
      const e = pickEl(els, f.re);
      const sg = mk({ asset: f.asset, src: 'satellite', sensor: 'Sentinel-1', pass: pass.id, sat: 'radar', by: 'Copernicus · Sentinel-1', photoSpec: null,
        sum: D(`Passage radar du ${day} : zone d’eau détectée sur l’emprise de l’ouvrage.`, `Radar pass of ${day}: water detected on the asset footprint.`),
        interp: { provider: 'radar', ok: true, element: e.c, defect: f.def, nt: 4, risk: f.risk, action: f.act, confidence: 0.9, measure: D(`Surface en eau sur l’emprise : ${String(f.area).replace('.', ',')} ha`, `Water area on the footprint: ${f.area} ha`), why: [D('Faible rétrodiffusion radar (eau libre) là où l’image de référence montre une chaussée', 'Low radar backscatter (open water) where the reference image shows a road')] } });
      sg.vers.push({ v: 1, st: 'recu', when: stamp, who: 'Copernicus', org: 'Sentinel-1', role: 'satellite', note: pass.id });
      sg.vers.push({ v: 2, st: 'interp', when: stamp, ...IA, note: h.nm(OBS_PROVIDERS.radar) + (h.E() ? ' — automatic alert sent to ANSR and the network manager, copied to AGEROUTE' : ' — alerte automatique envoyée à l’ANSR et au gestionnaire du réseau, copie à AGEROUTE') });
      sg.alert = { when: stamp };
      pass.assets.push(f.asset); pass.obs.push(sg.id);
    }
    M.tele.passes.unshift(pass);
    const al = created.filter((x) => x.alert).map((x) => x.asset).join(', ');
    steps.push(
      D(`Ingestion : passage Sentinel-1 du ${day} récupéré automatiquement dans le catalogue Copernicus`, `Ingestion: Sentinel-1 pass of ${day} fetched automatically from the Copernicus catalogue`),
      D('Stockage : scène brute archivée et cataloguée, conservée comme preuve', 'Storage: raw scene archived and catalogued, kept as evidence'),
      D(`Rattachement : emprise croisée avec le SIG, ${created.length} ouvrages concernés (${created.map((x) => x.asset).join(', ')})`, `Matching: footprint crossed with the GIS, ${created.length} assets concerned (${created.map((x) => x.asset).join(', ')})`),
      D('Analyse : eau libre détectée par seuillage radar, comparée à l’image de saison sèche', 'Analysis: open water detected by radar thresholding, compared with the dry-season image'),
      D(`Observations : ${created.length} observations candidates créées (${SCHEMA_OBS})`, `Observations: ${created.length} candidate observations created (${SCHEMA_OBS})`),
      D(`Tri : risque imminent sur ${al} — alerte immédiate à l’ANSR et au gestionnaire, copie à AGEROUTE, bandeau affiché`, `Triage: imminent risk on ${al} — immediate alert to ANSR and the network manager, copied to AGEROUTE, banner shown`),
      D('Contrôle : en attente du constat d’un technicien de l’ANSR', 'Review: waiting for an ANSR technician’s inspection'),
    );
  } else {
    const code = 'OA-04';
    const els = h.elsOf(code).filter((e) => (e.nt || 1) >= 2).sort((x, y) => (y.nt - x.nt) || ((y.k || 0) - (x.k || 0))).slice(0, 3);
    const cid = `DR-${day.slice(0, 4)}-${String(16 + M.tele.campaigns.length).padStart(3, '0')}`;
    const c = { id: cid, asset: code, date: day, prev: null, op: D('Équipe drone de l’ANSR (fictive)', 'ANSR drone team (fictitious)'), auth: 'AGAC 2026-DR-040', imgs: 236, gsd: '1,0', n: els.length, done: 0, det: [], live: true };
    for (const e of els) {
      const r = rnd(e.c + cid);
      const sg = mk({ asset: code, src: 'drone', mission: cid, by: h.nm(c.op), photoSpec: { Materiau: e.m, Desordre: e.d, Etat: ['', 'Bon', 'Moyen', 'Dégradé', 'Critique'][e.nt] },
        sum: D(`Détection automatique sur l’orthophoto et le nuage de points de la campagne ${cid}.`, `Automatic detection on the orthophoto and point cloud of campaign ${cid}.`),
        interp: { provider: 'drone', ok: true, element: e.c, defect: D(e.d, e.d), nt: e.nt, risk: e.nt === 4, action: ACTION(e), confidence: 0.78 + r() * 0.16, measure: measure(e, e.c + cid, false), why: [D('Position recoupée avec la maquette 3D', 'Position matched with the 3D model')] } });
      sg.vers.push({ v: 1, st: 'recu', when: stamp, who: h.nm(c.op), org: '—', role: 'drone', note: cid });
      sg.vers.push({ v: 2, st: 'interp', when: stamp, ...IA, note: h.nm(OBS_PROVIDERS.drone) });
      if (sg.interp.risk) sg.interp.why.push(D('Élément déjà noté Critique dans le registre : pas de nouvelle alerte', 'Element already rated Critical in the register: no new alert'));
      c.det.push(sg.id);
    }
    M.tele.campaigns.unshift(c);
    const risky = created.filter((x) => x.alert);
    steps.push(
      D(`Ingestion : vol ${cid} déposé (${c.imgs} images, journal de vol, autorisation ${c.auth})`, `Ingestion: flight ${cid} uploaded (${c.imgs} images, flight log, authorisation ${c.auth})`),
      D('Stockage : images brutes archivées et cataloguées, conservées comme preuves', 'Storage: raw images archived and catalogued, kept as evidence'),
      D(`Rattachement : images recalées sur la maquette 3D de ${code}, ${els.length} éléments couverts`, `Matching: images registered on the 3D model of ${code}, ${els.length} elements covered`),
      D('Analyse : orthophoto et nuage de points calculés, désordres détectés par l’IA', 'Analysis: orthophoto and point cloud computed, defects detected by AI'),
      D(`Observations : ${created.length} observations candidates créées (${SCHEMA_OBS})`, `Observations: ${created.length} candidate observations created (${SCHEMA_OBS})`),
      risky.length ? D(`Tri : risque imminent sur ${risky.length} élément(s) — alerte immédiate`, `Triage: imminent risk on ${risky.length} element(s) — immediate alert`) : D('Tri : aucun nouveau risque imminent, observations ajoutées à la file de contrôle', 'Triage: no new imminent risk, observations added to the review queue'),
      D('Contrôle : en attente du technicien de l’ANSR', 'Review: waiting for the ANSR technician'),
    );
  }
  return { steps, created };
}

/* pending automatic alerts (imminent risk detected by a sensor, not yet confirmed on site) */
export function autoAlerts(M, code) {
  return (M && M.sigs ? M.sigs : []).filter((x) => (isObs(x) || x.src === 'terrain') && x.alert && x.vers[x.vers.length - 1].st === 'interp' && (!code || x.asset === code));
}

/* --- satellite thumbnails, drawn once and cached */
const cache = new Map();
export function satImage(kind, seed, view = 0) {
  const key = `${kind}|${seed}|${view}`;
  if (cache.has(key)) return cache.get(key);
  if (typeof document === 'undefined') return '';
  const W = 320, H = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = rnd(key), img = g.createImageData(W, H);
  const riverY = (x) => H * 0.55 + Math.sin(x / 47 + r() * 0.01) * 18 + Math.sin(x / 13) * 4;
  const flood = view === 0 ? 34 : 14;
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 4, n = r();
      if (kind === 'insar') {
        const t = Math.max(0, 1 - Math.hypot((x - W * 0.5) / 120, (y - H * 0.5) / 40)) * (0.75 + 0.25 * n);
        const v = view === 0 ? t : t * 0.4;
        img.data[i] = 40 + 200 * v; img.data[i + 1] = 90 + 90 * (1 - Math.abs(v - 0.5) * 2); img.data[i + 2] = 200 - 170 * v; img.data[i + 3] = 255;
      } else {
        const water = Math.abs(y - riverY(x)) < (x > W * 0.3 && x < W * 0.75 ? flood : 9);
        const base = water ? 18 + n * 18 : 90 + n * 120 * (0.6 + 0.4 * r());
        img.data[i] = img.data[i + 1] = img.data[i + 2] = base; img.data[i + 3] = 255;
      }
    }
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = kind === 'insar' ? 'rgba(255,255,255,.85)' : 'rgba(230,230,230,.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, H * 0.25); g.bezierCurveTo(W * 0.35, H * 0.3, W * 0.55, H * 0.75, W, H * 0.8); g.stroke();
  if (kind !== 'insar') {
    g.strokeStyle = '#E04545'; g.lineWidth = 2; g.setLineDash([5, 3]);
    g.beginPath(); g.ellipse(W * 0.52, H * 0.56, W * 0.26, flood + 10, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  }
  g.fillStyle = 'rgba(13,43,92,.82)'; g.fillRect(0, H - 22, W, 22);
  g.fillStyle = '#fff'; g.font = '11px sans-serif';
  g.fillText(kind === 'insar' ? (view === 0 ? 'InSAR — déplacement cumulé (rouge : tassement)' : 'InSAR — saison sèche') : (view === 0 ? 'Sentinel-1 — zone en eau (contour rouge)' : 'Sentinel-1 — image de référence'), 8, H - 7);
  const u = cv.toDataURL('image/jpeg', 0.8);
  cache.set(key, u);
  return u;
}

/* small line chart of the InSAR series (one series, threshold marked) */
export function insarChart(ins, esc, E) {
  const W = 560, H = 210, l = 52, rgt = 16, t = 20, b = 34;
  const min = -16, max = 2;
  const X = (i) => l + (i * (W - l - rgt)) / (ins.series.length - 1);
  const Y = (v) => t + ((max - v) * (H - t - b)) / (max - min);
  const pts = ins.series.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const ticks = [0, -5, -10, -15];
  const mlab = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString(E() ? 'en-GB' : 'fr-FR', { month: 'short' });
  return `<svg class="tl-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(E() ? 'Embankment settlement measured by radar, in mm' : 'Tassement du remblai mesuré par radar, en mm')}">
    ${ticks.map((v) => `<line x1="${l}" x2="${W - rgt}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E3E8EF"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#5A6B82">${v} mm</text>`).join('')}
    <line x1="${l}" x2="${W - rgt}" y1="${Y(ins.threshold)}" y2="${Y(ins.threshold)}" stroke="#D97706" stroke-dasharray="5 4" stroke-width="1.5"/>
    <text x="${l + 8}" y="${Y(ins.threshold) - 6}" font-size="11" fill="#9A4F00">${esc(E() ? 'watch threshold −10 mm' : 'seuil de vigilance −10 mm')}</text>
    <polyline points="${pts}" fill="none" stroke="#3B5FC0" stroke-width="2"/>
    ${ins.series.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#3B5FC0" stroke="#fff" stroke-width="1.5"><title>${esc(ins.months[i])} : ${String(v).replace('.', E() ? '.' : ',')} mm</title></circle>`).join('')}
    ${ins.months.map((m, i) => (i % 2 === 0 || i === ins.months.length - 1 ? `<text x="${X(i)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#5A6B82">${esc(mlab(m))}</text>` : '')).join('')}
    <text x="${X(ins.series.length - 1) - 8}" y="${Y(ins.series[ins.series.length - 1]) + 18}" text-anchor="end" font-size="12" font-weight="600" fill="#0D2B5C">${String(ins.series[ins.series.length - 1]).replace('.', E() ? '.' : ',')} mm</text>
  </svg>`;
}
