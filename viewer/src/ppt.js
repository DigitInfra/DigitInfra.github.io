// GIN²CO — three-year pre-investment programme (PPT), held by BTAP (GIP set, demonstration).
// Ideas are proposed by a sector ministry or BTAP, from an asset record or directly; BTAP flags duplicates and retains an idea,
// which becomes a project at the Identification step under the same code. Codes <MIN>-<YY>-<NNN> are never reused.
import { L, STEPS, PHASES, pcode } from './projects.js';
import { kpis } from './charts.js';

const NEUF_T = { 'Pont à poutres en béton armé': 'Ouvrages d’art', 'Dalot double cellule': 'Ouvrages d’art', 'Radier submersible': 'Ouvrages d’art', 'Piste en latérite': 'Pistes rurales' };
const S = {
  fr: {
    intro: 'Le programme de préinvestissement triennal (PPT) rassemble les idées de projets en maturation. Il est tenu par le BTAP : il signale les doublons et retient les idées, qui deviennent des projets à l’étape d’identification sous le même code.',
    cols: ['Code', 'Intitulé', 'Ministère', 'Année cible', 'Maturation', 'Coût estimé', 'Recoupements', 'Action'],
    idea: 'Idée', dup: (c) => `Doublon${c ? ` de ${c}` : ''}`, keep: 'Retenir', markDup: 'Doublon', restore: 'Rétablir', open: 'Ouvrir', none: 'Aucune idée ni projet en maturation.',
    newI: '+ Proposer une idée de projet', title: 'Intitulé', min: 'Ministère', year: 'Année cible', assets: 'Ouvrages concernés (Ctrl ou Cmd pour en choisir plusieurs)', neuf: 'Ouvrage neuf (projeté)', type: 'Type d’ouvrage', place: 'Placer sur la carte', placed: (a, b) => `Position : ${a}, ${b}`, notPlaced: 'Position non définie',
    align: 'Alignement stratégique', cost: 'Coût estimé (Md GNF, ouvrage neuf)', costAuto: 'Coût : somme des coûts du registre', save: 'Proposer', cancel: 'Annuler',
    errI: 'Donnez un intitulé et choisissez au moins un ouvrage, ou placez un ouvrage neuf sur la carte.', fromAsset: (c) => `Idée proposée depuis la fiche de l’ouvrage ${c}.`,
    logKeep: (c) => `Idée ${c} retenue par le BTAP : projet créé à l’étape d’identification`, logIdea: (c) => `Idée ${c} inscrite au PPT`,
    kIdeas: 'Idées au PPT', kDup: 'Doublons signalés', kMat: 'Projets en maturation', kCost: 'Coût des idées et projets en maturation', hyp: '[HYPOTHÈSE]',
  },
  en: {
    intro: 'The three-year pre-investment programme (PPT) gathers project ideas under preparation. BTAP keeps it: it flags duplicates and retains ideas, which become projects at the identification step under the same code.',
    cols: ['Code', 'Title', 'Ministry', 'Target year', 'Maturity', 'Estimated cost', 'Overlaps', 'Action'],
    idea: 'Idea', dup: (c) => `Duplicate${c ? ` of ${c}` : ''}`, keep: 'Retain', markDup: 'Duplicate', restore: 'Restore', open: 'Open', none: 'No idea or project under preparation.',
    newI: '+ Propose a project idea', title: 'Title', min: 'Ministry', year: 'Target year', assets: 'Assets concerned (Ctrl or Cmd to select several)', neuf: 'New (planned) asset', type: 'Asset type', place: 'Place on the map', placed: (a, b) => `Position: ${a}, ${b}`, notPlaced: 'Position not set',
    align: 'Strategic alignment', cost: 'Estimated cost (bn GNF, new asset)', costAuto: 'Cost: sum of register costs', save: 'Propose', cancel: 'Cancel',
    errI: 'Give a title and select at least one asset, or place a new asset on the map.', fromAsset: (c) => `Idea proposed from the record of asset ${c}.`,
    logKeep: (c) => `Idea ${c} retained by BTAP: project created at the identification step`, logIdea: (c) => `Idea ${c} entered in the PPT`,
    kIdeas: 'Ideas in the PPT', kDup: 'Duplicates flagged', kMat: 'Projects under preparation', kCost: 'Cost of ideas and projects under preparation', hyp: '[ASSUMPTION]',
  },
};

export function createPPT(ctx, api) {
  const { lang, esc, store, money, tv } = ctx;
  const s = (k) => S[lang()][k];
  const nm = (o) => (o ? o[lang()] : '');
  let form = null; // { codes, neuf, from, name, moa, annee, align, cout }
  const ideas = () => {
    const st = store.state;
    if (!st.ideas) {
      const c = (codes) => codes.reduce((x, k) => x + ((api.assetOf(k) || {}).cout || 0), 0);
      st.ideas = [
        { code: 'MAG-26-002', name: L('Désenclavement des bassins de production', 'Opening up production basins'), moa: 'agri', annee: 2028, codes: ['PR-01', 'PR-05'], cout: c(['PR-01', 'PR-05']), align: 'desenc', status: 'idee', by: 'Mamadou Sylla', when: '2026-10-20', note: 'Recoupe la desserte de l’axe RN-05 / RN-07 (MTP-26-002) ; désaccord MAG / MTP soumis au CCIP.' },
        { code: 'MAG-26-003', name: L('Réhabilitation de la piste PR-01', 'Rehabilitation of track PR-01'), moa: 'agri', annee: 2027, codes: ['PR-01'], cout: c(['PR-01']), align: 'desenc', status: 'idee', by: 'Mamadou Sylla', when: '2026-11-12', note: '' },
        { code: 'MTP-26-004', name: L('Reconstruction du dalot OA-06', 'Reconstruction of box culvert OA-06'), moa: 'tp', annee: 2027, codes: ['OA-06'], cout: c(['OA-06']), align: 'autre', status: 'idee', by: 'Ibrahima Sow', when: '2026-11-20', note: '' },
      ];
    }
    return st.ideas;
  };
  const allCodes = () => [...api.projects().map((p) => p.code), ...ideas().map((i) => i.code)].filter(Boolean);
  function nextCode(moa) {
    const st = store.state, pre = `${api.MIN[moa]}-${new Date().getFullYear() % 100}`;
    st.codeSeq = st.codeSeq || {};
    const used = allCodes().filter((c) => c.startsWith(`${pre}-`)).map((c) => Number(c.slice(-3)));
    const n = Math.max(st.codeSeq[pre] || 0, ...used, 0) + 1;
    st.codeSeq[pre] = n;
    return `${pre}-${String(n).padStart(3, '0')}`;
  }
  const overlaps = (codes, self) => [...api.projects().filter((p) => !api.closed(p) && p.code !== self && p.codes.some((c) => codes.includes(c))).map((p) => p.code),
    ...ideas().filter((i) => i.status !== 'retenue' && i.code !== self && i.codes.some((c) => codes.includes(c))).map((i) => i.code)];
  const minLabel = (moa) => api.MIN[moa] || moa;

  function rows() {
    const I = ideas().filter((i) => i.status !== 'retenue');
    const P = api.vis().filter((p) => !api.closed(p) && !api.inPIP(p) && STEPS[p.step].ph <= 2);
    const canKeep = store.can('keepPPT');
    const ri = I.map((i) => {
      const ov = overlaps(i.codes, i.code);
      const action = canKeep ? (i.status === 'doublon' ? `<button type="button" class="sg-link" data-prest="${esc(i.code)}">${esc(s('restore'))}</button>`
        : `<button type="button" class="bv-btn" data-pkeep="${esc(i.code)}">${esc(s('keep'))}</button> <button type="button" class="sg-link" data-pdup="${esc(i.code)}">${esc(s('markDup'))}</button>`) : '—';
      return `<tr${i.status === 'doublon' ? ' class="gp-dim"' : ''}><td class="mono"><b>${esc(i.code)}</b></td><td class="pf-wrap">${esc(nm(i.name))}${i.note ? `<br><small class="bv-muted">${esc(i.note)}</small>` : ''}</td><td>${esc(minLabel(i.moa))}</td><td class="mono">${i.annee}</td>
        <td>${i.status === 'doublon' ? `<span class="bv-badge" style="--c:#8A9BB0">${esc(s('dup')(i.dupOf))}</span>` : `<span class="bv-badge" style="--c:#9C5BB5">${esc(s('idea'))}</span>`}</td>
        <td class="mono num">${esc(money(i.cout))}${i.neuf ? ` <small>${esc(s('hyp'))}</small>` : ''}</td><td class="mono">${ov.length ? `<span class="pj-warn">${esc(ov.join(', '))}</span>` : '—'}</td><td>${action}</td></tr>`;
    });
    const rp = P.map((p) => `<tr><td class="mono"><b title="${esc(nm(p.name))}">${esc(pcode(p))}</b></td><td class="pf-wrap">${esc(nm(p.name))}</td><td>${esc(minLabel(p.moa))}</td><td class="mono">${p.anneeCible || '—'}</td>
      <td><span class="bv-badge" style="--c:#3B5FC0">${esc(nm(PHASES[STEPS[p.step].ph]))} — ${esc(nm(STEPS[p.step].n))}</span></td><td class="mono num">${esc(money(api.amountOf(p)))}</td><td class="mono">${(() => { const ov = overlaps(p.codes, p.code); return ov.length ? `<span class="pj-warn">${esc(ov.join(', '))}</span>` : '—'; })()}</td>
      <td><button type="button" class="sg-link" data-open="${esc(p.id)}">${esc(s('open'))}</button></td></tr>`);
    return { I, P, html: ri.concat(rp) };
  }

  function formHtml() {
    if (!form) return '';
    const me = store.me();
    const mins = me.role === 'sect' ? [me.perim] : ['tp', 'agri'];
    const y = new Date().getFullYear();
    return `<section class="pl-form gp-ppt-form"><h4 class="bv-h">${esc(s('newI').replace('+ ', ''))}</h4>${form.from ? `<p class="cc-note">${esc(s('fromAsset')(form.from))}</p>` : ''}<div class="pl-fields">
      <label class="sd-f"><span class="bv-l">${esc(s('title'))}</span><input type="text" data-pi="name" maxlength="90" value="${esc(form.name || '')}"></label>
      <label class="sd-f"><span class="bv-l">${esc(s('min'))}</span><select data-pi="moa">${mins.map((m) => `<option value="${m}"${form.moa === m ? ' selected' : ''}>${esc(ctx.moaLabel ? ctx.moaLabel(m) : m)}</option>`).join('')}</select></label>
      <label class="sd-f"><span class="bv-l">${esc(s('year'))}</span><select data-pi="annee">${[y + 1, y + 2, y + 3].map((v) => `<option${Number(form.annee) === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="sd-f"><span class="bv-l">${esc(s('align'))}</span><select data-pi="align">${Object.keys(api.ALIGN).map((k) => `<option value="${k}"${form.align === k ? ' selected' : ''}>${esc(nm(api.ALIGN[k]))}</option>`).join('')}</select></label>
      <label class="sd-f pj-multi"><span class="bv-l">${esc(s('assets'))}</span><select multiple size="6" data-pi="codes">${ctx.ranked().map((a) => `<option value="${esc(a.code)}"${form.codes.includes(a.code) ? ' selected' : ''}>${esc(a.code)} — ${esc(tv(a.type))} · ${esc(tv(a.etat))}</option>`).join('')}</select></label>
      <fieldset class="gp-neuf"><legend><label><input type="checkbox" data-pi="isneuf"${form.isNeuf ? ' checked' : ''}> ${esc(s('neuf'))}</label></legend>
        ${form.isNeuf ? `<label class="sd-f"><span class="bv-l">${esc(s('type'))}</span><select data-pi="ntype">${Object.keys(NEUF_T).map((t) => `<option value="${esc(t)}"${form.ntype === t ? ' selected' : ''}>${esc(tv(t))}</option>`).join('')}</select></label>
        <p>${form.neuf ? esc(s('placed')(form.neuf.lat.toFixed(4), form.neuf.lon.toFixed(4))) : `<span class="bv-muted">${esc(s('notPlaced'))}</span>`} ${ctx.pickOnMap ? `<button type="button" class="bv-btn" data-pplace>${esc(s('place'))}</button>` : ''}</p>
        <label class="sd-f"><span class="bv-l">${esc(s('cost'))}</span><input type="number" min="0" step="0.1" data-pi="cout" value="${form.cout ? form.cout / 1e9 : ''}"></label>` : `<p class="bv-muted">${esc(s('costAuto'))}</p>`}</fieldset>
      <p class="pl-err" data-pierr role="alert"></p>
      <div class="sd-actions"><button type="button" class="sg-link" data-picancel>${esc(s('cancel'))}</button><button type="button" class="btn btn-primary" data-pisave>${esc(s('save'))}</button></div></div></section>`;
  }

  function html() {
    const r = rows();
    const I = ideas();
    return `<div class="gp-ppt"><p class="sd-intro">${esc(s('intro'))}</p><p class="cc-note">${esc(api.s('fict'))}</p>
      ${kpisRow(I, r)}
      <div class="pl-bar sd-h">${store.can('proposeIdea') && !form ? `<button type="button" class="btn btn-primary" data-pnew>${esc(s('newI'))}</button>` : ''}</div>
      ${formHtml()}
      ${r.html.length ? `<div class="bv-table-wrap"><table class="bv-table pf-table gp-ppt-t"><thead><tr>${s('cols').map((c, i) => `<th${i === 5 ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.html.join('')}</tbody></table></div>` : `<p class="bv-muted">${esc(s('none'))}</p>`}</div>`;
  }
  function kpisRow(I, r) {
    const live = I.filter((i) => i.status === 'idee');
    const tot = live.reduce((x, i) => x + i.cout, 0) + r.P.reduce((x, p) => x + api.amountOf(p), 0);
    return kpis([{ v: String(live.length), l: s('kIdeas') }, { v: String(I.filter((i) => i.status === 'doublon').length), l: s('kDup'), tone: 'warn' }, { v: String(r.P.length), l: s('kMat') }, { v: money(tot), l: s('kCost') }]);
  }

  function readForm(root) {
    const g = (k) => root.querySelector(`[data-pi="${k}"]`);
    if (!g('name')) return;
    form.name = g('name').value; form.moa = g('moa').value; form.annee = Number(g('annee').value); form.align = g('align').value;
    form.codes = [...g('codes').selectedOptions].map((o) => o.value);
    form.isNeuf = g('isneuf').checked;
    if (g('ntype')) form.ntype = g('ntype').value;
    if (g('cout')) form.cout = Math.round(Number(g('cout').value || 0) * 1e9);
  }
  function startIdea(code) {
    const me = store.me();
    const a = code && api.assetOf(code);
    form = { codes: a ? [code] : [], from: a ? code : null, name: a ? `${lang() === 'en' ? 'Works on' : 'Travaux sur'} ${code}` : '', moa: me.role === 'sect' ? me.perim : a && /^PR/.test(code) ? 'agri' : 'tp', annee: new Date().getFullYear() + 1, align: 'autre', isNeuf: false, ntype: Object.keys(NEUF_T)[0], neuf: null, cout: 0 };
    api.render();
  }

  function onClick(e) {
    const root = e.target.closest('.gp-ppt'); if (!root) return false;
    if (e.target.closest('[data-pnew]')) { startIdea(null); return true; }
    if (e.target.closest('[data-picancel]')) { form = null; api.render(); return true; }
    if (e.target.closest('[data-pplace]')) {
      readForm(root);
      ctx.pickOnMap((ll) => { form.neuf = { lat: ll.lat, lon: ll.lng }; api.render(); }, 'proj');
      return true;
    }
    if (e.target.closest('[data-pisave]')) {
      readForm(root);
      const okNeuf = form.isNeuf && form.neuf;
      if (!form.name.trim() || (!form.codes.length && !okNeuf)) { root.querySelector('[data-pierr]').textContent = s('errI'); return true; }
      const code = nextCode(form.moa);
      const neuf = okNeuf ? { ...form.neuf, type: form.ntype, famille: NEUF_T[form.ntype] } : null;
      const cout = form.codes.reduce((x, k) => x + ((api.assetOf(k) || {}).cout || 0), 0) + (neuf ? form.cout || 0 : 0);
      ideas().push({ code, name: L(form.name.trim(), form.name.trim()), moa: form.moa, annee: form.annee, codes: form.codes, neuf, cout, align: form.align, status: 'idee', by: store.me().name, when: api.today(), note: form.from ? s('fromAsset')(form.from) : '' });
      store.activity(code, s('logIdea')(code), 'project');
      form = null; api.commit(); return true;
    }
    const k = e.target.closest('[data-pkeep]');
    if (k) {
      const i = ideas().find((x) => x.code === k.dataset.pkeep);
      const p = api.newProject({ code: i.code, name: i.name, codes: i.codes, moa: i.moa, align: i.align, neuf: i.neuf, cout: i.neuf ? i.cout : 0, annee: i.annee });
      i.status = 'retenue'; i.pid = p.id;
      api.hist(p, s('logKeep')(i.code));
      p.steps[0].c[0] = { s: 'ok', note: '' };
      api.commit(); return true;
    }
    const d = e.target.closest('[data-pdup]');
    if (d) { const i = ideas().find((x) => x.code === d.dataset.pdup); i.status = 'doublon'; i.dupOf = overlaps(i.codes, i.code)[0] || ''; store.activity(i.code, s('dup')(i.dupOf), 'project'); api.commit(); return true; }
    const r = e.target.closest('[data-prest]');
    if (r) { const i = ideas().find((x) => x.code === r.dataset.prest); i.status = 'idee'; i.dupOf = ''; api.commit(); return true; }
    return false;
  }
  function onChange(e) {
    const root = e.target.closest('.gp-ppt'); if (!root || !form) return false;
    if (e.target.matches('[data-pi="isneuf"]')) { readForm(root); api.render(); return true; }
    return e.target.matches('[data-pi]');
  }
  function alerts(role) {
    const L_ = lang() === 'en';
    if (role !== 'btap') return [];
    const n = ideas().filter((i) => i.status === 'idee').length;
    return n ? [{ k: 'ppt', view: 'ppt', txt: L_ ? `${n} idea(s) in the PPT to examine (duplicates, retention)` : `${n} idée(s) du PPT à examiner (doublons, rétention)` }] : [];
  }
  return { html, after: () => {}, onClick, onChange, startIdea, alerts, ideas };
}
