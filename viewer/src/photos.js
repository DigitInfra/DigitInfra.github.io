// GIN²CO — inspection pictures of model elements (co-branded demonstrator).
// Each degraded element gets three views (overview, defect detail, measurement), drawn by code from its material and the
// defect recorded in its property set. They are fictitious illustrations, stamped as such. A field photo can replace any of
// them: photos/manifest.json maps an element tag ('OA-01-PT2') or a defect type ('crack_open') and a view to an image file.

const W = 960, H = 640;
const strip = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const L = (fr, en) => ({ fr, en });

/* --- defect and scene of an element */
const DEFECTS = [
  [/aucun/, null],
  [/armatures corrod|armatures apparentes/, 'rebar'], [/epaufrure/, 'spall'], [/fissures ouvertes|fissuration traversante|fissures longitudinales|fissures structurelles|pan de mur|ovalisation et rupture/, 'crack_open'], [/fissur/, 'crack_fine'],
  [/protection emportee|fosse d.erosion/, 'scour'], [/affaissement/, 'potholes'], [/ovalisation et effondrement/, 'corr_perf'], [/appareil.? d.appui (ecrase|deplace)|deformation des appareils/, 'spall'], [/encrassement/, 'joint'],
  [/fosse efface/, 'ditch'], [/obstruction/, 'silt'], [/ornieres et zones|plateforme coupee/, 'mud'],
  [/affouillement/, 'scour'], [/fosse comble/, 'ditch'], [/joints uses/, 'joint'], [/ensablement|depots/, 'silt'],
  [/corrosion perforante/, 'corr_perf'], [/corrosion avancee/, 'corr_adv'], [/corrosion/, 'corr_surf'],
  [/nids-de-poule et ornier/, 'potholes'], [/tole ondulee|profil irregulier/, 'washboard'], [/ravinement/, 'gullies'], [/bourbier/, 'mud'],
  [/blocs deplaces/, 'riprap'], [/panneau|borne/, 'sign'], [/arrache|rompu/, 'broken'],
];
const MEASURE = {
  crack_fine: L('Ouverture mesurée au fissuromètre : 0,2 mm', 'Width measured with a crack gauge: 0.2 mm'),
  crack_open: L('Ouverture mesurée au fissuromètre : 0,6 mm', 'Width measured with a crack gauge: 0.6 mm'),
  spall: L('Épaufrure : 0,35 m² sur 3 cm de profondeur', 'Spall: 0.35 m² over 3 cm depth'),
  rebar: L('Armatures apparentes sur 60 cm ; perte de section estimée à 15 %', 'Exposed bars over 60 cm; estimated section loss 15%'),
  scour: L('Profondeur d’affouillement sous semelle : 0,8 m', 'Scour depth under the footing: 0.8 m'),
  ditch: L('Hauteur de comblement : 40 cm (environ 40 % du fossé)', 'Infill height: 40 cm (about 40% of the ditch)'),
  joint: L('Joint ouvert de 35 mm, rempli de débris', 'Joint open 35 mm, filled with debris'),
  silt: L('Hauteur de dépôt : 45 cm (environ 40 % de la section)', 'Deposit height: 45 cm (about 40% of the section)'),
  corr_surf: L('Épaisseur résiduelle mesurée : 2,8 mm (nominale 3 mm)', 'Residual thickness measured: 2.8 mm (nominal 3 mm)'),
  corr_adv: L('Épaisseur résiduelle mesurée : 1,9 mm (nominale 3 mm)', 'Residual thickness measured: 1.9 mm (nominal 3 mm)'),
  corr_perf: L('Perforations jusqu’à 4 cm ; déformation de 6 cm', 'Perforations up to 4 cm; 6 cm deformation'),
  potholes: L('Nid-de-poule : 60 cm de diamètre, 7 cm de profondeur', 'Pothole: 60 cm wide, 7 cm deep'),
  washboard: L('Tôle ondulée : amplitude 4 cm, pas de 70 cm', 'Corrugation: 4 cm amplitude, 70 cm pitch'),
  gullies: L('Ravine : 25 cm de profondeur, 40 cm de largeur', 'Gully: 25 cm deep, 40 cm wide'),
  mud: L('Ornière : 30 cm de profondeur', 'Rut: 30 cm deep'),
  riprap: L('3 blocs déplacés sur 2 m de linéaire', '3 blocks displaced over 2 m'),
  sign: L('Panneau incliné de 25° ; lisibilité réduite', 'Sign tilted 25°; legibility reduced'),
  broken: L('2,5 m de lisse manquants ; un poteau arraché', '2.5 m of rail missing; one post torn off'),
};
const VIEWS = [['overview', L('Vue d’ensemble', 'Overview')], ['detail', L('Détail du défaut', 'Defect detail')], ['measure', L('Mesure', 'Measurement')]];

function sceneOf(name, mat, def) {
  const n = strip(name);
  if (def === 'scour') return 'footing';
  if (def === 'joint') return 'deck';
  if (/garde-corps|glissiere/.test(n) || def === 'broken') return 'rail';
  if (/panneau|borne|balise/.test(n) || def === 'sign') return 'sign';
  if (/enrochement|perre/.test(n) || def === 'riprap') return 'riprap';
  if (/fosse|divergent/.test(n) || def === 'ditch') return 'ditch';
  if (def === 'silt' || /buse|radier|tete de buse|piedroit|dalle superieure|cassis/.test(n) && /silt|corr/.test(def || '')) return 'pipe';
  if (/chaussee|couche|plateforme|rampe|remblai|accotement|bourbier/.test(n)) return 'road';
  return 'wall';
}
function matOf(m) {
  const s = strip(m);
  if (/beton/.test(s)) return 'concrete';
  if (/maconnerie|parpaing/.test(s)) return 'masonry';
  if (/enrobe|bitum/.test(s)) return 'asphalt';
  if (/lateri/.test(s)) return 'laterite';
  if (/terre/.test(s)) return 'earth';
  if (/acier ondule/.test(s)) return 'corrugated';
  if (/acier/.test(s)) return 'steel';
  if (/enrochement/.test(s)) return 'stone';
  return 'concrete';
}
export function photoSpec(rec) {
  const p = rec.props || {};
  if (!p.Desordre || !['Moyen', 'Dégradé', 'Critique'].includes(p.Etat)) return null;
  const d = strip(p.Desordre);
  const hit = DEFECTS.find(([re]) => re.test(d));
  const def = hit ? hit[1] : (/beton|maconn/.test(strip(p.Materiau)) ? 'crack_fine' : null);
  if (!def) return null;
  const mat = matOf(p.Materiau);
  return { def, mat, road: /^RN/.test(rec.code) ? 'asphalt' : /^PR/.test(rec.code) ? 'laterite' : 'asphalt', scene: sceneOf(rec.name, mat, def), sev: p.Etat, measure: MEASURE[def] };
}
export const views = () => VIEWS;

/* --- random and textures */
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function noise(g, r, x, y, w, h, cells, alpha, mode = 'overlay') {
  const cw = Math.max(2, Math.round(cells)), ch = Math.max(2, Math.round((cells * h) / w));
  const c = mk(cw, ch), cg = c.getContext('2d'), id = cg.createImageData(cw, ch);
  for (let i = 0; i < cw * ch; i++) { const v = Math.floor(r() * 255); id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  cg.putImageData(id, 0, 0);
  g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = mode; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(c, x, y, w, h); g.restore();
}
function specks(g, r, x, y, w, h, n, cols, rmin, rmax) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    const rr = rmin + r() * (rmax - rmin);
    g.beginPath(); g.ellipse(x + r() * w, y + r() * h, rr, rr * (0.6 + r() * 0.5), r() * 3, 0, 7); g.fill();
  }
}
const BASE = { concrete: '#9e9b93', masonry: '#aaa498', asphalt: '#434346', laterite: '#a65b35', earth: '#8b6a45', steel: '#b2b8bd', corrugated: '#b2b8bd', stone: '#8d8a84' };
function texture(g, r, x, y, w, h, mat, k = 1) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = BASE[mat] || BASE.concrete; g.fillRect(x, y, w, h);
  noise(g, r, x, y, w, h, 6 / k + 3, 0.16); noise(g, r, x, y, w, h, 24 / k + 6, 0.14); noise(g, r, x, y, w, h, 90 / k + 10, 0.2, 'soft-light'); noise(g, r, x, y, w, h, 260, 0.12, 'soft-light');
  const A = w * h / (W * H);
  if (mat === 'concrete') {
    specks(g, r, x, y, w, h, 1400 * A * k, ['rgba(60,58,55,.55)', 'rgba(45,44,42,.5)'], 0.6 * k, 1.8 * k);
    g.strokeStyle = 'rgba(70,68,64,.18)'; g.lineWidth = 2; for (let yy = y + 90 * k; yy < y + h; yy += 160 * k) { g.beginPath(); g.moveTo(x, yy + r() * 4); g.lineTo(x + w, yy + r() * 4); g.stroke(); }
  } else if (mat === 'masonry') {
    const bh = 46 * k, bw = 104 * k;
    g.strokeStyle = 'rgba(85,80,72,.55)'; g.lineWidth = 4 * k;
    for (let yy = y, row = 0; yy < y + h; yy += bh, row++) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); for (let xx = x - (row % 2 ? bw / 2 : 0); xx < x + w; xx += bw) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + bh); g.stroke(); } }
    specks(g, r, x, y, w, h, 900 * A * k, ['rgba(70,66,60,.4)'], 0.5 * k, 1.4 * k);
  } else if (mat === 'asphalt') {
    specks(g, r, x, y, w, h, 5200 * A * k, ['rgba(150,148,142,.55)', 'rgba(110,108,104,.6)', 'rgba(30,30,32,.6)'], 0.7 * k, 2.2 * k);
  } else if (mat === 'laterite' || mat === 'earth') {
    specks(g, r, x, y, w, h, 3200 * A * k, mat === 'laterite' ? ['rgba(120,55,25,.6)', 'rgba(190,120,75,.5)', 'rgba(90,45,25,.6)'] : ['rgba(95,70,45,.6)', 'rgba(150,120,85,.5)'], 0.8 * k, 3 * k);
    specks(g, r, x, y, w, h, 140 * A * k, ['rgba(70,60,50,.55)', 'rgba(160,150,135,.6)'], 3 * k, 7 * k);
  } else if (mat === 'steel' || mat === 'corrugated') {
    if (mat === 'corrugated') for (let xx = x; xx < x + w; xx += 2) { const v = Math.sin(((xx - x) / (38 * k)) * Math.PI * 2); g.fillStyle = v > 0 ? `rgba(255,255,255,${0.16 * v})` : `rgba(40,45,50,${-0.22 * v})`; g.fillRect(xx, y, 2, h); }
    g.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 40; i++) { g.beginPath(); const yy = y + r() * h; g.moveTo(x, yy); g.lineTo(x + w, yy + (r() - 0.5) * 6); g.stroke(); }
    specks(g, r, x, y, w, h, 500 * A * k, ['rgba(140,145,150,.5)', 'rgba(210,214,218,.4)'], 1 * k, 3 * k);
  } else if (mat === 'stone') stones(g, r, x, y, w, h, 70 * k);
  g.restore();
}
function stones(g, r, x, y, w, h, s, gaps = 0) {
  g.fillStyle = '#6f5a41'; g.fillRect(x, y, w, h); noise(g, r, x, y, w, h, 30, 0.3);
  const holes = [];
  for (let i = 0; i < gaps; i++) holes.push([x + w * (0.3 + r() * 0.4), y + h * (0.3 + r() * 0.4)]);
  for (let yy = y - s / 2; yy < y + h + s / 2; yy += s * 0.72) for (let xx = x - s / 2 + (r() * s) / 3; xx < x + w + s / 2; xx += s * (0.8 + r() * 0.3)) {
    if (holes.some(([hx, hy]) => Math.hypot(hx - xx, hy - yy) < s * 0.9)) continue;
    const rr = s * (0.38 + r() * 0.16), n = 7, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + r() * 0.4; pts.push([xx + Math.cos(a) * rr * (0.75 + r() * 0.35), yy + Math.sin(a) * rr * (0.65 + r() * 0.3)]); }
    g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath();
    const grd = g.createLinearGradient(xx - rr, yy - rr, xx + rr, yy + rr); const b = 110 + r() * 50;
    grd.addColorStop(0, `rgb(${b + 30},${b + 28},${b + 22})`); grd.addColorStop(1, `rgb(${b - 35},${b - 36},${b - 38})`);
    g.fillStyle = grd; g.fill(); g.strokeStyle = 'rgba(30,25,20,.55)'; g.lineWidth = 2; g.stroke();
  }
}

/* --- defects */
function crack(g, r, x0, y0, len, width, dir = Math.PI / 2, branches = 2) {
  const walk = (x, y, l, wd, a, depth) => {
    const pts = [[x, y]]; let px = x, py = y;
    const a0 = a; for (let s = 0; s < l; s += 6) { a += (r() - 0.5) * 0.45 + (a0 - a) * 0.12; px += Math.cos(a) * 6; py += Math.sin(a) * 6; pts.push([px, py]); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(235,232,225,.35)'; g.lineWidth = wd + 1.6; g.beginPath(); pts.forEach(([a1, b1], i) => (i ? g.lineTo(a1 + 1, b1 + 1) : g.moveTo(a1 + 1, b1 + 1))); g.stroke();
    g.strokeStyle = 'rgba(25,22,20,.92)'; g.lineWidth = wd; g.beginPath(); pts.forEach(([a1, b1], i) => (i ? g.lineTo(a1, b1) : g.moveTo(a1, b1))); g.stroke();
    if (depth < branches) for (let b = 0; b < 2; b++) { const p = pts[Math.floor(pts.length * (0.3 + r() * 0.5))]; if (p && r() < 0.8) walk(p[0], p[1], l * (0.25 + r() * 0.3), Math.max(0.6, wd * 0.5), a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), depth + 1); }
    return pts;
  };
  return walk(x0, y0, len, width, dir, 0);
}
function rust(g, r, pts, len) {
  for (const [x, y] of pts.filter(() => r() < 0.22)) {
    const l = len * (0.25 + r() * 0.9), grd = g.createLinearGradient(x, y, x, y + l);
    grd.addColorStop(0, `rgba(125,60,22,${0.25 + r() * 0.3})`); grd.addColorStop(1, 'rgba(150,80,30,0)');
    g.fillStyle = grd; g.beginPath(); const wd = 2 + r() * 6; g.moveTo(x - wd / 2, y); g.lineTo(x + wd / 2, y); g.lineTo(x + wd * 0.2 + (r() - 0.5) * 6, y + l); g.lineTo(x - wd * 0.2 + (r() - 0.5) * 6, y + l); g.fill();
  }
}
function blob(r, cx, cy, rx, ry, n = 14, jag = 0.35) { const pts = []; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; const f = 1 - jag / 2 + r() * jag; pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); } return pts; }
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
function spall(g, r, cx, cy, rx, ry, bars) {
  const pts = blob(r, cx, cy, rx, ry, 18, 0.45);
  g.save(); path(g, pts); g.clip();
  g.fillStyle = '#7d7a73'; g.fillRect(cx - rx * 1.5, cy - ry * 1.5, rx * 3, ry * 3);
  specks(g, r, cx - rx, cy - ry, rx * 2, ry * 2, 260, ['rgba(60,58,54,.8)', 'rgba(150,146,138,.8)', 'rgba(105,100,92,.9)'], 2, 7);
  const sh = g.createLinearGradient(cx, cy - ry, cx, cy - ry * 0.3); sh.addColorStop(0, 'rgba(20,20,20,.55)'); sh.addColorStop(1, 'rgba(20,20,20,0)'); g.fillStyle = sh; g.fillRect(cx - rx * 1.5, cy - ry, rx * 3, ry);
  if (bars) for (let b = 0; b < 3; b++) {
    const y = cy - ry * 0.45 + b * ry * 0.42, grd = g.createLinearGradient(0, y - 7, 0, y + 7);
    grd.addColorStop(0, '#b0632c'); grd.addColorStop(0.5, '#7a3b17'); grd.addColorStop(1, '#4a2410');
    g.fillStyle = grd; g.fillRect(cx - rx * 1.3, y - 7, rx * 2.6, 14);
    specks(g, r, cx - rx, y - 6, rx * 2, 12, 60, ['rgba(40,20,8,.8)', 'rgba(200,110,50,.6)'], 1, 2.5);
  }
  g.restore();
  g.strokeStyle = 'rgba(40,38,35,.7)'; g.lineWidth = 2.5; path(g, pts); g.stroke();
  g.strokeStyle = 'rgba(230,226,218,.35)'; g.lineWidth = 2; g.save(); g.translate(2, 2); path(g, pts); g.stroke(); g.restore();
  if (bars) rust(g, r, pts.filter((p) => p[1] > cy), ry * 1.4);
}
function corrosion(g, r, x, y, w, h, level) {
  const n = level === 'surf' ? 18 : level === 'adv' ? 40 : 55;
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h, rr = (level === 'surf' ? 10 : 22) + r() * (level === 'surf' ? 25 : 55);
    const grd = g.createRadialGradient(cx, cy, 1, cx, cy, rr);
    grd.addColorStop(0, level === 'surf' ? 'rgba(170,95,40,.55)' : 'rgba(110,50,18,.85)'); grd.addColorStop(0.6, 'rgba(175,95,40,.45)'); grd.addColorStop(1, 'rgba(175,95,40,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
  }
  specks(g, r, x, y, w, h, level === 'surf' ? 120 : 420, ['rgba(70,30,10,.8)', 'rgba(120,55,20,.7)'], 1, 3);
  if (level === 'perf') for (let i = 0; i < 4; i++) {
    const cx = x + w * (0.2 + r() * 0.6), cy = y + h * (0.25 + r() * 0.5), pts = blob(r, cx, cy, 14 + r() * 22, 10 + r() * 16, 12, 0.6);
    g.fillStyle = '#0d0b0a'; path(g, pts); g.fill(); g.strokeStyle = 'rgba(140,70,25,.95)'; g.lineWidth = 5; path(g, pts); g.stroke();
  }
}
function pothole(g, r, cx, cy, rx, ry, water = true) {
  const pts = blob(r, cx, cy, rx, ry, 16, 0.4);
  g.save(); path(g, pts); g.clip();
  g.fillStyle = '#2b2a28'; g.fillRect(cx - rx * 1.4, cy - ry * 1.4, rx * 2.8, ry * 2.8);
  specks(g, r, cx - rx, cy - ry, rx * 2, ry * 2, 180, ['rgba(120,110,95,.8)', 'rgba(80,72,60,.8)'], 1.5, 5);
  if (water) { const wg = g.createLinearGradient(cx, cy - ry * 0.2, cx, cy + ry); wg.addColorStop(0, 'rgba(160,175,185,.55)'); wg.addColorStop(1, 'rgba(90,100,105,.6)'); g.fillStyle = wg; path(g, blob(r, cx, cy + ry * 0.25, rx * 0.75, ry * 0.55, 12, 0.3)); g.fill(); }
  g.restore();
  g.strokeStyle = 'rgba(15,15,15,.8)'; g.lineWidth = 3; path(g, pts); g.stroke();
}

/* --- scenes */
function sky(g, r, hz) {
  const s = g.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, '#9fbedb'); s.addColorStop(1, '#e4ebee'); g.fillStyle = s; g.fillRect(0, 0, W, hz);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${60 + r() * 30},${90 + r() * 30},${45 + r() * 20},.95)`; g.beginPath(); g.ellipse(r() * W, hz - 6 - r() * 12, 30 + r() * 60, 16 + r() * 26, 0, 0, 7); g.fill(); }
}
const SEV_C = { Moyen: '#E0A100', 'Dégradé': '#E07B39', Critique: '#D64545' };
function marker(g, cx, cy, rx, ry, sev) { g.save(); g.setLineDash([12, 8]); g.lineWidth = 4; g.strokeStyle = SEV_C[sev] || '#D64545'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke(); g.restore(); }

// draws the defect inside a region (x, y, w, h) at zoom k (1 = close-up)
function defect(g, r, sp, x, y, w, h, k) {
  const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h);
  switch (sp.def) {
    case 'crack_fine': { const p = crack(g, r, x + w * 0.1, y + h * 0.2, w * 0.9, 1.1 * k, 0.45, 2); crack(g, r, x + w * 0.55, y + h * 0.1, h * 0.6, 0.8 * k, 1.75, 1); return p; }
    case 'crack_open': { const p = crack(g, r, x + w * 0.08, y + h * 0.25, w * 0.95, 2.8 * k, 0.35, 2); rust(g, r, p, s * 0.25); g.fillStyle = 'rgba(240,240,235,.25)'; p.filter((_, i) => i % 5 === 0).forEach(([px, py]) => g.fillRect(px + 3, py, 3, s * 0.12)); return p; }
    case 'spall': spall(g, r, cx, cy, s * 0.34, s * 0.26, false); return;
    case 'rebar': spall(g, r, cx, cy, s * 0.4, s * 0.3, true); return;
    case 'corr_surf': corrosion(g, r, x, y, w, h, 'surf'); return;
    case 'corr_adv': corrosion(g, r, x, y, w, h, 'adv'); return;
    case 'corr_perf': corrosion(g, r, x, y, w, h, 'perf'); return;
    case 'potholes': pothole(g, r, cx - s * 0.2, cy, s * 0.26, s * 0.16); pothole(g, r, cx + s * 0.3, cy - s * 0.18, s * 0.14, s * 0.09); g.fillStyle = 'rgba(20,20,20,.25)'; g.fillRect(x + w * 0.1, y, w * 0.12, h); g.fillRect(x + w * 0.62, y, w * 0.12, h); return;
    case 'washboard': for (let yy = y; yy < y + h; yy += 26 * k) { const gr = g.createLinearGradient(0, yy, 0, yy + 26 * k); gr.addColorStop(0, 'rgba(255,220,190,.22)'); gr.addColorStop(0.5, 'rgba(60,30,15,.28)'); gr.addColorStop(1, 'rgba(255,220,190,.15)'); g.fillStyle = gr; g.fillRect(x, yy, w, 26 * k); } return;
    case 'gullies': for (let b = 0; b < 3; b++) { let px = x + w * (0.2 + b * 0.3), py = y; g.lineCap = 'round'; const pts = [[px, py]]; while (py < y + h) { px += (r() - 0.5) * 30 * k; py += 18 * k; pts.push([px, py]); } g.strokeStyle = 'rgba(70,35,18,.75)'; g.lineWidth = (14 - b * 3) * k; g.beginPath(); pts.forEach(([a1, b1], i) => (i ? g.lineTo(a1, b1) : g.moveTo(a1, b1))); g.stroke(); g.strokeStyle = 'rgba(220,170,130,.35)'; g.lineWidth = 2; g.stroke(); } pothole(g, r, cx, cy + h * 0.2, s * 0.12, s * 0.07, false); return;
    case 'mud': { g.fillStyle = 'rgba(60,40,25,.45)'; g.fillRect(x, y, w, h); for (const off of [-0.22, 0.22]) { g.strokeStyle = 'rgba(35,25,15,.75)'; g.lineWidth = 34 * k; g.beginPath(); for (let yy = y; yy <= y + h; yy += 12) g.lineTo(cx + off * w + Math.sin(yy / 40) * 10, yy); g.stroke(); }
      for (let i = 0; i < 5; i++) { const pg = g.createLinearGradient(0, cy - 30, 0, cy + 30); pg.addColorStop(0, 'rgba(170,180,185,.55)'); pg.addColorStop(1, 'rgba(90,85,75,.55)'); g.fillStyle = pg; path(g, blob(r, x + r() * w, y + r() * h, 30 + r() * 60 * k, 12 + r() * 25 * k)); g.fill(); } return; }
    case 'silt': case 'ditch': { g.fillStyle = '#c9b48c'; path(g, blob(r, cx, cy + h * 0.15, w * 0.45, h * 0.3, 16, 0.2)); g.fill(); specks(g, r, x, cy - h * 0.1, w, h * 0.5, 400, ['rgba(140,120,90,.6)', 'rgba(230,215,185,.6)'], 1, 3); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(70,95,40,.9)'; g.lineWidth = 3; g.beginPath(); const bx = x + r() * w, by = cy + r() * h * 0.3; g.moveTo(bx, by); g.quadraticCurveTo(bx + (r() - 0.5) * 20, by - 30, bx + (r() - 0.5) * 30, by - 50 - r() * 30); g.stroke(); } return; }
    case 'joint': { g.fillStyle = '#1b1a18'; g.fillRect(x, cy - 10 * k, w, 20 * k); specks(g, r, x, cy - 10 * k, w, 20 * k, 160, ['rgba(140,120,90,.9)', 'rgba(90,110,60,.8)'], 1.5, 4); spall(g, r, cx - w * 0.2, cy, s * 0.12, s * 0.06, false); spall(g, r, cx + w * 0.25, cy, s * 0.09, s * 0.05, false); return; }
    case 'riprap': stones(g, r, x, y, w, h, 70 * k, 3); return;
    default:
  }
}

function overview(g, r, sp, noMarker = false) {
  const hz = 200; sky(g, r, hz);
  g.fillStyle = '#6f7d48'; g.fillRect(0, hz, W, H - hz); noise(g, r, 0, hz, W, H - hz, 30, 0.35);
  let zone;
  switch (sp.scene) {
    case 'road': case 'ditch': {
      g.save(); g.beginPath(); g.moveTo(W * 0.43, hz); g.lineTo(W * 0.57, hz); g.lineTo(W * 1.05, H); g.lineTo(-W * 0.05, H); g.closePath(); g.clip();
      texture(g, r, 0, hz, W, H - hz, sp.scene === 'ditch' || sp.mat === 'concrete' || sp.mat === 'masonry' ? sp.road : sp.mat, 0.6); g.restore();
      if (sp.scene === 'ditch') { g.fillStyle = '#5e4630'; g.beginPath(); g.moveTo(W * 0.6, hz); g.lineTo(W * 0.63, hz); g.lineTo(W, H * 0.75); g.lineTo(W, H); g.lineTo(W * 0.92, H); g.closePath(); g.fill(); zone = [W * 0.86, H * 0.82, 110, 70]; }
      else zone = [W * 0.5, H * 0.72, 190, 90];
      const [zx, zy, zw, zh] = zone; g.save(); g.beginPath(); g.ellipse(zx, zy, zw, zh, 0, 0, 7); g.clip(); defect(g, r, sp, zx - zw, zy - zh, zw * 2, zh * 2, 0.5); g.restore();
      break;
    }
    case 'pipe': {
      g.fillStyle = '#7d6446'; g.beginPath(); g.moveTo(0, hz + 30); g.lineTo(W, hz + 10); g.lineTo(W, H); g.lineTo(0, H); g.fill(); noise(g, r, 0, hz, W, H - hz, 40, 0.3);
      texture(g, r, W * 0.2, hz + 60, W * 0.6, 300, sp.mat === 'corrugated' || sp.mat === 'steel' ? 'concrete' : sp.mat, 0.7);
      const cx = W / 2, cy = hz + 230, rr = 120;
      g.fillStyle = '#121212'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
      if (sp.mat === 'corrugated' || sp.mat === 'steel') { g.strokeStyle = '#8d9398'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); }
      g.save(); g.beginPath(); g.arc(cx, cy, rr - 4, 0, 7); g.clip();
      if (sp.def === 'silt') { g.fillStyle = '#c4ad84'; g.fillRect(cx - rr, cy + rr * 0.15, rr * 2, rr); specks(g, r, cx - rr, cy + rr * 0.15, rr * 2, rr, 300, ['rgba(140,120,90,.7)'], 1, 3); }
      else if (sp.def.startsWith('corr')) corrosion(g, r, cx - rr, cy - rr, rr * 2, rr * 2, sp.def.slice(5));
      g.restore();
      g.fillStyle = 'rgba(90,100,80,.85)'; g.fillRect(0, H - 90, W, 90); noise(g, r, 0, H - 90, W, 90, 40, 0.3);
      zone = [cx, cy + 30, rr + 30, rr * 0.8];
      if (!sp.def.startsWith('corr') && sp.def !== 'silt') { g.save(); g.beginPath(); g.rect(W * 0.2, hz + 60, W * 0.6, 300); g.clip(); defect(g, r, sp, W * 0.62, hz + 70, 160, 150, 0.6); g.restore(); zone = [W * 0.62 + 80, hz + 145, 100, 90]; }
      break;
    }
    case 'footing': {
      texture(g, r, W * 0.38, 40, W * 0.24, H * 0.62, 'concrete', 0.6);
      texture(g, r, W * 0.24, H * 0.62, W * 0.52, 90, 'concrete', 0.6);
      g.fillStyle = '#0f0d0b'; path(g, blob(r, W * 0.42, H * 0.62 + 100, 150, 34, 14, 0.4)); g.fill();
      const wg = g.createLinearGradient(0, H * 0.78, 0, H); wg.addColorStop(0, 'rgba(95,105,85,.92)'); wg.addColorStop(1, 'rgba(60,70,55,.95)'); g.fillStyle = wg; g.fillRect(0, H * 0.79, W, H * 0.21);
      g.strokeStyle = 'rgba(230,235,230,.35)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const yy = H * 0.81 + r() * H * 0.17; g.beginPath(); g.moveTo(r() * W, yy); g.lineTo(r() * W, yy); g.stroke(); }
      zone = [W * 0.42, H * 0.62 + 95, 190, 70];
      break;
    }
    case 'rail': case 'deck': {
      texture(g, r, 0, hz + 40, W, H - hz - 40, sp.scene === 'deck' ? 'asphalt' : 'concrete', 0.6);
      g.fillStyle = '#8e8b84'; g.fillRect(0, hz + 10, W, 40);
      if (sp.scene === 'rail') {
        const gap = sp.def === 'broken' ? [W * 0.46, W * 0.66] : null;
        g.strokeStyle = '#9aa2a8'; g.lineWidth = 9;
        for (const yy of [hz - 60, hz - 20]) { g.beginPath(); g.moveTo(0, yy); if (gap) { g.lineTo(gap[0], yy); g.moveTo(gap[1], yy); } g.lineTo(W, yy); g.stroke(); }
        for (let xx = 30; xx < W; xx += 110) { if (gap && xx > gap[0] && xx < gap[1]) continue; g.fillStyle = '#8f979d'; g.fillRect(xx, hz - 80, 12, 100); }
        if (gap) { g.strokeStyle = '#8c949a'; g.lineWidth = 9; g.beginPath(); g.moveTo(gap[0], hz - 60); g.quadraticCurveTo(gap[0] + 50, hz - 10, gap[0] + 40, hz + 40); g.stroke(); }
        if (sp.def.startsWith('corr')) { g.save(); g.beginPath(); for (const yy of [hz - 60, hz - 20]) g.rect(0, yy - 5, W, 10); for (let xx = 30; xx < W; xx += 110) g.rect(xx, hz - 80, 12, 100); g.clip(); corrosion(g, r, W * 0.25, hz - 90, W * 0.5, 120, sp.def.slice(5)); g.restore(); }
        zone = [W * 0.56, hz - 30, 170, 80];
      } else { g.save(); g.beginPath(); g.rect(0, hz + 40, W, H); g.clip(); defect(g, r, sp, 0, H * 0.55, W, 120, 0.7); g.restore(); zone = [W * 0.5, H * 0.55 + 60, 330, 80]; }
      break;
    }
    case 'sign': {
      g.save(); g.translate(W * 0.5, H * 0.78); g.rotate(0.42);
      g.fillStyle = '#8b9196'; g.fillRect(-7, -330, 14, 330);
      g.fillStyle = sp.def === 'sign' ? '#d8d2c4' : '#f2f2f2'; g.beginPath(); g.moveTo(0, -440); g.lineTo(90, -300); g.lineTo(-90, -300); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(190,70,60,.55)'; g.lineWidth = 14; g.stroke(); g.restore();
      zone = [W * 0.62, H * 0.38, 160, 150];
      break;
    }
    case 'riprap': {
      g.save(); g.beginPath(); g.moveTo(0, hz + 40); g.lineTo(W, hz + 100); g.lineTo(W, H * 0.8); g.lineTo(0, H * 0.72); g.closePath(); g.clip(); stones(g, r, 0, hz, W, H, 48, 2); g.restore();
      g.fillStyle = 'rgba(85,95,75,.95)'; g.beginPath(); g.moveTo(0, H * 0.72); g.lineTo(W, H * 0.8); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      zone = [W * 0.5, H * 0.5, 170, 100];
      break;
    }
    default: { // wall, pier, beam, slab
      const top = 70;
      texture(g, r, W * 0.12, top, W * 0.76, H * 0.7, sp.mat === 'steel' ? 'concrete' : sp.mat, 0.6);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(W * 0.12, top, W * 0.76, 18);
      g.save(); g.beginPath(); g.rect(W * 0.12, top, W * 0.76, H * 0.7); g.clip();
      const zx = W * 0.5, zy = top + H * 0.32; defect(g, r, sp, zx - 140, zy - 110, 280, 220, 0.55); g.restore();
      zone = [zx, zy, 170, 130];
    }
  }
  if (!noMarker) marker(g, zone[0], zone[1], zone[2], zone[3], sp.sev);
  return zone;
}
const ZOOM = ['scour', 'broken', 'sign', 'silt', 'ditch'];
function detail(g, r, sp) {
  if (ZOOM.includes(sp.def) || (sp.scene === 'rail' && sp.def.startsWith('corr'))) {
    const c = mk(W, H), cg = c.getContext('2d');
    const [zx, zy, zw, zh] = overview(cg, r, sp, true);
    const k = Math.min(W / (zw * 2.3), H / (zh * 2.3), 2.6), sw = W / k, sh = H / k;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, Math.max(0, Math.min(W - sw, zx - sw / 2)), Math.max(0, Math.min(H - sh, zy - sh / 2)), sw, sh, 0, 0, W, H);
    noise(g, r, 0, 0, W, H, 300, 0.12, 'soft-light');
    return;
  }
  const mat = sp.scene === 'road' || sp.scene === 'ditch' ? (sp.mat === 'concrete' ? 'laterite' : sp.mat) : sp.def === 'joint' ? 'asphalt' : sp.mat === 'stone' ? 'stone' : sp.mat;
  if (sp.def === 'riprap') { stones(g, r, 0, 0, W, H, 150, 1); return; }
  if (false) { g.fillStyle = '#7e8a5a'; g.fillRect(0, 0, W, H); noise(g, r, 0, 0, W, H, 30, 0.4); g.save(); g.translate(W / 2, H / 2); g.rotate(0.42); g.fillStyle = '#d8d2c4'; g.beginPath(); g.moveTo(0, -260); g.lineTo(240, 160); g.lineTo(-240, 160); g.closePath(); g.fill(); g.strokeStyle = 'rgba(190,80,70,.5)'; g.lineWidth = 30; g.stroke(); noise(g, r, -260, -260, 520, 440, 20, 0.35); g.restore(); return; }
  if (false) { g.fillStyle = '#8e8b84'; g.fillRect(0, 0, W, H); texture(g, r, 0, H * 0.55, W, H * 0.45, 'concrete', 1); g.strokeStyle = '#8c949a'; g.lineWidth = 26; g.beginPath(); g.moveTo(0, H * 0.3); g.lineTo(W * 0.42, H * 0.3); g.quadraticCurveTo(W * 0.6, H * 0.4, W * 0.55, H * 0.75); g.stroke(); corrosion(g, r, W * 0.35, H * 0.2, W * 0.3, H * 0.5, 'surf'); g.fillStyle = '#5c5a55'; g.fillRect(W * 0.7, H * 0.55, 60, 30); return; }
  texture(g, r, 0, 0, W, H, mat === 'stone' ? 'concrete' : mat, 1);
  if (['mud', 'washboard', 'gullies', 'corr_surf', 'corr_adv', 'corr_perf'].includes(sp.def)) defect(g, r, sp, 0, 0, W, H, 1.6);
  else defect(g, r, sp, W * 0.12, H * 0.1, W * 0.76, H * 0.8, 1.6);
}
function measure(g, r, sp, lang) {
  detail(g, r, sp);
  if (/crack/.test(sp.def)) { // crack gauge card
    g.save(); g.translate(W * 0.62, H * 0.18); g.rotate(-0.08);
    g.fillStyle = 'rgba(245,245,240,.82)'; g.fillRect(0, 0, 250, 150); g.strokeStyle = '#333'; g.lineWidth = 1; g.strokeRect(0, 0, 250, 150);
    [0.1, 0.2, 0.3, 0.5, 0.8, 1.0].forEach((v, i) => { g.fillStyle = '#111'; g.fillRect(18 + i * 38, 26, Math.max(1, v * 5), 70); g.font = '600 15px Arial'; g.fillText(String(v).replace('.', lang === 'en' ? '.' : ','), 10 + i * 38, 122); });
    g.font = '600 14px Arial'; g.fillText(lang === 'en' ? 'CRACK GAUGE (mm)' : 'FISSUROMÈTRE (mm)', 46, 18); g.restore();
  } else { // folding ruler
    g.save(); g.translate(W * 0.1, H * 0.86); g.rotate(-0.05);
    const len = W * 0.8; g.fillStyle = '#f2d34a'; g.fillRect(0, -26, len, 34); g.strokeStyle = '#3a3000'; g.lineWidth = 1; g.strokeRect(0, -26, len, 34);
    for (let i = 0; i <= 100; i++) { const x = (i / 100) * len; g.fillStyle = '#1a1a1a'; g.fillRect(x, -26, 1.5, i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6); if (i % 10 === 0) { g.font = '600 13px Arial'; g.fillText(String(i), x + 3, 4); } }
    g.restore();
  }
  const txt = sp.measure ? sp.measure[lang] : '';
  g.font = '600 24px Arial'; const tw = g.measureText(txt).width;
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(24, 24, tw + 32, 46); g.fillStyle = '#1B2F5B'; g.fillText(txt, 40, 56);
}
function finish(g, r, sp, rec, view, lang) {
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,236,205,.06)'; g.fillRect(0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  const vlab = VIEWS.find((v) => v[0] === view)[1][lang];
  const cap = `${lang === 'en' ? 'FICTITIOUS ILLUSTRATION' : 'ILLUSTRATION FICTIVE'} · ${rec.code} · ${vlab} · ${rec.props.DateDerniereInspection || ''}`;
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, H - 40, W, 40); g.fillStyle = '#fff'; g.font = '600 18px Arial'; g.fillText(cap, 16, H - 14);
}

const cache = new Map();
export function renderPhoto(rec, view, lang) {
  const key = `${rec.code}|${view}|${lang}`;
  if (cache.has(key)) return cache.get(key);
  const sp = photoSpec(rec); if (!sp) return null;
  const c = mk(W, H), g = c.getContext('2d');
  const r = rng(`${rec.code}|${view === 'measure' ? 'detail' : view}`);
  if (view === 'overview') overview(g, r, sp); else if (view === 'detail') detail(g, r, sp); else measure(g, r, sp, lang);
  finish(g, rng(`${rec.code}|grain|${view}`), sp, rec, view, lang);
  const url = c.toDataURL('image/jpeg', 0.86);
  cache.set(key, url);
  return url;
}

/* --- field photos replacing illustrations */
export async function loadManifest(url) {
  try { const r = await fetch(url); return r.ok ? await r.json() : {}; } catch { return {}; }
}
export function photosOf(rec, lang, manifest = {}, base = '') {
  const sp = photoSpec(rec); if (!sp) return [];
  return VIEWS.map(([view, lab]) => {
    const real = (manifest[rec.code] && manifest[rec.code][view]) || (manifest[sp.def] && manifest[sp.def][view]);
    const credit = (manifest[rec.code] && manifest[rec.code].credit) || (manifest[sp.def] && manifest[sp.def].credit) || '';
    return { view, title: lab[lang], real: !!real, credit, src: real ? `${base}${real}` : null, spec: sp };
  });
}
