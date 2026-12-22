'use strict';
/* Pousse 3.0 : « Cockpit ». S'appuie sur les données, calculs et fiches d'index.html.
   Tout est sans effet si le thème choisi n'est pas « cockpit ». */
const CK = {on: document.documentElement.classList.contains('ck'), page: 'jour', per: store.get('ck-periode', '6'), scrub: false, C: null};

/* ---------- Petits outils ---------- */
Object.assign(ICONES_M, {
  jour: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', argent: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  forme: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', ecole: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c2 2.4 10 2.4 12 0v-4.5"/>',
  maison: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  reglage: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  oeil: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  oeilno: '<path d="M4 4l16 16M9.5 5.900A9 9 0 0 1 12 5.500c6 0 9.5 6.5 9.5 6.500a16 16 0 0 1-3 3.700M6 7.600A16 16 0 0 0 2.5 12S6 18.5 12 18.500a9 9 0 0 0 4-.9"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 8l8 5.500L20 8"/>', livre: '<path d="M12 6.500C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>',
  serie: '<path d="M12 3c1 4 5 5.5 5 10.500a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5 0-3-1-5 1-8.500z"/>', poids: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9a5.5 5.5 0 0 1 8 0l-2.5 2.500h-3z"/>',
  biere: '<path d="M6 8h10v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM16 10h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M9.500 11.500v5M12.500 11.500v5M6 8a2.500 2.500 0 0 1 2-4 3.500 3.500 0 0 1 6 0 2.500 2.500 0 0 1 2 4"/>',
  coche: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.200l2.5 2.5 4.5-5"/>', pousse: '<path d="M12 21v-9M12 12C12 8 9 6 4.5 6 4.5 10 7.5 12 12 12zM12 10c0-3.5 3-5.5 7.5-5.500C19.5 8 16.5 10 12 10z"/>',
  haltere: '<path d="M8 12h8M5.5 7.500v9M8 6v12M16 6v12M18.5 7.500v9"/>', cadeau: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2 0-4.5-.7-4.5-2.400C7.5 2.5 11 3 12 7zM12 7c2 0 4.5-.7 4.5-2.400C16.5 2.5 13 3 12 7z"/>'
});
const ckEmoji = /(?:(?![\u2190-\u21FF\u00A9\u00AE])\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\uFE0F\u200D])+ ?/gu;
const ckNet = (t) => String(t).replace(ckEmoji, '').replace(/ {2,}/g, ' ').trimEnd();
function ckEpurer(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if (!n.data.trim() || (p && p.closest('.title,.badge>span,.recap,svg,textarea'))) continue; ckEmoji.lastIndex = 0; if (ckEmoji.test(n.data)) { ckEmoji.lastIndex = 0; n.data = n.data.replace(ckEmoji, ''); } }
}
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ech = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const vrai = (v) => v === true || v === 'true';
const jourDe = (s) => new Date(String(s).slice(0, 10) + 'T00:00:00');
const ecart = (d, now) => Math.round((jourDe(key(d)) - jourDe(key(now))) / 864e5);
const dansJ = (d, now) => { const j = ecart(d, now); return j === 0 ? 'Aujourd’hui' : j === 1 ? 'Demain' : d.toLocaleDateString('fr-BE', j > 1 && j < 7 ? {weekday: 'long'} : {day: 'numeric', month: 'short'}); };
const maj1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pl = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');
const hm = (min) => min >= 60 ? Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + pad(min % 60) : '') : min + ' min';
const anneau = (p, r, w, col) => { const c = 2 * Math.PI * r, s = (r + w) * 2; return `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="${w}"/><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${col || 'var(--acc)'}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, p)))}"/></svg>`; };

/* Courbe tactile : glisse le doigt pour lire une valeur */
function courbe(box, pts, o) {
  box.replaceChildren();
  if (pts.length < 2) { box.append(mk('p', 'ck-vide', o.vide || 'La courbe apparaîtra dès le deuxième relevé.')); return; }
  const W = Math.max(200, box.clientWidth || 320), H = o.h, bas = 20, haut = 8;
  const vs = pts.map((p) => p.v).concat(o.ref ? pts.map((p) => p.r).filter((v) => v !== null && v !== undefined) : []);
  let lo = Math.min(...vs), hi = Math.max(...vs); const m = (hi - lo) * .12 || Math.max(1, Math.abs(hi) * .02); lo -= m; hi += m;
  const t0 = +pts[0].d, t1 = +pts[pts.length - 1].d, X = (d) => 5 + (d - t0) / (t1 - t0 || 1) * (W - 10), Y = (v) => haut + (hi - v) / (hi - lo) * (H - bas - haut);
  const ligne = (k) => pts.filter((p) => p[k] !== null && p[k] !== undefined).map((p, i) => (i ? 'L' : 'M') + X(+p.d).toFixed(1) + ' ' + Y(p[k]).toFixed(1)).join('');
  const id = 'g' + Math.random().toString(36).slice(2, 8), L = pts[pts.length - 1], fd = (d) => d.toLocaleDateString('fr-BE', {day: 'numeric', month: 'short'});
  const svg = el(`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${ech(o.titre)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93C8FF" stop-opacity=".34"/><stop offset="1" stop-color="#93C8FF" stop-opacity="0"/></linearGradient></defs>
    <path d="${ligne('v')}L${X(t1)} ${H - bas}L${X(t0)} ${H - bas}Z" fill="url(#${id})"/>${o.ref ? `<path d="${ligne('r')}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5" stroke-dasharray="3 5"/>` : ''}
    <path d="${ligne('v')}" fill="none" stroke="#93C8FF" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <line class="cur" y1="${haut}" y2="${H - bas}" stroke="rgba(255,255,255,.4)" visibility="hidden"/><circle class="pt" cx="${X(+L.d)}" cy="${Y(L.v)}" r="4.5" fill="#fff"/>
    <text x="4" y="${H - 3}">${fd(pts[0].d)}</text><text x="${W - 4}" y="${H - 3}" text-anchor="end">${fd(L.d)}</text></svg>`);
  box.append(svg); if (!o.lire) return;
  const cur = svg.querySelector('.cur'), pt = svg.querySelector('.pt');
  const pose = (p, vis) => { const x = X(+p.d); cur.setAttribute('x1', x); cur.setAttribute('x2', x); cur.setAttribute('visibility', vis ? 'visible' : 'hidden'); pt.setAttribute('cx', x); pt.setAttribute('cy', Y(p.v)); };
  let av = null;
  const suit = (e) => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; const p = pts.reduce((a, b) => Math.abs(X(+b.d) - x) < Math.abs(X(+a.d) - x) ? b : a); if (p !== av) { av = p; vibrer(4); pose(p, true); o.lire(p); } };
  svg.addEventListener('pointerdown', (e) => { CK.scrub = true; suit(e); }); svg.addEventListener('pointermove', (e) => { if (CK.scrub) suit(e); });
  const fin = () => { if (!CK.scrub) return; CK.scrub = false; av = null; pose(L, false); o.lire(null); };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => svg.addEventListener(n, fin));
}
function histo(box, vals, but, o) {
  const W = Math.max(200, box.clientWidth || 320), H = o.h, bas = 20, n = vals.length, pas = W / n, mx = Math.max(but * 1.15, ...vals.map((v) => v.v), 1), y = (v) => (H - bas) * (1 - v / mx);
  box.replaceChildren(el(`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${ech(o.titre)}">${vals.map((v, i) => { const h = v.v ? Math.max(4, H - bas - y(v.v)) : 3; return `<rect x="${(i * pas + pas * .16).toFixed(1)}" y="${(H - bas - h).toFixed(1)}" width="${(pas * .68).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(5, pas * .2, h / 2)}" fill="${!v.v ? 'rgba(255,255,255,.12)' : v.v >= but ? '#93C8FF' : 'rgba(147,200,255,.48)'}"/>${i % 2 === (n - 1) % 2 ? `<text x="${(i * pas + pas / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">${v.t}</text>` : ''}`; }).join('')}${o.ligne ? `<line x1="0" x2="${W}" y1="${y(but)}" y2="${y(but)}" stroke="rgba(255,255,255,.4)" stroke-dasharray="3 5"/>` : ''}</svg>`));
}

/* ---------- Structure ---------- */
const CK_TABS = [['jour', 'Aujourd’hui'], ['argent', 'Argent'], ['forme', 'Forme'], ['ecole', 'École'], ['maison', 'Maison']];
const ckPer = (id) => `<div class="ck-seg" data-per id="${id}">${[['1', '1 mois'], ['6', '6 mois'], ['12', '1 an'], ['0', 'Tout']].map(([k, t]) => `<button type="button" data-p="${k}">${t}</button>`).join('')}</div>`;
const ckOeil = `<button type="button" class="ck-rond" data-oeil aria-label="Masquer ou afficher les montants">${icone('oeil')}</button>`;
function ckConstruire() {
  document.body.prepend(el('<div id="ck-fond" aria-hidden="true"><i></i><i></i><i></i></div>'));
  const c = el(`<main id="cockpit">
  <section class="ck-page on" data-page="jour" aria-label="Aujourd’hui"><div class="ck-col">
    <header class="ck-tete"><button type="button" class="ck-avatar" data-o="pousse" aria-label="Voir Pousse"><span id="ck-hum"></span><span class="mascot" data-mascot></span></button><div><h1 id="ck-salut"></h1><p id="ck-date"></p></div><div class="ck-btns"><button type="button" class="ck-rond" data-o="reglages" aria-label="Réglages">${icone('reglage')}</button><button type="button" class="ck-rond fort" data-o="ajout" aria-label="Ajouter">${icone('plus')}</button></div></header>
    <section class="ck-c" id="ck-exam" hidden></section>
    <section class="ck-c"><div class="ck-h"><h2>Patrimoine</h2><button type="button" data-oeil aria-label="Masquer ou afficher les montants">${icone('oeil')}</button></div>
      <div class="ck-n xl eur" id="ck-tot" style="margin-top:4px">—</div><p class="ck-d" id="ck-tot-s" style="margin:4px 0 12px"></p><div class="ck-g" id="ck-g1"></div><div style="height:10px"></div>${ckPer('ck-p1')}</section>
    <div class="ck-duo"><button type="button" class="ck-c ck-tuile" data-va="forme"><span class="ck-h"><span>Sport</span><span id="ck-sp-p"></span></span><span class="ck-n" id="ck-sp"></span><span class="ck-jauge" style="display:block"><i id="ck-sp-j"></i></span></button>
      <button type="button" class="ck-c ck-tuile" data-va="forme"><span class="ck-h"><span>Sommeil</span><span>7 nuits</span></span><span class="ck-n" id="ck-so"></span><span class="ck-barres" id="ck-so-b"></span></button></div>
    <section class="ck-c" id="ck-biere"><div class="ck-h"><h2>Bière</h2><button type="button" data-o="biere">Détails</button></div><div class="ck-n" id="ck-bi" style="margin-top:6px"></div><p class="ck-d" id="ck-bi-s" style="margin:4px 0 12px"></p><div class="biere-q" id="ck-bi-q" data-biere-q></div></section>
    <section class="ck-c"><div class="ck-h"><h2>À venir</h2><button type="button" data-o="agenda">Agenda</button></div><ul class="ck-l" id="ck-ag"></ul></section>
    <section class="ck-c"><div class="ck-h"><h2>Tâches</h2><button type="button" data-o="taches">Tout voir</button></div><ul class="ck-l" id="ck-ta"></ul></section>
    <section class="ck-c" id="ck-chambre"></section>
    <section class="ck-c"><ul class="ck-l" id="ck-plus" style="margin:-8px 0"></ul></section>
    <p class="ck-d" id="ck-statut" style="text-align:center;font-size:12px"></p>
  </div></section>
  <section class="ck-page" data-page="argent" aria-label="Argent"><div class="ck-col">
    <header class="ck-tete"><div><h1>Argent</h1><p id="ck-ar-maj"></p></div>${ckOeil}</header>
    <section class="ck-c"><div class="ck-n xl eur" id="ck-tot2">—</div><p class="ck-d" id="ck-tot2-s" style="margin:4px 0 14px"></p><div class="ck-g" id="ck-g2"></div><p class="ck-d" style="margin:8px 0 12px;font-size:13px">En pointillés : ce que tu as versé.</p>${ckPer('ck-p2')}</section>
    <div class="ck-duo"><div class="ck-c"><div class="ck-h"><h2>Ce mois-ci</h2></div><div class="ck-n eur" id="ck-mois" style="margin:8px 0 10px"></div><div class="ck-jauge"><i id="ck-mois-j"></i></div><p class="ck-d eur" id="ck-mois-s" style="margin-top:8px;font-size:13px"></p></div>
      <div class="ck-c"><div class="ck-h"><h2>Bourse</h2></div><div class="ck-n eur" id="ck-pv" style="margin:8px 0 10px"></div><p class="ck-d" id="ck-pv-s" style="font-size:13px"></p></div></div>
    <section class="ck-c"><div class="ck-h"><h2>Répartition</h2></div><div class="ck-part" id="ck-part"></div><ul class="ck-l" id="ck-lignes"></ul></section>
    <section class="ck-c"><div class="ck-h"><h2>Objectifs</h2><button type="button" data-o="finances">Gérer</button></div><ul class="ck-l" id="ck-obj"></ul></section>
    <section class="ck-c" id="ck-simu"><div class="ck-h"><h2>Et si je mettais plus de côté ?</h2></div><div class="ck-n" style="margin-top:10px"><span id="ck-si-v"></span> <small>par mois</small></div><input type="range" class="ck-range" id="ck-si" min="10" max="1000" step="10" aria-label="Montant mis de côté par mois"><div class="ck-seg" id="ck-si-o"></div><p class="ck-d" id="ck-si-r" style="margin-top:12px;font-size:15px"></p></section>
  </div></section>
  <section class="ck-page" data-page="forme" aria-label="Forme"><div class="ck-col">
    <header class="ck-tete"><div><h1>Forme</h1><p id="ck-fo-s"></p></div><button type="button" class="ck-rond fort" data-o="ajout" aria-label="Ajouter">${icone('plus')}</button></header>
    <section class="ck-c" style="display:flex;align-items:center;gap:18px"><div class="ck-anneau" id="ck-an"></div><div style="flex:1;min-width:0"><div class="ck-n" id="ck-an-v"></div><p class="ck-d" id="ck-an-s" style="margin-top:6px"></p></div></section>
    <div class="ck-acts"><button type="button" class="ck-act" data-rapide="sport30">${icone('haltere')}30 min</button><button type="button" class="ck-act" data-rapide="sport60">${icone('haltere')}1 h</button><button type="button" class="ck-act" data-rapide="dodo7">${icone('moon')}Dormi 7 h</button><button type="button" class="ck-act" data-rapide="dodo8">${icone('moon')}Dormi 8 h</button></div>
    <section class="ck-c"><div class="ck-h"><h2>Sport, 14 derniers jours</h2><button type="button" data-o="sport">Détails</button></div><div class="ck-g" id="ck-h1" style="margin-top:14px"></div></section>
    <section class="ck-c"><div class="ck-h"><h2>Sommeil, 14 dernières nuits</h2><button type="button" data-o="sante">Détails</button></div><div class="ck-g" id="ck-h2" style="margin-top:14px"></div></section>
    <section class="ck-c"><div class="ck-h"><h2>Poids</h2><span id="ck-po-s"></span></div><div class="ck-n" id="ck-po" style="margin:6px 0 10px"></div><div class="ck-g" id="ck-g3"></div></section>
    <section class="ck-c"><div class="ck-h"><h2>Régularité, 16 semaines</h2><button type="button" data-o="badges">Badges</button></div><div class="ck-cal" id="ck-cal" role="img" aria-label="Jours de sport des 16 dernières semaines"></div><p class="ck-d" id="ck-cal-s" style="margin-top:12px"></p></section>
  </div></section>
  <section class="ck-page" data-page="ecole" aria-label="École"><div class="ck-col">
    <header class="ck-tete"><div><h1>École</h1><p id="ck-ec-s"></p></div><button type="button" class="ck-b" data-o="focus">${icone('timer')}Réviser</button></header>
    <section class="ck-c"><div class="ck-h"><h2>Révisions, 7 derniers jours</h2><span id="ck-re-t"></span></div><ul class="ck-l" id="ck-re"></ul></section>
    <div id="ck-ecole"></div>
  </div></section></main>`);
  $('#tuiles').after(c);
  const nav = el(`<nav id="ck-nav" aria-label="Navigation"><i></i>${CK_TABS.map(([k, t]) => `<button type="button" data-tab="${k}">${icone(k)}<span>${t}</span></button>`).join('')}</nav>`);
  const pill = el('<button type="button" id="ck-focus-pill" hidden></button>'); pill.onclick = () => ouvrir('focus');
  $('#maison').after(nav, pill);
  $('#ck-ecole').append($('#fiche-ecole .sh-b'));
  // Icônes des fiches
  Object.entries({pousse: 'pousse', finances: 'argent', sport: 'haltere', sante: 'forme', agenda: 'jour', mails: 'mail', taches: 'coche', badges: 'serie', biere: 'biere', recap: 'moon', ajout: 'plus', journal: 'livre', garderobe: 'edit', reglages: 'reglage'}).forEach(([f, i]) => { const e = $('#fiche-' + f + ' .ico'); if (e) e.innerHTML = icone(i); });
  // Chambre : points de vue de la caméra
  const vues = el(`<div class="ck-vues" aria-label="Point de vue">${[['ensemble', 'Vue d’ensemble'], ['bureau', 'Bureau'], ['lit', 'Lit'], ['tv', 'Télé'], ['imprimante', 'Imprimante']].map(([k, t], i) => `<button type="button" data-vue="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`);
  $('#m-plan').after(vues);
  const vueSel = (k) => vues.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vue === k)));
  vues.addEventListener('click', (e) => { const b = e.target.closest('[data-vue]'); if (!b || !CH) return; vibrer(8); CH.aller(b.dataset.vue); vueSel(b.dataset.vue); b.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'}); });
  $('#m-recentrer').addEventListener('click', () => vueSel('ensemble'));
  // Gestes
  nav.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { vibrer(8); ckAller(b.dataset.tab); } });
  c.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.o) ouvrir(d.o); else if (d.va) ckAller(d.va);
    else if ('oeil' in d) { const m = !document.documentElement.classList.contains('masque'); store.set('ck-masque', m ? '1' : ''); ckMasque(m); vibrer(10); }
    else if (d.rapide) $('#quick [data-q="' + d.rapide + '"]').click();
    else if (d.reviser) { FO.sujet = d.reviser; ouvrir('focus'); }
    else if (d.scene) haAction('scene', 'turn_on', {}, {entity_id: d.scene}).then((ok) => { if (ok) toast(b.textContent.trim() + ' activé'); });
    else if ('lampe' in d) { const ids = MAISON.lumieres.map((l) => l[0]); haAction('light', ids.some(lumOn) ? 'turn_off' : 'turn_on', {}, {entity_id: ids}); }
    else if (d.p && b.parentElement.hasAttribute('data-per')) { CK.per = d.p; store.set('ck-periode', d.p); vibrer(8); ckArgent(CK.C); }
  });
  ckMasque(store.get('ck-masque', '') === '1');
  $('#ck-si').addEventListener('input', (e) => { CK.simu = +e.target.value; ckSimu(CK.C); });
  surTuiles = true;
}
function ckMasque(m) { document.documentElement.classList.toggle('masque', m); $$('[data-oeil]').forEach((b) => { b.innerHTML = icone(m ? 'oeilno' : 'oeil'); b.setAttribute('aria-pressed', String(m)); }); }
function ckAller(p) {
  if (ouverte) fermer();
  if (p === CK.page) { const e = p === 'maison' ? $('#maison') : $('.ck-page.on'); if (e) e.scrollTo({top: 0, behavior: 'smooth'}); return; }
  const avant = CK.page; CK.page = p;
  $$('.ck-page').forEach((e) => e.classList.toggle('on', e.dataset.page === p));
  if (p === 'maison') ck0.versMaison(); else if (avant === 'maison') ck0.quitterMaison();
  ckOnglet(); if (p !== 'maison') { const e = $('.ck-page.on'); e.scrollTop = 0; ckRendre(); }
}
function ckOnglet() { const i = CK_TABS.findIndex((t) => t[0] === CK.page); $('#ck-nav').style.setProperty('--i', i); $$('#ck-nav [data-tab]').forEach((b) => { if (b.dataset.tab === CK.page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }

/* ---------- Rendu ---------- */
function ckRendre() {
  const now = new Date(), C = CK.C = calc(now), h = now.getHours();
  $('#ck-salut').textContent = (h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour') + ', Amiël';
  $('#ck-date').textContent = maj1(now.toLocaleDateString('fr-BE', {weekday: 'long', day: 'numeric', month: 'long'}));
  $('#ck-hum').innerHTML = anneau(C.h.score / 100, 23, 2, MOOD[C.h.niveau]); const hs = $('#ck-hum svg'); hs.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)';
  $('.ck-avatar').setAttribute('aria-label', NOM() + ' : ' + C.h.niveau + ', ' + C.h.score + ' sur 100');
  if (CK.scrub) return;
  if (CK.page === 'jour') ckJour(C, now);
  if (CK.page === 'jour' || CK.page === 'argent') ckArgent(C);
  if (CK.page === 'forme') ckForme(C, now);
  if (CK.page === 'ecole') ckEcole(now);
  ckChambre(); $('#ck-statut').textContent = $('#status').textContent;
  ckEpurer($('#ck-ecole')); $$('.sheet').forEach((s) => { if (s.id !== 'fiche-garderobe') ckEpurer(s); });
}
const examens = () => EXAMENS.map((e) => Object.assign({d: new Date(e.date + 'T' + e.h + ':00')}, e));
const prochainEx = (now) => examens().find((e) => e.d.getTime() + 3 * 36e5 > now.getTime());
function ckJour(C, now) {
  const ex = prochainEx(now), bx = $('#ck-exam'); bx.hidden = !ex || ecart(ex.d, now) > 45;
  if (!bx.hidden) { const j = ecart(ex.d, now); bx.innerHTML = `<div class="ck-ex"><div class="j"><b>${j <= 0 ? 'Auj.' : j}</b><span>${j <= 0 ? '' : j > 1 ? 'jours' : 'jour'}</span></div><div class="t"><b>${ech(ex.cours)}</b><p class="ck-d">${maj1(ex.d.toLocaleDateString('fr-BE', {weekday: 'short', day: 'numeric', month: 'short'}))}, ${ex.h.replace(/^0/, '').replace(':', 'h')}<br>Local ${ech(ex.local)}</p></div><button type="button" class="ck-b" data-reviser="${ech(ex.cours)}">Réviser</button></div>`; }
  const but = OBJ().sport, p = C.semaine.minutes / but;
  $('#ck-sp').innerHTML = C.semaine.minutes + ` <small>/ ${but} min</small>`; $('#ck-sp-p').textContent = Math.round(p * 100) + ' %'; $('#ck-sp-j').style.width = Math.min(100, p * 100) + '%';
  $('#ck-so').innerHTML = C.sommeil !== null ? n1(C.sommeil) + ' <small>h / nuit</small>' : '— <small>à noter</small>';
  const nu = nuits(C, 7, now), mx = Math.max(OBJ().sommeil, ...nu.map((x) => x.v));
  $('#ck-so-b').innerHTML = nu.map((x) => `<i class="${!x.v ? 'vide' : x.v >= OBJ().sommeil ? 'on' : ''}" style="height:${x.v ? Math.max(12, x.v / mx * 100) : 10}%"></i>`).join('');
  // Bière
  const bi = biereBilan(), bo = !!perso.biere;
  $('#ck-biere').hidden = perso.cachees.includes('biere');
  $('#ck-bi').innerHTML = bo ? bi.oui + ` <small>${bi.oui > 1 ? 'jours' : 'jour'} avec au moins une</small>` : '— <small>à démarrer dans Détails</small>';
  $('#ck-bi-s').textContent = bo ? biereTexte(bi) : 'Choisis ton premier jour.'; $('#ck-bi-q').hidden = !bo; $('#ck-bi-q').style.display = bo ? '' : 'none';
  // Agenda
  const ag = S.agenda.map((e) => { const jo = vrai(e.journee); return {e, jo, d: jo ? jourDe(e.debut) : new Date(e.debut), f: new Date(e.fin || e.debut)}; }).filter((x) => !isNaN(x.d) && (x.jo ? (String(x.e.fin || '').slice(0, 10) > key(now) || key(x.d) >= key(now)) : x.f >= now)).sort((a, b) => a.d - b.d).slice(0, 3);
  liste($('#ck-ag'), ag.map(({e, jo, d}) => { const li = mk('li'); const t = mk('div', 't'); t.append(mk('b', '', e.titre), mk('span', '', maj1(dansJ(d < now && jo ? now : d, now)) + (e.lieu ? ', ' + e.lieu : ''))); li.append(mk('span', 'h', jo ? 'Journée' : d.toLocaleTimeString('fr-BE', {hour: '2-digit', minute: '2-digit'})), t); return li; }), 'Rien de prévu ces 30 prochains jours.');
  // Tâches
  const ta = C.taches.filter((t) => !t.fait).sort((a, b) => (b.priorite === 'haute') - (a.priorite === 'haute') || String(a.echeance || '9999').localeCompare(String(b.echeance || '9999')));
  liste($('#ck-ta'), ta.slice(0, 4).map((t) => { const li = mk('li'), cb = mk('input', 'ck-coche'); cb.type = 'checkbox'; cb.setAttribute('aria-label', 'Terminer : ' + t.titre); cb.onchange = () => { vibrer(15); setTimeout(() => modifier('taches', t.id, {fait: true}), 280); }; const x = mk('div', 't'); x.append(mk('b', '', t.titre)); const d = t.echeance ? jourDe(t.echeance) : null; const s = [d && !isNaN(d) ? (ecart(d, now) < 0 ? 'En retard' : maj1(dansJ(d, now))) : '', t.priorite === 'haute' ? 'Prioritaire' : ''].filter(Boolean).join(', '); if (s) { const m = mk('span', '', s); if (d && ecart(d, now) < 0) m.style.color = 'var(--bad)'; x.append(m); } li.append(cb, x); return li; }), C.taches.length ? 'Tout est fait.' : 'Aucune tâche pour l’instant.');
  // Autres accès
  const nl = S.mails.filter((m) => vrai(m.non_lu)).length, rc = [...S.recap].filter((r) => r.date).sort((a, b) => b.date.localeCompare(a.date))[0];
  const L = [['mails', 'mail', 'Mails importants', S.mails.length ? S.mails[0].expediteur + ', ' + S.mails[0].sujet : 'Rien à traiter', nl], ['recap', 'moon', 'Récap du dimanche', rc ? ckNet(rc.titre || 'Ta semaine') : 'Arrive dimanche soir', 0]];
  if (!$('#t-bilan').hidden) L.push(['bilan', 'cadeau', 'Bilan ' + anneeBilan(), 'Ton année en 7 écrans', 0]);
  $('#ck-plus').innerHTML = L.map(([o, i, t, s, n]) => `<li><button type="button" class="lig" data-o="${o}">${icone(i)}<span class="t"><b>${ech(t)}</b><span>${ech(s)}</span></span>${n ? `<span class="ck-pt">${n}</span>` : ''}${icone('chev').replace('class="ic"', 'class="ic bi"')}</button></li>`).join('');
}
function nuits(C, n, now) { const o = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const k = key(d), r = C.sante.filter((x) => x.date === k && x.sommeil_h > 0).pop(); o.push({v: r ? r.sommeil_h : 0, t: String(d.getDate())}); } return o; }

/* Argent */
function ckArgent(C) {
  $$('[data-per] button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === CK.per)));
  const val = (j) => num(j.total) ?? ((num(j.epargne) || 0) + (num(j.bourse) || 0) || j.de_cote), n = +CK.per, lim = new Date(); if (n) lim.setMonth(lim.getMonth() - n);
  let pts = C.jours.map((j) => ({d: jourDe(j.date), v: val(j), r: j.de_cote || null})).filter((p) => p.v > 0 && (!n || p.d >= lim));
  if (C.lignes.length && pts.length) { const a = pts[pts.length - 1]; if (key(a.d) === C.today) a.v = C.total; else pts.push({d: jourDe(C.today), v: C.total, r: C.verse}); }
  const tot = C.lignes.length ? C.total : pts.length ? pts[pts.length - 1].v : null;
  const base = (sel, s) => {
    $(sel).textContent = tot === null ? '—' : eur(tot); const e = $(s); e.className = 'ck-d eur';
    if (pts.length < 2) { e.textContent = tot === null ? 'Le premier relevé arrive bientôt.' : 'Premier relevé'; return; }
    const g = tot - pts[0].v; e.classList.add(g >= 0 ? 'ok' : 'bad'); e.textContent = (g > 0 ? '+' : '') + eur(g) + ' depuis le ' + pts[0].d.toLocaleDateString('fr-BE', {day: 'numeric', month: 'long'});
  };
  const trace = (g, sel, s, h, ref) => { base(sel, s); courbe($(g), pts, {h, ref, titre: 'Évolution du patrimoine', lire: (p) => { if (!p) { base(sel, s); return; } $(sel).textContent = eur(p.v); $(s).className = 'ck-d'; $(s).textContent = maj1(p.d.toLocaleDateString('fr-BE', {weekday: 'long', day: 'numeric', month: 'long'})); }}); };
  if (CK.page === 'jour') { trace('#ck-g1', '#ck-tot', '#ck-tot-s', 116, false); return; }
  if (CK.page !== 'argent') return;
  trace('#ck-g2', '#ck-tot2', '#ck-tot2-s', 210, true);
  $('#ck-ar-maj').textContent = C.majFin ? 'Relevé du ' + jourDe(C.majFin).toLocaleDateString('fr-BE', {day: 'numeric', month: 'long'}) : 'Pas encore de relevé';
  const b = OBJ().epargne; $('#ck-mois').textContent = C.ceMois === null ? '—' : (C.ceMois > 0 ? '+' : '') + eur0(C.ceMois); $('#ck-mois-j').style.width = Math.max(0, Math.min(100, (C.ceMois || 0) / b * 100)) + '%'; $('#ck-mois-s').textContent = 'Objectif ' + eur0(b);
  const inv = C.lignes.filter((l) => l.type !== 'Épargne').reduce((a, l) => a + l.investi, 0), pv = $('#ck-pv'); pv.textContent = inv ? (C.pv > 0 ? '+' : '') + eur0(C.pv) : '—'; pv.style.color = !inv ? '' : C.pv >= 0 ? 'var(--ok)' : 'var(--bad)';
  $('#ck-pv-s').textContent = inv ? (C.pv >= 0 ? '+' : '') + n1(C.pv / inv * 100) + ' % sur le montant investi' : 'Rien d’investi';
  const cols = ['#93C8FF', '#5B93C9', '#F4BE6C', '#74DBAE', '#C9D6DE', '#C98F4A', '#4AA583'], li = [...C.lignes].filter((l) => l.valeur > 0).sort((x, y) => y.valeur - x.valeur);
  $('#ck-part').innerHTML = li.map((l, i) => `<i style="flex:${l.valeur};background:${cols[i % cols.length]}"></i>`).join('');
  liste($('#ck-lignes'), li.map((l, i) => { const g = l.valeur - l.investi, ep = l.type === 'Épargne'; return el(`<li><span class="ck-puce" style="background:${cols[i % cols.length]}"></span><div class="t"><b>${ech(l.nom)}</b><span>${n1(l.valeur / C.total * 100)} %</span></div><div class="v eur">${eur(l.valeur)}${ep || !l.investi ? '' : `<span class="${g >= 0 ? 'ok' : 'bad'}">${g > 0 ? '+' : ''}${eur(g)}</span>`}</div></li>`); }), 'Le premier relevé arrive bientôt.');
  liste($('#ck-obj'), C.objectifs.map((o) => el(`<li style="padding:12px 0"><div class="t"><b>${ech(o.nom)}</b><span class="eur">${eur0(Math.min(C.total, o.montant))} sur ${eur0(num(o.montant))}</span><div class="ck-jauge" style="margin-top:9px"><i style="width:${Math.min(100, o.part * 100)}%"></i></div></div><span class="v">${Math.round(o.part * 100)} %</span></li>`)), 'Ajoute un objectif avec « Gérer » : appartement, voyage…');
  ckSimu(C);
}
function ckSimu(C) {
  const r = $('#ck-si'); if (!CK.simu) CK.simu = Math.min(1000, Math.max(10, OBJ().epargne)); r.value = CK.simu; r.style.setProperty('--v', (CK.simu - 10) / 9.9 + '%'); $('#ck-si-v').textContent = eur0(CK.simu);
  const L = C.objectifs.filter((o) => num(o.montant) > C.total).map((o) => [o.nom, num(o.montant)]); if (!L.length) [1000, 5000, 10000, 25000, 50000, 100000].filter((x) => x > C.total).slice(0, 3).forEach((x) => L.push([eur0(x), x]));
  CK.cible = Math.min(CK.cible || 0, L.length - 1); const seg = $('#ck-si-o'); seg.replaceChildren(); L.slice(0, 3).forEach(([t], i) => { const b = mk('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(i === CK.cible)); b.onclick = () => { CK.cible = i; ckSimu(C); }; seg.append(b); });
  const o = L[CK.cible]; if (!o) { $('#ck-si-r').textContent = ''; return; }
  const m = Math.ceil((o[1] - C.total) / CK.simu), d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m);
  $('#ck-si-r').textContent = `Tu arrives à ${t0(o)} en ${d.toLocaleDateString('fr-BE', {month: 'long', year: 'numeric'})}, dans ${m < 24 ? m + ' mois' : n1(m / 12) + ' ans'}. Calcul simple, sans gain ni perte en bourse.`;
}
const t0 = (o) => /^\d/.test(o[0]) ? o[0] : '« ' + o[0] + ' »';

/* Forme */
function ckForme(C, now) {
  const but = OBJ().sport, p = C.semaine.minutes / but;
  $('#ck-fo-s').textContent = C.series.sport ? pl(C.series.sport, 'semaine') + ' de sport d’affilée' : 'Une séance suffit pour relancer ta série';
  $('#ck-an').innerHTML = anneau(p, 50, 9) + `<div><b>${Math.round(p * 100)} %</b>7 jours</div>`;
  $('#ck-an-v').innerHTML = C.semaine.minutes + ` <small>/ ${but} min</small>`;
  $('#ck-an-s').textContent = pl(C.semaine.seances, 'séance') + '. ' + (p >= 1 ? 'Objectif atteint.' : 'Encore ' + hm(but - C.semaine.minutes) + ' pour ton objectif.');
  histo($('#ck-h1'), C.jours14.map((j) => ({v: j.minutes, t: String(+j.jour.slice(8))})), 30, {h: 130, titre: 'Minutes de sport par jour'});
  histo($('#ck-h2'), nuits(C, 14, now), OBJ().sommeil, {h: 130, ligne: true, titre: 'Heures de sommeil par nuit'});
  const po = C.sante.filter((r) => r.poids > 0).map((r) => ({d: jourDe(r.date), v: r.poids})).sort((a, b) => a.d - b.d).slice(-60);
  const base = () => { $('#ck-po').innerHTML = C.poids !== null ? n1(C.poids) + ' <small>kg</small>' : '—'; $('#ck-po-s').textContent = po.length ? dansJ(po[po.length - 1].d, now) : ''; }; base();
  courbe($('#ck-g3'), po, {h: 120, titre: 'Évolution du poids', vide: 'Note deux pesées pour voir ta courbe.', lire: (x) => { if (!x) { base(); return; } $('#ck-po').innerHTML = n1(x.v) + ' <small>kg</small>'; $('#ck-po-s').textContent = x.d.toLocaleDateString('fr-BE', {day: 'numeric', month: 'short'}); }});
  const parJ = {}; C.sport.forEach((r) => { parJ[r.date] = (parJ[r.date] || 0) + r.duree_min; });
  const d = jourDe(weekKey(key(now))); d.setDate(d.getDate() - 15 * 7); let s = '', n = 0;
  for (let i = 0; i < 112; i++) { const k = key(d), v = parJ[k] || 0; if (v) n++; s += `<i class="${k > key(now) ? 'fut' : v >= 60 ? 'n3' : v >= 30 ? 'n2' : v ? 'n1' : ''}"></i>`; d.setDate(d.getDate() + 1); }
  $('#ck-cal').innerHTML = s; $('#ck-cal-s').textContent = pl(n, 'jour') + ' de sport en 16 semaines.';
}

/* École et révisions */
const revs = () => { try { return JSON.parse(store.get('ck-revisions', '[]')); } catch (e) { return []; } };
function ckEcole(now) {
  const ex = prochainEx(now), f = new Date(now); f.setDate(f.getDate() - 6);
  $('#ck-ec-s').textContent = ex ? (ecart(ex.d, now) <= 0 ? 'Examen aujourd’hui : ' : 'Prochain examen ' + (ecart(ex.d, now) === 1 ? 'demain : ' : 'dans ' + ecart(ex.d, now) + ' jours : ')) + ex.cours : 'Pas d’examen en vue';
  const m = {}; revs().filter((r) => r.date >= key(f)).forEach((r) => { m[r.sujet] = (m[r.sujet] || 0) + r.min; });
  const L = Object.entries(m).sort((a, b) => b[1] - a[1]), t = L.reduce((a, l) => a + l[1], 0); $('#ck-re-t').textContent = t ? hm(t) : '';
  liste($('#ck-re'), L.map(([s, v]) => el(`<li><div class="t"><b>${ech(s)}</b><div class="ck-jauge" style="margin-top:8px"><i style="width:${v / L[0][1] * 100}%"></i></div></div><span class="v">${hm(v)}</span></li>`)), 'Lance une session avec « Réviser » : le temps passé sur chaque cours s’affichera ici.');
}

/* Chambre */
function ckChambre() {
  const am = HA.ok ? ambiance() : 'transparent'; document.documentElement.style.setProperty('--lueur', am === 'transparent' ? '#3B5F86' : am);
  if (CK.page !== 'jour') return;
  const bx = $('#ck-chambre'), tete = (s) => `<div class="ck-h"><h2>Ma chambre</h2><button type="button" data-va="maison">${s}</button></div>`;
  let h;
  if (!haConfig()) h = tete('Connecter') + '<p class="ck-vide" style="padding-bottom:0">Connecte Home Assistant pour piloter tes lumières d’ici.</p>';
  else if (!HA.ok) h = tete('Ouvrir') + `<p class="ck-vide" style="padding-bottom:0">${ech(HA.etat[0])}</p>`;
  else {
    const on = MAISON.lumieres.filter(([id]) => lumOn(id)), t = parseFloat(haV(MAISON.temp)), sa = sceneActive(), st = haV(MAISON.impr.etat), pr = Math.round(parseFloat(haV(MAISON.impr.prog)) || 0), fin = haV(MAISON.impr.fin);
    h = tete('Voir en 3D') + `<div class="ck-ch"><button type="button" class="ck-lampe${on.length ? ' on' : ''}" data-lampe style="--cl:${on.length ? am : '#F4BE6C'}" aria-pressed="${!!on.length}">${icone('bulb')}<span><b>Lumières</b><span>${on.length ? on.length + ' sur ' + MAISON.lumieres.length + ', ' + Math.max(...on.map((l) => lumPct(l[0]))) + ' %' : 'Éteintes'}</span></span></button>${isNaN(t) ? '' : `<div class="ck-n" style="padding:0 6px">${n1(Math.round(t * 10) / 10)}<small> °C</small></div>`}</div>
      <div class="ck-sc">${[['film', 'Film', 'film'], ['travail', 'Travail', 'laptop'], ['dodo', 'Dodo', 'moon']].map(([k, n, i]) => `<button type="button" data-scene="scene.${k}" class="${sa === 'scene.' + k ? 'actif' : ''}">${icone(i)}${n}</button>`).join('')}</div>${IMPR_ACTIF.includes(st) ? `<div style="margin-top:14px"><div class="ck-h"><span>Impression 3D${fin ? ', fin vers ' + heureHA(fin) : ''}</span><span>${pr} %</span></div><div class="ck-jauge" style="margin-top:8px"><i style="width:${pr}%"></i></div></div>` : st === 'finish' && maisonFiniRecent() ? '<p class="ck-d ok" style="margin-top:12px">Impression 3D terminée.</p>' : ''}`;
  }
  if (bx.dataset.h !== h) { bx.dataset.h = h; bx.innerHTML = h; }
}

/* ---------- Concentration : minuteur de révision ---------- */
const FO = {sujet: null, duree: +store.get('ck-focus-duree', '25'), s: null};
try { FO.s = JSON.parse(store.get('ck-focus', 'null')); } catch (e) {}
const foReste = () => FO.s ? Math.max(0, FO.s.pause ? FO.s.reste : FO.s.fin - Date.now()) : FO.duree * 6e4;
const foGarder = () => store.set('ck-focus', JSON.stringify(FO.s));
const foTxt = (ms) => { const s = Math.ceil(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
function foNoter(min, jour) { if (min < 1) return; const l = revs(); l.push({date: jour || key(new Date()), sujet: FO.s.sujet, min}); store.set('ck-revisions', JSON.stringify(l.slice(-600))); }
function foTic() {
  if (FO.s && !FO.s.pause && foReste() <= 0) { const s = FO.s; foNoter(s.duree, key(new Date(s.fin))); FO.s = null; foGarder(); vibrer([40, 80, 40]); toast('Session terminée : ' + hm(s.duree) + ' de ' + s.sujet); foRendre(); if (CK.page === 'ecole') ckEcole(new Date()); }
  const p = $('#ck-focus-pill'); p.hidden = !FO.s; if (FO.s) { const h = icone(FO.s.pause ? 'pause' : 'timer') + '<span>' + ech(FO.s.sujet) + '</span><span>' + foTxt(foReste()) + '</span>'; if (p.dataset.h !== h) { p.dataset.h = h; p.innerHTML = h; } }
  if (!$('#fiche-focus').hidden) foAnneau();
}
function foAnneau() { const d = (FO.s ? FO.s.duree : FO.duree) * 6e4, r = foReste(); $('#fo-r').innerHTML = anneau(FO.s ? r / d : 1, 112, 8) + `<div><b>${foTxt(r)}</b><span>${FO.s ? (FO.s.pause ? 'En pause' : 'Jusqu’à ' + new Date(FO.s.fin).toLocaleTimeString('fr-BE', {hour: '2-digit', minute: '2-digit'})) : 'Prêt'}</span></div>`; }
function foRendre() {
  const now = new Date(), noms = examens().filter((e) => e.d.getTime() + 3 * 36e5 > now).map((e) => e.cours), L = [...new Set(noms.concat('Devoirs', 'Autre'))];
  if (FO.sujet && !L.includes(FO.sujet)) L.unshift(FO.sujet); const sel = $('#fo-sujet'); sel.replaceChildren(...L.map((n) => { const o = mk('option', '', n); o.value = n; return o; }));
  sel.value = FO.s ? FO.s.sujet : FO.sujet || L[0]; sel.disabled = !!FO.s;
  $('#fo-prep').hidden = !!FO.s; $$('#fo-durees button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m === FO.duree)));
  $('#fo-ha').hidden = !HA.ok; $('#fo-go').hidden = !!FO.s; $('#fo-pause').hidden = !FO.s; $('#fo-stop').hidden = !FO.s; if (FO.s) $('#fo-pause').textContent = FO.s.pause ? 'Reprendre' : 'Pause';
  foAnneau();
}
function foInstaller() {
  $('#fo-sujet').addEventListener('change', (e) => { FO.sujet = e.target.value; });
  $$('#fo-durees button').forEach((b) => b.addEventListener('click', () => { FO.duree = +b.dataset.m; store.set('ck-focus-duree', FO.duree); vibrer(8); foRendre(); }));
  $('#fo-go').addEventListener('click', () => {
    FO.s = {sujet: $('#fo-sujet').value, duree: FO.duree, fin: Date.now() + FO.duree * 6e4, pause: false}; foGarder(); vibrer(20);
    if (HA.ok && $('#fo-amb').checked) haAction('scene', 'turn_on', {}, {entity_id: 'scene.travail'});
    if (HA.ok && $('#fo-echo').checked) alexa('mets un minuteur de ' + FO.duree + ' minutes');
    foRendre(); foTic();
  });
  $('#fo-pause').addEventListener('click', () => { const s = FO.s; if (!s) return; if (s.pause) { s.fin = Date.now() + s.reste; s.pause = false; } else { s.reste = foReste(); s.pause = true; } foGarder(); foRendre(); foTic(); });
  $('#fo-stop').addEventListener('click', () => { if (!FO.s) return; const m = Math.round((FO.s.duree * 6e4 - foReste()) / 6e4); foNoter(m); toast(m >= 1 ? hm(m) + ' de révision notées' : 'Session arrêtée'); FO.s = null; foGarder(); foRendre(); foTic(); ckRendre(); });
  setInterval(foTic, 1000); foTic();
}

/* ---------- Ajout malin : une phrase suffit ---------- */
function malin(txt) {
  const now = new Date(), b = txt.trim(), t = ' ' + b.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'") + ' '; if (!b) return null;
  const date = (n) => { const d = new Date(now); d.setDate(d.getDate() + n); return key(d); }, hier = / avant-hier /.test(t) ? -2 : / hier /.test(t) ? -1 : 0, quandTxt = hier ? (hier === -1 ? ', hier' : ', avant-hier') : ', aujourd’hui';
  let m, min = null; if ((m = t.match(/(\d+)\s*h(?:eures?)?\s*(\d{1,2})?(?!\w)/))) min = +m[1] * 60 + (+m[2] || 0); else if ((m = t.match(/(\d+)\s*(?:min|mn|minutes?)\b/))) min = +m[1];
  if ((m = t.match(/(\d{2,3}(?:[.,]\d+)?)\s*(?:kg|kilos?)\b/)) && /( poids | pese| je fais |^\s*\d+(?:[.,]\d+)?\s*(?:kg|kilos?)\s*$)/.test(t)) { const p = num(m[1]); if (p >= 20 && p <= 300) return {table: 'sante', data: {date: date(hier), poids: p, sommeil_h: null, humeur: null}, lu: 'Poids', detail: n1(p) + ' kg' + quandTxt}; }
  if (/ (dormi|sommeil|dodo) /.test(t)) { let s = min; if (s === null && (m = t.match(/(\d+(?:[.,]\d+)?)/))) s = num(m[1]) * 60; else if ((m = t.match(/(\d+)[.,](\d+)\s*h/))) s = num(m[1] + '.' + m[2]) * 60; if (s > 0 && s <= 1440) return {table: 'sante', data: {date: date(hier), poids: null, sommeil_h: Math.round(s / 15) / 4, humeur: null}, lu: 'Sommeil', detail: hm(Math.round(s)) + quandTxt}; }
  const act = [['Course', / (course|couru|courir|running|jogging) /], ['Muscu', / (muscu|musculation|salle) /], ['Vélo', / velo /], ['Natation', / (natation|nage|piscine) /], ['Marche', / (marche|rando) /], ['Foot', / foot(ball)? /], ['Autre', / (sport|seance) /]].find((a) => a[1].test(t));
  const fut = / (demain|apres-demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) | dans \d+ jours? /.test(t);
  if (act && min > 0 && min <= 600 && !fut) return {table: 'sport', data: {date: date(hier), activite: act[0], duree_min: min}, lu: act[0] === 'Autre' ? 'Sport' : act[0], detail: hm(min) + quandTxt};
  // Sinon : une tâche, avec sa date
  let ech2 = '', titre = b; const ote = (re) => { titre = titre.replace(re, ' '); }, J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], M = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
  const futur = (mo, j) => { const d = new Date(now.getFullYear(), mo, j); if (d.getMonth() !== mo) return ''; if (key(d) < key(now)) d.setFullYear(d.getFullYear() + 1); return key(d); };
  if (/ apres-demain /.test(t)) { ech2 = date(2); ote(/apr[eè]s-demain/i); } else if (/ demain /.test(t)) { ech2 = date(1); ote(/demain/i); } else if (/ aujourd'hui /.test(t)) { ech2 = date(0); ote(/aujourd['’]hui/i); }
  else if ((m = t.match(/ dans (\d+) jours? /))) { ech2 = date(+m[1]); ote(/dans \d+ jours?/i); }
  else if ((m = t.match(/ (\d{1,2})(?:er)? (janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre) /))) { ech2 = futur(M.indexOf(m[2]), +m[1]); if (ech2) ote(/(pour )?(le )?\d{1,2}(er)? (janvier|f[eé]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[eé]cembre)/i); }
  else if ((m = t.match(/ (\d{1,2})\/(\d{1,2}) /)) && +m[2] <= 12) { ech2 = futur(+m[2] - 1, +m[1]); if (ech2) ote(/(pour )?(le )?\d{1,2}\/\d{1,2}/i); }
  else if ((m = t.match(/ (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) /))) { ech2 = date((J.indexOf(m[1]) - now.getDay() + 7) % 7 || 7); ote(new RegExp('(pour )?' + m[1] + '( prochain)?', 'i')); }
  const haute = / (urgent|important|prioritaire) /.test(t); if (haute) ote(/,?\s*(urgent|important|prioritaire)/i);
  titre = maj1(titre.replace(/\s+/g, ' ').replace(/[\s,]+(pour|le)?\s*$/i, '').trim()) || maj1(b);
  return {table: 'taches', data: {titre: titre.slice(0, 200), echeance: ech2, priorite: haute ? 'haute' : 'normale', fait: false}, lu: 'Tâche', detail: titre + (ech2 ? ', ' + dansJ(jourDe(ech2), now).toLowerCase() : '') + (haute ? ', prioritaire' : '')};
}
function malinInstaller() {
  const f = $('#f-malin'), i = f.querySelector('input'), lu = f.querySelector('.lu>span'), ok = f.querySelector('button');
  const maj = () => { const r = malin(i.value); ok.disabled = !r; ok.style.opacity = r ? 1 : .4; lu.replaceChildren(); if (r) lu.append(mk('b', '', r.lu), ' : ' + r.detail); else lu.textContent = 'Essaie « muscu 45 min », « dormi 7h30 » ou « dentiste vendredi ».'; };
  i.addEventListener('input', maj); maj();
  f.addEventListener('submit', async (e) => { e.preventDefault(); const r = malin(i.value); if (!r) return; if (!api()) { toast('Connecte d’abord ton lien Pousse'); return; } const v = i.value; i.value = ''; maj(); i.blur(); fermer(); if (await ajouter(r.table, r.data)) toast(r.lu + ' : c’est noté'); else i.value = v; });
}

/* ---------- Branchement sur l'appli ---------- */
const ck0 = {};
if (CK.on) {
  Object.assign(ck0, {rendre, toast, ouvrir, fermer, versMaison, quitterMaison, maisonTuile, reglagesPerso});
  ckConstruire(); foInstaller(); malinInstaller();
  rendre = function () { ck0.rendre(); ckRendre(); };
  toast = function (m) { ck0.toast(ckNet(m)); };
  bravo = function (m) { vibrer([20, 40, 20]); toast(m); };
  ouvrir = function (n) { if (n === 'ecole' || n === 'maison') { ckAller(n); return; } if (n === 'focus') foRendre(); ck0.ouvrir(n); if (ouverte) document.documentElement.classList.add('ck-fiche'); };
  fermer = function (v) { ck0.fermer(v); if (!ouverte) document.documentElement.classList.remove('ck-fiche'); };
  versMaison = function () { ckAller('maison'); };
  quitterMaison = function () { if (surMaison) ckAller('jour'); };
  maisonTuile = function () { ck0.maisonTuile(); ckChambre(); };
  reglagesPerso = function () { ck0.reglagesPerso(); ckEpurer($('#fiche-reglages')); };
  window.addEventListener('resize', () => { if (!ouverte) ckRendre(); });
  ckOnglet(); ckEpurer($('#maison')); rendre();
}
