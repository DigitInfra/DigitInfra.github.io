// GIN²CO — economic data fields (GIP demonstrator only): IRI next to the condition rating, and the scope of pavement models
// (structures are outside it). These are data that can be filled in and reused in reports; values are fictitious, IRI defaults
// being derived from the condition rating.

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
