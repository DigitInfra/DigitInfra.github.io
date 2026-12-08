// GIN²CO — CCIP view (GIP set, demonstration): the 6 performance indicators of the integrated framework, the dispute register,
// the yearly assessment of actors, the collaboration protocols (annex 4), the consolidated PIP and the half-yearly reports.
// Values are computed from the demonstration projects; they are fictitious and no baseline is invented.
import { kpis } from './charts.js';
import { STEPS, pcode } from './projects.js';

const S = {
  fr: {
    intro: 'Tableau de bord du CCIP : indicateurs de performance du cadre intégré, registre des conflits entre acteurs et suivi du PIP. Le secrétariat du CCIP arbitre ; la gouvernance consulte.',
    fict: 'Valeurs fictives calculées sur les projets de démonstration ; aucune valeur de référence n’est inventée.',
    indH: 'Indicateurs de performance', cols: ['Indicateur', 'Cible', 'Valeur', 'Calcul', 'Responsable', 'Statut'], met: 'Atteint', notMet: 'Non atteint', follow: 'À suivre', noData: 'Pas de donnée',
    ind: [
      ['Taux d’exécution physico-financière du PIP', '≥ 85 %', 'décaissé ÷ inscrit (projets inscrits)', 'DGIP'],
      ['Projets du PIP avec étude validée par le BTAP et contrôlée par l’ACGP', '100 %', 'faisabilité validée BTAP et avis ACGP conforme', 'BTAP / ACGP'],
      ['Délai moyen de maturation', '− 30 %', 'décision DGIP − identification (mois) ; référence à établir', 'BTAP'],
      ['Taux d’absorption des ressources extérieures', '≥ 90 %', 'décaissé ÷ engagé (projets financés par un partenaire)', 'DGIP'],
      ['Rapports semestriels publiés', '2 / an', 'rapports de l’année en cours', 'DGIP / CCIP'],
      ['Conflits résolus en 30 jours', '≥ 90 %', 'conflits clos en 30 jours ou moins ÷ conflits clos', 'CCIP'],
    ],
    months: 'mois', perYear: '/ an',
    confH: 'Registre des conflits', cCols: ['Saisine', 'Saisi par', 'Parties', 'Projet', 'Objet', 'Décision', 'Résolution', 'Délai'], open: 'Ouvert', late: (n) => `ouvert depuis ${n} j`, days: (n) => `${n} j`,
    seize: '+ Saisir le CCIP', parties: 'Parties', project: 'Projet ou idée', object: 'Objet du désaccord', send: 'Saisir', cancel: 'Annuler', errC: 'Indiquez les parties et l’objet.',
    decide: 'Arbitrer', decision: 'Décision du CCIP', errD: 'Rédigez la décision.',
    evalH: 'Évaluation annuelle des acteurs', eCols: ['Acteur', 'Livrables ou avis traités', 'Qualité (avis ACGP conformes au 1er passage)', 'Délai moyen de traitement (fictif)', 'Rapports à temps', 'Certificat de performance'], cert: 'Délivré', noCert: 'Non délivré',
    protH: 'Protocoles de collaboration (annexe 4)', pCols: ['Parties', 'Statut', 'Date'], pst: { signe: 'Signé', cours: 'En cours de négociation', prep: 'À préparer' }, sign: 'Marquer signé',
    pipH: 'PIP consolidé', pipCols: ['Année', 'Ministère', 'Source', 'Projets', 'Inscrit', 'Engagé', 'Décaissé'], bnd: 'Budget national', ptf: 'Partenaire', noPip: 'Aucun projet inscrit.',
    repH: 'Rapports semestriels', publish: (p) => `Publier le rapport semestriel ${p}`, pub: (w, by) => `publié le ${w} par ${by}`, logRep: (p) => `Rapport semestriel ${p} publié`, logConf: (c) => `CCIP saisi : ${c}`, logArb: (c) => `Conflit arbitré par le CCIP : ${c}`,
    readOnly: 'Consultation : la gouvernance peut lire et commenter, pas agir.',
  },
  en: {
    intro: 'CCIP dashboard: performance indicators of the integrated framework, register of disputes between actors and PIP monitoring. The CCIP secretariat arbitrates; governance consults.',
    fict: 'Fictitious values computed on the demonstration projects; no baseline is made up.',
    indH: 'Performance indicators', cols: ['Indicator', 'Target', 'Value', 'Calculation', 'Owner', 'Status'], met: 'Met', notMet: 'Not met', follow: 'To monitor', noData: 'No data',
    ind: [
      ['Physical and financial execution rate of the PIP', '≥ 85%', 'disbursed ÷ entered (projects in the PIP)', 'DGIP'],
      ['PIP projects with a study validated by BTAP and checked by ACGP', '100%', 'feasibility validated by BTAP and ACGP opinion compliant', 'BTAP / ACGP'],
      ['Average preparation time', '− 30%', 'DGIP decision − identification (months); baseline to be set', 'BTAP'],
      ['Absorption rate of external resources', '≥ 90%', 'disbursed ÷ committed (partner-funded projects)', 'DGIP'],
      ['Half-yearly reports published', '2 / yr', 'reports of the current year', 'DGIP / CCIP'],
      ['Disputes resolved within 30 days', '≥ 90%', 'disputes closed within 30 days ÷ disputes closed', 'CCIP'],
    ],
    months: 'months', perYear: '/ yr',
    confH: 'Dispute register', cCols: ['Referral', 'Referred by', 'Parties', 'Project', 'Subject', 'Decision', 'Resolution', 'Time'], open: 'Open', late: (n) => `open for ${n} days`, days: (n) => `${n} d`,
    seize: '+ Refer to the CCIP', parties: 'Parties', project: 'Project or idea', object: 'Subject of the disagreement', send: 'Refer', cancel: 'Cancel', errC: 'State the parties and the subject.',
    decide: 'Arbitrate', decision: 'CCIP decision', errD: 'Write the decision.',
    evalH: 'Yearly assessment of actors', eCols: ['Actor', 'Deliverables or opinions handled', 'Quality (ACGP opinions compliant at first pass)', 'Average handling time (fictitious)', 'Reports on time', 'Performance certificate'], cert: 'Issued', noCert: 'Not issued',
    protH: 'Collaboration protocols (annex 4)', pCols: ['Parties', 'Status', 'Date'], pst: { signe: 'Signed', cours: 'Under negotiation', prep: 'To prepare' }, sign: 'Mark as signed',
    pipH: 'Consolidated PIP', pipCols: ['Year', 'Ministry', 'Source', 'Projects', 'Entered', 'Committed', 'Disbursed'], bnd: 'National budget', ptf: 'Partner', noPip: 'No project entered.',
    repH: 'Half-yearly reports', publish: (p) => `Publish the half-yearly report ${p}`, pub: (w, by) => `published on ${w} by ${by}`, logRep: (p) => `Half-yearly report ${p} published`, logConf: (c) => `CCIP referral: ${c}`, logArb: (c) => `Dispute arbitrated by the CCIP: ${c}`,
    readOnly: 'Consultation: governance can read and comment, not act.',
  },
};
const dd = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const ym = (d) => { const [y, m] = d.slice(0, 7).split('-').map(Number); return y * 12 + m; };

export function createCCIP(ctx, api) {
  const { lang, esc, store, money } = ctx;
  const s = (k) => S[lang()][k];
  const nm = (o) => (o ? o[lang()] : '');
  let seizing = false;
  const st = () => {
    const x = store.state;
    if (!x.conflicts) x.conflicts = [
      { id: 'K1', date: '2026-05-04', by: 'Fatoumata Camara', parties: 'MTP / collectivité locale', proj: 'MTP-26-001', obj: 'Emprise du dalot OA-04 sur des parcelles maraîchères.', dec: 'Ajustement de l’emprise ; indemnisation selon le barème national.', res: '2026-05-19' },
      { id: 'K2', date: '2026-08-01', by: 'Jean Haba', parties: 'ACGP / MTP', proj: 'MTP-25-002', obj: 'Désaccord sur la procédure de passation retenue.', dec: 'Appel d’offres ouvert maintenu ; calendrier recalé.', res: '2026-09-20' },
      { id: 'K3', date: '2026-10-28', by: 'Mamadou Sylla', parties: 'MAG / MTP', proj: 'MAG-26-002', obj: 'Désenclavement des bassins PR-01 et PR-05 : le MAG demande la prise en compte de ses pistes dans la remise à niveau de l’axe RN-05 / RN-07 (MTP-26-002), le MTP considère qu’elles relèvent d’un projet distinct.', dec: '', res: '' },
    ];
    if (!x.reports) x.reports = [{ per: '2025-S1', when: '2025-07-30', by: 'Oumar Bangoura' }, { per: '2025-S2', when: '2026-02-12', by: 'Oumar Bangoura' }, { per: '2026-S1', when: '2026-07-28', by: 'Oumar Bangoura' }];
    if (!x.protocols) x.protocols = [
      { a: 'MTP', b: 'BTAP', st: 'signe', when: '2026-03-12' }, { a: 'MTP', b: 'ACGP', st: 'signe', when: '2026-03-12' }, { a: 'MAG', b: 'BTAP', st: 'cours', when: '' },
      { a: 'MAG', b: 'ACGP', st: 'cours', when: '' }, { a: 'DGIP', b: 'BTAP', st: 'signe', when: '2026-02-05' }, { a: 'DGIP', b: 'ACGP', st: 'prep', when: '' },
    ];
    return x;
  };
  const curPer = () => { const d = new Date(); return `${d.getFullYear()}-S${d.getMonth() < 6 ? 1 : 2}`; };
  const pctTxt = (x) => (x == null ? '—' : `${Math.round(x * 100)} %`);

  function indicators() {
    const P = api.projects(), PIP = P.filter(api.inPIP);
    const sum = (xs, f) => xs.reduce((a, p) => a + (p.fin[f] || 0), 0);
    const exec = sum(PIP, 'inscrit') ? sum(PIP, 'decaisse') / sum(PIP, 'inscrit') : null;
    const fi = STEPS.findIndex((x) => x.k === 'faisa');
    const studied = PIP.length ? PIP.filter((p) => p.steps[fi].v && p.avis.acgp && p.avis.acgp.v === 'conf').length / PIP.length : null;
    const mat = PIP.length ? PIP.reduce((a, p) => a + (ym(p.avis.dgip.when) - ym(p.start)), 0) / PIP.length : null;
    const ext = P.filter((p) => p.fin.src === 'ptf' && p.fin.engage);
    const abs = sum(ext, 'engage') ? sum(ext, 'decaisse') / sum(ext, 'engage') : null;
    const y = String(new Date().getFullYear());
    const reps = st().reports.filter((r) => r.per.startsWith(y)).length;
    const done = st().conflicts.filter((c) => c.res);
    const k30 = done.length ? done.filter((c) => dd(c.date, c.res) <= 30).length / done.length : null;
    return [
      { v: pctTxt(exec), ok: exec == null ? null : exec >= 0.85 },
      { v: pctTxt(studied), ok: studied == null ? null : studied >= 1 },
      { v: mat == null ? '—' : `${mat.toLocaleString(lang() === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 })} ${s('months')}`, ok: 'follow' },
      { v: pctTxt(abs), ok: abs == null ? null : abs >= 0.9 },
      { v: `${reps} ${s('perYear')}`, ok: reps >= 2 },
      { v: pctTxt(k30), ok: k30 == null ? null : k30 >= 0.9 },
    ];
  }

  function html() {
    const I = indicators();
    const role = store.me().role;
    const badge = (ok) => (ok === 'follow' ? `<span class="bv-badge" style="--c:#3B5FC0">${esc(s('follow'))}</span>` : ok == null ? `<span class="bv-badge" style="--c:#8A9BB0">${esc(s('noData'))}</span>` : ok ? `<span class="bv-badge" style="--c:#2E9E6B">✓ ${esc(s('met'))}</span>` : `<span class="bv-badge" style="--c:#D64545">✗ ${esc(s('notMet'))}</span>`);
    const C = st().conflicts;
    const today = api.today();
    const openC = C.filter((c) => !c.res);
    const codes = [...api.projects().map((p) => p.code), ...(store.state.ideas || []).map((i) => i.code)];
    const conf = `<div class="bv-table-wrap"><table class="bv-table pf-table gp-conf"><thead><tr>${s('cCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
      ${C.map((c) => { const n = dd(c.date, c.res || today); const late = !c.res && n > 30;
        return `<tr${late ? ' class="gp-late"' : ''}><td class="mono">${esc(c.date)}</td><td>${esc(c.by)}</td><td>${esc(c.parties)}</td><td class="mono">${esc(c.proj)}</td><td class="pf-wrap">${esc(c.obj)}</td>
        <td class="pf-wrap">${c.dec ? esc(c.dec) : store.can('arbitrate') ? `<div class="gp-av"><input type="text" data-kd="${c.id}" placeholder="${esc(s('decision'))}" maxlength="240"><button type="button" class="bv-btn" data-karb="${c.id}">${esc(s('decide'))}</button></div><p class="pl-err" data-kerr="${c.id}" role="alert"></p>` : `<span class="bv-badge" style="--c:${late ? '#D64545' : '#E0A100'}">${esc(s('open'))}</span>`}</td>
        <td class="mono">${esc(c.res || '—')}</td><td class="mono">${c.res ? esc(s('days')(n)) : `<span class="${late ? 'pj-warn' : ''}">${esc(s('late')(n))}</span>`}</td></tr>`; }).join('')}</tbody></table></div>
      ${store.can('seizeCCIP') ? (seizing ? `<section class="pl-form"><div class="pl-fields">
        <label class="sd-f"><span class="bv-l">${esc(s('parties'))}</span><input type="text" data-kf="parties" maxlength="80" value="${esc(`${store.me().org} / `)}"></label>
        <label class="sd-f"><span class="bv-l">${esc(s('project'))}</span><select data-kf="proj">${codes.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
        <label class="sd-f"><span class="bv-l">${esc(s('object'))}</span><textarea data-kf="obj" rows="2" maxlength="300"></textarea></label>
        <p class="pl-err" data-kferr role="alert"></p>
        <div class="sd-actions"><button type="button" class="sg-link" data-kcancel>${esc(s('cancel'))}</button><button type="button" class="btn btn-primary" data-ksend>${esc(s('send'))}</button></div></div></section>`
        : `<p><button type="button" class="btn btn-primary" data-knew>${esc(s('seize'))}</button></p>`) : ''}`;

    const P = api.projects();
    const D = data();
    const rowsE = D.evalRows.map((r) => `<tr><td><b>${esc(r.actor)}</b></td><td class="mono num">${r.n}</td><td class="mono num">${pctTxt(r.q)}</td><td class="mono num">${r.delay} ${lang() === 'en' ? 'd' : 'j'}</td><td class="mono">${esc(r.rep)}</td><td><span class="bv-badge" style="--c:${r.cert ? '#2E9E6B' : '#8A9BB0'}">${esc(r.cert ? s('cert') : s('noCert'))}</span></td></tr>`);
    const PIP = D.pip;
    const pipRows = D.pipGroups.map((g) => `<tr><td class="mono">${esc(g.year)}</td><td>${esc(g.min)}</td><td>${esc(g.src)}</td><td class="mono">${g.projects.map((p) => `<span title="${esc(nm(p.name))}">${esc(pcode(p))}</span>`).join(', ')}</td><td class="mono num">${esc(money(g.inscrit))}</td><td class="mono num">${esc(money(g.engage))}</td><td class="mono num">${esc(money(g.decaisse))}</td></tr>`);
    void P;

    const per = curPer();
    const hasCur = st().reports.some((r) => r.per === per);
    return `<div class="gp-ccip"><p class="sd-intro">${esc(s('intro'))}</p><p class="cc-note">${esc(s('fict'))}</p>
      ${role === 'gouv' ? `<p class="pf-msg">${esc(s('readOnly'))}</p>` : ''}
      ${api.openReports ? `<p><button type="button" class="bv-btn" data-rp-pip>${esc(lang() === 'en' ? 'PIP reports (half-yearly report, CCIP dashboard)' : 'Rapports du PIP (rapport semestriel, tableau de bord CCIP)')}</button></p>` : ''}
      ${kpis([{ v: String(I.filter((x) => x.ok === true).length), l: `${s('met')} / 6`, tone: 'ok' }, { v: String(I.filter((x) => x.ok === false).length), l: s('notMet'), tone: 'warn' }, { v: String(openC.length), l: s('open'), tone: openC.some((c) => dd(c.date, today) > 30) ? 'alert' : '' }, { v: String(PIP.length), l: 'PIP' }])}
      <h4 class="bv-h sd-h">${esc(s('indH'))}</h4>
      <div class="bv-table-wrap"><table class="bv-table pf-table gp-ind"><thead><tr>${s('cols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
        ${s('ind').map((r, i) => `<tr><td class="pf-wrap"><b>${esc(r[0])}</b></td><td class="mono">${esc(r[1])}</td><td class="mono"><b>${esc(I[i].v)}</b></td><td class="pf-wrap"><small>${esc(r[2])}</small></td><td>${esc(r[3])}</td><td>${badge(I[i].ok)}</td></tr>`).join('')}</tbody></table></div>
      <h4 class="bv-h sd-h">${esc(s('confH'))}</h4>${conf}
      <h4 class="bv-h sd-h">${esc(s('pipH'))}</h4>
      ${pipRows.length ? `<div class="bv-table-wrap"><table class="bv-table pf-table"><thead><tr>${s('pipCols').map((c, i) => `<th${i > 3 ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${pipRows.join('')}</tbody></table></div>` : `<p class="bv-muted">${esc(s('noPip'))}</p>`}
      <h4 class="bv-h sd-h">${esc(s('repH'))}</h4>
      <ul class="hm-list">${st().reports.slice().reverse().map((r) => `<li><span class="hm-doc mono">RSP</span><div><b>${esc(r.per)}</b><small>${esc(s('pub')(r.when, r.by))}</small></div></li>`).join('')}</ul>
      ${store.can('publishReport') && !hasCur ? `<p><button type="button" class="btn btn-primary" data-rpub>${esc(s('publish')(per))}</button></p>` : ''}
      <h4 class="bv-h sd-h">${esc(s('evalH'))}</h4>
      <div class="bv-table-wrap"><table class="bv-table pf-table"><thead><tr>${s('eCols').map((c, i) => `<th${i && i < 4 ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rowsE.join('')}</tbody></table></div>
      <h4 class="bv-h sd-h">${esc(s('protH'))}</h4>
      <div class="bv-table-wrap"><table class="bv-table pf-table"><thead><tr>${s('pCols').map((c) => `<th>${esc(c)}</th>`).join('')}<th></th></tr></thead><tbody>
        ${st().protocols.map((p, i) => `<tr><td>${esc(p.a)} — ${esc(p.b)}</td><td><span class="bv-badge" style="--c:${p.st === 'signe' ? '#2E9E6B' : p.st === 'cours' ? '#E0A100' : '#8A9BB0'}">${esc(s('pst')[p.st])}</span></td><td class="mono">${esc(p.when || '—')}</td><td>${p.st !== 'signe' && store.can('arbitrate') ? `<button type="button" class="sg-link" data-psign="${i}">${esc(s('sign'))}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    </div>`;
  }

  // plain data, shared by the view and the reports
  function data() {
    const P = api.projects();
    const firstPass = (moa) => {
      let n = 0, ok = 0;
      for (const p of P.filter((x) => x.moa === moa)) for (const x of p.steps) x.d.forEach((d) => { const a = d.av.find((v) => v.role === 'acgp'); if (a) { n += 1; if (a.v === 'conf') ok += 1; } });
      return n ? ok / n : null;
    };
    const handled = (role) => P.reduce((a, p) => a + p.steps.reduce((b, x) => b + x.d.reduce((c, d) => c + d.av.filter((v) => v.role === role).length, 0), 0), 0) + P.filter((p) => p.avis && p.avis[role]).length;
    const produced = (moa) => P.filter((p) => p.moa === moa).reduce((a, p) => a + p.steps.reduce((b, x) => b + x.d.filter((d) => d.st === 'a1' || d.st === 'arch').length, 0), 0);
    const DELAY = { MTP: 18, MAG: 24, BTAP: 12, ACGP: 9, DGIP: 21 };
    const y = String(new Date().getFullYear());
    const repOk = st().reports.filter((r) => r.per.startsWith(y) || r.per === `${Number(y) - 1}-S2`).length;
    const evalRows = [
      ['MTP', produced('tp'), firstPass('tp'), DELAY.MTP, '—'], ['MAG', produced('agri'), firstPass('agri'), DELAY.MAG, '—'],
      ['BTAP', handled('btap'), null, DELAY.BTAP, '—'], ['ACGP', handled('acgp'), null, DELAY.ACGP, '—'], ['DGIP', handled('dgip'), null, DELAY.DGIP, `${repOk} / 2`],
    ].map(([actor, n, q, delay, rep]) => ({ actor, n, q, delay, rep, cert: q == null ? delay <= 15 : q >= 0.8 && delay <= 20 }));
    const pip = P.filter(api.inPIP);
    const groups = {};
    for (const p of pip) { const k = `${p.fin.annee}|${api.MIN[p.moa]}|${p.fin.src === 'ptf' ? `${s('ptf')} (${p.fin.ptf})` : s('bnd')}`; (groups[k] ||= []).push(p); }
    const pipGroups = Object.entries(groups).sort().map(([k, xs]) => { const [year, min, src] = k.split('|'); const t = (f) => xs.reduce((a, p) => a + (p.fin[f] || 0), 0);
      return { year, min, src, projects: xs, inscrit: t('inscrit'), engage: t('engage'), decaisse: t('decaisse') }; });
    const I = indicators();
    const ind = s('ind').map((r, i) => ({ label: r[0], target: r[1], calc: r[2], owner: r[3], value: I[i].v, ok: I[i].ok }));
    const today = api.today();
    const conflicts = st().conflicts.map((c) => ({ ...c, days: dd(c.date, c.res || today), late: !c.res && dd(c.date, today) > 30 }));
    return { ind, evalRows, pip, pipGroups, conflicts, reports: st().reports, protocols: st().protocols.map((p) => ({ ...p, stLabel: s('pst')[p.st] })), labels: { met: s('met'), notMet: s('notMet'), follow: s('follow'), noData: s('noData') } };
  }
  function onClick(e) {
    const root = e.target.closest('.gp-ccip'); if (!root) return false;
    if (e.target.closest('[data-rp-pip]')) { api.openReports({ id: 'semestriel' }); return true; }
    if (e.target.closest('[data-knew]')) { seizing = true; api.render(); return true; }
    if (e.target.closest('[data-kcancel]')) { seizing = false; api.render(); return true; }
    if (e.target.closest('[data-ksend]')) {
      const g = (k) => root.querySelector(`[data-kf="${k}"]`).value.trim();
      if (!g('parties') || !g('obj')) { root.querySelector('[data-kferr]').textContent = s('errC'); return true; }
      const c = { id: `K${Date.now() % 100000}`, date: api.today(), by: store.me().name, parties: g('parties'), proj: g('proj'), obj: g('obj'), dec: '', res: '' };
      st().conflicts.push(c); store.activity(c.proj, s('logConf')(c.obj), 'project'); seizing = false; api.commit(); return true;
    }
    const a = e.target.closest('[data-karb]');
    if (a) {
      const c = st().conflicts.find((x) => x.id === a.dataset.karb);
      const d = root.querySelector(`[data-kd="${c.id}"]`).value.trim();
      if (!d) { root.querySelector(`[data-kerr="${c.id}"]`).textContent = s('errD'); return true; }
      c.dec = d; c.res = api.today(); store.activity(c.proj, s('logArb')(d), 'project'); api.commit(); return true;
    }
    if (e.target.closest('[data-rpub]')) {
      const per = curPer();
      st().reports.push({ per, when: api.today(), by: store.me().name });
      const g = ctx.ged && ctx.ged();
      if (g && g.addRecord) g.addRecord({ title: `${lang() === 'en' ? 'Half-yearly PIP execution report' : 'Rapport semestriel d’exécution du PIP'} ${per}`, type: 'RSP', link: 'PORTEFEUILLE', phase: 'ent', status: 'published' });
      store.activity('PORTEFEUILLE', s('logRep')(per), 'project'); api.commit(); return true;
    }
    const ps = e.target.closest('[data-psign]');
    if (ps) { const p = st().protocols[Number(ps.dataset.psign)]; p.st = 'signe'; p.when = api.today(); api.commit(); return true; }
    return false;
  }
  function alerts(role) {
    const L_ = lang() === 'en', out = [];
    const late = st().conflicts.filter((c) => !c.res && dd(c.date, api.today()) > 30);
    if (late.length && ['ccip', 'dgip', 'gouv'].includes(role)) out.push({ k: 'conf', view: 'ccip', txt: L_ ? `${late.length} dispute(s) open for more than 30 days (${late.map((c) => c.proj).join(', ')})` : `${late.length} conflit(s) ouvert(s) depuis plus de 30 jours (${late.map((c) => c.proj).join(', ')})` });
    const per = curPer();
    if (role === 'dgip' && !st().reports.some((r) => r.per === per)) out.push({ k: 'rep', view: 'ccip', txt: L_ ? `Half-yearly report ${per} to publish` : `Rapport semestriel ${per} à publier` });
    return out;
  }
  return { html, onClick, onChange: () => false, alerts, data };
}
