/* « Critique » = imminent safety risk. Co-branded demonstrator: assets rated 4 carry a « restriction or closure recommended » banner;
   on a rural track whose yearly closures isolate villages, the banner adds the rescue-access measure. */
export const ISOLATION_DAYS = 30;

export function cutDays(a) {
  const k = (a.impact?.kpis || []).find((x) => x.fr === 'Jours de coupure par an');
  return k && k.v != null ? k.v : 0;
}

export function isolating(a) {
  return /^Piste/.test(a.type || '') && cutDays(a) >= ISOLATION_DAYS;
}

export function safetyAlert(a, lang) {
  if (Number(a.note) !== 4) return null;
  const en = lang === 'en';
  const main = en ? 'Restriction or closure recommended — imminent safety risk.' : 'Restriction ou fermeture recommandée — risque sécuritaire imminent.';
  const iso = isolating(a)
    ? (en ? ` When the track is cut (${cutDays(a)} days a year), villages are isolated: provide emergency access for rescue and medical evacuation.`
      : ` En cas de coupure de la piste (${cutDays(a)} jours par an), des villages sont isolés : prévoir un accès de secours pour les évacuations sanitaires.`)
    : '';
  return main + iso;
}

export function safetyAlertHtml(a, lang, esc) {
  const t = safetyAlert(a, lang);
  return t ? `<p class="sf-alert" role="alert"><span aria-hidden="true">⚠</span> ${esc(t)}</p>` : '';
}
