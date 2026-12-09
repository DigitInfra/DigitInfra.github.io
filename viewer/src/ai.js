// GIN²CO — interpretation of user reports (photos + written message or voice note, in French or a local language).
// Three interchangeable providers share one output schema (see ARCHITECTURE-IA-SIGNALEMENTS.md):
//   rules     — runs in the browser, offline: French text → element, defect, rating (demonstration).
//   simulated — interpretation prepared in advance for the fictitious sample reports (voice notes in local languages).
//   remote    — target architecture: an HTTPS service (speech recognition, translation, extraction by a language model)
//               behind a server proxy; enabled only when window.GIN2CO_AI = { endpoint } is set. Never put a key in the page.
// Whatever the provider, the result is a proposal: a technician reviews, corrects and validates it before integration.

export const SCHEMA_VERSION = '1.0';
export const PROVIDERS = {
  rules: { fr: 'Règles locales (démonstration hors ligne)', en: 'Local rules (offline demonstration)' },
  simulated: { fr: 'Interprétation simulée (exemples préparés)', en: 'Simulated interpretation (prepared samples)' },
  remote: { fr: 'Service d’IA distant (architecture cible)', en: 'Remote AI service (target architecture)' },
};
export const remoteConfig = () => (typeof window !== 'undefined' && window.GIN2CO_AI && window.GIN2CO_AI.endpoint ? window.GIN2CO_AI : null);

const strip = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const D = (fr, en) => ({ fr, en });
// defect classes: cue (accent-free French), part of works, technical wording, default rating, imminent safety risk
const CUES = [
  { k: 'collapse', re: /effondr|ecroul|s.est casse|cede|cassee? en deux|trou beant/, part: 'struct', t: D('Effondrement partiel ou rupture d’élément porteur', 'Partial collapse or failure of a load-bearing member'), nt: 4, risk: true },
  { k: 'railing', re: /garde.?(fou|corps)|rambarde|barriere/, part: 'equip', t: D('Garde-corps arraché ou rompu, risque de chute', 'Railing torn off or broken, risk of fall'), nt: 4, risk: true, need: /tomb|cass|arrach|parti|manqu|plus de/ },
  { k: 'cut', re: /coupee?|on ne passe plus|ne passent plus|impossible de passer|bloque|isol/, part: 'chaus', t: D('Chaussée coupée, circulation impossible', 'Road cut, traffic impossible'), nt: 4, risk: true },
  { k: 'subsid', re: /affaiss|s.enfonce|glisse/, part: 'chaus', t: D('Affaissement de la chaussée', 'Pavement subsidence'), nt: 3 },
  { k: 'potholes', re: /nids? de poule|trous?\b|nid.de.poule/, part: 'chaus', t: D('Nids-de-poule sur la chaussée', 'Potholes on the pavement'), nt: 3 },
  { k: 'blocked', re: /buse.*(bouch|obstru|ensabl)|bouch|obstru|ensabl|deborde/, part: 'hydro', t: D('Ouvrage hydraulique obstrué, écoulement réduit', 'Drainage structure blocked, reduced flow'), nt: 3 },
  { k: 'rust', re: /rouill|perce|troue/, part: 'struct', t: D('Corrosion avancée de la conduite métallique avec perforations', 'Advanced corrosion of the steel pipe with holes'), nt: 3 },
  { k: 'rebar', re: /fer(s)? (visible|apparent|a nu)|armature|ferraill/, part: 'struct', t: D('Armatures apparentes et corrodées', 'Exposed and corroded reinforcement'), nt: 3 },
  { k: 'crack', re: /fissur|fendu|lezard|craquel/, part: 'struct', t: D('Fissuration du béton ou de la maçonnerie', 'Cracking of concrete or masonry'), nt: 2 },
  { k: 'erosion', re: /ravin|erosion|creuse|emporte/, part: 'hydro', t: D('Érosion ou affouillement des protections', 'Erosion or scour of the protections'), nt: 3 },
  { k: 'mud', re: /bourbier|boue|embourb|ornier/, part: 'chaus', t: D('Bourbiers et ornières profondes', 'Mud holes and deep ruts'), nt: 3 },
  { k: 'flood', re: /eau sur la route|inond|submerg/, part: 'chaus', t: D('Chaussée submergée en période de crue', 'Road submerged during floods'), nt: 3 },
  { k: 'sign', re: /panneau|balise|signal/, part: 'equip', t: D('Signalisation endommagée ou manquante', 'Damaged or missing signs'), nt: 2 },
];
const ESCALATE = /danger|accident|bless|mort|tomb|chute|enfant|ecole|urgent|camion.*(renvers|tomb)/;
const ACTION = {
  collapse: D('Fermeture ou restriction immédiate, inspection d’urgence, étaiement', 'Immediate closure or restriction, emergency inspection, shoring'),
  railing: D('Balisage immédiat, remplacement du garde-corps', 'Immediate marking, replacement of the railing'),
  cut: D('Signalisation de la coupure, accès de secours, rechargement et ouvrage de franchissement', 'Signage of the cut, emergency access, regravelling and crossing structure'),
  subsid: D('Balisage, purge et reprise du corps de chaussée', 'Marking, removal and reconstruction of the pavement layers'),
  potholes: D('Point-à-temps et purge localisée', 'Patching and local removal'),
  blocked: D('Curage mécanisé avant la saison des pluies', 'Mechanical cleaning before the rainy season'),
  rust: D('Chemisage de la conduite ou remplacement', 'Pipe relining or replacement'),
  rebar: D('Réparation du béton et passivation des armatures', 'Concrete repair and passivation of the reinforcement'),
  crack: D('Relevé des fissures et suivi ; agrafage si évolution', 'Crack survey and monitoring; stitching if they grow'),
  erosion: D('Recharge en enrochement et reprise des protections', 'Riprap top-up and repair of the protections'),
  mud: D('Reprofilage lourd et rechargement en latérite', 'Heavy reshaping and laterite regravelling'),
  flood: D('Diagnostic hydraulique, rehaussement ou ouvrage de décharge', 'Hydraulic diagnosis, raising or relief culvert'),
  sign: D('Remplacement de la signalisation', 'Replacement of the signs'),
};

/** Picks the element of the asset most likely concerned: same part of works, worst recorded rating. */
function pickElement(els, part) {
  const same = els.filter((e) => e.p === part);
  const pool = same.length ? same : els;
  return pool.slice().sort((a, b) => (b.nt || 0) - (a.nt || 0))[0] || null;
}

/** Local rule-based interpretation of a French message (offline demonstration). */
export function rules(sig, els, isolating) {
  const txt = strip(sig.text);
  const why = [];
  if (!txt || (sig.lang && sig.lang !== 'fr')) {
    return { provider: 'rules', ok: false, confidence: 0.1, why: [D('Message absent ou dans une langue locale : la transcription et la traduction demandent le service d’IA distant ; à défaut, le technicien écoute la note et complète.', 'No message or a local-language one: transcription and translation need the remote AI service; otherwise the technician listens and completes.')],
      translation: null, defect: null, part: null, element: null, nt: null, risk: false, action: null };
  }
  const hits = CUES.filter((c) => c.re.test(txt) && (!c.need || c.need.test(txt)));
  const c = hits[0];
  if (!c) return { provider: 'rules', ok: false, confidence: 0.2, why: [D('Aucun désordre reconnu dans le message.', 'No defect recognised in the message.')], translation: sig.text, defect: null, part: null, element: null, nt: null, risk: false, action: null };
  why.push(D(`indice « ${c.re.source.split('|')[0].replace(/[\\.?()]/g, '')} » → ${c.t.fr}`, `cue « ${c.re.source.split('|')[0].replace(/[\\.?()]/g, '')} » → ${c.t.en}`));
  let nt = c.nt, risk = !!c.risk;
  if (ESCALATE.test(txt) && nt < 4) { nt += 1; why.push(D('mots signalant un danger pour les personnes : gravité relevée d’un cran', 'words signalling a danger to people: severity raised by one step')); }
  if (c.k === 'cut') {
    if (isolating) why.push(D('piste dont les coupures isolent des villages : risque sécuritaire imminent', 'track whose cuts isolate villages: imminent safety risk'));
    else { nt = 3; risk = false; why.push(D('coupure sur un itinéraire non isolant : Dégradé', 'cut on a route with alternatives: Poor')); }
  }
  if (nt === 4 && !risk) { risk = true; }
  const el = pickElement(els, c.part);
  if (el) why.push(D(`élément le plus probable : ${el.n} (même partie d’ouvrage, état enregistré le plus défavorable)`, `most likely element: ${el.n} (same part of works, worst recorded condition)`));
  return { provider: 'rules', ok: true, confidence: Math.min(0.85, 0.45 + 0.12 * hits.length + (el ? 0.1 : 0)), why, translation: sig.text,
    defect: c.t, defectKey: c.k, part: c.part, element: el ? el.c : null, nt, risk, action: ACTION[c.k] };
}

/** Calls the remote service (target architecture). The server answers with the same schema. */
export async function remote(sig, cfg) {
  const body = { schema: SCHEMA_VERSION, id: sig.id, asset: sig.asset, lang: sig.lang, text: sig.text || null, audio: sig.audioRef || null, photos: (sig.photos || []).length, when: sig.vers[0].when };
  const r = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const o = await r.json();
  return { provider: 'remote', model: o.model || '', ok: true, confidence: o.confidence ?? 0.5, why: (o.rationale || []).map((x) => D(x, x)), transcript: o.transcript || null,
    translation: o.translation_fr || null, defect: o.defect ? D(o.defect, o.defect_en || o.defect) : null, part: o.part || null, element: o.element || null, nt: o.rating ?? null, risk: !!o.imminent_risk, action: o.action ? D(o.action, o.action_en || o.action) : null };
}

/** Interprets a report with the configured provider; falls back to local rules. */
export async function interpret(sig, els, { provider = 'rules', isolating = false } = {}) {
  if (sig.sim) return { provider: 'simulated', ok: true, ...sig.sim, why: sig.sim.why || [] };
  const cfg = remoteConfig();
  if (provider === 'remote' && cfg) {
    try { return await remote(sig, cfg); } catch (e) { const r = rules(sig, els, isolating); r.why.unshift(D(`service distant indisponible (${e.message}) : règles locales`, `remote service unavailable (${e.message}): local rules`)); return r; }
  }
  return rules(sig, els, isolating);
}

/* --- fictitious sample reports (voice notes in local languages are not recorded: only their simulated interpretation is shown) */
export const SAMPLES = [
  { asset: 'OA-04', lang: 'sus', when: '2026-11-21 08:42', voice: 34, photo: { Materiau: 'Acier ondulé galvanisé', Desordre: 'Corrosion perforante', Etat: 'Dégradé' }, by: 'Habitant du quartier (anonyme)',
    sim: { transcript: null, translation: 'La buse sous la route est rouillée et percée au fond ; l’eau passe sous la chaussée et le bord commence à s’enfoncer.', defect: D('Corrosion avancée de la buse métallique avec perforations ; début d’affaissement de la chaussée en rive', 'Advanced corrosion of the steel culvert with holes; edge of the pavement starting to subside'),
      defectKey: 'rust', part: 'struct', element: 'OA-04-BU1', nt: 4, risk: true, action: D('Balisage de la rive, inspection d’urgence, chemisage ou remplacement de la buse', 'Edge marking, emergency inspection, relining or replacement of the culvert'), confidence: 0.78,
      why: [D('note vocale en soussou : transcription et traduction simulées', 'voice note in Susu: simulated transcription and translation'), D('« rouillée », « percée » → corrosion perforante', '« rusted », « holed » → perforating corrosion'), D('« le bord commence à s’enfoncer » → risque d’effondrement de la chaussée', '« the edge is starting to sink » → risk of pavement collapse')] },
    flow: ['recu', 'interp'] },
  { asset: 'PR-03', lang: 'fuf', when: '2026-11-26 17:05', voice: 51, photo: { Materiau: 'Terre naturelle compactée', Desordre: 'Plateforme coupée par l’eau', Etat: 'Critique' }, by: 'Groupement de producteurs (anonyme)',
    sim: { transcript: null, translation: 'Depuis les pluies, la piste est coupée près du marigot ; les motos ne passent plus et les malades sont portés jusqu’à la route.', defect: D('Plateforme coupée par l’eau : villages isolés, secours et évacuations impossibles', 'Running surface cut by water: villages isolated, no rescue or evacuation'),
      defectKey: 'cut', part: 'chaus', element: 'PR-03-PL3', nt: 4, risk: true, action: ACTION.cut, confidence: 0.74,
      why: [D('note vocale en pular : transcription et traduction simulées', 'voice note in Pular: simulated transcription and translation'), D('« coupée », « ne passent plus » → coupure de la piste', '« cut », « no longer pass » → track cut'), D('« malades portés jusqu’à la route » → isolement, évacuations impossibles', '« sick people carried to the road » → isolation, no evacuation')] },
    flow: ['recu', 'interp'] },
  { asset: 'RN-02', lang: 'fr', when: '2026-11-08 12:17', text: 'Gros nids de poule au niveau du carrefour, les voitures font des écarts dangereux le soir.', photo: { Materiau: 'Enrobé bitumineux', Desordre: 'Nids-de-poule et orniérage', Etat: 'Moyen' }, by: 'Chauffeur de taxi (anonyme)',
    flow: ['recu', 'interp', 'valide'], tech: { nt: 2, risk: false, note: D('vérifié sur place : nids-de-poule superficiels (3 à 5 cm) ; pas de risque imminent, Moyen ; point-à-temps au programme préventif', 'checked on site: shallow potholes (3–5 cm); no imminent risk, Fair; patching in the preventive programme') } },
  { asset: 'OA-06', lang: 'man', when: '2026-11-02 07:55', voice: 27, photo: { Materiau: 'Acier galvanisé', Desordre: 'Élément arraché ou rompu', Etat: 'Critique' }, by: 'Association de parents d’élèves (anonyme)',
    sim: { transcript: null, translation: 'Le garde-fou du petit pont est tombé dans l’eau ; les enfants passent tout près du bord pour aller à l’école.', defect: D('Garde-corps arraché ou rompu, risque de chute', 'Railing torn off or broken, risk of fall'),
      defectKey: 'railing', part: 'equip', element: 'OA-06-GC2', nt: 4, risk: true, action: ACTION.railing, confidence: 0.81,
      why: [D('note vocale en maninka : transcription et traduction simulées', 'voice note in Maninka: simulated transcription and translation'), D('« garde-fou tombé » → garde-corps rompu', '« railing fallen » → broken railing'), D('« enfants », « école » → risque de chute de piétons', '« children », « school » → risk of pedestrians falling')] },
    flow: ['recu', 'interp', 'valide'], tech: { note: D('constat confirmé, balisage posé le jour même ; remplacement à programmer', 'confirmed, marking installed the same day; replacement to be scheduled') } },
  { asset: 'RN-05', lang: 'fr', when: '2026-10-14 09:30', text: 'La route s’affaisse vers la zone basse, il y a de l’eau sur la route quand il pleut.', photo: { Materiau: 'Enrobé bitumineux', Desordre: 'Affaissement', Etat: 'Dégradé' }, by: 'Commerçant (anonyme)',
    flow: ['recu', 'interp', 'rejete'], tech: { note: D('doublon : désordre déjà recensé à l’inspection de 2026-04, remise en état au programme curatif', 'duplicate: defect already recorded at the 2026-04 inspection, repair in the programme') } },
];
