// GIN²CO — asset register: update existing assets, add new ones, journal of changes (demonstration, stored in the browser)
import { kpis } from './charts.js';
import { MEMBERS } from './store.js';
import { inHdm, iriOf, defaultIri } from './hdm.js';
import { safetyAlert, safetyAlertHtml } from './safety.js';
import { ISO, ISO_C, RIGHT_T, SRC_T, FIELD_T } from './trace.js';

// who holds each right that changes asset data (GIP set), shown in the traceability view
const RIGHT_WHO = {
  editAsset: { fr: 'Ministère gestionnaire du réseau (DNI, BSD)', en: 'Ministry managing the network (DNI, BSD)', roles: ['sect'] },
  addAsset: { fr: 'Ministère gestionnaire du réseau', en: 'Ministry managing the network', roles: ['sect'] },
  import: { fr: 'Administration de la plateforme (ONDRG), sous contrôle du propriétaire des données', en: 'Platform administration (ONDRG), under the data owner’s control', roles: ['admin'] },
  inspect: { fr: 'ANSR', en: 'ANSR', roles: ['ansr'] },
  observe: { fr: 'ANSR — jamais l’agent qui a collecté la donnée', en: 'ANSR — never the agent who collected the data', roles: ['ansr'] },
  acceptWorks: { fr: 'ANSR ; bureau de contrôle au-delà de 1 milliard GNF (avec AGEROUTE)', en: 'ANSR; supervision engineer above GNF 1 billion (with AGEROUTE)', roles: ['ansr', 'controle'] },
  receive: { fr: 'Ministère gestionnaire du réseau (réception définitive)', en: 'Ministry managing the network (final acceptance)', roles: ['sect'] },
};

const S = {
  fr: {
    you: 'Vous êtes', demo: 'Démonstration : membres et données fictifs. Les modifications restent dans ce navigateur ; exportez-les pour les conserver ou les transmettre.',
    noStore: 'Le navigateur n’autorise pas l’enregistrement local : les modifications seront perdues au rechargement.',
    rights: 'Vos droits', rightsList: { editAsset: 'modifier les ouvrages', addAsset: 'ajouter des ouvrages', manageData: 'importer, exporter, réinitialiser', manageProject: 'créer et piloter les projets', validateStep: 'valider les étapes', checkQuality: 'renseigner les contrôles qualité', assignTask: 'attribuer des tâches', comment: 'commenter et proposer', proposeIdea: 'proposer des idées de projet', keepPPT: 'tenir le PPT (doublons, rétention)', avisBTAP: 'rendre l’avis BTAP', avisACGP: 'rendre l’avis ACGP', suspend: 'suspendre un projet', decidePIP: 'décider l’inscription au PIP', reportProgress: 'rendre compte de l’avancement', publishReport: 'publier le rapport semestriel', seizeCCIP: 'saisir le CCIP', arbitrate: 'arbitrer les conflits', delegate: 'conduire la passation, les travaux et les réceptions (maîtrise d’ouvrage déléguée)', inspect: 'inspecter les ouvrages (état, IRI, date d’inspection)' }, readOnly: 'consultation seule',
    iriF: 'IRI (m/km) — uni de la chaussée', iriHint: (v) => `Vide : valeur déduite de la note d’état (${v}, fictive)`, errIri: 'Indiquez un IRI entre 0,5 et 30 m/km.', iriW: 'IRI',
    add: '+ Ajouter un ouvrage', exp: 'Exporter (JSON)', imp: 'Importer', reset: 'Réinitialiser la démonstration',
    resetQ: 'Effacer toutes les modifications enregistrées dans ce navigateur et revenir aux données d’origine ?', impErr: 'Fichier non reconnu : il doit provenir de l’export de cette page.',
    kAssets: 'Ouvrages au registre', kMod: 'Ouvrages mis à jour', kAdd: 'Ouvrages ajoutés', kLast: 'Dernière mise à jour', never: 'aucune',
    regH: 'Registre des ouvrages', code: 'Code', asset: 'Ouvrage', fam: 'Famille', cond: 'État', cost: 'Coût ({CUR})', tmja: 'TMJA', insp: 'Inspection', status: 'Statut', act: 'Action',
    sOrig: 'Données d’origine', sMod: 'Mis à jour', sAdd: 'Ajouté', edit: 'Modifier', del: 'Supprimer', see: 'Voir sur la carte',
    editH: (c) => `Mettre à jour ${c}`, addH: 'Ajouter un ouvrage', note: 'Note d’état', costF: 'Coût de remise en état ({CUR})', tmjaF: 'Trafic (TMJA, véh./j)',
    inspF: 'Date de la dernière inspection', finF: 'Financement envisagé', obsF: 'Observation (désordres constatés, source)', famF: 'Famille', typeF: 'Type d’ouvrage', codeF: 'Code',
    posF: 'Position', pick: 'Placer sur la carte', picked: (la, lo) => `${la.toFixed(5)}, ${lo.toFixed(5)}`, notPicked: 'non placée',
    suggest: (v) => `Valeur indicative : ${v}`, useIt: 'utiliser', tmjaHint: (v) => `Point de comptage le plus proche : ${v} véh./j`,
    save: 'Enregistrer', cancel: 'Annuler', prevH: 'Aperçu du recalcul', ctxH: 'Contexte relevé automatiquement',
    effNow: 'Efficacité actuelle', effAfter: 'Après remise en état', verdict: 'Verdict', inaction: 'Coût de l’inaction', perYear: '/ an', compl: 'Complément',
    flood: 'Aléa inondation', sol: 'Sol', pop: 'Population à moins de 600 m', equip: 'Équipements à moins de 500 m', flows: 'Flux agricoles traversant l’ouvrage', none: 'aucun',
    errCost: 'Indiquez un coût positif.', errTmja: 'Indiquez un trafic positif ou nul.', errInsp: 'La date d’inspection ne peut pas être future.', errPos: 'Placez l’ouvrage sur la carte.', errCode: 'Ce code existe déjà.',
    logH: 'Journal des modifications', logEmpty: 'Aucune modification enregistrée.', when: 'Date', who: 'Auteur', what: 'Modification',
    no3d: 'La maquette IFC d’un ouvrage ajouté reste à produire.',
    delQ: (c) => `Supprimer l’ouvrage ajouté ${c} ?`,
    w: { note: 'État', cout: 'Coût', tmja: 'TMJA', inspection: 'Inspection', financement: 'Financement', obs: 'Observation' },
    addedTxt: (typ, c) => `Ajout de l’ouvrage (${typ}, ${c})`, delTxt: 'Suppression de l’ouvrage ajouté', obsSet: 'renseignée',
  },
  en: {
    you: 'You are', demo: 'Demonstration: fictitious members and data. Changes stay in this browser; export them to keep or share them.',
    noStore: 'This browser does not allow local storage: changes will be lost on reload.',
    rights: 'Your rights', rightsList: { editAsset: 'update assets', addAsset: 'add assets', manageData: 'import, export, reset', manageProject: 'create and run projects', validateStep: 'validate steps', checkQuality: 'record quality checks', assignTask: 'assign tasks', comment: 'comment and suggest', proposeIdea: 'propose project ideas', keepPPT: 'keep the PPT (duplicates, retention)', avisBTAP: 'give the BTAP opinion', avisACGP: 'give the ACGP opinion', suspend: 'suspend a project', decidePIP: 'decide PIP entry', reportProgress: 'report progress', publishReport: 'publish the half-yearly report', seizeCCIP: 'refer to the CCIP', arbitrate: 'arbitrate disputes', delegate: 'run procurement, works and acceptance (delegated ownership)', inspect: 'inspect assets (condition, IRI, inspection date)' }, readOnly: 'read only',
    iriF: 'IRI (m/km) — pavement roughness', iriHint: (v) => `Empty: value derived from the condition rating (${v}, fictitious)`, errIri: 'Enter an IRI between 0.5 and 30 m/km.', iriW: 'IRI',
    add: '+ Add an asset', exp: 'Export (JSON)', imp: 'Import', reset: 'Reset the demonstration',
    resetQ: 'Erase all changes stored in this browser and return to the original data?', impErr: 'File not recognised: it must come from this page’s export.',
    kAssets: 'Assets in the register', kMod: 'Assets updated', kAdd: 'Assets added', kLast: 'Last update', never: 'none',
    regH: 'Asset register', code: 'Code', asset: 'Asset', fam: 'Family', cond: 'Condition', cost: 'Cost ({CUR})', tmja: 'AADT', insp: 'Inspection', status: 'Status', act: 'Action',
    sOrig: 'Original data', sMod: 'Updated', sAdd: 'Added', edit: 'Edit', del: 'Delete', see: 'Show on map',
    editH: (c) => `Update ${c}`, addH: 'Add an asset', note: 'Condition rating', costF: 'Rehabilitation cost ({CUR})', tmjaF: 'Traffic (AADT, veh/day)',
    inspF: 'Last inspection date', finF: 'Intended funding', obsF: 'Note (defects observed, source)', famF: 'Family', typeF: 'Asset type', codeF: 'Code',
    posF: 'Position', pick: 'Place on the map', picked: (la, lo) => `${la.toFixed(5)}, ${lo.toFixed(5)}`, notPicked: 'not placed',
    suggest: (v) => `Indicative value: ${v}`, useIt: 'use', tmjaHint: (v) => `Nearest count point: ${v} veh/day`,
    save: 'Save', cancel: 'Cancel', prevH: 'Recalculation preview', ctxH: 'Context read automatically',
    effNow: 'Current efficiency', effAfter: 'After rehabilitation', verdict: 'Verdict', inaction: 'Cost of inaction', perYear: '/ yr', compl: 'Complement',
    flood: 'Flood hazard', sol: 'Soil', pop: 'Population within 600 m', equip: 'Facilities within 500 m', flows: 'Farm flows crossing the asset', none: 'none',
    errCost: 'Enter a positive cost.', errTmja: 'Enter a traffic of zero or more.', errInsp: 'The inspection date cannot be in the future.', errPos: 'Place the asset on the map.', errCode: 'This code already exists.',
    logH: 'Change log', logEmpty: 'No change recorded.', when: 'Date', who: 'Author', what: 'Change',
    no3d: 'The IFC model of an added asset is still to be produced.',
    delQ: (c) => `Delete the added asset ${c}?`,
    w: { note: 'Condition', cout: 'Cost', tmja: 'AADT', inspection: 'Inspection', financement: 'Funding', obs: 'Note' },
    addedTxt: (typ, c) => `Asset added (${typ}, ${c})`, delTxt: 'Added asset deleted', obsSet: 'filled in',
  },
};
const PREFIX = { 'Ouvrages d’art': 'OA', 'Routes revêtues': 'RN', 'Pistes rurales': 'PR' };

export function userStrip(store, lang, esc, rightsKeys) {
  const s = S[lang()];
  const me = store.me();
  const rights = rightsKeys.filter((r) => store.can(r));
  return `<div class="pl-user"><label class="bv-field"><span class="bv-l">${esc(s.you)}</span>
    <select data-user>${MEMBERS.map((m) => `<option value="${m.id}"${m.id === me.id ? ' selected' : ''}>${esc(m.name)} — ${esc(m[lang()])}</option>`).join('')}</select></label>
    <p class="pl-rights"><b>${esc(s.rights)} :</b> ${esc(rights.length ? rights.map((r) => s.rightsList[r] || r).join(' · ') : s.readOnly)}</p></div>
    <p class="pl-demo mono">${esc(s.demo)}${store.persistent ? '' : ` ${esc(s.noStore)}`}</p>`;
}

export function createAssetBoard(el, ctx) {
  const { lang, tv, fmt, money, esc, Z, ETAT_C, store } = ctx;
  const s = (k) => { const v = S[lang()][k]; return typeof v === 'string' ? v.replace('{CUR}', Z.cur) : v; };
  const nf = (x, d = 1) => new Intl.NumberFormat(lang() === 'en' ? 'en-GB' : 'fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  let form = null; // {mode:'edit'|'add', code, f:{...}}
  const TR = ctx.trace; // traceability journal (GIP set)
  const tf = { code: '', org: '', right: '' }; let vres = null, tmsg = '';
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

  const suggestCost = (type, note) => {
    const xs = ctx.assets().filter((a) => a.type === type && !a._added).map((a) => a.cout / (0.35 + 0.3 * a.note)).sort((x, y) => x - y);
    if (!xs.length) return null;
    return Math.round(xs[Math.floor(xs.length / 2)] * (0.35 + 0.3 * note) / 1e7) * 1e7;
  };
  const nextCode = (fam) => {
    const p = PREFIX[fam] || 'X';
    const n = Math.max(0, ...ctx.assets().filter((a) => a.code.startsWith(`${p}-`)).map((a) => Number(a.code.split('-')[1]) || 0)) + 1;
    return `${p}-${String(n).padStart(2, '0')}`;
  };

  function preview() {
    if (!form) return '';
    const f = form.f;
    let a;
    try {
      if (form.mode === 'add') {
        if (f.lat == null) return `<p class="bv-muted">${esc(s('errPos'))}</p>`;
        a = ctx.preview(null, null, { ...f, cout: Number(f.cout) || 1, tmja: Number(f.tmja) || 0 });
      } else a = ctx.preview(form.code, { ...f, cout: Number(f.cout) || 1, tmja: f.tmja === '' ? null : Number(f.tmja) });
    } catch { return ''; }
    const im = a.impact;
    const ctxRows = form.mode === 'add' ? `<h5 class="pl-h5">${esc(s('ctxH'))}</h5><table class="bv-kv">
      <tr><th>${esc(s('flood'))}</th><td class="mono">${nf(a.flood, 2)}</td></tr><tr><th>${esc(s('sol'))}</th><td>${esc(tv(a.sol))}</td></tr>
      <tr><th>${esc(s('pop'))}</th><td class="mono">${fmt(a.pop)}</td></tr><tr><th>${esc(s('equip'))}</th><td class="mono">${a.equip}</td></tr>
      <tr><th>${esc(s('flows'))}</th><td class="mono">${a._flows.length ? `${a._flows.length} · ${fmt(Math.round(a._through / 10) * 10)} t/${lang() === 'en' ? 'yr' : 'an'}` : esc(s('none'))}</td></tr></table>` : '';
    return `${ctxRows}<h5 class="pl-h5">${esc(s('prevH'))}</h5>${ctx.gip ? safetyAlertHtml({ ...a, note: Number(f.note) }, lang(), esc) : ''}<table class="bv-kv">
      <tr><th>${esc(s('effNow'))}</th><td class="mono">${nf(im.eff * 100)} %</td></tr>
      <tr><th>${esc(s('effAfter'))}</th><td class="mono">${nf(im.eff_rehab * 100)} %</td></tr>
      <tr><th>${esc(s('verdict'))}</th><td><span class="bv-badge" style="--c:${ctx.VERDICT_C[im.verdict]}">${esc(tv(im.verdict))}</span></td></tr>
      <tr><th>${esc(s('inaction'))}</th><td class="mono">${esc(money(a.inaction))} ${esc(s('perYear'))}</td></tr>
      ${im.complement ? `<tr><th>${esc(s('compl'))}</th><td>${esc(im.complement[lang()])} — ${esc(money(im.complement.cost))}</td></tr>` : ''}</table>`;
  }

  function formHtml() {
    if (!form) return '';
    const f = form.f, add = form.mode === 'add';
    const insp = !add && !store.can('editAsset') && store.can('inspect'); // road monitoring agency: condition, IRI, inspection date and note only
    const fams = Object.keys(ctx.FAM_C());
    const types = ctx.typesOf(f.famille);
    const sug = add ? suggestCost(f.type, Number(f.note)) : null;
    const fins = Object.keys(ctx.FIN_C());
    return `<section class="pl-form" aria-label="${esc(add ? s('addH') : s('editH')(form.code))}">
      <h4 class="bv-h">${esc(add ? s('addH') : s('editH')(form.code))}</h4>
      <div class="pl-form-grid"><div class="pl-fields">
      ${add ? `<label class="sd-f"><span class="bv-l">${esc(s('famF'))}</span><select data-f="famille">${fams.map((x) => `<option value="${esc(x)}"${x === f.famille ? ' selected' : ''}>${esc(tv(x))}</option>`).join('')}</select></label>
        <label class="sd-f"><span class="bv-l">${esc(s('typeF'))}</span><select data-f="type">${types.map((x) => `<option value="${esc(x)}"${x === f.type ? ' selected' : ''}>${esc(tv(x))}</option>`).join('')}</select></label>
        <label class="sd-f"><span class="bv-l">${esc(s('codeF'))}</span><input type="text" data-f="code" value="${esc(f.code)}" maxlength="12"></label>
        <div class="sd-f"><span class="bv-l">${esc(s('posF'))}</span><div class="pl-pos"><span class="mono">${f.lat == null ? esc(s('notPicked')) : esc(s('picked')(f.lat, f.lon))}</span>
          <button type="button" class="bv-btn" data-act="pick">${esc(s('pick'))}</button></div></div>` : ''}
      <label class="sd-f"><span class="bv-l">${esc(s('note'))}</span><select data-f="note">${[1, 2, 3, 4].map((n) => `<option value="${n}"${Number(f.note) === n ? ' selected' : ''}>${n} — ${esc(tv(['', 'Bon', 'Moyen', 'Dégradé', 'Critique'][n]))}</option>`).join('')}</select>${ctx.gip ? `<small class="pl-hint">${esc(lang() === 'en' ? '4 Critical only if the defect implies an imminent safety risk (including a track whose cut isolates villages); otherwise 3 Poor at most.' : '4 Critique uniquement si le désordre implique un risque sécuritaire imminent (y compris une piste dont la coupure isole des villages) ; sinon 3 Dégradé au plus.')}</small>` : ''}</label>
      ${ctx.gip && inHdm(add ? { famille: f.famille } : ctx.assets().find((x) => x.code === form.code) || {}) ? `<label class="sd-f"><span class="bv-l">${esc(s('iriF'))}</span><input type="number" min="0.5" max="30" step="0.1" data-f="iri" value="${esc(f.iri ?? '')}" placeholder="${esc(String(defaultIri({ famille: f.famille || (ctx.assets().find((x) => x.code === form.code) || {}).famille, note: Number(f.note), code: form.code || f.code || '' }) ?? ''))}">
        <small class="pl-hint">${esc(s('iriHint')(String(defaultIri({ famille: f.famille || (ctx.assets().find((x) => x.code === form.code) || {}).famille, note: Number(f.note), code: form.code || f.code || '' }) ?? '—')))}</small></label>` : ''}
      <label class="sd-f"><span class="bv-l">${esc(s('costF'))}</span><input type="number" min="0" step="10000000" data-f="cout" value="${esc(f.cout)}"${insp ? ' disabled' : ''}>
        ${sug ? `<small class="pl-hint">${esc(s('suggest')(fmt(sug)))} <button type="button" class="sg-link" data-act="usecost" data-v="${sug}">${esc(s('useIt'))}</button></small>` : ''}</label>
      <label class="sd-f"><span class="bv-l">${esc(s('tmjaF'))}</span><input type="number" min="0" step="10" data-f="tmja" value="${esc(f.tmja ?? '')}"${insp ? ' disabled' : ''}>
        ${add && f.tmjaHint != null ? `<small class="pl-hint">${esc(s('tmjaHint')(fmt(f.tmjaHint)))} <button type="button" class="sg-link" data-act="usetmja" data-v="${f.tmjaHint}">${esc(s('useIt'))}</button></small>` : ''}</label>
      <label class="sd-f"><span class="bv-l">${esc(s('inspF'))}</span><input type="month" data-f="inspection" value="${esc(f.inspection || '')}" max="${today()}"></label>
      <label class="sd-f"><span class="bv-l">${esc(s('finF'))}</span><select data-f="financement"${insp ? ' disabled' : ''}>${fins.map((x) => `<option value="${esc(x)}"${x === f.financement ? ' selected' : ''}>${esc(tv(x))}</option>`).join('')}</select></label>
      <label class="sd-f"><span class="bv-l">${esc(s('obsF'))}</span><textarea rows="2" data-f="obs" maxlength="400">${esc(f.obs || '')}</textarea></label>
      <p class="pl-err" data-err role="alert"></p>
      <div class="sd-actions"><button type="button" class="sg-link" data-act="cancel">${esc(s('cancel'))}</button><button type="button" class="btn btn-primary" data-act="save">${esc(s('save'))}</button></div>
      </div><div class="pl-prev" data-prev>${preview()}</div></div></section>`;
  }

  function render() {
    const A = ctx.assets();
    const log = store.state.log.filter((l) => l.kind === 'asset');
    const canEdit = store.can('editAsset') || store.can('inspect'), canAdd = store.can('addAsset'), canData = store.can('manageData');
    el.innerHTML = `${userStrip(store, lang, esc, ['editAsset', 'addAsset', 'manageData'])}
      <div class="pl-bar">${canAdd ? `<button type="button" class="btn btn-primary" data-act="add">${esc(s('add'))}</button>` : ''}
        <button type="button" class="bv-btn" data-act="export">${esc(s('exp'))}</button>
        ${ctx.openReports ? `<button type="button" class="bv-btn" data-act="reports">${esc(lang() === 'en' ? 'Asset reports' : 'Rapports du patrimoine')}</button>` : ''}
        ${canData ? `<label class="bv-btn pl-file">${esc(s('imp'))}<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        <button type="button" class="sg-link" data-act="reset">${esc(s('reset'))}</button>` : ''}</div>
      ${kpis([{ v: String(A.length), l: s('kAssets') }, { v: String(A.filter((a) => a._mod).length), l: s('kMod'), tone: 'warn' }, { v: String(A.filter((a) => a._added).length), l: s('kAdd'), tone: 'ok' }, { v: log.length ? log[log.length - 1].when : s('never'), l: s('kLast') }])}
      ${formHtml()}
      <h4 class="bv-h sd-h">${esc(s('regH'))}</h4>
      <div class="bv-table-wrap sd-wrap"><table class="bv-table pf-table"><thead><tr><th>${esc(s('code'))}</th><th>${esc(s('asset'))}</th><th>${esc(s('fam'))}</th><th>${esc(s('cond'))}</th>${ctx.gip ? '<th class="num">IRI</th>' : ''}
        <th class="num">${esc(s('cost'))}</th><th class="num">${esc(s('tmja'))}</th><th>${esc(s('insp'))}</th><th>${esc(s('status'))}</th><th>${esc(s('act'))}</th></tr></thead><tbody>
        ${A.map((a) => `<tr${form && form.code === a.code ? ' class="pl-cur"' : ''}><td><button type="button" class="sg-link mono" data-go="${esc(a.code)}" title="${esc(s('see'))}">${esc(a.code)}</button></td><td>${esc(tv(a.type))}</td><td>${esc(tv(a.famille))}</td>
          <td><span class="bv-badge" style="--c:${ETAT_C[a.etat]}">${esc(tv(a.etat))}</span>${ctx.gip && safetyAlert(a, lang()) ? ` <span class="sf-ico" title="${esc(safetyAlert(a, lang()))}" aria-label="${esc(safetyAlert(a, lang()))}">⚠</span>` : ''}</td>${ctx.gip ? `<td class="num mono">${iriOf(a) == null ? '—' : iriOf(a).toLocaleString(lang() === 'en' ? 'en-GB' : 'fr-FR')}</td>` : ''}<td class="num mono">${fmt(a.cout)}</td><td class="num mono">${a.tmja == null ? '—' : fmt(a.tmja)}</td><td class="mono">${esc(a.inspection || '—')}</td>
          <td>${a._added ? `<span class="pl-tag pl-add">${esc(s('sAdd'))}</span>` : a._mod ? `<span class="pl-tag pl-mod">${esc(s('sMod'))}</span>` : `<span class="bv-muted">${esc(s('sOrig'))}</span>`}</td>
          <td>${canEdit ? `<button type="button" class="sg-link" data-edit="${esc(a.code)}">${esc(s('edit'))}</button>` : ''}${TR ? `${canEdit ? ' · ' : ''}<button type="button" class="sg-link" data-trace="${esc(a.code)}">${esc(lang() === 'en' ? 'Changes' : 'Traçabilité')}</button>` : ''}${a._added && canAdd ? ` · <button type="button" class="sg-link" data-del="${esc(a.code)}">${esc(s('del'))}</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div>
      ${TR ? traceHtml() : `<h4 class="bv-h sd-h">${esc(s('logH'))}</h4>
      ${log.length ? `<div class="bv-table-wrap sd-wrap"><table class="bv-table pf-table"><thead><tr><th>${esc(s('when'))}</th><th>${esc(s('who'))}</th><th>${esc(s('code'))}</th><th>${esc(s('what'))}</th></tr></thead><tbody>
        ${log.slice().reverse().slice(0, 40).map((l) => `<tr><td class="mono">${esc(l.when)}</td><td>${esc(l.who)}</td><td class="mono">${esc(l.code)}</td><td class="pf-wrap">${esc(l.what)}</td></tr>`).join('')}</tbody></table></div>`
        : `<p class="bv-muted">${esc(s('logEmpty'))}</p>`}`}`;
  }

  /* --- traceability: who changed which asset data, with which ISO 19650 role and which right */
  const nm = (o) => (o ? o[lang()] || o.fr : '');
  const ETATS = ['', 'Bon', 'Moyen', 'Dégradé', 'Critique'];
  const fv = (f, v) => (v == null || v === '' ? '—' : f === 'note' || f === 'el' ? `${v} — ${tv(ETATS[v] || '')}` : f === 'cout' ? money(Number(v)) : f === 'tmja' ? fmt(Number(v)) : String(v));
  const orgName = (o) => o;
  function traceRows() {
    return TR.all().filter((e) => (!tf.code || e.code === tf.code) && (!tf.org || e.org === tf.org) && (!tf.right || e.right === tf.right));
  }
  const isoBadge = (role) => { const i = ISO[role]; return i ? `<span class="tr-iso" style="--c:${ISO_C[i.k]}">${esc(nm(i.t))}</span>` : '—'; };
  function traceHtml() {
    const E = lang() === 'en', T = TR.all(), rows = traceRows(), me = store.me();
    const codes = [...new Set(T.map((e) => e.code).filter((c) => c !== '*'))].sort();
    const orgs = [...new Set(T.map((e) => e.org).filter(Boolean))].sort();
    const v = vres;
    const tamp = TR.tampered();
    return `<section class="tr" id="tr-journal" aria-label="${esc(E ? 'Asset data traceability' : 'Traçabilité des données d’ouvrage')}">
      <h4 class="bv-h sd-h">${esc(E ? 'Asset data traceability' : 'Traçabilité des données d’ouvrage')}</h4>
      <p class="sd-intro">${esc(E ? 'Every change to an asset record is recorded: who, for which organisation, under which ISO 19650 role, with which right, and the value before and after. The journal is append-only and each entry is sealed with a SHA-256 fingerprint chained to the previous one: an entry altered afterwards, even directly in the database, breaks the chain and is detected.'
        : 'Chaque modification d’une fiche d’ouvrage est enregistrée : qui, pour quel organisme, avec quel rôle ISO 19650, avec quel droit, et la valeur avant et après. Le journal est en ajout seul et chaque entrée est scellée par une empreinte SHA-256 chaînée à la précédente : une entrée altérée après coup, même directement dans la base, rompt la chaîne et est détectée.')}</p>
      <div class="tr-bar">
        <label>${esc(E ? 'Asset' : 'Ouvrage')}<select data-tf="code"><option value="">${esc(E ? 'All' : 'Tous')}</option>${codes.map((c) => `<option${c === tf.code ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label>${esc(E ? 'Organisation' : 'Organisme')}<select data-tf="org"><option value="">${esc(E ? 'All' : 'Tous')}</option>${orgs.map((c) => `<option${c === tf.org ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label>${esc(E ? 'Right used' : 'Droit utilisé')}<select data-tf="right"><option value="">${esc(E ? 'All' : 'Tous')}</option>${Object.keys(RIGHT_T).map((k) => `<option value="${k}"${k === tf.right ? ' selected' : ''}>${esc(nm(RIGHT_T[k].t))}</option>`).join('')}</select></label>
        <button type="button" class="bv-btn" data-act="tverify">${esc(E ? 'Verify integrity' : 'Vérifier l’intégrité')}</button>
        <button type="button" class="bv-btn" data-act="texport">${esc(E ? 'Export (Excel)' : 'Exporter (Excel)')}</button>
        ${me.role === 'admin' ? (tamp ? `<button type="button" class="sg-link" data-act="trepair">${esc(E ? 'Restore the original value' : 'Restaurer la valeur d’origine')}</button>`
          : `<button type="button" class="sg-link" data-act="ttamper">${esc(E ? 'Simulate an alteration (demonstration)' : 'Simuler une altération (démonstration)')}</button>`) : ''}
      </div>
      ${v ? `<p class="tr-ver ${v.ok ? 'is-ok' : 'is-bad'}" role="status">${v.ok
        ? `✔ ${esc(E ? `Journal intact: ${v.n} entries, chain verified.` : `Journal intègre : ${v.n} entrées, chaîne vérifiée.`)} <span class="mono">${esc(E ? 'Head' : 'Tête')} ${esc(v.head.slice(0, 16))}…</span>`
        : `⚠ ${esc(E ? `Alteration detected at entry no. ${v.bad}: its content no longer matches its fingerprint. The entries that follow can no longer be trusted until the reference copy is restored.` : `Altération détectée à l’entrée n° ${v.bad} : son contenu ne correspond plus à son empreinte. Les entrées suivantes ne sont plus garanties tant que la copie de référence n’est pas restaurée.`)}`}</p>` : ''}
      ${tmsg ? `<p class="pf-msg" role="status">${esc(tmsg)}</p>` : ''}
      <p class="bv-muted tr-count">${esc(E ? `${rows.length} change(s) out of ${T.length}` : `${rows.length} modification(s) sur ${T.length}`)}</p>
      <div class="bv-table-wrap sd-wrap"><table class="bv-table pf-table tr-t"><thead><tr><th>N°</th><th>${esc(E ? 'Date' : 'Date')}</th><th>${esc(E ? 'Who, ISO 19650 role and right used' : 'Qui, rôle ISO 19650 et droit utilisé')}</th><th>${esc(E ? 'Asset' : 'Ouvrage')}</th><th>${esc(E ? 'Before → after' : 'Avant → après')}</th><th>${esc(E ? 'Source' : 'Source')}</th><th>${esc(E ? 'Fingerprint' : 'Empreinte')}</th></tr></thead><tbody>
        ${rows.slice().reverse().slice(0, 80).map((e) => `<tr${v && !v.ok && e.n >= v.bad ? ' class="tr-bad"' : ''}><td class="mono">${e.n}</td><td class="mono">${esc(e.when)}</td><td class="tr-who"><b>${esc(e.who)}</b> <small>${esc(orgName(e.org))}</small><br>${isoBadge(e.role)}<br><small>${esc(E ? 'Right' : 'Droit')} : ${esc(nm((RIGHT_T[e.right] || {}).t) || e.right || '—')}</small></td><td class="mono">${e.code === '*' ? esc(E ? 'Register' : 'Registre') : `<button type="button" class="sg-link mono" data-go="${esc(e.code)}">${esc(e.code)}</button>`}</td>
          <td class="pf-wrap">${e.changes.length ? `<ul class="tr-ch">${e.changes.map((c) => `<li><b>${esc(c.f === 'el' ? `${nm(FIELD_T.el)} ${c.k} — ${nm(FIELD_T.note).toLowerCase()}` : nm(FIELD_T[c.f]) || c.f)}</b> : ${esc(fv(c.f, c.b))} → ${esc(fv(c.f, c.a))}</li>`).join('')}</ul>` : ''}${e.why ? `<small>${esc(e.why)}</small>` : ''}</td>
          <td>${esc(nm(SRC_T[e.src]) || e.src)}</td><td class="mono" title="${esc(e.h)}">${esc(e.h.slice(0, 10))}…</td></tr>`).join('')}
      </tbody></table></div>
      <details class="tr-rights"><summary>${esc(E ? 'Who may change what' : 'Qui peut modifier quoi')}</summary>
        <div class="bv-table-wrap"><table class="bv-table pf-table"><thead><tr><th>${esc(E ? 'Right' : 'Droit')}</th><th>${esc(E ? 'Held by' : 'Détenu par')}</th><th>${esc(E ? 'ISO 19650 role' : 'Rôle ISO 19650')}</th><th>${esc(E ? 'Fields it may change' : 'Champs modifiables')}</th></tr></thead><tbody>
        ${Object.entries(RIGHT_T).map(([k, r]) => `<tr${RIGHT_WHO[k].roles.includes(me.role) ? ' class="pl-cur"' : ''}><td><b>${esc(nm(r.t))}</b></td><td>${esc(nm(RIGHT_WHO[k]))}</td><td>${RIGHT_WHO[k].roles.map(isoBadge).join(' ')}</td><td>${esc(r.f.map((f) => nm(FIELD_T[f])).join(', '))}</td></tr>`).join('')}
        </tbody></table></div>
        <p class="bv-muted">${esc(E ? 'The State bodies outside the delivery chain (DGIP, ACGP, BTAP, CCIP) read the journal but do not change asset data. The platform administrator manages accounts and imports, never the content.' : 'Les organes de l’État hors chaîne de production (DGIP, ACGP, BTAP, CCIP) consultent le journal mais ne modifient pas les données d’ouvrage. L’administrateur de la plateforme gère les comptes et les imports, jamais le contenu.')}</p></details>
    </section>`;
  }
  async function exportTrace() {
    const E = lang() === 'en', me = store.me(), v = TR.verify();
    const ExcelJS = (await import('exceljs/dist/exceljs.min.js')).default;
    const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet(E ? 'Traceability' : 'Traçabilité');
    ws.headerFooter.oddHeader = '&C&"Arial,Bold"&KCE1126CONFIDENTIEL'; ws.headerFooter.oddFooter = '&LONDRG — gestion du patrimoine&R&P / &N';
    ws.columns = ['N°', E ? 'Date' : 'Date', E ? 'Who' : 'Qui', E ? 'Organisation' : 'Organisme', E ? 'ISO 19650 role' : 'Rôle ISO 19650', E ? 'Right used' : 'Droit utilisé', E ? 'Asset' : 'Ouvrage',
      E ? 'Field' : 'Champ', E ? 'Before' : 'Avant', E ? 'After' : 'Après', E ? 'Reason' : 'Motif', 'Source', E ? 'Previous fingerprint' : 'Empreinte précédente', E ? 'Fingerprint (SHA-256)' : 'Empreinte (SHA-256)']
      .map((h, i) => ({ header: h, width: [6, 17, 26, 12, 40, 36, 9, 22, 18, 18, 40, 24, 20, 20][i] }));
    for (const e of traceRows()) {
      const ch = e.changes.length ? e.changes : [{ f: '', b: '', a: '' }];
      for (const c of ch) ws.addRow([e.n, e.when, e.who, e.org, nm((ISO[e.role] || {}).t), nm((RIGHT_T[e.right] || {}).t), e.code, c.f ? (c.f === 'el' ? `${nm(FIELD_T.el)} ${c.k}` : nm(FIELD_T[c.f])) : '', c.f ? fv(c.f, c.b) : '', c.f ? fv(c.f, c.a) : '', e.why, nm(SRC_T[e.src]), e.prev, e.h]);
    }
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }; ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D2B5C' } };
    ws.views = [{ state: 'frozen', ySplit: 1 }]; ws.autoFilter = { from: 'A1', to: 'N1' };
    const ri = wb.addWorksheet(E ? 'Read me' : 'Lisez-moi');
    ri.addRow(['CONFIDENTIEL']).font = { bold: true, color: { argb: 'FFCE1126' } };
    ri.addRow([E ? 'ONDRG demonstrator — asset data traceability journal (fictitious data)' : 'Démonstrateur ONDRG — journal de traçabilité des données d’ouvrage (données fictives)']).font = { bold: true };
    ri.addRow([`${E ? 'Exported by' : 'Exporté par'} ${me.name} (${me.org}) — ${store.stamp()}`]);
    ri.addRow([v.ok ? (E ? `Integrity verified at export: ${v.n} entries, chain head ${v.head}.` : `Intégrité vérifiée à l’export : ${v.n} entrées, tête de chaîne ${v.head}.`) : (E ? `WARNING: alteration detected at entry no. ${v.bad}.` : `ATTENTION : altération détectée à l’entrée n° ${v.bad}.`)]);
    ri.addRow([E ? 'Each fingerprint is the SHA-256 of the entry and of the previous fingerprint: recomputing the chain proves that no entry was changed or removed.' : 'Chaque empreinte est le SHA-256 de l’entrée et de l’empreinte précédente : recalculer la chaîne prouve qu’aucune entrée n’a été modifiée ni supprimée.']);
    ri.getColumn(1).width = 120;
    const blob = new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a'); const u = URL.createObjectURL(blob); a.href = u; a.download = `ONDRG_tracabilite_ouvrages_${store.stamp().slice(0, 10)}.xlsx`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  function showTrace(code) { tf.code = code || ''; tf.org = ''; tf.right = ''; render(); document.getElementById('tr-journal')?.scrollIntoView({ block: 'start' }); }

  const refreshPreview = () => { const p = el.querySelector('[data-prev]'); if (p) p.innerHTML = preview(); };
  function startEdit(code) {
    const a = ctx.assets().find((x) => x.code === code);
    form = { mode: 'edit', code, f: { note: a.note, cout: a.cout, tmja: a.tmja ?? '', inspection: a.inspection || '', financement: a.financement, obs: a.obs || '', iri: a.iri ?? '' } };
    render(); el.querySelector('.pl-form')?.scrollIntoView({ block: 'nearest' });
  }
  function startAdd() {
    const fam = Object.keys(ctx.FAM_C())[0];
    const type = ctx.typesOf(fam)[0];
    form = { mode: 'add', code: null, f: { famille: fam, type, code: nextCode(fam), lat: null, lon: null, note: 3, cout: '', tmja: '', inspection: today(), financement: Object.keys(ctx.FIN_C())[0], obs: '', iri: '' } };
    render(); el.querySelector('.pl-form')?.scrollIntoView({ block: 'nearest' });
  }
  function describe(a, f) {
    const w = s('w'); const parts = [];
    if (Number(f.note) !== a.note) parts.push(`${w.note} : ${tv(a.etat)} → ${tv(['', 'Bon', 'Moyen', 'Dégradé', 'Critique'][f.note])}`);
    if (Number(f.cout) !== a.cout) parts.push(`${w.cout} : ${money(a.cout)} → ${money(Number(f.cout))}`);
    const t0 = a.tmja ?? null, t1 = f.tmja === '' ? null : Number(f.tmja);
    if (t0 !== t1) parts.push(`${w.tmja} : ${t0 == null ? '—' : fmt(t0)} → ${t1 == null ? '—' : fmt(t1)}`);
    if ((a.inspection || '') !== f.inspection) parts.push(`${w.inspection} : ${a.inspection || '—'} → ${f.inspection}`);
    if (a.financement !== f.financement) parts.push(`${w.financement} : ${tv(a.financement)} → ${tv(f.financement)}`);
    if ((a.obs || '') !== f.obs) parts.push(`${w.obs} ${s('obsSet')} : « ${f.obs.slice(0, 120)} »`);
    if (ctx.gip && inHdm(a) && String(a.iri ?? '') !== String(f.iri ?? '')) parts.push(`${s('iriW')} : ${a.iri ?? '—'} → ${f.iri === '' ? '—' : f.iri}`);
    return parts.join(' ; ');
  }
  function save() {
    const f = form.f, err = el.querySelector('[data-err]');
    const cout = Number(f.cout), tmja = f.tmja === '' ? null : Number(f.tmja);
    if (!(cout > 0)) { err.textContent = s('errCost'); return; }
    if (tmja != null && !(tmja >= 0)) { err.textContent = s('errTmja'); return; }
    if (f.inspection && f.inspection > today()) { err.textContent = s('errInsp'); return; }
    const iri = f.iri === '' || f.iri == null ? null : Number(f.iri);
    if (iri != null && !(iri >= 0.5 && iri <= 30)) { err.textContent = s('errIri'); return; }
    if (form.mode === 'add') {
      if (f.lat == null) { err.textContent = s('errPos'); return; }
      const code = f.code.trim().toUpperCase();
      if (!code || ctx.assets().some((a) => a.code === code)) { err.textContent = s('errCode'); return; }
      ctx.addAsset({ code, famille: f.famille, type: f.type, lat: f.lat, lon: f.lon, note: Number(f.note), cout, tmja: tmja ?? 0, inspection: f.inspection, financement: f.financement, obs: f.obs, annee: '—', ...(ctx.gip && iri != null ? { iri } : {}) },
        s('addedTxt')(tv(f.type), money(cout)));
    } else {
      const a = ctx.assets().find((x) => x.code === form.code);
      const fields = { note: Number(f.note), cout, tmja, inspection: f.inspection, financement: f.financement, obs: f.obs, ...(ctx.gip ? { iri } : {}) };
      const what = describe(a, { ...f, tmja: f.tmja });
      if (what) ctx.saveEdit(form.code, fields, what);
    }
    form = null; render();
  }

  el.addEventListener('input', (e) => {
    const k = e.target.dataset.f;
    if (!k || !form) return;
    form.f[k] = e.target.value;
    if (k === 'famille') { form.f.type = ctx.typesOf(form.f.famille)[0]; form.f.code = nextCode(form.f.famille); render(); return; }
    if (k === 'type' || k === 'note') { if (form.mode === 'add') { render(); return; } }
    refreshPreview();
  });
  el.addEventListener('change', (e) => {
    if (e.target.matches('[data-user]')) { store.setUser(e.target.value); return; }
    if (e.target.dataset.tf) { tf[e.target.dataset.tf] = e.target.value; render(); return; }
    if (e.target.dataset.act === 'import' && e.target.files[0]) {
      const fr = new FileReader();
      fr.onload = () => { try { store.importJSON(fr.result); } catch { alert(s('impErr')); } };
      fr.readAsText(e.target.files[0]);
    }
  });
  el.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'); if (go) { ctx.focus(go.dataset.go); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) { startEdit(ed.dataset.edit); return; }
    const trb = e.target.closest('[data-trace]'); if (trb) { showTrace(trb.dataset.trace); return; }
    const dl = e.target.closest('[data-del]');
    if (dl) { if (confirm(s('delQ')(dl.dataset.del))) ctx.removeAdded(dl.dataset.del, s('delTxt')); return; }
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
    const act = b.dataset.act;
    if (act === 'add') startAdd();
    else if (act === 'cancel') { form = null; render(); }
    else if (act === 'save') save();
    else if (act === 'tverify') { vres = TR.verify(); tmsg = ''; render(); }
    else if (act === 'texport') exportTrace();
    else if (act === 'ttamper') { const n = TR.tamper(); vres = null; tmsg = lang() === 'en' ? `Entry no. ${n} altered without re-sealing (as an intruder with database access would). Now run the verification.` : `Entrée n° ${n} altérée sans nouveau scellement (comme le ferait un intrus ayant accès à la base). Lancez maintenant la vérification.`; render(); }
    else if (act === 'trepair') { TR.repair(); vres = TR.verify(); tmsg = ''; render(); }
    else if (act === 'usecost') { form.f.cout = b.dataset.v; render(); }
    else if (act === 'usetmja') { form.f.tmja = b.dataset.v; render(); }
    else if (act === 'pick') {
      ctx.pickOnMap((ll) => {
        form.f.lat = Math.round(ll.lat * 1e5) / 1e5; form.f.lon = Math.round(ll.lng * 1e5) / 1e5;
        const cx = ctx.contextAt({ lat: form.f.lat, lon: form.f.lon });
        form.f.tmjaHint = cx.tmjaHint;
        if (form.f.tmja === '' && cx.tmjaHint != null) form.f.tmja = String(cx.tmjaHint);
        render();
      });
    } else if (act === 'export') {
      const blob = new Blob([store.exportJSON()], { type: 'application/json' });
      const u = URL.createObjectURL(blob); const aEl = document.createElement('a');
      aEl.href = u; aEl.download = ctx.gip ? 'ondrg-donnees.json' : `gin2co-${Z.cur === 'GNF' ? 'guinee' : 'benin'}-donnees.json`; aEl.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    } else if (act === 'reports') { ctx.openReports({ id: 'etat' });
    } else if (act === 'reset') { if (confirm(s('resetQ'))) store.reset(); }
  });
  return { render, startAdd, startEdit, showTrace, noModel: () => s('no3d') };
}
