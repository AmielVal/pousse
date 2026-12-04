// Pousse — widgets pour l'écran d'accueil (app Scriptable)
// 1) Colle ton lien Pousse entre les guillemets ci-dessous (celui qui finit par ?k=…).
// 2) Ne partage jamais ce script : ton lien donne accès à tes données.
const LIEN = 'COLLE_ICI_TON_LIEN_POUSSE';

/* ---------- Calcul de l'humeur (identique à l'app) ---------- */
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return v === null || v === undefined || v === '' || !isFinite(n) ? null : n; };
const eur0 = (v) => new Intl.NumberFormat('fr-BE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0}).format(v);
const n1 = (v) => new Intl.NumberFormat('fr-BE', {maximumFractionDigits: 1}).format(v);
const weekKey = (s) => { const d = new Date(String(s) + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return key(d); };
const MOOD = {Ravi: '#F2B84B', Content: '#5DC48A', 'Ça va': '#7CC6A4', Bof: '#8FB8DE', Triste: '#9AA5B1'};
let S;
// Réglages de l'app (lus dans ta feuille Google)
let PERSO = {nom: 'Pousse', couleur: 'humeur', espece: 'pousse', yeux: 'ronds', bouche: 'auto', acc: {}, compagnon: 'aucun', fetes: true, obj: {sport: 150, epargne: 200, sommeil: 7}};
const OBJ = () => PERSO.obj;
function lirePerso(D) {
  const r = (D.objectifs || []).find((o) => o.nom === '__perso__');
  if (!r) return;
  try { const p = JSON.parse(r.montant); PERSO = Object.assign({}, PERSO, p, {obj: Object.assign({}, PERSO.obj, p.obj || {}), acc: Object.assign({}, p.acc || {})}); } catch (e) {}
}
function calc(ref) {
  const now = ref || new Date();
  const today = key(now);
  const isToday = today === key(new Date());
  const dA = (n) => { const d = new Date(now); d.setDate(d.getDate() - n); return key(d); };
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const sport = S.sport.map((r) => Object.assign({}, r, {duree_min: num(r.duree_min) || 0})).filter((r) => r.date && r.date <= today);
  const sante = S.sante.map((r) => Object.assign({}, r, {poids: num(r.poids), sommeil_h: num(r.sommeil_h), humeur: num(r.humeur)})).filter((r) => r.date && r.date <= today);
  const taches = S.taches.map((r) => Object.assign({}, r, {fait: r.fait === true || r.fait === 'true'}));
  const lignes = S.fin.lignes.map((l) => Object.assign({}, l, {valeur: num(l.valeur) || 0, investi: num(l.investi) || 0}));
  const jours = S.fin.jours.map((j) => Object.assign({}, j, {de_cote: num(j.de_cote) || 0})).filter((j) => j.date && j.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  const G = OBJ();
  const C = {sport, sante, taches, lignes, jours, today};
  C.vide = !sport.length && !sante.length && !jours.length;
  const f7 = dA(6);
  const s7 = sport.filter((r) => r.date >= f7);
  C.semaine = {seances: s7.length, minutes: s7.reduce((a, r) => a + r.duree_min, 0)};
  C.sportAuj = sport.some((r) => r.date === today);
  C.jours14 = []; for (let i = 13; i >= 0; i--) { const k = dA(i); C.jours14.push({jour: k, minutes: sport.filter((r) => r.date === k).reduce((a, r) => a + r.duree_min, 0)}); }
  const ss = [...sante].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const pp = ss.filter((r) => r.poids > 0);
  const sl = ss.filter((r) => r.sommeil_h > 0 && r.date >= f7).map((r) => r.sommeil_h);
  const hu = ss.filter((r) => r.humeur > 0 && r.date >= f7).map((r) => r.humeur);
  C.poids = pp.length ? pp[pp.length - 1].poids : null;
  C.sommeil = sl.length ? Math.round(avg(sl) * 10) / 10 : null;
  const m = today.slice(0, 7);
  const before = jours.filter((j) => j.date.slice(0, 7) < m), inM = jours.filter((j) => j.date.slice(0, 7) === m);
  const base = before.length ? before[before.length - 1] : inM[0];
  C.total = lignes.reduce((a, l) => a + l.valeur, 0);
  C.verse = lignes.reduce((a, l) => a + l.investi, 0);
  C.pv = lignes.filter((l) => l.type !== 'Épargne').reduce((a, l) => a + l.valeur - l.investi, 0);
  const verseRef = isToday ? C.verse : (jours.length ? jours[jours.length - 1].de_cote : null);
  C.ceMois = base && verseRef !== null ? Math.round((verseRef - base.de_cote) * 100) / 100 : null;
  C.majFin = jours.length ? jours[jours.length - 1].date : null;
  const months = [...new Set(jours.map((j) => j.date.slice(0, 7)))];
  C.gains = months.map((mm) => { const b = jours.filter((j) => j.date.slice(0, 7) < mm), i = jours.filter((j) => j.date.slice(0, 7) === mm); const bs = b.length ? b[b.length - 1] : i[0]; return i[i.length - 1].de_cote - bs.de_cote; });
  // Humeur
  let ep = 0, epT = 'Pas encore de relevé';
  if (C.ceMois !== null) { const v = C.ceMois; if (v >= G.epargne) { ep = 25; epT = 'Objectif d’épargne atteint'; } else if (v >= G.epargne / 4) { ep = 15; epT = 'Tu mets de côté'; } else if (v > 0) { ep = 8; epT = 'Un peu de côté'; } else if (v === 0) { epT = 'Rien de côté ce mois-ci'; } else { ep = -15; epT = 'Épargne entamée'; } }
  const mn = C.semaine.minutes; let sp, spT;
  if (mn >= G.sport) { sp = 25; spT = 'Objectif sport atteint'; } else if (mn >= G.sport * 0.4) { sp = 12; spT = 'Bonne semaine de sport'; } else if (mn > 0) { sp = 4; spT = 'Un peu de sport'; } else { sp = -15; spT = 'Pas de sport en 7 jours'; }
  const p30 = pp.filter((r) => r.date >= dA(30)); let po = 0, poT = 'Pas assez de pesées'; C.dPoids = 0;
  if (p30.length >= 2) { const d = p30[p30.length - 1].poids - p30[0].poids; C.dPoids = d; if (d <= -0.3) { po = 12; poT = 'Poids en baisse'; } else if (d >= 0.5) { po = -8; poT = 'Poids en hausse'; } else { po = 3; poT = 'Poids stable'; } }
  let so = 0, soT = 'Sommeil non noté', baille = false;
  if (sl.length) { const a = avg(sl); if (a >= G.sommeil) { so = 5; soT = 'Bien dormi'; } else if (a >= G.sommeil - 1) { soT = 'Sommeil correct'; } else { so = -8; soT = 'Nuits trop courtes'; baille = true; } }
  let mo = 0, moT = 'Humeur non notée';
  if (hu.length) { const a = avg(hu); if (a >= 4) { mo = 5; moT = 'Bon moral'; } else if (a <= 2) { mo = -5; moT = 'Moral en baisse'; } else { moT = 'Moral moyen'; } }
  const score = Math.max(0, Math.min(100, 50 + ep + sp + po + so + mo));
  const niveau = score >= 85 ? 'Ravi' : score >= 65 ? 'Content' : score >= 45 ? 'Ça va' : score >= 25 ? 'Bof' : 'Triste';
  const baseMsg = {Ravi: 'Tout roule, je suis fier de toi ! 🌟', Content: 'Belle forme ! On continue comme ça.', 'Ça va': 'Ça va… mais on peut faire mieux.', Bof: 'Hmm, je me sens un peu mou.', Triste: 'Ça ne va pas fort… on s’y remet ensemble ?'}[niveau];
  const low = [[sp, 'Une petite séance de sport me ferait du bien !'], [ep, 'Et si on mettait un peu d’argent de côté ?'], [so, '*bâille* Et si on dormait un peu plus ?'], [po, 'On garde un œil sur la balance ?'], [mo, 'Prends soin de toi aujourd’hui 💛']].sort((a, b) => a[0] - b[0])[0];
  C.h = {score, niveau, message: low[0] < 4 && niveau !== 'Ravi' ? baseMsg + ' ' + low[1] : baseMsg, baille, fane: score < 25,
    raisons: [['💶', epT, ep], ['🏃', spT, sp], ['⚖️', poT, po], ['😴', soT, so], ['🙂', moT, mo]]};
  // Progression
  const weeks = {}; sport.forEach((r) => { weeks[weekKey(r.date)] = (weeks[weekKey(r.date)] || 0) + r.duree_min; });
  const xp = Object.values(weeks).reduce((a, v) => a + (v >= G.sport ? 3 : v >= G.sport * 0.4 ? 2 : v > 0 ? 1 : 0), 0) + C.gains.reduce((a, g) => a + (g >= G.epargne ? 5 : g >= G.epargne / 4 ? 3 : 0), 0) + Math.floor(C.total / 1000) + Math.min(20, taches.filter((t) => t.fait).length);
  const st = [[0, 'Graine'], [5, 'Pousse'], [15, 'Bouton'], [30, 'Fleur'], [50, 'Arbuste']];
  let i = 0; st.forEach((s, n) => { if (xp >= s[0]) i = n; });
  C.p = {xp, stade: st[i][1], num: i + 1, debut: st[i][0], prochain: st[i + 1] ? st[i + 1][1] : null, suivant: st[i + 1] ? st[i + 1][0] : null};
  // Séries & badges
  const cur = new Date(weekKey(today) + 'T00:00:00'); if ((weeks[key(cur)] || 0) < 60) cur.setDate(cur.getDate() - 7);
  let sw = 0; while ((weeks[key(cur)] || 0) >= 60) { sw++; cur.setDate(cur.getDate() - 7); }
  let n = C.gains.length - 1; if (n >= 0 && C.gains[n] <= 0) n--; let em = 0; while (n >= 0 && C.gains[n] > 0) { em++; n--; }
  C.series = {sport: sw, epargne: em};
  const maxW = Math.max(0, ...Object.values(weeks)), bestM = Math.max(0, ...C.gains), done = taches.filter((t) => t.fait).length, ns = sport.length;
  const sleepOk = sl.length >= 5 && avg(sl) >= G.sommeil;
  C.badges = [
    ['👟', 'Premier pas', ns >= 1 ? 'Première séance faite' : 'Note ta première séance', ns >= 1],
    ['💪', 'Semaine pleine', G.sport + ' min en une semaine', maxW >= G.sport],
    ['🔥', 'En feu', Math.min(sw, 3) + '/3 semaines d’affilée', sw >= 3],
    ['🏅', '10 séances', Math.min(ns, 10) + '/10 séances', ns >= 10],
    ['🐷', '1 000 €', '1 000 € de côté', C.total >= 1000],
    ['💰', '5 000 €', '5 000 € de côté', C.total >= 5000],
    ['🏦', '10 000 €', C.total >= 10000 ? '10 000 € de côté' : 'Encore ' + eur0(10000 - C.total), C.total >= 10000],
    ['🌟', 'Mois en or', eur0(G.epargne) + ' mis de côté en un mois', bestM >= G.epargne],
    ['📏', 'Première pesée', 'Note ton poids une fois', pp.length > 0],
    ['😴', 'Gros dormeur', n1(G.sommeil) + ' h de moyenne sur 7 jours', sleepOk],
    ['✅', 'Efficace', Math.min(done, 10) + '/10 tâches terminées', done >= 10]];
  let rythme = null;
  if (jours.length >= 2) { const dd = (new Date(jours[jours.length - 1].date) - new Date(jours[0].date)) / 864e5; if (dd >= 20) rythme = (jours[jours.length - 1].de_cote - jours[0].de_cote) / dd * 30.4; }
  C.objectifs = S.objectifs.filter((o) => num(o.montant) > 0).map((o) => { const mt = num(o.montant), reste = Math.max(0, mt - C.total); let eta = null; if (!reste) eta = 'atteint'; else if (rythme > 0) { const d = new Date(); d.setMonth(d.getMonth() + Math.ceil(reste / rythme)); eta = d.toLocaleDateString('fr-BE', {month: 'long', year: 'numeric'}); } return {id: o.id, nom: o.nom || 'Objectif', montant: mt, part: Math.min(1, C.total / mt), eta}; });
  return C;
}

/* ---------- Outils ---------- */
const APP = 'https://amielval.github.io/pousse/';
const IMG = APP + 'widget/';
const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), 'pousse');
if (!fm.fileExists(dir)) fm.createDirectory(dir);

async function donnees() {
  const f = fm.joinPath(dir, 'data.json');
  if (LIEN.startsWith('https://')) {
    try {
      const r = new Request(LIEN + '&action=all');
      r.timeoutInterval = 25;
      const d = await r.loadJSON();
      if (d && !d.error) { fm.writeString(f, JSON.stringify(d)); return d; }
    } catch (e) {}
  }
  return fm.fileExists(f) ? JSON.parse(fm.readString(f)) : null;
}
async function image(nom) {
  const f = fm.joinPath(dir, 'v1-' + nom);
  if (fm.fileExists(f)) return fm.readImage(f);
  try { const i = await new Request(IMG + nom).loadImage(); fm.writeImage(f, i); return i; } catch (e) { return null; }
}
const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex2(a), y = hex2(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dyn = (l, d) => Color.dynamic(new Color(l), new Color(d));
const TXT = dyn('#1B1F24', '#F4F4F5'), MUT = dyn('#5B6170', '#A9ADB8'), OK = dyn('#1E8E50', '#5BE0A2'), BAD = dyn('#C42F44', '#FF8A8A');
const CARTE = Color.dynamic(new Color('#FFFFFF', 0.55), new Color('#000000', 0.28));

function fond(w, mood) {
  const g = new LinearGradient();
  g.colors = [dyn(mix(mood, '#FFFFFF', 0.45), mix(mood, '#0E0F11', 0.6)), dyn(mix(mood, '#FFFFFF', 0.86), mix(mood, '#0E0F11', 0.86))];
  g.locations = [0, 1]; g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1);
  w.backgroundGradient = g;
}
function txt(st, s, size, color, style) {
  const t = st.addText(String(s));
  t.font = style === 'serif' ? new Font('Georgia-Bold', size) : style === 'bold' ? Font.boldRoundedSystemFont(size) : style === 'regular' ? Font.regularRoundedSystemFont(size) : Font.semiboldRoundedSystemFont(size);
  t.textColor = color || TXT;
  t.lineLimit = 1; t.minimumScaleFactor = 0.6;
  return t;
}
function centre(w, fn) { const s = w.addStack(); s.addSpacer(); fn(s); s.addSpacer(); return s; }
function anneau(p, couleur, taille, haut, bas) {
  const c = new DrawContext(); c.size = new Size(taille, taille); c.opaque = false; c.respectScreenScale = true;
  const lw = Math.max(6, taille * 0.11), r = taille / 2 - lw / 2 - 1, cx = taille / 2, cy = taille / 2;
  const arc = (a0, a1) => { const pts = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.04)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(new Point(cx + r * Math.cos(a), cy + r * Math.sin(a))); } const pa = new Path(); pa.addLines(pts); return pa; };
  c.setLineWidth(lw);
  c.setStrokeColor(new Color(couleur, 0.22)); c.addPath(arc(0, Math.PI * 2)); c.strokePath();
  const q = Math.min(1, Math.max(0, p));
  if (q > 0) {
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * q;
    c.setStrokeColor(new Color(couleur)); c.addPath(arc(a0, a1)); c.strokePath();
    c.setFillColor(new Color(couleur));
    [a0, a1].forEach((a) => c.fillEllipse(new Rect(cx + r * Math.cos(a) - lw / 2, cy + r * Math.sin(a) - lw / 2, lw, lw)));
  }
  c.setTextAlignedCenter();
  if (haut) { c.setFont(Font.boldRoundedSystemFont(taille * 0.26)); c.setTextColor(new Color(couleur)); c.drawTextInRect(haut, new Rect(0, taille * (bas ? 0.27 : 0.33), taille, taille * 0.34)); }
  if (bas) { c.setFont(Font.semiboldRoundedSystemFont(taille * 0.11)); c.setTextColor(new Color('#8A8F98')); c.drawTextInRect(bas, new Rect(0, taille * 0.58, taille, taille * 0.16)); }
  return c.getImage();
}
function barre(p, couleur, w, h) {
  const c = new DrawContext(); c.size = new Size(w, h); c.opaque = false; c.respectScreenScale = true;
  const bg = new Path(); bg.addRoundedRect(new Rect(0, 0, w, h), h / 2, h / 2); c.addPath(bg); c.setFillColor(new Color(couleur, 0.25)); c.fillPath();
  if (p > 0) { const fg = new Path(); fg.addRoundedRect(new Rect(0, 0, Math.max(h, w * Math.min(1, p)), h), h / 2, h / 2); c.addPath(fg); c.setFillColor(new Color(couleur)); c.fillPath(); }
  return c.getImage();
}
function hash(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }
async function imagePerso(C) {
  const base = nomPousse(C), P = PERSO;
  const defaut = P.couleur === 'humeur' && P.espece === 'pousse' && !Object.keys(P.acc || {}).length && (P.compagnon || 'aucun') === 'aucun' && P.yeux === 'ronds' && P.bouche === 'auto' && P.fetes !== false;
  if (defaut) return image(base);
  const now = new Date(), h = now.getHours(), dortW = h >= 23 || h < 7, noel = now.getMonth() === 11 && now.getDate() <= 26;
  const params = {C: {h: {niveau: C.h.niveau, fane: C.h.fane, baille: false}, p: {stade: C.p.stade}, dPoids: 0, ceMois: null}, o: {perso: P, moment: dortW ? 'nuit' : 'jour', ciel: dortW ? 'nuit' : 'jour', fete: noel ? 'noel' : null, bonnetNuit: dortW}};
  const f = fm.joinPath(dir, 'r1-' + hash(JSON.stringify(params)) + '.png');
  if (fm.fileExists(f)) return fm.readImage(f);
  try {
    const wv = new WebView();
    await wv.loadURL(IMG + 'rendu.html');
    const url = await wv.evaluateJavaScript(`rendu(${JSON.stringify(params)}).then(completion).catch(() => completion(null))`, true);
    if (url && String(url).startsWith('data:image')) { const img = Image.fromData(Data.fromBase64String(String(url).split(',')[1])); fm.writeImage(f, img); return img; }
  } catch (e) {}
  return image(base);
}
function nomPousse(C) {
  const now = new Date(), h = now.getHours(), m = now.getMonth() + 1, j = now.getDate();
  const dort = h >= 23 || h < 7;
  const lvl = {Ravi: 'ravi', Content: 'content', 'Ça va': 'ok', Bof: 'bof', Triste: 'triste'}[C.h.niveau];
  return `pousse-${C.p.stade.toLowerCase()}-${dort ? 'dort' : lvl}${m === 12 && j <= 26 ? '-noel' : ''}.png`;
}
function phrase(C) {
  const h = new Date().getHours();
  if (h >= 23 || h < 7) return 'Zzz… je dors 🌙';
  const m = new Date().getMonth() + 1, j = new Date().getDate();
  if (m === 12 && j <= 26 && C.h.niveau !== 'Triste') return 'Ho ho ho ! 🎅';
  return {Ravi: 'Je suis fier de toi ! 🌟', Content: 'Belle forme ! 💚', 'Ça va': 'On peut faire mieux 💪', Bof: 'Je me sens un peu mou…', Triste: 'On s’y remet ensemble ?'}[C.h.niveau];
}
const dort = () => { const h = new Date().getHours(); return h >= 23 || h < 7; };
const niveauTxt = (C) => (dort() ? 'Endormi' : C.h.niveau);
const signe = (v) => (v === null ? '—' : (v > 0 ? '+' : '') + eur0(v));
function prochain(D) {
  const now = new Date(), tk = key(now);
  const e = (D.agenda || []).find((x) => (x.journee === true || x.journee === 'true') ? String(x.fin || x.debut).slice(0, 10) > tk : new Date(x.fin || x.debut) >= now);
  if (!e) return null;
  const ad = e.journee === true || e.journee === 'true';
  const d = ad ? new Date(String(e.debut).slice(0, 10) + 'T00:00:00') : new Date(e.debut);
  const tm = new Date(); tm.setDate(tm.getDate() + 1);
  const quand = key(d) <= tk ? 'Aujourd’hui' : key(d) === key(tm) ? 'Demain' : d.toLocaleDateString('fr-BE', {weekday: 'short', day: 'numeric', month: 'short'});
  return {titre: e.titre, quand: quand + (ad ? '' : ' ' + d.toLocaleTimeString('fr-BE', {hour: '2-digit', minute: '2-digit'}))};
}
const aFaire = (C) => C.taches.filter((t) => !t.fait).sort((a, b) => ((a.priorite === 'haute') !== (b.priorite === 'haute') ? (a.priorite === 'haute' ? -1 : 1) : (a.echeance || '9999') < (b.echeance || '9999') ? -1 : 1));
function carte(st, w, h) { const c = st.addStack(); c.layoutVertically(); c.backgroundColor = CARTE; c.cornerRadius = 16; c.setPadding(9, 11, 9, 11); c.size = new Size(w, h); return c; }

/* ---------- Les widgets ---------- */
async function wPousse(w, C) {
  w.setPadding(8, 10, 12, 10);
  const img = await imagePerso(C);
  centre(w, (s) => { if (img) { const i = s.addImage(img); i.imageSize = new Size(98, 98); } });
  w.addSpacer(2);
  centre(w, (s) => { s.centerAlignContent(); txt(s, PERSO.nom, 15, TXT, 'serif'); s.addSpacer(5); txt(s, '● ' + niveauTxt(C), 11, new Color(mix(MOOD[C.h.niveau], '#000000', 0.35))); });
  centre(w, (s) => txt(s, phrase(C), 10.5, MUT, 'regular'));
}
async function wArgent(w, C) {
  w.setPadding(14, 14, 14, 14);
  txt(w, '💶 Épargne', 12, MUT);
  w.addSpacer();
  txt(w, C.lignes.length ? eur0(C.total) : '—', 27, TXT, 'serif');
  txt(w, signe(C.ceMois) + ' ce mois-ci', 12, C.ceMois > 0 ? OK : C.ceMois < 0 ? BAD : MUT);
  w.addSpacer(8);
  const ob = C.objectifs[0];
  const i = w.addImage(barre(ob ? ob.part : Math.max(0, (C.ceMois || 0) / OBJ().epargne), '#E0A526', 260, 14)); i.imageSize = new Size(130, 7);
  w.addSpacer(4);
  txt(w, ob ? `${Math.round(ob.part * 100)} % de « ${ob.nom} »` : 'Objectif du mois : ' + eur0(OBJ().epargne), 10, MUT, 'regular');
}
async function wSport(w, C) {
  w.setPadding(12, 12, 12, 12);
  txt(w, '🏃 Sport', 12, MUT);
  w.addSpacer();
  centre(w, (s) => { const i = s.addImage(anneau(C.semaine.minutes / OBJ().sport, '#2FA66B', 180, String(C.semaine.minutes), 'sur ' + OBJ().sport + ' min')); i.imageSize = new Size(86, 86); });
  w.addSpacer();
  centre(w, (s) => txt(s, `${C.semaine.seances} séance${C.semaine.seances > 1 ? 's' : ''} · 🔥 ${C.series.sport}`, 11, MUT));
}
async function wJour(w, C, D) {
  w.setPadding(10, 12, 10, 14);
  const h = w.addStack(); h.centerAlignContent();
  const img = await imagePerso(C);
  if (img) { const i = h.addImage(img); i.imageSize = new Size(118, 118); }
  h.addSpacer(8);
  const v = h.addStack(); v.layoutVertically();
  const t = v.addStack(); t.centerAlignContent(); txt(t, PERSO.nom, 17, TXT, 'serif'); t.addSpacer(6); txt(t, '● ' + niveauTxt(C), 11, new Color(mix(MOOD[C.h.niveau], '#000000', 0.35)));
  txt(v, phrase(C), 11, MUT, 'regular');
  v.addSpacer(6);
  const nx = prochain(D), td = aFaire(C);
  const ligne = (s) => { const x = txt(v, s, 11.5, TXT, 'regular'); v.addSpacer(2); return x; };
  ligne('📅 ' + (nx ? `${nx.quand} · ${nx.titre}` : 'Rien de prévu'));
  ligne('✅ ' + (td.length ? `${td.length} à faire · ${td[0].titre}` : 'Tout est fait 🎉'));
  ligne('💶 ' + (C.lignes.length ? `${eur0(C.total)} · ${signe(C.ceMois)} ce mois` : '—'));
  ligne(`🏃 ${C.semaine.minutes} min` + (C.poids !== null ? ` · ⚖️ ${n1(C.poids)} kg` : ''));
}
async function wTableau(w, C, D) {
  w.setPadding(14, 14, 14, 14);
  const h = w.addStack(); h.centerAlignContent();
  const img = await imagePerso(C);
  if (img) { const i = h.addImage(img); i.imageSize = new Size(96, 96); }
  h.addSpacer(10);
  const v = h.addStack(); v.layoutVertically();
  txt(v, new Date().toLocaleDateString('fr-BE', {weekday: 'long', day: 'numeric', month: 'long'}), 11, MUT, 'regular');
  const t = v.addStack(); t.centerAlignContent(); txt(t, PERSO.nom, 21, TXT, 'serif'); t.addSpacer(6); txt(t, '● ' + niveauTxt(C), 12, new Color(mix(MOOD[C.h.niveau], '#000000', 0.35)));
  txt(v, phrase(C), 12, MUT, 'regular');
  v.addSpacer(5);
  const b = v.addImage(barre(C.h.score / 100, mix(MOOD[C.h.niveau], '#000000', 0.15), 300, 12)); b.imageSize = new Size(150, 6);
  w.addSpacer(10);
  const W = 146, H = 78;
  const r1 = w.addStack(); 
  let c = carte(r1, W, H); txt(c, '💶 Épargne', 10.5, MUT); c.addSpacer(); txt(c, C.lignes.length ? eur0(C.total) : '—', 19, TXT, 'serif'); txt(c, signe(C.ceMois) + ' ce mois', 10.5, C.ceMois > 0 ? OK : C.ceMois < 0 ? BAD : MUT);
  r1.addSpacer(8);
  c = carte(r1, W, H); const sp = c.addStack(); sp.centerAlignContent(); const vv = sp.addStack(); vv.layoutVertically(); txt(vv, '🏃 Sport', 10.5, MUT); vv.addSpacer(); txt(vv, `${C.semaine.minutes} min`, 19, TXT, 'serif'); txt(vv, `${C.semaine.seances} séance${C.semaine.seances > 1 ? 's' : ''}`, 10.5, MUT, 'regular'); sp.addSpacer(); const ri = sp.addImage(anneau(C.semaine.minutes / OBJ().sport, '#2FA66B', 100)); ri.imageSize = new Size(38, 38);
  w.addSpacer(8);
  const r2 = w.addStack();
  c = carte(r2, W, H); txt(c, '❤️ Santé', 10.5, MUT); c.addSpacer(); txt(c, C.poids !== null ? `${n1(C.poids)} kg` : '—', 19, TXT, 'serif'); txt(c, C.sommeil !== null ? `😴 ${n1(C.sommeil)} h / nuit` : 'Sommeil non noté', 10.5, MUT, 'regular');
  r2.addSpacer(8);
  const nx = prochain(D);
  c = carte(r2, W, H); txt(c, '📅 Agenda', 10.5, MUT); c.addSpacer(); txt(c, nx ? nx.quand : '🎉', 15, TXT, 'bold'); const tt = c.addText(nx ? nx.titre : 'Rien de prévu'); tt.font = Font.regularRoundedSystemFont(10.5); tt.textColor = MUT; tt.lineLimit = 2;
  w.addSpacer(10);
  const td = aFaire(C);
  txt(w, `✅ À faire${td.length ? ' · ' + td.length : ''}`, 11, MUT);
  w.addSpacer(3);
  if (!td.length) txt(w, 'Tout est fait 🎉', 12, TXT, 'regular');
  td.slice(0, 3).forEach((x) => { txt(w, (x.priorite === 'haute' ? '❗️ ' : '• ') + x.titre, 12, TXT, 'regular'); w.addSpacer(1); });
  w.addSpacer();
}

/* ---------- Assemblage ---------- */
const TYPES = {pousse: [wPousse, 'small'], argent: [wArgent, 'small'], sport: [wSport, 'small'], jour: [wJour, 'medium'], tableau: [wTableau, 'large']};
async function construire(type, D) {
  const w = new ListWidget();
  w.url = APP;
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  if (!D) {
    fond(w, '#7CC6A4'); w.setPadding(14, 14, 14, 14);
    txt(w, 'Pousse 🌱', 16, TXT, 'serif'); w.addSpacer(4);
    const m = w.addText(LIEN.startsWith('https://') ? 'Pas de connexion pour l’instant.' : 'Colle ton lien Pousse tout en haut du script.');
    m.font = Font.regularRoundedSystemFont(12); m.textColor = MUT;
    return w;
  }
  S = Object.assign({sport: [], sante: [], taches: [], objectifs: [], fin: {lignes: [], jours: []}, recap: [], agenda: []}, D);
  lirePerso(D);
  const C = calc(new Date());
  fond(w, C.h.fane ? MOOD.Triste : MOOD[C.h.niveau]);
  await TYPES[type][0](w, C, D);
  return w;
}

const D = await donnees();
if (config.runsInWidget) {
  const fam = config.widgetFamily || 'medium';
  let type = String(args.widgetParameter || '').trim().toLowerCase();
  if (!TYPES[type]) type = fam === 'small' ? 'pousse' : fam === 'large' ? 'tableau' : 'jour';
  Script.setWidget(await construire(type, D));
} else {
  const a = new Alert();
  a.title = 'Aperçu des widgets Pousse';
  const noms = ['pousse', 'argent', 'sport', 'jour', 'tableau'];
  ['🌱 Pousse (petit)', '💶 Argent (petit)', '🏃 Sport (petit)', '☀️ Ma journée (moyen)', '📊 Tableau de bord (grand)'].forEach((n) => a.addAction(n));
  a.addCancelAction('Fermer');
  const i = await a.presentSheet();
  if (i >= 0) {
    const type = noms[i], w = await construire(type, D);
    const sz = TYPES[type][1];
    if (sz === 'small') await w.presentSmall(); else if (sz === 'large') await w.presentLarge(); else await w.presentMedium();
  }
}
Script.complete();
