// GIN²CO — reports of the co-branded demonstrator (GIP set): catalogue filtered by profile, Word (.docx) and workbook (.xlsx)
// files built in the browser. Structures follow ISO 55001 (asset performance, documented information), ISO 19650-2 (deliverables),
// ISO 21502 / lenders' progress reports, and the integrated framework (project sheet annex 3, half-yearly PIP report, CCIP).
// Every file carries the co-branding, the author, the date, the profile's perimeter and the « fictitious data » notice.
import { STEPS, PHASES, pcode } from './projects.js';
import { MEMBERS, ACTOR } from './store.js';
import { iriOf, inHdm } from './hdm.js';

const L = (fr, en) => ({ fr, en });
const NAVY = '1B2F5B', LIGHT = 'EEF2F9', ETAT_C = { Bon: '#2E9E6B', Moyen: '#E0A100', 'Dégradé': '#E07B39', Critique: '#D64545' };
export const CATALOGUE = [
  { id: 'etat', fmt: 'docx', scope: 'net', space: 'assets', n: L('Rapport sur l’état du patrimoine', 'Asset condition report'),
    d: L('Inventaire, état (notes, IRI, inspections), niveau de service, risques, besoins et coût de l’inaction, recommandations, fiche par ouvrage.', 'Inventory, condition (ratings, IRI, inspections), level of service, risks, needs and cost of inaction, recommendations, one record per asset.'),
    std: L('ISO 55001 § 9.1 — évaluation de la performance des actifs', 'ISO 55001 § 9.1 — asset performance evaluation') },
  { id: 'registre', fmt: 'xlsx', scope: 'net', space: 'assets', n: L('Registre des ouvrages', 'Asset register'),
    d: L('Tous les champs des ouvrages (dont IRI et score), journal des modifications et classement.', 'All asset fields (including IRI and score), change log and ranking.'),
    std: L('ISO 55001 § 7.5 — informations documentées', 'ISO 55001 § 7.5 — documented information') },
  { id: 'prog', fmt: 'xlsx', scope: 'net', space: 'assets', roles: ['sect', 'ageroute', 'btap', 'dgip', 'gouv', 'admin', 'ansr'], n: L('Programmation sous enveloppe', 'Programming within the envelope'),
    d: L('Ouvrages retenus par ordre de priorité dans l’enveloppe en cours, inaction évitée, scénarios d’enveloppe.', 'Assets selected by priority within the current envelope, avoided inaction, envelope scenarios.'),
    std: L('Pratique de programmation de l’entretien routier', 'Road maintenance programming practice') },
  { id: 'fiche', fmt: 'docx', scope: 'proj', space: 'proj', n: L('Fiche projet', 'Project sheet'),
    d: L('Les champs de la fiche projet, avec l’évaluation économique, les trois avis et les signatures.', 'The project sheet fields, with the economic appraisal, the three opinions and signatures.'),
    std: L('Manuel GIP — annexe 3', 'GIP manual — annex 3') },
  { id: 'avancement', fmt: 'docx', scope: 'proj', space: 'proj', n: L('Rapport d’avancement de projet', 'Project progress report'),
    d: L('Avancement physique et financier, passation, qualité, risques et suspensions, calendrier, décisions attendues.', 'Physical and financial progress, procurement, quality, risks and suspensions, schedule, decisions expected.'),
    std: L('ISO 21502 (suivi et rapports) ; rapports d’avancement des bailleurs', 'ISO 21502 (monitoring and reporting); lenders’ progress reports') },
  { id: 'livrables', fmt: 'xlsx', scope: 'projs', space: 'proj', n: L('Registre des livrables', 'Deliverables register'),
    d: L('Livrables par projet et par étape : producteur, vérificateurs, accepteur, statut, révision, avis ; documents de la GED.', 'Deliverables by project and step: producer, checkers, accepter, status, revision, opinions; EDMS documents.'),
    std: L('ISO 19650-2 — plans de production des livrables, statuts et révisions', 'ISO 19650-2 — information delivery plans, statuses and revisions') },
  { id: 'semestriel', fmt: 'docx', scope: 'sem', space: 'proj', roles: ['dgip', 'ccip', 'gouv', 'btap', 'acgp', 'sect', 'admin'], n: L('Rapport semestriel d’exécution du PIP', 'Half-yearly PIP execution report'),
    d: L('PIP consolidé, exécution par projet, six indicateurs, maturation, conflits, difficultés et recommandations.', 'Consolidated PIP, execution by project, six indicators, preparation, disputes, difficulties and recommendations.'),
    std: L('Manuel GIP — rapport semestriel de la DGIP', 'GIP manual — DGIP half-yearly report') },
  { id: 'ccip', fmt: 'xlsx', scope: 'net', space: 'proj', roles: ['dgip', 'ccip', 'gouv', 'btap', 'acgp', 'sect', 'admin'], n: L('Tableau de bord du CCIP', 'CCIP dashboard'),
    d: L('Indicateurs, registre des conflits, PIP consolidé, évaluation des acteurs, protocoles.', 'Indicators, dispute register, consolidated PIP, actor assessment, protocols.'),
    std: L('Cadre intégré — six indicateurs de performance', 'Integrated framework — six performance indicators') },
  { id: 'entretien', fmt: 'docx', scope: 'net', space: 'maint', n: L('Rapport d’entretien', 'Maintenance report'),
    d: L('Alertes préventives, programme curatif sur 12 mois et versions, interventions et leur avancement, signalements des usagers, recommandations.', 'Preventive alerts, 12-month repair programme and versions, interventions and progress, user reports, recommendations.'),
    std: L('ISO 55001 § 8.1 — maîtrise opérationnelle ; pratique de l’entretien routier', 'ISO 55001 § 8.1 — operational control; road maintenance practice') },
  { id: 'historique', fmt: 'xlsx', scope: 'assetOpt', space: 'maint', n: L('Historique des interventions', 'Intervention history'),
    d: L('Toutes les interventions avec toutes leurs versions, versions des fiches du registre et des éléments, signalements ; un ouvrage ou tout le réseau.', 'All interventions with all their versions, versions of register records and elements, user reports; one asset or the whole network.'),
    std: L('ISO 55001 § 7.5 — informations documentées (traçabilité)', 'ISO 55001 § 7.5 — documented information (traceability)') },
  { id: 'ficheHist', fmt: 'docx', scope: 'asset', space: 'maint', n: L('Fiche historique d’un ouvrage', 'Asset history sheet'),
    d: L('Identité, chronologie depuis l’intégration (ou la programmation du projet), versions de la fiche, interventions, éléments, signalements, prochaines échéances.', 'Identity, timeline since integration (or project programming), record versions, interventions, elements, user reports, next due dates.'),
    std: L('ISO 55001 § 7.5 ; ISO 19650-3 (phase d’exploitation)', 'ISO 55001 § 7.5; ISO 19650-3 (operational phase)') },
];

const T = {
  fr: { title: 'Rapports', intro: 'Générez des rapports Word ou des classeurs à partir des données de la plateforme. Chaque fichier couvre le périmètre de votre profil, porte votre nom, la date et la mention « données fictives ».',
    gen: 'Générer', project: 'Projet', semester: 'Semestre', all: 'Tous les projets visibles', std: 'Référence', busy: 'Génération…', done: (f) => `Fichier généré : ${f}`, err: 'La génération a échoué : ', none: 'Aucun rapport disponible pour votre profil.',
    groups: { assets: 'Patrimoine', maint: 'Entretien', proj: 'Projets et PIP' }, noProj: 'Aucun projet visible.', asset: 'Ouvrage', allNet: 'Tout le réseau' },
  en: { title: 'Reports', intro: 'Generate Word reports or workbooks from the platform data. Each file covers your profile’s perimeter and carries your name, the date and the “fictitious data” notice.',
    gen: 'Generate', project: 'Project', semester: 'Half-year', all: 'All visible projects', std: 'Reference', busy: 'Generating…', done: (f) => `File generated: ${f}`, err: 'Generation failed: ', none: 'No report available for your profile.',
    groups: { assets: 'Assets', maint: 'Maintenance', proj: 'Projects and PIP' }, noProj: 'No visible project.', asset: 'Asset', allNet: 'Whole network' },
};

export const reportsFor = (role, allowed) => CATALOGUE.filter((r) => allowed(r.space) && (!r.roles || r.roles.includes(role)) && !(r.scope !== 'net' && ['ansr'].includes(role) && r.id === 'semestriel'));

/* --- small canvas charts embedded in Word (PNG) */
function chartPng({ title, labels, series, unit = '', w = 900 }) {
  const rowH = 30 * series.length + 14, top = 46, left = 170, right = 90, h = top + labels.length * rowH + 40, k = 2;
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.scale(k, k);
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1B2F5B'; g.font = '600 16px Arial'; g.fillText(title, 10, 24);
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const span = w - left - right;
  g.strokeStyle = '#E3E8F0'; g.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { const x = left + (span * i) / 4; g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, top + labels.length * rowH); g.stroke(); }
  labels.forEach((lab, i) => {
    const y0 = top + i * rowH;
    g.fillStyle = '#333'; g.font = '13px Arial'; g.textAlign = 'right'; g.fillText(String(lab).slice(0, 24), left - 8, y0 + rowH / 2 + 4); g.textAlign = 'left';
    series.forEach((s, j) => {
      const v = s.values[i] || 0, bw = Math.max(v ? 2 : 0, (span * v) / max), y = y0 + 6 + j * 30;
      g.fillStyle = s.color; g.fillRect(left, y, bw, 22);
      g.fillStyle = '#333'; g.font = '12px Arial'; g.fillText(s.fmt ? s.fmt(v) : `${v}${unit}`, left + bw + 6, y + 15);
    });
  });
  if (series.length > 1) {
    let x = left; const y = top + labels.length * rowH + 22;
    for (const s of series) { g.fillStyle = s.color; g.fillRect(x, y - 10, 12, 12); g.fillStyle = '#333'; g.font = '12px Arial'; g.fillText(s.name, x + 18, y); x += g.measureText(s.name).width + 44; }
  }
  const bin = atob(c.toDataURL('image/png').split(',')[1]);
  const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return { data: u8, w, h };
}

function save(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function fetchBytes(url) { try { const r = await fetch(url); if (!r.ok) return null; return new Uint8Array(await r.arrayBuffer()); } catch { return null; } }

export function createReportsBoard(el, ctx) {
  const { lang, esc, store } = ctx;
  const t = (k) => T[lang()][k];
  const nm = (o) => (o ? o[lang()] : '');
  const E = () => lang() === 'en';
  let preset = null, msg = '';

  const projects = () => ctx.projects().filter((p) => !p.rejected);
  const semesters = () => { const y = new Date().getFullYear(), m = new Date().getMonth(); const cur = m < 6 ? [`${y}-S1`] : [`${y}-S2`, `${y}-S1`]; return [...cur, `${y - 1}-S2`, `${y - 1}-S1`]; };

  function render() {
    const me = store.me();
    const list = reportsFor(me.role, ctx.allowed);
    const P = projects();
    const card = (r) => `<article class="hm-card rp-card${preset && preset.id === r.id ? ' is-pre' : ''}" id="rp-${r.id}"><header><h4 class="bv-h">${esc(nm(r.n))}</h4><span class="rp-fmt rp-${r.fmt}">${r.fmt === 'docx' ? 'Word' : (E() ? 'Workbook' : 'Classeur')}</span></header>
      <p>${esc(nm(r.d))}</p><p class="cc-note">${esc(t('std'))} : ${esc(nm(r.std))}</p>
      <div class="gp-av rp-go">${r.scope === 'proj' ? (P.length ? `<select data-rp-p="${r.id}" aria-label="${esc(t('project'))}">${P.map((p) => `<option value="${esc(p.id)}"${preset && preset.pid === p.id ? ' selected' : ''}>${esc(pcode(p))} — ${esc(nm(p.name))}</option>`).join('')}</select>` : `<span class="bv-muted">${esc(t('noProj'))}</span>`)
        : r.scope === 'projs' ? `<select data-rp-p="${r.id}" aria-label="${esc(t('project'))}"><option value="">${esc(t('all'))}</option>${P.map((p) => `<option value="${esc(p.id)}"${preset && preset.pid === p.id ? ' selected' : ''}>${esc(pcode(p))}</option>`).join('')}</select>`
        : r.scope === 'asset' || r.scope === 'assetOpt' ? `<select data-rp-p="${r.id}" aria-label="${esc(t('asset'))}">${r.scope === 'assetOpt' ? `<option value="">${esc(t('allNet'))}</option>` : ''}${ctx.assets().map((a) => `<option value="${esc(a.code)}"${preset && preset.code === a.code ? ' selected' : ''}>${esc(a.code)} — ${esc(ctx.tv(a.type))}</option>`).join('')}</select>`
        : r.scope === 'sem' ? `<select data-rp-s="${r.id}" aria-label="${esc(t('semester'))}">${semesters().map((x) => `<option>${x}</option>`).join('')}</select>` : ''}
        <button type="button" class="btn btn-primary" data-rp-gen="${r.id}"${r.scope === 'proj' && !P.length ? ' disabled' : ''}>${esc(t('gen'))} (.${r.fmt})</button></div></article>`;
    const groups = ['assets', 'maint', 'proj'].map((g) => ({ g, items: list.filter((r) => r.space === g) })).filter((x) => x.items.length);
    el.innerHTML = `<div class="rp"><h2 class="hp-h">${esc(t('title'))}</h2><p class="sd-intro">${esc(t('intro'))}</p>
      <p class="pf-msg" role="status" data-rp-msg${msg ? '' : ' hidden'}>${esc(msg)}</p>
      ${groups.length ? groups.map((x) => `<h3 class="hp-h3">${esc(t('groups')[x.g])}</h3><div class="rp-grid">${x.items.map(card).join('')}</div>`).join('') : `<p class="bv-muted">${esc(t('none'))}</p>`}</div>`;
    if (preset) { const c = el.querySelector(`#rp-${preset.id}`) || el.querySelector(preset.group ? `.rp-grid` : 'x'); if (c) requestAnimationFrame(() => c.scrollIntoView({ block: 'start' })); preset = null; }
  }

  /* --- shared context of every file */
  function meta(rep, extra = '') {
    const me = store.me();
    const d = new Date(), date = d.toISOString().slice(0, 10);
    return { title: nm(rep.n), sub: extra, author: `${me.name} — ${nm(ACTOR[me.role]) || me.role} (${me.org})`, date, perim: perimTxt(me),
      notice: E() ? 'Working document — fictitious data, produced by the demonstration platform.' : 'Document de travail — données fictives, produit par la plateforme de démonstration.',
      file: (ext, tag = '') => `ONDRG-${rep.id}${tag ? `-${tag}` : ''}-${date}.${ext}` };
  }
  function perimTxt(me) {
    const P = E() ? { all: 'all assets and projects', tp: 'Ministry of Public Works scope', agri: 'Ministry of Agriculture scope', team: 'projects of your team', ptf: 'projects you fund', mod: 'projects under delegated ownership', grands: 'major projects' }
      : { all: 'tous les ouvrages et projets', tp: 'périmètre du ministère des Travaux publics', agri: 'périmètre du ministère de l’Agriculture', team: 'projets de votre équipe', ptf: 'projets que vous financez', mod: 'projets en maîtrise d’ouvrage déléguée', grands: 'grands projets' };
    return P[me.perim] || me.perim || '—';
  }

  /* --- Word helpers (docx loaded lazily) */
  async function docxKit() {
    const D = await import('docx');
    const { Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, HeadingLevel, AlignmentType, ImageRun, BorderStyle } = D;
    const cell = (txt, o = {}) => new TableCell({ children: String(txt ?? '—').split('\n').map((line) => new Paragraph({ children: [new TextRun({ text: line, bold: !!o.head, color: o.head ? 'FFFFFF' : undefined, size: 18 })], alignment: o.num ? AlignmentType.RIGHT : AlignmentType.LEFT })),
      shading: o.head ? { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' } : o.zebra ? { type: ShadingType.CLEAR, fill: LIGHT, color: 'auto' } : undefined, margins: { top: 60, bottom: 60, left: 90, right: 90 } });
    const border = { style: BorderStyle.SINGLE, size: 4, color: 'C9D2DE' };
    const table = (head, rows, numCols = []) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
      rows: [new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, { head: true, num: numCols.includes(i) })) }), ...rows.map((r, k) => new TableRow({ children: r.map((v, i) => cell(v, { zebra: k % 2 === 1, num: numCols.includes(i) })) }))] });
    const kv = (rows) => table([E() ? 'Field' : 'Champ', E() ? 'Value' : 'Valeur'], rows);
    const h1 = (x) => new Paragraph({ text: x, heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 120 } });
    const h2 = (x) => new Paragraph({ text: x, heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 80 } });
    const p = (x, o = {}) => new Paragraph({ children: [new TextRun({ text: x, italics: !!o.i, bold: !!o.b, color: o.color })], spacing: { after: 100 } });
    const bullet = (x) => new Paragraph({ text: x, bullet: { level: 0 } });
    const img = (c) => new Paragraph({ children: [new ImageRun({ type: 'png', data: c.data, transformation: { width: 600, height: Math.round((600 * c.h) / c.w) } })], spacing: { after: 120 } });
    return { D, table, kv, h1, h2, p, bullet, img };
  }
  async function writeDocx(rep, m, sections) {
    const K = await docxKit(), D = K.D;
    const { Document, Packer, Paragraph, TextRun, Header, Footer, AlignmentType, PageNumber, ImageRun, PageBreak } = D;
    const logo = await fetchBytes(ctx.logoUrl || 'assets/ondrg-logo.png');
    const heads = sections.filter((x) => x.title).map((x) => x.title);
    const cover = [
      new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: E() ? 'CONFIDENTIAL' : 'CONFIDENTIEL', bold: true, size: 22, color: 'CE1126' })], spacing: { after: 200 } }),
      ...(logo ? [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 200, height: 60 } })], spacing: { after: 300 } })] : []),
      new Paragraph({ children: [new TextRun({ text: E() ? 'Republic of Guinea' : 'République de Guinée', bold: true, size: 24, color: NAVY })] }),
      new Paragraph({ children: [new TextRun({ text: E() ? 'ONDRG — asset management' : 'ONDRG — gestion du patrimoine', size: 20, color: '5A6B82' })], spacing: { after: 900 } }),
      new Paragraph({ children: [new TextRun({ text: m.title, bold: true, size: 48, color: NAVY })], spacing: { after: 200 } }),
      ...(m.sub ? [new Paragraph({ children: [new TextRun({ text: m.sub, size: 28, color: '5A6B82' })], spacing: { after: 600 } })] : []),
      K.p(`${E() ? 'Author' : 'Auteur'} : ${m.author}`), K.p(`${E() ? 'Date' : 'Date'} : ${m.date}`), K.p(`${E() ? 'Scope' : 'Périmètre'} : ${m.perim}`),
      K.p(`${E() ? 'Reference' : 'Référence'} : ${nm(rep.std)}`),
      new Paragraph({ children: [new TextRun({ text: m.notice, italics: true, color: 'A33A3A' })], spacing: { before: 400 } }),
      new Paragraph({ children: [new PageBreak()] }),
      K.h1(E() ? 'Contents' : 'Sommaire'), ...heads.map((h) => K.bullet(h)), new Paragraph({ children: [new PageBreak()] }),
    ];
    const body = [];
    for (const sct of sections) { if (sct.title) body.push(K.h1(sct.title)); body.push(...sct.build(K)); }
    const doc = new Document({
      creator: m.author, title: m.title, description: m.notice,
      styles: { default: { document: { run: { font: 'Calibri', size: 21 } } }, paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { size: 30, bold: true, color: NAVY } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', run: { size: 25, bold: true, color: NAVY } }] },
      sections: [{
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: E() ? 'CONFIDENTIAL · ' : 'CONFIDENTIEL · ', bold: true, size: 16, color: 'CE1126' }), new TextRun({ text: `${E() ? 'ONDRG — asset management' : 'ONDRG — gestion du patrimoine'} · ${m.title}`, size: 16, color: '5A6B82' })] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${m.notice} · `, size: 16, color: '8A9BB0' }), new TextRun({ children: ['Page ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], size: 16, color: '8A9BB0' })] })] }) },
        children: [...cover, ...body],
      }],
    });
    return Packer.toBlob(doc);
  }

  /* --- workbook helpers (exceljs loaded lazily) */
  async function writeXlsx(rep, m, sheets) {
    const ExcelJS = (await import('exceljs/dist/exceljs.min.js')).default;
    const wb = new ExcelJS.Workbook(); wb.creator = m.author; wb.created = new Date();
    const rd = wb.addWorksheet(E() ? 'Read me' : 'Lisez-moi');
    rd.columns = [{ width: 28 }, { width: 100 }];
    const info = [[m.title, ''], [E() ? 'CONFIDENTIAL' : 'CONFIDENTIEL', ''], [E() ? 'Author' : 'Auteur', m.author], ['Date', m.date], [E() ? 'Scope' : 'Périmètre', m.perim], [E() ? 'Reference' : 'Référence', nm(rep.std)], [E() ? 'Notice' : 'Mention', m.notice], ['', ''], [E() ? 'Sheets' : 'Onglets', '']];
    for (const r of info) rd.addRow(r);
    for (const sh of sheets) rd.addRow([sh.name, sh.desc || '']);
    rd.getCell('A1').font = { bold: true, size: 14, color: { argb: `FF${NAVY}` } };
    rd.getCell('B7').font = { italic: true, color: { argb: 'FFA33A3A' } };
    rd.getCell('A2').font = { bold: true, color: { argb: 'FFCE1126' } };
    const conf = `&C&"Arial,Bold"&KCE1126${E() ? 'CONFIDENTIAL' : 'CONFIDENTIEL'}`;
    rd.headerFooter.oddHeader = conf;
    for (let i = 3; i <= rd.rowCount; i++) rd.getCell(`A${i}`).font = { bold: true };
    for (const sh of sheets) {
      const ws = wb.addWorksheet(sh.name.slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] });
      ws.headerFooter.oddHeader = conf;
      ws.columns = sh.cols.map((c) => ({ header: c.h, key: c.k, width: c.w || 16, style: c.fmt ? { numFmt: c.fmt } : {} }));
      for (const r of sh.rows) ws.addRow(r);
      const hr = ws.getRow(1); hr.font = { bold: true, color: { argb: 'FFFFFFFF' } }; hr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${NAVY}` } }; hr.alignment = { vertical: 'middle', wrapText: true }; hr.height = 30;
      if (sh.rows.length) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sh.cols.length } };
      ws.eachRow((row, n) => { if (n > 1) row.alignment = { vertical: 'top', wrapText: true }; });
    }
    const buf = await wb.xlsx.writeBuffer();
    return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* --- data helpers */
  const A = () => ctx.assets();
  const fmt = ctx.fmt, money = ctx.money, tv = ctx.tv;
  const pct = (x) => (x == null ? '—' : `${Math.round(x * 100)} %`);
  const monthsSince = (ym) => { if (!ym) return 99; const [y, mm] = ym.split('-').map(Number); const d = new Date(); return (d.getFullYear() - y) * 12 + (d.getMonth() + 1 - mm); };
  const kpi = (a, re) => ((a.impact && a.impact.kpis) || []).find((k) => re.test(k.fr));
  const iriStr = (a) => { const v = iriOf(a); return v == null ? (E() ? 'n/a' : 's.o.') : v.toLocaleString(E() ? 'en-GB' : 'fr-FR'); };
  const R = () => ctx.projApi();

  /* 1. asset condition report */
  async function rEtat(rep) {
    const m = meta(rep), As = A(), ranked = ctx.ranked();
    const etats = ['Bon', 'Moyen', 'Dégradé', 'Critique'];
    const fams = [...new Set(As.map((a) => a.famille))];
    const crit = As.filter((a) => a.note === 4), old = As.filter((a) => monthsSince(a.inspection) > 12), risky = As.filter((a) => a.flood >= 0.5 || a.note === 4);
    const need = As.reduce((x, a) => x + a.cout, 0), inac = As.reduce((x, a) => x + (a.inaction || 0), 0);
    const defIri = As.filter((a) => inHdm(a) && (a.iri == null || a.iri === ''));
    const c1 = chartPng({ title: E() ? 'Assets by condition' : 'Ouvrages par état', labels: etats.map((x) => tv(x)), series: [{ name: '', color: '#3B5FC0', values: etats.map((e) => As.filter((a) => a.etat === e).length) }] });
    const c2 = chartPng({ title: E() ? 'Repair needs and yearly cost of inaction by family' : 'Besoins de remise en état et coût annuel de l’inaction par famille', labels: fams.map((f) => tv(f)),
      series: [{ name: E() ? 'Needs' : 'Besoins', color: '#2D4A99', values: fams.map((f) => As.filter((a) => a.famille === f).reduce((x, a) => x + a.cout, 0)), fmt: money }, { name: E() ? 'Inaction / yr' : 'Inaction / an', color: '#E07B39', values: fams.map((f) => As.filter((a) => a.famille === f).reduce((x, a) => x + (a.inaction || 0), 0)), fmt: money }] });
    const top = ranked.filter((a) => As.includes(a)).slice(0, 10);
    const S = [
      { title: E() ? '1. Summary' : '1. Synthèse', build: (K) => [
        K.p(E() ? `The scope covers ${As.length} assets. Repair needs total ${money(need)}; leaving them untreated costs about ${money(inac)} per year.` : `Le périmètre compte ${As.length} ouvrages. Les besoins de remise en état s’élèvent à ${money(need)} ; ne pas les traiter coûte environ ${money(inac)} par an.`),
        K.bullet(E() ? `${crit.length} critical asset(s): ${crit.map((a) => a.code).join(', ') || '—'}.` : `${crit.length} ouvrage(s) critique(s) : ${crit.map((a) => a.code).join(', ') || '—'}.`),
        K.bullet(E() ? `${old.length} asset(s) not inspected for more than 12 months.` : `${old.length} ouvrage(s) non inspecté(s) depuis plus de 12 mois.`),
        K.bullet(E() ? `${risky.length} asset(s) exposed to a high flood hazard or in critical condition.` : `${risky.length} ouvrage(s) exposé(s) à un aléa d’inondation élevé ou en état critique.`)] },
      { title: E() ? '2. Inventory' : '2. Inventaire', build: (K) => [K.table([E() ? 'Family' : 'Famille', E() ? 'Assets' : 'Ouvrages', E() ? 'Repair needs' : 'Besoins', E() ? 'Average traffic (AADT)' : 'Trafic moyen (TMJA)'],
        fams.map((f) => { const xs = As.filter((a) => a.famille === f); const tr = xs.filter((a) => a.tmja != null); return [tv(f), xs.length, money(xs.reduce((x, a) => x + a.cout, 0)), tr.length ? fmt(Math.round(tr.reduce((x, a) => x + a.tmja, 0) / tr.length)) : '—']; }), [1, 2, 3])] },
      { title: E() ? '3. Condition' : '3. État', build: (K) => [K.p(E() ? 'Rating scale: 1 Good; 2 Fair (minor defects); 3 Poor (function impaired, no imminent safety risk); 4 Critical (imminent safety risk, and only then, including a track whose closures isolate villages): restriction or closure recommended.' : 'Échelle : 1 Bon ; 2 Moyen (désordres légers) ; 3 Dégradé (fonction altérée, sans risque sécuritaire imminent) ; 4 Critique (risque sécuritaire imminent, et seulement dans ce cas, y compris une piste dont les coupures isolent des villages) : restriction ou fermeture recommandée.', { i: true }), K.img(c1),
        K.table([E() ? 'Family' : 'Famille', ...etats.map((e) => tv(e))], fams.map((f) => [tv(f), ...etats.map((e) => As.filter((a) => a.famille === f && a.etat === e).length)]), [1, 2, 3, 4]),
        K.h2(E() ? 'Pavement roughness (IRI)' : 'Uni de la chaussée (IRI)'),
        K.table(['Code', E() ? 'Type' : 'Type', E() ? 'Condition' : 'État', 'IRI (m/km)', E() ? 'Source' : 'Source'], As.filter(inHdm).map((a) => [a.code, tv(a.type), tv(a.etat), iriStr(a), a.iri != null && a.iri !== '' ? (E() ? 'measured' : 'mesuré') : (E() ? 'derived from rating (fictitious)' : 'déduit de la note (fictif)')]), [3]),
        K.h2(E() ? 'Age of inspections' : 'Ancienneté des inspections'),
        K.table([E() ? 'Age' : 'Ancienneté', E() ? 'Assets' : 'Ouvrages'], [[E() ? 'under 6 months' : 'moins de 6 mois', As.filter((a) => monthsSince(a.inspection) <= 6).length], ['6–12 ' + (E() ? 'months' : 'mois'), As.filter((a) => { const k = monthsSince(a.inspection); return k > 6 && k <= 12; }).length], [E() ? 'over 12 months' : 'plus de 12 mois', old.length]], [1])] },
      { title: E() ? '4. Level of service' : '4. Niveau de service', build: (K) => [K.p(E() ? 'Assets serving the most farm households.' : 'Ouvrages desservant le plus de ménages agricoles.'),
        K.table(['Code', E() ? 'Households' : 'Ménages', E() ? 'Farm produce (t/yr)' : 'Produits agricoles (t/an)', E() ? 'Closure days / yr' : 'Jours de coupure / an', E() ? 'Efficiency' : 'Efficacité'],
          [...As].sort((x, y) => ((y.impact && y.impact.hh) || 0) - ((x.impact && x.impact.hh) || 0)).slice(0, 10).map((a) => [a.code, fmt((a.impact && a.impact.hh) || 0), fmt((kpi(a, /^Produits agricoles/) || {}).v || 0), (kpi(a, /^Jours de coupure/) || {}).v ?? '—', pct(a.impact && a.impact.eff)]), [1, 2, 3, 4])] },
      { title: E() ? '5. Risks' : '5. Risques', build: (K) => [K.table(['Code', E() ? 'Condition' : 'État', E() ? 'Flood hazard' : 'Aléa inondation', E() ? 'Soil' : 'Sol'], risky.map((a) => [a.code, tv(a.etat), pct(a.flood), tv(a.sol || '')]), [2])] },
      { title: E() ? '6. Needs and cost of inaction' : '6. Besoins et coût de l’inaction', build: (K) => [K.img(c2), K.p(E() ? 'Ten highest priorities (weighted ranking of the platform).' : 'Dix premières priorités (classement pondéré de la plateforme).'),
        K.table([E() ? 'Rank' : 'Rang', 'Code', E() ? 'Condition' : 'État', E() ? 'Cost' : 'Coût', E() ? 'Inaction / yr' : 'Inaction / an', 'Score'], top.map((a) => [a.rank, a.code, tv(a.etat), money(a.cout), money(a.inaction || 0), a.score]), [0, 3, 4, 5])] },
      { title: E() ? '7. Recommendations' : '7. Recommandations', build: (K) => [
        ...(crit.length ? [K.bullet(E() ? `Treat the critical assets first: ${crit.map((a) => a.code).join(', ')}.` : `Traiter en priorité les ouvrages critiques : ${crit.map((a) => a.code).join(', ')}.`)] : []),
        ...(old.length ? [K.bullet(E() ? `Inspect the assets not visited for over 12 months: ${old.map((a) => a.code).join(', ')}.` : `Inspecter les ouvrages non visités depuis plus de 12 mois : ${old.map((a) => a.code).join(', ')}.`)] : []),
        ...(defIri.length ? [K.bullet(E() ? `Measure the IRI of ${defIri.length} road section(s) whose value is still derived from the rating.` : `Mesurer l’IRI de ${defIri.length} section(s) routière(s) dont la valeur est encore déduite de la note.`)] : []),
        K.bullet(E() ? `Fund the ranked programme within the envelope (see the “Programming within the envelope” workbook).` : `Financer le programme classé dans l’enveloppe (voir le classeur « Programmation sous enveloppe »).`)] },
      { title: E() ? 'Annex — Asset records' : 'Annexe — Fiches des ouvrages', build: (K) => As.flatMap((a) => [K.h2(`${a.code} — ${a.name || tv(a.type)}`), K.kv([
        [E() ? 'Family / type' : 'Famille / type', `${tv(a.famille)} — ${tv(a.type)}`], [E() ? 'Condition' : 'État', `${tv(a.etat)} (${a.note}/4) · IRI ${iriStr(a)}`], [E() ? 'Last inspection' : 'Dernière inspection', a.inspection || '—'],
        [E() ? 'Repair cost' : 'Coût de remise en état', money(a.cout)], [E() ? 'Cost of inaction / yr' : 'Coût de l’inaction / an', money(a.inaction || 0)], [E() ? 'Traffic (AADT)' : 'Trafic (TMJA)', a.tmja == null ? '—' : fmt(a.tmja)],
        [E() ? 'Flood hazard / soil' : 'Aléa / sol', `${pct(a.flood)} · ${tv(a.sol || '')}`], [E() ? 'Funding' : 'Financement', tv(a.financement)], [E() ? 'Notes' : 'Observations', a.obs || '—']])]) },
    ];
    return { blob: await writeDocx(rep, m, S), name: m.file('docx') };
  }

  /* 2. asset register (workbook) */
  async function rRegistre(rep) {
    const m = meta(rep), As = A();
    const log = (store.state.log || []).filter((l) => As.some((a) => a.code === l.code));
    const nameOf = (id) => (MEMBERS.find((x) => x.id === id) || {}).name || id;
    const sheets = [
      { name: E() ? 'Assets' : 'Ouvrages', desc: E() ? 'One row per asset, all fields.' : 'Une ligne par ouvrage, tous les champs.', cols: [
        { h: 'Code', k: 'code', w: 10 }, { h: E() ? 'Asset' : 'Ouvrage', k: 'name', w: 30 }, { h: E() ? 'Family' : 'Famille', k: 'fam', w: 18 }, { h: 'Type', k: 'type', w: 26 },
        { h: E() ? 'Rating (1–4)' : 'Note (1–4)', k: 'note', w: 10 }, { h: E() ? 'Condition' : 'État', k: 'etat', w: 12 }, { h: 'IRI (m/km)', k: 'iri', w: 11, fmt: '0.0' }, { h: E() ? 'IRI source' : 'Source IRI', k: 'iris', w: 18 },
        { h: E() ? 'Repair cost (GNF)' : 'Coût de remise en état (GNF)', k: 'cout', w: 20, fmt: '#,##0' }, { h: E() ? 'Inaction / yr (GNF)' : 'Inaction / an (GNF)', k: 'inac', w: 20, fmt: '#,##0' },
        { h: E() ? 'AADT' : 'TMJA', k: 'tmja', w: 10, fmt: '#,##0' }, { h: E() ? 'Last inspection' : 'Dernière inspection', k: 'insp', w: 14 }, { h: E() ? 'Year built' : 'Mise en service', k: 'annee', w: 12 },
        { h: E() ? 'Flood hazard' : 'Aléa inondation', k: 'flood', w: 12, fmt: '0%' }, { h: E() ? 'Soil' : 'Sol', k: 'sol', w: 18 }, { h: E() ? 'Funding' : 'Financement', k: 'fin', w: 24 },
        { h: 'Score', k: 'score', w: 8 }, { h: E() ? 'Rank' : 'Rang', k: 'rank', w: 8 }, { h: 'Latitude', k: 'lat', w: 11, fmt: '0.00000' }, { h: 'Longitude', k: 'lon', w: 11, fmt: '0.00000' }, { h: E() ? 'Notes' : 'Observations', k: 'obs', w: 40 }],
        rows: As.map((a) => ({ code: a.code, name: a.name || '', fam: tv(a.famille), type: tv(a.type), note: a.note, etat: tv(a.etat), iri: iriOf(a), iris: !inHdm(a) ? (E() ? 'n/a (structure)' : 's.o. (ouvrage d’art)') : a.iri != null && a.iri !== '' ? (E() ? 'measured' : 'mesuré') : (E() ? 'derived (fictitious)' : 'déduit (fictif)'),
          cout: a.cout, inac: a.inaction || 0, tmja: a.tmja ?? null, insp: a.inspection || '', annee: a.annee ?? '', flood: a.flood || 0, sol: tv(a.sol || ''), fin: tv(a.financement || ''), score: a.score, rank: a.rank, lat: a.lat, lon: a.lon, obs: a.obs || '' })) },
      { name: E() ? 'Change log' : 'Journal', desc: E() ? 'Changes recorded in the register.' : 'Modifications enregistrées au registre.', cols: [{ h: 'Date', k: 'w', w: 18 }, { h: E() ? 'By' : 'Par', k: 'by', w: 24 }, { h: 'Code', k: 'c', w: 10 }, { h: E() ? 'Change' : 'Modification', k: 'what', w: 90 }],
        rows: log.slice().reverse().map((l) => ({ w: l.when, by: nameOf(l.who) || l.who, c: l.code, what: l.what })) },
    ];
    return { blob: await writeXlsx(rep, m, sheets), name: m.file('xlsx') };
  }

  /* 3. programming within the envelope */
  async function rProg(rep) {
    const m = meta(rep), ranked = ctx.ranked().filter((a) => A().includes(a)), env = ctx.budget();
    const total = ranked.reduce((x, a) => x + a.cout, 0);
    const scen = [0.25, 0.5, 0.75, 1].map((f) => { let left = total * f, n = 0, c = 0, inac = 0; for (const a of ranked) if (a.cout <= left) { left -= a.cout; n += 1; c += a.cout; inac += a.inaction || 0; } return { f, env: Math.round(total * f), n, c, inac }; });
    const fund = ranked.filter((a) => a.funded);
    const sheets = [
      { name: E() ? 'Programme' : 'Programme', desc: E() ? `Assets ranked by score; selected within the envelope of ${money(env)}.` : `Ouvrages classés par score ; retenus dans l’enveloppe de ${money(env)}.`, cols: [
        { h: E() ? 'Rank' : 'Rang', k: 'r', w: 7 }, { h: 'Code', k: 'c', w: 10 }, { h: E() ? 'Asset' : 'Ouvrage', k: 'n', w: 30 }, { h: E() ? 'Condition' : 'État', k: 'e', w: 12 }, { h: 'Score', k: 's', w: 8 },
        { h: E() ? 'Cost (GNF)' : 'Coût (GNF)', k: 'cout', w: 18, fmt: '#,##0' }, { h: E() ? 'Cumulative (GNF)' : 'Cumul (GNF)', k: 'cum', w: 18, fmt: '#,##0' }, { h: E() ? 'Selected' : 'Retenu', k: 'f', w: 10 }, { h: E() ? 'Inaction avoided / yr (GNF)' : 'Inaction évitée / an (GNF)', k: 'inac', w: 22, fmt: '#,##0' }],
        rows: ranked.map((a) => ({ r: a.rank, c: a.code, n: a.name || tv(a.type), e: tv(a.etat), s: a.score, cout: a.cout, cum: a.cum, f: a.funded ? (E() ? 'yes' : 'oui') : (E() ? 'no' : 'non'), inac: a.funded ? a.inaction || 0 : 0 })) },
      { name: E() ? 'Summary' : 'Synthèse', desc: E() ? 'Envelope, selection and avoided inaction.' : 'Enveloppe, sélection et inaction évitée.', cols: [{ h: E() ? 'Item' : 'Élément', k: 'k', w: 40 }, { h: E() ? 'Value' : 'Valeur', k: 'v', w: 22, fmt: '#,##0' }],
        rows: [{ k: E() ? 'Envelope (GNF)' : 'Enveloppe (GNF)', v: env }, { k: E() ? 'Assets selected' : 'Ouvrages retenus', v: fund.length }, { k: E() ? 'Cost selected (GNF)' : 'Coût retenu (GNF)', v: fund.reduce((x, a) => x + a.cout, 0) },
          { k: E() ? 'Inaction avoided per year (GNF)' : 'Inaction évitée par an (GNF)', v: fund.reduce((x, a) => x + (a.inaction || 0), 0) }, { k: E() ? 'Total needs (GNF)' : 'Besoins totaux (GNF)', v: total }] },
      { name: E() ? 'Scenarios' : 'Scénarios', desc: E() ? 'Envelopes of 25, 50, 75 and 100 % of the needs.' : 'Enveloppes de 25, 50, 75 et 100 % des besoins.', cols: [{ h: E() ? 'Share of needs' : 'Part des besoins', k: 'f', w: 16, fmt: '0%' }, { h: E() ? 'Envelope (GNF)' : 'Enveloppe (GNF)', k: 'env', w: 20, fmt: '#,##0' },
        { h: E() ? 'Assets' : 'Ouvrages', k: 'n', w: 10 }, { h: E() ? 'Cost (GNF)' : 'Coût (GNF)', k: 'c', w: 20, fmt: '#,##0' }, { h: E() ? 'Inaction avoided / yr (GNF)' : 'Inaction évitée / an (GNF)', k: 'inac', w: 24, fmt: '#,##0' }], rows: scen },
    ];
    return { blob: await writeXlsx(rep, m, sheets), name: m.file('xlsx') };
  }

  /* 4. project sheet */
  async function rFiche(rep, pid) {
    const p = projects().find((x) => x.id === pid), m = meta(rep, `${pcode(p)} — ${nm(p.name)}`);
    const rows = R().ficheRows(p);
    const S = [{ title: E() ? 'Project sheet' : 'Fiche projet', build: (K) => [K.kv(rows), K.p(E() ? 'Fields filled in from the register, the map, the documents and the cycle; free text by the sector ministry.' : 'Champs alimentés par le registre, la carte, la GED et le cycle ; textes libres saisis par le ministère sectoriel.', { i: true })] }];
    return { blob: await writeDocx(rep, m, S), name: m.file('docx', pcode(p)) };
  }

  /* 5. project progress report */
  function pending(p) {
    const api = R(), out = [];
    if (api.closed(p)) return out;
    const i = p.step, def = STEPS[i];
    if (def.gate) { for (const k of ['btap', 'acgp', 'dgip']) if (!(p.avis || {})[k]) out.push([api.act(k), k === 'dgip' ? (E() ? 'PIP decision' : 'Décision d’inscription au PIP') : (E() ? 'Opinion at the PIP gate' : 'Avis à la porte PIP')]); return out; }
    p.steps[i].d.forEach((d, j) => {
      const dv = def.deliv[j];
      const who = d.st === 's0' ? dv.prod.map((r) => api.act(api.need(p, i, r))).join(' / ') : d.st === 's1' ? api.act(dv.ver[d.vi]) : d.st === 'ver' ? api.act(api.need(p, i, dv.acc)) : null;
      if (who) out.push([who, `${nm(dv)} — ${api.DST_L[d.st]} (${api.rev(d)})`]);
    });
    const bl = api.blockers(p, i);
    out.push([api.act(api.need(p, i, def.val)), bl.length ? `${E() ? 'Validate the step once' : 'Valider l’étape une fois levés'} : ${bl.join(' ; ')}` : (E() ? 'Validate the step' : 'Valider l’étape')]);
    if (p.susp) out.push([api.act('acgp'), E() ? `Lift the suspension (${p.susp.motif})` : `Lever la suspension (${p.susp.motif})`]);
    return out;
  }
  async function rAvancement(rep, pid) {
    const api = R(), p = projects().find((x) => x.id === pid), m = meta(rep, `${pcode(p)} — ${nm(p.name)}`);
    const dates = api.plan(p.start), fin = p.fin || {};
    const cur = Math.min(p.step, STEPS.length - 1);
    const issues = []; p.steps.forEach((x, i) => (STEPS[i].checks || api.checksOf(p, i)).forEach((c, j) => { const st = x.c[j]; if (st && (st.s === 'nc' || st.s === 'res')) issues.push([nm(STEPS[i].n), nm(c), api.ST_L[st.s], st.note || '—']); }));
    const delivs = []; p.steps.forEach((x, i) => x.d.forEach((d, j) => { const last = d.av.at(-1); if (d.st !== 's0' || d.idx > 1 || last) delivs.push([nm(STEPS[i].n), nm(STEPS[i].deliv[j]), api.DST_L[d.st], api.rev(d), last ? `${api.act(last.role)} : ${api.AV_L[last.v]}${last.motif ? ` — ${last.motif}` : ''}` : '—']); }));
    const chart = fin.inscrit ? chartPng({ title: E() ? 'Financial execution' : 'Exécution financière', labels: [E() ? 'Entered' : 'Inscrit', E() ? 'Committed' : 'Engagé', E() ? 'Disbursed' : 'Décaissé'], series: [{ name: '', color: '#2D4A99', values: [fin.inscrit, fin.engage, fin.decaisse], fmt: money }] }) : null;
    const dao = p.steps[STEPS.findIndex((x) => x.k === 'dao')];
    const S = [
      { title: E() ? '1. Identification' : '1. Identification', build: (K) => [K.kv([['Code', pcode(p)], [E() ? 'Title' : 'Intitulé', nm(p.name)], [E() ? 'Owner' : 'Maître d’ouvrage', ctx.moaLabel(p.moa)], ...(p.mod ? [[E() ? 'Delegated owner' : 'Maîtrise d’ouvrage déléguée', 'AGEROUTE']] : []),
        [E() ? 'Assets' : 'Ouvrages', p.codes.join(', ') || (p.neuf ? tv(p.neuf.type) : '—')], [E() ? 'Funding' : 'Financement', fin.src === 'ptf' ? fin.ptf : (E() ? 'National budget' : 'Budget national')], [E() ? 'PIP entry' : 'Inscription au PIP', fin.annee ? String(fin.annee) : (E() ? 'not entered' : 'non inscrit')]])] },
      { title: E() ? '2. Summary' : '2. Résumé', build: (K) => [K.p(E() ? `Phase ${nm(PHASES[api.phaseOf(p)])}${api.closed(p) ? '' : `, step ${cur + 1}/${STEPS.length} — ${nm(STEPS[cur].n)}`}. Works progress ${p.pct} %. Amount ${money(api.amountOf(p))}.` : `Phase ${nm(PHASES[api.phaseOf(p)])}${api.closed(p) ? '' : `, étape ${cur + 1}/${STEPS.length} — ${nm(STEPS[cur].n)}`}. Avancement des travaux ${p.pct} %. Montant ${money(api.amountOf(p))}.`),
        ...(p.susp ? [K.p(E() ? `Suspended by ACGP on ${p.susp.when}: ${p.susp.motif}` : `Suspendu par l’ACGP le ${p.susp.when} : ${p.susp.motif}`, { b: true, color: 'A33A3A' })] : [])] },
      { title: E() ? '3. Physical progress' : '3. Avancement physique', build: (K) => [K.table([E() ? 'Phase' : 'Phase', E() ? 'Step' : 'Étape', E() ? 'Planned' : 'Prévu', E() ? 'Status' : 'Statut', E() ? 'Validated by / on' : 'Validé par / le'],
        STEPS.map((st, i) => [nm(PHASES[st.ph]), `${i + 1}. ${nm(st.n)}`, dates[i], p.steps[i].v ? (E() ? 'validated' : 'validée') : i === p.step && !api.closed(p) ? (E() ? 'in progress' : 'en cours') : (E() ? 'upcoming' : 'à venir'), p.steps[i].v ? `${p.steps[i].v.by}, ${String(p.steps[i].v.when).slice(0, 10)}` : '—']))] },
      { title: E() ? '4. Financial progress' : '4. Avancement financier', build: (K) => [K.table([E() ? 'Entered' : 'Inscrit', E() ? 'Committed' : 'Engagé', E() ? 'Disbursed' : 'Décaissé', E() ? 'Disbursed / entered' : 'Décaissé / inscrit'], [[money(fin.inscrit || 0), money(fin.engage || 0), money(fin.decaisse || 0), fin.inscrit ? pct(fin.decaisse / fin.inscrit) : '—']], [0, 1, 2, 3]), ...(chart ? [K.img(chart)] : [K.p(E() ? 'Not yet entered in the PIP.' : 'Projet non encore inscrit au PIP.', { i: true })])] },
      { title: E() ? '5. Procurement' : '5. Passation', build: (K) => [K.p(dao.v ? (E() ? `Procurement step validated by ${dao.v.by} on ${String(dao.v.when).slice(0, 10)}.` : `Étape de passation validée par ${dao.v.by} le ${String(dao.v.when).slice(0, 10)}.`) : (E() ? 'Procurement step not validated yet.' : 'Étape de passation non encore validée.')),
        K.table([E() ? 'Deliverable' : 'Livrable', E() ? 'Status' : 'Statut', E() ? 'Revision' : 'Révision'], STEPS.find((x) => x.k === 'dao').deliv.map((dv, j) => [nm(dv), api.DST_L[dao.d[j].st], api.rev(dao.d[j])]))] },
      { title: E() ? '6. Quality' : '6. Qualité', build: (K) => [K.h2(E() ? 'Deliverables and opinions' : 'Livrables et avis'), delivs.length ? K.table([E() ? 'Step' : 'Étape', E() ? 'Deliverable' : 'Livrable', E() ? 'Status' : 'Statut', E() ? 'Rev.' : 'Rév.', E() ? 'Last opinion' : 'Dernier avis'], delivs) : K.p('—'),
        K.h2(E() ? 'Snags and non-conformities' : 'Réserves et non-conformités'), issues.length ? K.table([E() ? 'Step' : 'Étape', E() ? 'Checkpoint' : 'Point de contrôle', E() ? 'Status' : 'Statut', E() ? 'Note' : 'Observation'], issues) : K.p(E() ? 'None.' : 'Aucune.')] },
      { title: E() ? '7. Risks and suspensions' : '7. Risques et suspensions', build: (K) => [K.p(p.fiche.risk || (E() ? 'No specific risk recorded.' : 'Aucun risque particulier consigné.')), K.p(p.susp ? (E() ? `Ongoing suspension: ${p.susp.motif}` : `Suspension en cours : ${p.susp.motif}`) : (E() ? 'No ongoing suspension.' : 'Aucune suspension en cours.'))] },
      { title: E() ? '8. Schedule' : '8. Calendrier', build: (K) => [K.table([E() ? 'Step' : 'Étape', E() ? 'Planned start' : 'Début prévu', E() ? 'Duration (months)' : 'Durée (mois)'], STEPS.map((st, i) => [i, st]).filter(([i]) => !p.steps[i].v).map(([i, st]) => [nm(st.n), dates[i], st.m]), [2])] },
      { title: E() ? '9. Decisions expected' : '9. Décisions attendues', build: (K) => { const pd = pending(p); return [pd.length ? K.table([E() ? 'Actor' : 'Acteur', E() ? 'Expected' : 'Attendu'], pd) : K.p(E() ? 'None.' : 'Aucune.')]; } },
      { title: E() ? 'Annex — Project journal' : 'Annexe — Journal du projet', build: (K) => [p.hist.length ? K.table(['Date', E() ? 'By' : 'Par', E() ? 'Event' : 'Événement'], p.hist.slice().reverse().map((h) => [h.when, h.who, h.what])) : K.p('—')] },
    ];
    return { blob: await writeDocx(rep, m, S), name: m.file('docx', pcode(p)) };
  }

  /* 6. deliverables register (ISO 19650-2) */
  async function rLivrables(rep, pid) {
    const api = R(), Ps = pid ? projects().filter((x) => x.id === pid) : projects();
    const m = meta(rep, pid ? pcode(Ps[0]) : '');
    const rows = [];
    for (const p of Ps) p.steps.forEach((x, i) => x.d.forEach((d, j) => {
      const dv = STEPS[i].deliv[j], last = d.av.at(-1);
      rows.push({ prj: pcode(p), id: `${pcode(p).replace(/-/g, '')}-${STEPS[i].k.toUpperCase()}-${String(j + 1).padStart(2, '0')}`, ph: nm(PHASES[STEPS[i].ph]), st: nm(STEPS[i].n), dl: nm(dv),
        prod: dv.prod.map((r) => api.act(api.need(p, i, r))).join(' / '), ver: dv.ver.map((r) => api.act(r)).join(' → '), acc: api.act(api.need(p, i, dv.acc)), status: api.DST_L[d.st], rev: api.rev(d),
        av: last ? `${api.act(last.role)} : ${api.AV_L[last.v]}` : '', mot: last ? last.motif || '' : '', date: (d.acc && d.acc.when) || (last && last.when) || '' });
    }));
    const g = ctx.ged && ctx.ged();
    const docs = g ? Ps.flatMap((p) => g.docsFor(p.id).map((d) => ({ prj: pcode(p), code: g.codeOf(d), t: nm(d.title), type: d.type, ph: d.phase, st: d.status, rev: g.revOf ? g.revOf(d) : '', date: (d.versions.at(-1) || {}).date || '' }))) : [];
    const sheets = [
      { name: E() ? 'Deliverables' : 'Livrables', desc: E() ? 'One row per deliverable of the cycle: status S0 → S1 → checked → A1 → archived; revisions P01, P02… then C01.' : 'Une ligne par livrable du cycle : statut S0 → S1 → vérifié → A1 → archivé ; révisions P01, P02… puis C01.', cols: [
        { h: E() ? 'Project' : 'Projet', k: 'prj', w: 12 }, { h: E() ? 'Container ID' : 'Identifiant du conteneur', k: 'id', w: 22 }, { h: 'Phase', k: 'ph', w: 14 }, { h: E() ? 'Step' : 'Étape', k: 'st', w: 22 }, { h: E() ? 'Deliverable' : 'Livrable', k: 'dl', w: 40 },
        { h: E() ? 'Producer' : 'Producteur', k: 'prod', w: 22 }, { h: E() ? 'Checkers' : 'Vérificateurs', k: 'ver', w: 26 }, { h: E() ? 'Accepter' : 'Accepteur', k: 'acc', w: 22 }, { h: E() ? 'Status' : 'Statut', k: 'status', w: 24 },
        { h: E() ? 'Revision' : 'Révision', k: 'rev', w: 9 }, { h: E() ? 'Last opinion' : 'Dernier avis', k: 'av', w: 26 }, { h: E() ? 'Reason' : 'Motif', k: 'mot', w: 36 }, { h: 'Date', k: 'date', w: 12 }], rows },
      { name: E() ? 'EDMS documents' : 'Documents GED', desc: E() ? 'Documents filed in the EDMS for these projects (ISO 19650 naming).' : 'Documents classés dans la GED pour ces projets (nommage ISO 19650).', cols: [
        { h: E() ? 'Project' : 'Projet', k: 'prj', w: 12 }, { h: E() ? 'ISO 19650 code' : 'Code ISO 19650', k: 'code', w: 38 }, { h: E() ? 'Title' : 'Titre', k: 't', w: 44 }, { h: 'Type', k: 'type', w: 8 }, { h: 'Phase', k: 'ph', w: 10 }, { h: E() ? 'Status' : 'Statut', k: 'st', w: 12 }, { h: E() ? 'Revision' : 'Révision', k: 'rev', w: 10 }, { h: 'Date', k: 'date', w: 12 }], rows: docs },
    ];
    return { blob: await writeXlsx(rep, m, sheets), name: m.file('xlsx', pid ? pcode(Ps[0]) : '') };
  }

  /* 7. half-yearly PIP report */
  async function rSemestriel(rep, per) {
    const api = R(), D = api.ccip(), m = meta(rep, per);
    const [y, sN] = per.split('-S'); const from = `${y}-${sN === '1' ? '01' : '07'}-01`, to = `${y}-${sN === '1' ? '06-30' : '12-31'}`;
    const inP = (d) => d && d >= from && d <= to;
    const Ps = projects();
    const pip = D.pip.filter((p) => Ps.includes(p));
    const sum = (f) => pip.reduce((x, p) => x + (p.fin[f] || 0), 0);
    const met = D.ind.filter((x) => x.ok === true).length, notMet = D.ind.filter((x) => x.ok === false);
    const decisions = Ps.flatMap((p) => Object.entries(p.avis || {}).filter(([, v]) => inP(v.when)).map(([k, v]) => [pcode(p), api.act(k), api.GV_L[v.v], v.when]));
    const ideas = api.ideas();
    const late = D.conflicts.filter((c) => c.late), susp = Ps.filter((p) => p.susp);
    const chart = pip.length ? chartPng({ title: E() ? 'Execution by project' : 'Exécution par projet', labels: pip.map((p) => pcode(p)), series: [{ name: E() ? 'Entered' : 'Inscrit', color: '#A9BFE6', values: pip.map((p) => p.fin.inscrit || 0), fmt: money }, { name: E() ? 'Disbursed' : 'Décaissé', color: '#2D4A99', values: pip.map((p) => p.fin.decaisse || 0), fmt: money }] }) : null;
    const lab = (ok) => (ok === 'follow' ? D.labels.follow : ok == null ? D.labels.noData : ok ? D.labels.met : D.labels.notMet);
    const S = [
      { title: E() ? '1. Summary' : '1. Synthèse', build: (K) => [K.p(E() ? `${pip.length} project(s) in the PIP for ${money(sum('inscrit'))} entered, ${money(sum('engage'))} committed and ${money(sum('decaisse'))} disbursed (${sum('inscrit') ? pct(sum('decaisse') / sum('inscrit')) : '—'}).` : `${pip.length} projet(s) inscrit(s) au PIP pour ${money(sum('inscrit'))} inscrits, ${money(sum('engage'))} engagés et ${money(sum('decaisse'))} décaissés (${sum('inscrit') ? pct(sum('decaisse') / sum('inscrit')) : '—'}).`),
        K.bullet(E() ? `${met} indicator(s) out of 6 met.` : `${met} indicateur(s) sur 6 atteint(s).`), K.bullet(E() ? `${decisions.length} opinion(s) or decision(s) at the PIP gate during the half-year.` : `${decisions.length} avis ou décision(s) à la porte PIP au cours du semestre.`), K.bullet(E() ? `${late.length} dispute(s) open for more than 30 days; ${susp.length} suspended project(s).` : `${late.length} conflit(s) ouvert(s) depuis plus de 30 jours ; ${susp.length} projet(s) suspendu(s).`)] },
      { title: E() ? '2. Consolidated PIP' : '2. PIP consolidé', build: (K) => [K.table([E() ? 'Year' : 'Année', E() ? 'Ministry' : 'Ministère', 'Source', E() ? 'Projects' : 'Projets', E() ? 'Entered' : 'Inscrit', E() ? 'Committed' : 'Engagé', E() ? 'Disbursed' : 'Décaissé'],
        D.pipGroups.map((g) => [g.year, g.min, g.src, g.projects.map(pcode).join(', '), money(g.inscrit), money(g.engage), money(g.decaisse)]), [4, 5, 6])] },
      { title: E() ? '3. Execution by project' : '3. Exécution par projet', build: (K) => [...(chart ? [K.img(chart)] : []), K.table(['Code', E() ? 'Step' : 'Étape', E() ? 'Works' : 'Travaux', E() ? 'Entered' : 'Inscrit', E() ? 'Disbursed' : 'Décaissé', E() ? 'Rate' : 'Taux'],
        pip.map((p) => [pcode(p), api.closed(p) ? nm(PHASES[4]) : nm(STEPS[p.step].n), `${p.pct} %`, money(p.fin.inscrit), money(p.fin.decaisse), p.fin.inscrit ? pct(p.fin.decaisse / p.fin.inscrit) : '—']), [2, 3, 4, 5])] },
      { title: E() ? '4. Performance indicators' : '4. Indicateurs de performance', build: (K) => [K.table([E() ? 'Indicator' : 'Indicateur', E() ? 'Target' : 'Cible', E() ? 'Value' : 'Valeur', E() ? 'Owner' : 'Responsable', E() ? 'Status' : 'Statut'], D.ind.map((x) => [x.label, x.target, x.value, x.owner, lab(x.ok)])), K.p(E() ? 'Fictitious values computed on the demonstration projects; no baseline is made up.' : 'Valeurs fictives calculées sur les projets de démonstration ; aucune valeur de référence n’est inventée.', { i: true })] },
      { title: E() ? '5. Project preparation' : '5. Maturation des projets', build: (K) => [K.p(E() ? `${ideas.filter((i) => i.status === 'idee').length} idea(s) in the three-year programme; ${Ps.filter((p) => !api.closed(p) && STEPS[p.step].gate).length} project(s) at the PIP gate.` : `${ideas.filter((i) => i.status === 'idee').length} idée(s) au programme triennal ; ${Ps.filter((p) => !api.closed(p) && STEPS[p.step].gate).length} projet(s) à la porte PIP.`),
        decisions.length ? K.table(['Code', E() ? 'Actor' : 'Acteur', E() ? 'Opinion / decision' : 'Avis / décision', 'Date'], decisions) : K.p(E() ? 'No opinion or decision during the half-year.' : 'Aucun avis ni décision au cours du semestre.')] },
      { title: E() ? '6. Disputes and arbitration' : '6. Conflits et arbitrages', build: (K) => [K.table([E() ? 'Referral' : 'Saisine', E() ? 'Parties' : 'Parties', E() ? 'Project' : 'Projet', E() ? 'Subject' : 'Objet', E() ? 'Decision' : 'Décision', E() ? 'Time' : 'Délai'],
        D.conflicts.map((c) => [c.date, c.parties, c.proj, c.obj, c.dec || (E() ? 'open' : 'ouvert'), `${c.days} ${E() ? 'd' : 'j'}`]))] },
      { title: E() ? '7. Difficulties and recommendations' : '7. Difficultés et recommandations', build: (K) => [
        ...notMet.map((x) => K.bullet(E() ? `Indicator not met — ${x.label} (${x.value}, target ${x.target}).` : `Indicateur non atteint — ${x.label} (${x.value}, cible ${x.target}).`)),
        ...late.map((c) => K.bullet(E() ? `Arbitrate the dispute on ${c.proj}, open for ${c.days} days.` : `Arbitrer le conflit relatif à ${c.proj}, ouvert depuis ${c.days} jours.`)),
        ...susp.map((p) => K.bullet(E() ? `Lift or confirm the suspension of ${pcode(p)} (${p.susp.motif}).` : `Lever ou confirmer la suspension de ${pcode(p)} (${p.susp.motif}).`)),
        ...(notMet.length || late.length || susp.length ? [] : [K.p(E() ? 'No major difficulty reported.' : 'Aucune difficulté majeure signalée.')])] },
      { title: E() ? 'Annex — Collaboration protocols' : 'Annexe — Protocoles de collaboration', build: (K) => [K.table([E() ? 'Parties' : 'Parties', E() ? 'Status' : 'Statut', 'Date'], D.protocols.map((x) => [`${x.a} — ${x.b}`, x.stLabel, x.when || '—']))] },
    ];
    return { blob: await writeDocx(rep, m, S), name: m.file('docx', per) };
  }

  /* 8. CCIP dashboard (workbook) */
  async function rCcip(rep) {
    const api = R(), D = api.ccip(), m = meta(rep);
    const lab = (ok) => (ok === 'follow' ? D.labels.follow : ok == null ? D.labels.noData : ok ? D.labels.met : D.labels.notMet);
    const sheets = [
      { name: E() ? 'Indicators' : 'Indicateurs', desc: E() ? 'The six indicators of the integrated framework.' : 'Les six indicateurs du cadre intégré.', cols: [{ h: E() ? 'Indicator' : 'Indicateur', k: 'label', w: 60 }, { h: E() ? 'Target' : 'Cible', k: 'target', w: 10 }, { h: E() ? 'Value' : 'Valeur', k: 'value', w: 14 }, { h: E() ? 'Calculation' : 'Calcul', k: 'calc', w: 50 }, { h: E() ? 'Owner' : 'Responsable', k: 'owner', w: 14 }, { h: E() ? 'Status' : 'Statut', k: 'stt', w: 14 }],
        rows: D.ind.map((x) => ({ ...x, stt: lab(x.ok) })) },
      { name: E() ? 'Disputes' : 'Conflits', desc: E() ? 'Dispute register; alert beyond 30 days.' : 'Registre des conflits ; alerte au-delà de 30 jours.', cols: [{ h: E() ? 'Referral' : 'Saisine', k: 'date', w: 12 }, { h: E() ? 'Referred by' : 'Saisi par', k: 'by', w: 20 }, { h: E() ? 'Parties' : 'Parties', k: 'parties', w: 20 }, { h: E() ? 'Project' : 'Projet', k: 'proj', w: 12 }, { h: E() ? 'Subject' : 'Objet', k: 'obj', w: 60 }, { h: E() ? 'Decision' : 'Décision', k: 'dec', w: 50 }, { h: E() ? 'Resolution' : 'Résolution', k: 'res', w: 12 }, { h: E() ? 'Days' : 'Jours', k: 'days', w: 8 }, { h: E() ? 'Over 30 days' : 'Plus de 30 j', k: 'lt', w: 12 }],
        rows: D.conflicts.map((c) => ({ ...c, lt: c.late ? (E() ? 'yes' : 'oui') : '' })) },
      { name: E() ? 'Consolidated PIP' : 'PIP consolidé', desc: E() ? 'By year, ministry and source.' : 'Par année, ministère et source.', cols: [{ h: E() ? 'Year' : 'Année', k: 'year', w: 8 }, { h: E() ? 'Ministry' : 'Ministère', k: 'min', w: 10 }, { h: 'Source', k: 'src', w: 28 }, { h: E() ? 'Projects' : 'Projets', k: 'pj', w: 30 }, { h: E() ? 'Entered (GNF)' : 'Inscrit (GNF)', k: 'inscrit', w: 18, fmt: '#,##0' }, { h: E() ? 'Committed (GNF)' : 'Engagé (GNF)', k: 'engage', w: 18, fmt: '#,##0' }, { h: E() ? 'Disbursed (GNF)' : 'Décaissé (GNF)', k: 'decaisse', w: 18, fmt: '#,##0' }],
        rows: D.pipGroups.map((g) => ({ ...g, pj: g.projects.map(pcode).join(', ') })) },
      { name: E() ? 'Actor assessment' : 'Évaluation acteurs', desc: E() ? 'Yearly assessment (handling times are fictitious).' : 'Évaluation annuelle (délais fictifs).', cols: [{ h: E() ? 'Actor' : 'Acteur', k: 'actor', w: 10 }, { h: E() ? 'Handled' : 'Traités', k: 'n', w: 10 }, { h: E() ? 'Quality (1st pass)' : 'Qualité (1er passage)', k: 'q', w: 18, fmt: '0%' }, { h: E() ? 'Average time (days)' : 'Délai moyen (j)', k: 'delay', w: 16 }, { h: E() ? 'Reports on time' : 'Rapports à temps', k: 'rep', w: 14 }, { h: E() ? 'Certificate' : 'Certificat', k: 'c', w: 14 }],
        rows: D.evalRows.map((r) => ({ ...r, c: r.cert ? (E() ? 'issued' : 'délivré') : (E() ? 'not issued' : 'non délivré') })) },
      { name: E() ? 'Protocols' : 'Protocoles', desc: E() ? 'Collaboration protocols (annex 4).' : 'Protocoles de collaboration (annexe 4).', cols: [{ h: 'A', k: 'a', w: 10 }, { h: 'B', k: 'b', w: 10 }, { h: E() ? 'Status' : 'Statut', k: 'stLabel', w: 26 }, { h: 'Date', k: 'when', w: 12 }], rows: D.protocols },
    ];
    return { blob: await writeXlsx(rep, m, sheets), name: m.file('xlsx') };
  }

  /* 9–11. maintenance (Entretien space) */
  async function mData() { const b = await ctx.maint(); return b.data(); }
  const verTxt = (v, nm2) => `v${v.v} · ${String(v.when).slice(0, 16)} · ${nm2(v)} · ${v.who}${v.org ? ` (${v.org})` : ''}${v.note ? ` — ${v.note}` : ''}`;
  async function rEntretien(rep) {
    const D = await mData(), m = meta(rep), M = D.M;
    const al = D.preventive().filter((x) => x.status !== 'ok');
    const stl = { late: E() ? 'Overdue' : 'En retard', due: E() ? 'Due' : 'Échue', soon: E() ? 'Upcoming' : 'À venir', planned: E() ? 'Scheduled' : 'Programmée' };
    const vis = new Set(D.visibleAssets().map((a) => a.code));
    const recs = M.recs.filter((r) => vis.has(r.asset));
    const st = (r) => r.vers[r.vers.length - 1].st;
    const STL = { prog: E() ? 'Scheduled' : 'Programmée', os: E() ? 'Work order' : 'Ordre de service', cours: E() ? 'In progress' : 'En cours', real: E() ? 'Completed' : 'Réalisée', recep: E() ? 'Accepted' : 'Réceptionnée', annul: E() ? 'Cancelled' : 'Annulée', projet: E() ? 'Project (PIP gate)' : 'Projet (porte PIP)' };
    const plans = ['tp', 'agri'].map((P) => ({ P, r: D.plan(P), V: M.prog[P] || [] }));
    const sigs = M.sigs.filter((x) => vis.has(x.asset));
    const sst = (x) => x.vers[x.vers.length - 1].st;
    const S = [
      { title: E() ? '1. Summary' : '1. Synthèse', build: (K) => [K.kv([
        [E() ? 'Preventive alerts (overdue / due / upcoming)' : 'Alertes préventives (en retard / échues / à venir)', `${al.filter((x) => x.status === 'late').length} / ${al.filter((x) => x.status === 'due').length} / ${al.filter((x) => x.status === 'soon').length}`],
        [E() ? 'Open interventions' : 'Interventions en cours', String(recs.filter((r) => ['prog', 'os', 'cours', 'real'].includes(st(r))).length)],
        [E() ? 'Interventions accepted since integration' : 'Interventions réceptionnées depuis l’intégration', String(recs.filter((r) => st(r) === 'recep').length)],
        [E() ? 'Repair needs (elements Poor or Critical)' : 'Besoins curatifs (éléments Dégradé ou Critique)', `${D.needs().length} · ${money(D.needs().reduce((x, n) => x + n.cost, 0))}`],
        [E() ? 'User reports to review' : 'Signalements à contrôler', String(sigs.filter((x) => sst(x) === 'interp').length)]]),
        K.p(E() ? 'Ratings: 4 Critical only when the defect implies an imminent safety risk.' : 'Notes : 4 Critique uniquement si le désordre implique un risque sécuritaire imminent.', { i: true })] },
      { title: E() ? '2. Preventive maintenance — alerts' : '2. Entretien préventif — alertes', build: (K) => [K.p(E() ? 'Due date = last completion + interval adjusted for service life, condition, traffic and flood hazard, aligned with the rainy season.' : 'Échéance = dernière réalisation + intervalle ajusté selon la durée de service, l’état, le trafic et l’aléa inondation, aligné sur la saison des pluies.'),
        K.table([E() ? 'Asset' : 'Ouvrage', E() ? 'Operation' : 'Opération', E() ? 'Last' : 'Dernière', E() ? 'Interval (months)' : 'Intervalle (mois)', E() ? 'Due' : 'Échéance', E() ? 'Status' : 'Statut'],
          al.map((x) => [x.code, nm(x.op.n), x.last || '—', x.months ? `${x.base} → ${x.months}` : '—', D.monthLab(x.due), stl[x.status]]))] },
      ...plans.map(({ P, r, V }, i) => ({ title: `${3 + i}. ${E() ? 'Repair programme' : 'Programme curatif'} — ${P === 'tp' ? (E() ? 'Public Works' : 'Travaux publics') : (E() ? 'Agriculture' : 'Agriculture')}`, build: (K) => [
        K.p(`${E() ? 'Budget' : 'Budget'} ${money(M.params[P].budget)} · ${E() ? 'crews' : 'équipes'} ${M.params[P].crews} · ${E() ? 'plant' : 'engins'} ${M.params[P].plant} · ${E() ? 'scheduled' : 'programmé'} ${money(r.spent)} (${r.items.length}) · ${E() ? 'not scheduled' : 'non programmé'} ${r.out.length}`),
        K.table([E() ? 'Element' : 'Élément', E() ? 'Rating' : 'Note', E() ? 'Defect' : 'Désordre', E() ? 'Cost (GNF)' : 'Coût (GNF)', E() ? 'Start' : 'Début', E() ? 'Months' : 'Mois', E() ? 'Lead' : 'Pilotage'],
          r.items.map((n) => [D.elName(n.code, n.el), String(n.nt), n.d || '', fmt(n.cost), D.monthLab(n.start), String(n.dur), n.heavy ? 'AGEROUTE' : (P === 'tp' ? 'DNI' : 'BSD MAG')]), [3, 5]),
        K.h2(E() ? 'Programme versions' : 'Versions du programme'),
        ...(V.length ? [K.table(['V', 'Date', E() ? 'By' : 'Par', E() ? 'Status' : 'Statut', E() ? 'Lines' : 'Lignes', E() ? 'Total (GNF)' : 'Total (GNF)'], V.map((v) => [`v${v.v}`, v.when, `${v.who} (${v.org})`, v.status === 'validated' ? (E() ? 'validated' : 'validée') : (E() ? 'proposed' : 'proposée'), String(v.items.length), fmt(v.total)]), [5])] : [K.p('—')])] })),
      { title: E() ? '5. Interventions' : '5. Interventions', build: (K) => [K.table(['N°', E() ? 'Asset' : 'Ouvrage', 'Intervention', E() ? 'Status' : 'Statut', 'Version', E() ? 'Cost (GNF)' : 'Coût (GNF)'],
        recs.slice().sort((a, b) => (a.id < b.id ? -1 : 1)).map((r) => [r.id, r.el ? D.elName(r.asset, r.el) : r.asset, nm(r.title), STL[st(r)], `v${r.vers.length}`, r.cost ? fmt(r.cost) : '—']), [5])] },
      { title: E() ? '6. User reports' : '6. Signalements des usagers', build: (K) => [K.table(['N°', E() ? 'Asset' : 'Ouvrage', E() ? 'Received' : 'Reçu', E() ? 'Language' : 'Langue', E() ? 'Status' : 'Statut', E() ? 'Interpretation' : 'Interprétation'],
        sigs.map((x) => [x.id, x.asset, x.vers[0].when, x.lang, sst(x), x.interp && x.interp.defect ? nm(x.interp.defect) : '—']))] },
      { title: E() ? '7. Recommendations' : '7. Recommandations', build: (K) => [
        K.bullet(E() ? 'Carry out the overdue visits first, starting with Critical assets (monthly monitoring).' : 'Réaliser d’abord les visites en retard, en commençant par les ouvrages Critiques (surveillance mensuelle).'),
        K.bullet(E() ? 'Finish cleaning drainage structures before June.' : 'Achever le curage des ouvrages hydrauliques avant juin.'),
        K.bullet(E() ? 'Validate the repair programme and issue the work orders for safety-critical elements without delay.' : 'Valider le programme curatif et émettre sans délai les ordres de service des éléments à risque sécuritaire.'),
        K.bullet(E() ? 'Refer assets whose needs exceed the maintenance envelope to BTAP (PIP gate).' : 'Transmettre au BTAP (porte PIP) les ouvrages dont les besoins dépassent l’enveloppe d’entretien.')] },
    ];
    return { blob: await writeDocx(rep, m, S), name: m.file('docx') };
  }
  async function rHistorique(rep, code) {
    const D = await mData(), m = meta(rep, code || ''), M = D.M;
    const codes = code ? [code] : D.visibleAssets().map((a) => a.code);
    const set = new Set(codes);
    const STN = { prog: 'programmée', os: 'ordre de service', cours: 'en cours', real: 'réalisée', recep: 'réceptionnée', annul: 'annulée', projet: 'transmise en projet' };
    const rows = [], vrows = [], erows = [], srows = [], hrows = [];
    for (const r of M.recs.filter((x) => set.has(x.asset))) {
      const c = r.vers[r.vers.length - 1];
      rows.push({ id: r.id, asset: r.asset, el: r.el || (r.els || []).join(', '), t: nm(r.title), kind: r.kind, lead: r.mod === 'ageroute' ? 'AGEROUTE' : r.kind === 'visit' ? 'ANSR' : r.owner, cost: r.cost || 0, month: r.vers[0].month || '', st: STN[c.st] || c.st, v: c.v, src: nm(r.src) });
      for (const v of r.vers) vrows.push({ id: r.id, v: v.v, when: v.when, st: STN[v.st] || v.st, who: v.who, org: v.org, note: v.note || '' });
    }
    for (const c of codes) {
      for (const v of (ctx.regVersOf ? ctx.regVersOf(c) : [])) erows.push({ c, v: v.v, when: v.when, who: v.who, why: v.why, ...v.data });
      for (const e of Object.keys(M.elv).filter((k) => k.startsWith(`${c}-`))) for (const v of M.elv[e]) if (v.v > 1 || code) hrows.push({ el: e, v: v.v, when: v.when, nt: v.nt, src: nm(v.src), who: v.who });
      for (const ev of D.histData(c).ev) srows.push({ c, when: ev.when, kind: ev.kind, t: nm(ev.t), who: ev.who || '' });
    }
    const sig = M.sigs.filter((x) => set.has(x.asset)).flatMap((x) => x.vers.map((v) => ({ id: x.id, asset: x.asset, el: x.el || '', lang: x.lang, v: v.v, when: v.when, st: v.st, who: v.who, note: v.note || '', interp: x.interp && x.interp.defect ? nm(x.interp.defect) : '' })));
    const sheets = [
      { name: E() ? 'Timeline' : 'Chronologie', desc: E() ? 'All events, most recent first.' : 'Tous les événements, du plus récent au plus ancien.', cols: [{ h: E() ? 'Asset' : 'Ouvrage', k: 'c', w: 10 }, { h: 'Date', k: 'when', w: 18 }, { h: E() ? 'Kind' : 'Nature', k: 'kind', w: 12 }, { h: E() ? 'Event' : 'Événement', k: 't', w: 90 }, { h: E() ? 'By' : 'Par', k: 'who', w: 26 }], rows: srows },
      { name: 'Interventions', desc: E() ? 'One row per intervention (current version).' : 'Une ligne par intervention (version courante).', cols: [{ h: 'N°', k: 'id', w: 14 }, { h: E() ? 'Asset' : 'Ouvrage', k: 'asset', w: 10 }, { h: E() ? 'Element(s)' : 'Élément(s)', k: 'el', w: 18 }, { h: 'Intervention', k: 't', w: 50 }, { h: E() ? 'Kind' : 'Type', k: 'kind', w: 10 }, { h: E() ? 'Lead' : 'Pilotage', k: 'lead', w: 12 }, { h: E() ? 'Cost (GNF)' : 'Coût (GNF)', k: 'cost', w: 16, fmt: '#,##0' }, { h: E() ? 'Planned' : 'Prévu', k: 'month', w: 10 }, { h: E() ? 'Status' : 'Statut', k: 'st', w: 18 }, { h: 'Version', k: 'v', w: 8 }, { h: 'Source', k: 'src', w: 30 }], rows },
      { name: E() ? 'Intervention versions' : 'Versions interventions', desc: E() ? 'Every version, none overwritten.' : 'Toutes les versions, aucune écrasée.', cols: [{ h: 'N°', k: 'id', w: 14 }, { h: 'V', k: 'v', w: 5 }, { h: 'Date', k: 'when', w: 18 }, { h: E() ? 'Status' : 'Statut', k: 'st', w: 18 }, { h: E() ? 'By' : 'Par', k: 'who', w: 26 }, { h: 'Org.', k: 'org', w: 12 }, { h: E() ? 'Comment' : 'Commentaire', k: 'note', w: 50 }], rows: vrows },
      { name: E() ? 'Register versions' : 'Versions registre', desc: E() ? 'Versions of the register records.' : 'Versions des fiches du registre.', cols: [{ h: E() ? 'Asset' : 'Ouvrage', k: 'c', w: 10 }, { h: 'V', k: 'v', w: 5 }, { h: 'Date', k: 'when', w: 18 }, { h: E() ? 'By' : 'Par', k: 'who', w: 26 }, { h: E() ? 'Reason' : 'Motif', k: 'why', w: 50 }, { h: E() ? 'Rating' : 'Note', k: 'note', w: 7 }, { h: E() ? 'Cost (GNF)' : 'Coût (GNF)', k: 'cout', w: 16, fmt: '#,##0' }, { h: 'Inspection', k: 'inspection', w: 11 }, { h: 'IRI', k: 'iri', w: 7 }, { h: E() ? 'Notes' : 'Observation', k: 'obs', w: 40 }], rows: erows },
      { name: E() ? 'Element versions' : 'Versions éléments', desc: E() ? 'Condition of the elements (model) by version.' : 'État des éléments (maquette) par version.', cols: [{ h: E() ? 'Element' : 'Élément', k: 'el', w: 14 }, { h: 'V', k: 'v', w: 5 }, { h: 'Date', k: 'when', w: 18 }, { h: E() ? 'Rating' : 'Note', k: 'nt', w: 7 }, { h: 'Source', k: 'src', w: 40 }, { h: E() ? 'By' : 'Par', k: 'who', w: 24 }], rows: hrows },
      { name: E() ? 'User reports' : 'Signalements', desc: E() ? 'Reports and their versions.' : 'Signalements et leurs versions.', cols: [{ h: 'N°', k: 'id', w: 12 }, { h: E() ? 'Asset' : 'Ouvrage', k: 'asset', w: 10 }, { h: E() ? 'Element' : 'Élément', k: 'el', w: 14 }, { h: E() ? 'Language' : 'Langue', k: 'lang', w: 8 }, { h: 'V', k: 'v', w: 5 }, { h: 'Date', k: 'when', w: 18 }, { h: E() ? 'Status' : 'Statut', k: 'st', w: 10 }, { h: E() ? 'By' : 'Par', k: 'who', w: 26 }, { h: E() ? 'Comment' : 'Commentaire', k: 'note', w: 40 }, { h: E() ? 'Interpretation' : 'Interprétation', k: 'interp', w: 50 }], rows: sig },
    ];
    return { blob: await writeXlsx(rep, m, sheets), name: m.file('xlsx', code || (E() ? 'network' : 'reseau')) };
  }
  async function rFicheHist(rep, code) {
    const D = await mData(), M = D.M;
    const a = A().find((x) => x.code === code) || A()[0];
    const m = meta(rep, `${a.code} — ${tv(a.type)}`);
    const h = D.histData(a.code);
    const al = D.preventive().filter((x) => x.code === a.code).sort((x, y) => (x.due < y.due ? -1 : 1));
    const els = D.elsOf(a.code);
    const S = [
      { title: E() ? '1. Identity' : '1. Identité', build: (K) => [K.kv([['Code', a.code], ['Type', tv(a.type)], [E() ? 'Year built' : 'Mise en service', String(a.annee ?? '—')], [E() ? 'Integration in the system' : 'Intégration dans le système', M.integ[a.code] || '—'], [E() ? 'Condition' : 'État', `${a.note} — ${tv(a.etat)}`], [E() ? 'Repair cost (GNF)' : 'Coût de remise en état (GNF)', fmt(a.cout)], [E() ? 'Last inspection' : 'Dernière inspection', a.inspection || '—']])] },
      { title: E() ? '2. Timeline' : '2. Chronologie', build: (K) => [K.table(['Date', E() ? 'Event' : 'Événement', E() ? 'By' : 'Par'], h.ev.map((e) => [String(e.when).slice(0, 16), nm(e.t), e.who || '']))] },
      { title: E() ? '3. Register record versions' : '3. Versions de la fiche du registre', build: (K) => [K.table(['V', 'Date', E() ? 'Rating' : 'Note', E() ? 'Cost (GNF)' : 'Coût (GNF)', 'Inspection', E() ? 'Reason' : 'Motif'], h.regVers.map((v) => [`v${v.v}`, String(v.when).slice(0, 16), String(v.data.note ?? '—'), v.data.cout == null ? '—' : fmt(v.data.cout), v.data.inspection || '—', `${v.why} — ${v.who}`]), [3])] },
      { title: E() ? '4. Elements' : '4. Éléments', build: (K) => [K.table([E() ? 'Element' : 'Élément', E() ? 'Rating' : 'Note', E() ? 'Defect' : 'Désordre', E() ? 'Versions' : 'Versions'], els.map((e) => [D.elName(a.code, e.c), String(e.nt), e.d || '', (M.elv[e.c] || []).map((v) => `v${v.v} ${String(v.when).slice(0, 10)} : ${v.nt}`).join(' ; ')]))] },
      { title: E() ? '5. Next due dates' : '5. Prochaines échéances', build: (K) => [K.table([E() ? 'Operation' : 'Opération', E() ? 'Last' : 'Dernière', E() ? 'Due' : 'Échéance', E() ? 'Why' : 'Pourquoi'], al.map((x) => [nm(x.op.n), x.last || '—', D.monthLab(x.due), [...x.fx.map((f) => nm(f.why)), x.season ? nm(x.season) : ''].filter(Boolean).join(' ; ') || (E() ? 'base interval' : 'intervalle de base')]))] },
    ];
    return { blob: await writeDocx(rep, m, S), name: m.file('docx', a.code) };
  }

  const RUN = { entretien: rEntretien, historique: rHistorique, ficheHist: rFicheHist, etat: rEtat, registre: rRegistre, prog: rProg, fiche: rFiche, avancement: rAvancement, livrables: rLivrables, semestriel: rSemestriel, ccip: rCcip };
  async function generate(id, arg) {
    const rep = CATALOGUE.find((r) => r.id === id);
    const out = await RUN[id](rep, arg);
    save(out.blob, out.name);
    store.activity('PORTEFEUILLE', `${E() ? 'Report generated' : 'Rapport généré'} : ${out.name}`, 'report');
    return out.name;
  }

  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-rp-gen]'); if (!b) return;
    const id = b.dataset.rpGen;
    const arg = (el.querySelector(`[data-rp-p="${id}"]`) || el.querySelector(`[data-rp-s="${id}"]`) || {}).value;
    const box = el.querySelector('[data-rp-msg]');
    b.disabled = true; const lab = b.textContent; b.textContent = t('busy');
    try { const name = await generate(id, arg); msg = t('done')(name); box.hidden = false; box.textContent = msg; }
    catch (err) { msg = ''; box.hidden = false; box.textContent = `${t('err')}${err && err.message ? err.message : err}`; console.error(err); }
    finally { b.disabled = false; b.textContent = lab; }
  });
  return { render, open(o) { preset = o || null; render(); }, generate };
}
