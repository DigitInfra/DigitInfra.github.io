// GIN²CO — bridge with HDM (Highway Development and Management model), GIP demonstrator only.
// IRI next to the condition rating, HDM scope of an asset, and a spreadsheet export of road sections to be adapted to the
// country's HDM import template. Values are fictitious: IRI defaults are derived from the condition rating.

const PAVED = 'Routes revêtues', STRUCT = 'Ouvrages d’art';
const IRI_PAVED = [null, 2.5, 4.5, 7, 10.5], IRI_UNPAVED = [null, 6, 9, 13, 17];
const jitter = (code) => ([...code].reduce((x, c) => x + c.charCodeAt(0), 0) % 7) / 10;

// HDM models pavement and unsealed-road deterioration; structures (bridges, culverts, fords) are outside its scope
export const inHdm = (a) => a.famille !== STRUCT;
export const surfaceOf = (a) => (a.famille === PAVED ? 'paved' : inHdm(a) ? 'unpaved' : null);
export const defaultIri = (a) => {
  const t = a.famille === PAVED ? IRI_PAVED : inHdm(a) ? IRI_UNPAVED : null;
  return t ? Math.round((t[Math.min(4, Math.max(1, a.note))] + jitter(a.code)) * 10) / 10 : null;
};
export const iriOf = (a) => (!inHdm(a) ? null : a.iri != null && a.iri !== '' ? Number(a.iri) : defaultIri(a));
export const iriTxt = (a, lang) => { const v = iriOf(a); return v == null ? (lang === 'en' ? 'n/a (structure)' : 'sans objet (ouvrage d’art)') : `${v.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR')} m/km`; };

const H = {
  fr: ['Identifiant section', 'Description', 'Famille', 'Type', 'Périmètre HDM', 'Motif hors périmètre', 'Classe de surface', 'Longueur (km) — à compléter', 'Largeur (m) — à compléter',
    'TMJA (véh./j)', 'Part de poids lourds (%) — à compléter', 'IRI (m/km)', 'Note d’état (1–4)', 'État', 'Année de construction', 'Dernière inspection', 'Coût de remise en état (GNF)', 'Aléa inondation (%)', 'Sol', 'Latitude', 'Longitude', 'Projet en cours'],
  en: ['Section ID', 'Description', 'Family', 'Type', 'HDM scope', 'Reason out of scope', 'Surface class', 'Length (km) — to complete', 'Width (m) — to complete',
    'AADT (veh/day)', 'Heavy vehicle share (%) — to complete', 'IRI (m/km)', 'Condition rating (1–4)', 'Condition', 'Year built', 'Last inspection', 'Rehabilitation cost (GNF)', 'Flood hazard (%)', 'Soil', 'Latitude', 'Longitude', 'Ongoing project'],
};
const cell = (v) => { const s = v == null ? '' : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export function hdmCsv(assets, { lang, tv, projectOf }) {
  const E = lang === 'en';
  const num = (v) => (v == null || v === '' ? '' : E ? String(v) : String(v).replace('.', ','));
  const rows = assets.map((a) => {
    const sc = surfaceOf(a), p = projectOf ? projectOf(a.code) : null;
    return [a.code, a.name || tv(a.type), tv(a.famille), tv(a.type), inHdm(a) ? (E ? 'yes' : 'oui') : (E ? 'no' : 'non'),
      inHdm(a) ? '' : (E ? 'structure: deterioration not modelled by HDM, followed in GIN²CO' : 'ouvrage d’art : dégradation non modélisée par HDM, suivie dans GIN²CO'),
      sc === 'paved' ? (E ? 'paved (bituminous)' : 'revêtue (bitumée)') : sc === 'unpaved' ? (E ? 'unpaved' : 'non revêtue') : '',
      '', '', a.tmja ?? '', '', num(iriOf(a)), a.note, tv(a.etat), a.annee ?? '', a.inspection || '', a.cout, Math.round((a.flood || 0) * 100), tv(a.sol || ''),
      num(a.lat), num(a.lon), p || ''];
  });
  return `﻿${[H[E ? 'en' : 'fr'], ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`;
}
export function downloadCsv(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
