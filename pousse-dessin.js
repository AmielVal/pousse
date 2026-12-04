/* Pousse — dessin du personnage (partagé par l'app, les icônes et les widgets) */
const MOOD = {Ravi: '#F2B84B', Content: '#5DC48A', 'Ça va': '#7CC6A4', Bof: '#8FB8DE', Triste: '#9AA5B1'};
const NIVEAUX = ['Triste', 'Bof', 'Ça va', 'Content', 'Ravi'];
const STADES = ['Graine', 'Pousse', 'Bouton', 'Fleur', 'Arbuste'];
const BODY = 'M100 66 C146 66 166 98 164 132 C162 166 134 182 100 182 C66 182 38 166 36 132 C34 98 54 66 100 66 Z';
const svgEl = (tag, attrs, parent) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16); const t = a < 0 ? 0 : 255, p = Math.abs(a); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (t - v) * p)); return '#' + ((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1); };
const mix = (a, b, t) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * t)); return '#' + ((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1); };

/* Choix de personnalisation */
const COULEURS = [['humeur', 'Selon l’humeur', null], ['vert', 'Vert', '#5DC48A'], ['menthe', 'Menthe', '#6FD6C3'], ['bleu', 'Bleu', '#6CA7FF'], ['violet', 'Violet', '#A98BFF'], ['rose', 'Rose', '#FF8FB1'], ['corail', 'Corail', '#FF8A6B'], ['orange', 'Orange', '#FFAA5C'], ['jaune', 'Jaune', '#F2C94C'], ['lune', 'Gris lune', '#B9C0CC']];
const ESPECES = [['pousse', 'Pousse', '🌱'], ['cactus', 'Cactus', '🌵'], ['champignon', 'Champignon', '🍄'], ['cerisier', 'Cerisier', '🌸'], ['arbre', 'Petit arbre', '🌳']];
const YEUX = [['ronds', 'Ronds'], ['amande', 'En amande'], ['cils', 'Avec cils'], ['etoiles', 'Étoilés'], ['pois', 'Petits points']];
const BOUCHES = [['auto', 'Sourire'], ['chat', 'Chat :3'], ['dent', 'Petite dent'], ['langue', 'Langue tirée']];
const GARDE = [
  {id: 'noeudf', nom: 'Nœud sur la plante', e: '🎀', xp: 3, slot: 'plante'},
  {id: 'casquette', nom: 'Casquette', e: '🧢', xp: 5, slot: 'tete'},
  {id: 'casque', nom: 'Casque audio', e: '🎧', xp: 8, slot: 'tete'},
  {id: 'echarpe', nom: 'Écharpe', e: '🧣', xp: 10, slot: 'cou'},
  {id: 'sac', nom: 'Sac à dos', e: '🎒', xp: 12, slot: 'dos'},
  {id: 'noeud', nom: 'Nœud pap', e: '🎀', xp: 15, slot: 'cou'},
  {id: 'lunettes', nom: 'Lunettes', e: '👓', xp: 20, slot: 'visage'},
  {id: 'cape', nom: 'Cape de héros', e: '🦸', xp: 25, slot: 'dos'},
  {id: 'couronne', nom: 'Couronne', e: '👑', xp: 30, slot: 'tete'},
  {id: 'cowboy', nom: 'Chapeau de cowboy', e: '🤠', xp: 35, slot: 'tete'},
  {id: 'fleur', nom: 'Fleur à l’oreille', e: '🌺', xp: 40, slot: 'oreille'}];
const SLOTS = [['tete', 'Tête'], ['plante', 'Plante'], ['oreille', 'Oreille'], ['visage', 'Visage'], ['cou', 'Cou'], ['dos', 'Dos']];
const COMPAGNONS = [['aucun', 'Aucun', '—', ''], ['papillon', 'Papillon', '🦋', '2 semaines de sport d’affilée'], ['coccinelle', 'Coccinelle', '🐞', '2 mois d’épargne d’affilée'], ['escargot', 'Escargot', '🐌', '20 XP']];
const PERSO_DEF = {couleur: 'humeur', espece: 'pousse', yeux: 'ronds', bouche: 'auto', nom: 'Pousse', acc: {}, compagnon: 'aucun', fetes: true, decor: 'jardin', police: 'elegante', tuiles: null, cachees: [], obj: {sport: 150, epargne: 200, sommeil: 7}, t: 0};
const fusionPerso = (p) => { p = p || {}; return Object.assign({}, PERSO_DEF, p, {obj: Object.assign({}, PERSO_DEF.obj, p.obj || {}), acc: Object.assign({}, p.acc || {}), cachees: Array.isArray(p.cachees) ? p.cachees : []}); };

/* ---------- Le personnage ---------- */
function pousse(el, C, o) {
  const P = fusionPerso(o.perso);
  const niveau = C.h.niveau, lvl = {Ravi: 'ravi', Content: 'content', 'Ça va': 'ok', Bof: 'bof', Triste: 'triste'}[niveau];
  const fane = C.h.fane, stade = C.p.stade, si = Math.max(0, STADES.indexOf(stade)), ink = '#2B2B33';
  const base = (COULEURS.find((c) => c[0] === P.couleur) || COULEURS[0])[2];
  const col = fane ? (base ? mix(base, '#9AA5B1', .6) : MOOD.Triste) : base ? mix(base, MOOD[niveau], .15) : MOOD[niveau];
  const leafA = fane ? '#B59A5A' : '#57B36A', leafB = fane ? '#C9AE6A' : '#6CC77E', stem = fane ? '#8C7A48' : '#3E8E4E';
  const dort = o.moment === 'nuit';
  const fe = P.fetes === false ? null : o.fete;
  const A = P.acc || {};
  const has = (id) => Object.values(A).includes(id);
  const objE = (P.obj && P.obj.epargne) || 200;
  const chapeauFete = ['noel', 'nouvelan', 'anniv'].includes(fe) && !A.tete && P.espece !== 'champignon';
  el.classList.remove('m-ravi', 'm-content', 'm-ok', 'm-bof', 'm-triste'); el.classList.add('m-' + lvl);
  const svg = svgEl('svg', {viewBox: '-10 0 220 204', 'aria-hidden': 'true'});
  svgEl('ellipse', {cx: 100, cy: 196, rx: 60, ry: 8, fill: '#0B2416', opacity: .15}, svg);
  svgEl('ellipse', {cx: 100, cy: 195, rx: 42, ry: 4.5, fill: '#0B2416', opacity: .2}, svg);
  // Objets posés à côté
  if (o.matin && !dort) { const g = svgEl('g', {}, svg); svgEl('rect', {x: 160, y: 158, width: 22, height: 24, rx: 4, fill: '#F4F1EC', stroke: '#8B5E3C', 'stroke-width': 2}, g); svgEl('path', {d: 'M182 164 Q192 170 182 176', stroke: '#8B5E3C', 'stroke-width': 3, fill: 'none'}, g); svgEl('rect', {x: 162, y: 160, width: 18, height: 5, fill: '#6B4226'}, g); [165, 172].forEach((x) => svgEl('path', {class: 'steam', d: `M${x} 152 q-4 -6 0 -12`, stroke: '#aaa', 'stroke-width': 2, fill: 'none'}, g)); }
  if (fe === 'anniv') { const g = svgEl('g', {}, svg); svgEl('rect', {x: 152, y: 160, width: 40, height: 22, rx: 4, fill: '#FFC2D1'}, g); svgEl('rect', {x: 152, y: 160, width: 40, height: 6, rx: 3, fill: '#fff'}, g); [162, 172, 182].forEach((x) => { svgEl('rect', {x: x - 1.5, y: 148, width: 3, height: 12, fill: '#6CA7FF'}, g); svgEl('ellipse', {class: 'bulb', cx: x, cy: 145, rx: 2.5, ry: 4, fill: '#FFB020'}, g); }); }
  if (fe === 'halloween') { const g = svgEl('g', {}, svg); svgEl('ellipse', {cx: 172, cy: 170, rx: 18, ry: 14, fill: '#F07A2E'}, g); svgEl('path', {d: 'M172 156 l2 -7', stroke: '#3E8E4E', 'stroke-width': 3}, g); svgEl('path', {d: 'M164 166 l4 -4 l2 4 Z M176 166 l4 -4 l2 4 Z M164 174 q8 5 16 0', fill: '#3A2200', stroke: '#3A2200', 'stroke-width': 1.5}, g); }
  if (fe === 'noel') { const g = svgEl('g', {}, svg); const cx = 12; svgEl('rect', {x: cx - 4, y: 168, width: 8, height: 13, rx: 2, fill: '#6E4426'}, g); svgEl('rect', {x: cx - 4, y: 168, width: 3, height: 13, fill: '#8B5E3C'}, g);
    [[171, 22, 26], [151, 18, 23], [132, 13, 20]].forEach(([y, w, hh]) => { svgEl('path', {d: `M${cx} ${y - hh} L${cx - w} ${y} L${cx + w} ${y} Z`, fill: '#1F6E44'}, g); svgEl('path', {d: `M${cx} ${y - hh} L${cx - w} ${y} L${cx} ${y} Z`, fill: '#2E9158'}, g); svgEl('path', {d: `M${cx - w} ${y} Q${cx} ${y - 5} ${cx + w} ${y}`, stroke: '#F4F8FF', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round'}, g); });
    svgEl('path', {d: `M${cx} 103 l2.5 5 5.5 .8 -4 3.9 1 5.5 -5 -2.6 -5 2.6 1 -5.5 -4 -3.9 5.5 -.8 Z`, fill: '#FFD24A', stroke: '#E0A526', 'stroke-width': 1}, g);
    svgEl('circle', {cx, cy: 112, r: 9, fill: '#FFE08A', opacity: .3, class: 'bulb'}, g);
    [[cx - 8, 165, '#E2557A'], [cx + 9, 160, '#FFD24A'], [cx - 2, 146, '#4F7CFF'], [cx + 6, 140, '#E2557A'], [cx - 5, 125, '#FFD24A'], [cx + 14, 168, '#4F7CFF']].forEach(([x, y, c], i) => { const o2 = svgEl('g', {class: 'bulb', style: `animation-delay:${i * .3}s`}, g); svgEl('circle', {cx: x, cy: y, r: 3.4, fill: c}, o2); svgEl('circle', {cx: x - 1.1, cy: y - 1.2, r: 1.1, fill: '#fff', opacity: .9}, o2); }); }
  if (!o.matin && !fe && C.ceMois !== null && C.ceMois > 0 && C.ceMois < objE) { const g = svgEl('g', {}, svg); svgEl('circle', {cx: 170, cy: 172, r: 9, fill: '#F2B84B', stroke: '#C98E1E', 'stroke-width': 2}, g); svgEl('text', {x: 170, y: 176, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#8A5A00'}, g).textContent = '€'; }
  if (fe === 'paques') { [[52, 70, -18], [148, 70, 18]].forEach(([x, y, r]) => { svgEl('ellipse', {cx: x, cy: y - 16, rx: 10, ry: 26, fill: '#fff', stroke: '#ddd', transform: `rotate(${r} ${x} ${y})`}, svg); svgEl('ellipse', {cx: x, cy: y - 16, rx: 5, ry: 18, fill: '#FFC2D1', transform: `rotate(${r} ${x} ${y})`}, svg); }); }
  // Compagnon au sol : escargot
  if (P.compagnon === 'escargot') { const g = svgEl('g', {class: 'rampe'}, svg); svgEl('path', {d: 'M150 192 Q150 184 160 184 L184 184 Q190 184 192 190 L194 192 Z', fill: '#C9D6A3'}, g); svgEl('circle', {cx: 170, cy: 180, r: 10, fill: '#C98E5A'}, g); svgEl('path', {d: 'M170 180 m-6 0 a6 6 0 1 1 6 6 a4 4 0 1 1 -4 -4', stroke: '#8B5E3C', 'stroke-width': 2, fill: 'none'}, g); [[186, 176], [191, 178]].forEach(([x, y]) => { svgEl('path', {d: `M188 186 L${x} ${y}`, stroke: '#A8B87F', 'stroke-width': 1.6}, g); svgEl('circle', {cx: x, cy: y, r: 1.6, fill: ink}, g); }); }
  // Corps (s'arrondit ou s'affine avec le poids, en douceur)
  const sx = C.dPoids >= 0.5 ? Math.min(1.12, 1.04 + C.dPoids * 0.02) : C.dPoids <= -0.3 ? Math.max(0.93, 0.98 + C.dPoids * 0.01) : 1;
  const dk = shade(col, -.2), lt = shade(col, .14), lt2 = shade(col, .3);
  const rimCol = o.ciel === 'nuit' ? '#A9BCFF' : o.ciel === 'soir' ? '#FFB06B' : shade(col, .6);
  const outer = svgEl('g', {transform: `translate(100 0) scale(${sx} 1) translate(-100 0)`}, svg);
  // Dos : cape et sac (derrière le corps)
  if (has('cape')) { svgEl('path', {d: 'M60 100 Q24 150 34 192 L166 192 Q176 150 140 100 Z', fill: '#B3262C'}, outer); svgEl('path', {d: 'M60 100 Q40 140 44 186 L56 188 Q52 140 70 104 Z', fill: '#D94848'}, outer); }
  if (has('sac')) { svgEl('rect', {x: 138, y: 112, width: 34, height: 48, rx: 10, fill: '#C9852C'}, outer); svgEl('rect', {x: 146, y: 136, width: 22, height: 16, rx: 5, fill: '#E0A526'}, outer); svgEl('rect', {x: 152, y: 141, width: 10, height: 3, rx: 1.5, fill: '#8B5E3C'}, outer); }
  // Jambes et bras derrière le corps
  [[80, -1], [120, 1]].forEach(([x, s]) => {
    svgEl('path', {d: `M${x} 170 L${x} 184`, stroke: dk, 'stroke-width': 22, 'stroke-linecap': 'round'}, outer);
    svgEl('ellipse', {cx: x + s * 4, cy: 190, rx: 16, ry: 8.5, fill: dk}, outer);
    svgEl('ellipse', {cx: x + s * 4 - 1, cy: 188.5, rx: 13, ry: 6, fill: col}, outer);
    svgEl('ellipse', {cx: x + s * 4 - 4, cy: 186.5, rx: 6, ry: 2, fill: '#fff', opacity: .45}, outer);
  });
  const POSES = {bas: 'M54 126 Q40 136 39 151', triste: 'M54 130 Q45 144 47 158', haut: 'M54 122 Q38 112 33 96', flex: 'M54 128 L34 126 Q30 118 31 108'};
  const pose = dort ? ['bas', 'bas'] : o.abdos ? ['flex', 'flex'] : lvl === 'ravi' ? ['haut', 'haut'] : lvl === 'content' ? ['bas', 'haut'] : lvl === 'triste' || lvl === 'bof' ? ['triste', 'triste'] : ['bas', 'bas'];
  pose.forEach((p, i) => {
    const a = svgEl('g', {class: i && p === 'haut' && lvl === 'content' && !dort ? 'wave' : ''}, svgEl('g', {transform: i ? 'translate(200 0) scale(-1 1)' : ''}, outer));
    svgEl('path', {d: POSES[p], stroke: dk, 'stroke-width': 19, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, a);
    svgEl('path', {d: POSES[p], stroke: col, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, a);
    if (p === 'flex') { svgEl('ellipse', {cx: 42, cy: 121, rx: 9, ry: 7, fill: col, stroke: dk, 'stroke-width': 3}, a); svgEl('ellipse', {cx: 40, cy: 119, rx: 3.5, ry: 2, fill: '#fff', opacity: .5}, a); }
    const end = POSES[p].trim().split(/[ LQM]+/).filter(Boolean).slice(-2).map(Number);
    svgEl('circle', {cx: end[0] - 1.5, cy: end[1] - 1.5, r: 2.6, fill: '#fff', opacity: .45}, a);
  });
  const body = svgEl('g', {class: 'breathe'}, outer);
  svgEl('path', {d: BODY, fill: dk}, body);
  svgEl('path', {d: 'M96 68 C136 66 154 96 152 128 C150 158 128 172 98 172 C68 172 46 156 44 128 C42 98 60 70 96 68 Z', fill: col}, body);
  svgEl('path', {d: 'M92 72 C124 70 140 94 138 120 C136 146 116 158 92 158 C66 158 52 142 52 120 C52 94 66 74 92 72 Z', fill: lt}, body);
  svgEl('path', {d: 'M150 104 C162 124 160 150 144 166', stroke: rimCol, 'stroke-width': o.ciel === 'nuit' || o.ciel === 'soir' ? 4 : 3, fill: 'none', 'stroke-linecap': 'round', opacity: .75}, body);
  if (o.ciel === 'aube') svgEl('path', {d: 'M50 100 C38 120 40 150 58 168', stroke: '#FFB06B', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: .7}, body);
  svgEl('ellipse', {cx: 100, cy: 148, rx: 38, ry: 25, fill: '#fff', opacity: .3}, body);
  svgEl('ellipse', {cx: 70, cy: 88, rx: 16, ry: 9, fill: '#fff', opacity: .55, transform: 'rotate(-30 70 88)'}, body);
  svgEl('circle', {cx: 84, cy: 80, r: 3.5, fill: '#fff', opacity: .9}, body);
  if (P.espece === 'cactus') [[58, 108], [142, 110], [52, 140], [148, 142], [66, 166], [134, 166], [100, 172]].forEach(([x, y]) => svgEl('path', {d: `M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x + 3} ${y - 3} L${x - 3} ${y + 3}`, stroke: '#fff', 'stroke-width': 1.6, opacity: .7, 'stroke-linecap': 'round'}, body));
  if (P.espece === 'champignon') [[60, 150, 5], [140, 152, 4], [74, 168, 3.5], [128, 170, 3]].forEach(([x, y, r]) => svgEl('circle', {cx: x, cy: y, r, fill: '#fff', opacity: .45}, body));
  if (o.abdos) { [[90, 140], [110, 140], [90, 153], [110, 153], [90, 166], [110, 166]].forEach(([x, y]) => svgEl('rect', {x: x - 8, y: y - 5, width: 16, height: 10, rx: 4, fill: 'none', stroke: '#000', 'stroke-opacity': .22, 'stroke-width': 2}, body)); }
  if (has('sac')) [[66, 92, 62, 158], [134, 92, 138, 158]].forEach(([x1, y1, x2, y2]) => svgEl('path', {d: `M${x1} ${y1} Q${(x1 + x2) / 2 + (x1 < 100 ? -6 : 6)} 125 ${x2} ${y2}`, stroke: '#8B5E3C', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round'}, svg));
  if (has('cape')) { svgEl('path', {d: 'M62 100 Q100 116 138 100', stroke: '#8E1C22', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round'}, svg); svgEl('circle', {cx: 100, cy: 108, r: 5, fill: '#FFD24A', stroke: '#C98E1E', 'stroke-width': 1.5}, svg); }
  if (has('echarpe')) { svgEl('path', {d: 'M50 146 Q100 160 150 146 L152 158 Q100 174 48 158 Z', fill: '#E2557A'}, svg); svgEl('path', {d: 'M128 160 L136 188 L148 186 L140 156 Z', fill: '#C93E64'}, svg); }
  if (has('noeud')) { svgEl('path', {d: 'M100 156 L84 147 L84 165 Z M100 156 L116 147 L116 165 Z', fill: '#8A5CF6'}, svg); svgEl('circle', {cx: 100, cy: 156, r: 4, fill: '#6B3FD6'}, svg); }
  // Tête (plante selon l'espèce) — dessinée avant les chapeaux pour les espèces « basses », après pour les autres
  const droop = lvl === 'triste' ? 38 : lvl === 'bof' ? 20 : 0;
  const tete = () => {
    const g = svgEl('g', {class: 'leafsway'}, svgEl('g', {transform: 'rotate(' + ((P.espece === 'pousse' && stade !== 'Arbuste') ? droop : droop / 2) + ' 100 70)'}, svg));
    const S = [0.55, 0.72, 0.86, 1, 1.15][si];
    if (P.espece === 'cactus') {
      const cG = fane ? '#9C9A6A' : '#3FA36A', cD = shade(cG, -.18), cL = shade(cG, .2);
      const h = 22 + 26 * S, w = 9 + 5 * S;
      svgEl('path', {d: `M${100 - w} 74 L${100 - w} ${74 - h + w} Q${100 - w} ${74 - h} 100 ${74 - h} Q${100 + w} ${74 - h} ${100 + w} ${74 - h + w} L${100 + w} 74 Z`, fill: cG, stroke: cD, 'stroke-width': 2}, g);
      svgEl('path', {d: `M${100 - w / 3} 72 L${100 - w / 3} ${74 - h + w}`, stroke: cL, 'stroke-width': 2, 'stroke-linecap': 'round'}, g);
      if (si >= 2) { const y = 74 - h * .55; svgEl('path', {d: `M${100 + w} ${y + 6} L${100 + w + 9} ${y + 6} Q${100 + w + 13} ${y + 6} ${100 + w + 13} ${y + 2} L${100 + w + 13} ${y - 10}`, stroke: cG, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g); }
      if (si >= 4) { const y = 74 - h * .4; svgEl('path', {d: `M${100 - w} ${y + 6} L${100 - w - 9} ${y + 6} Q${100 - w - 13} ${y + 6} ${100 - w - 13} ${y + 2} L${100 - w - 13} ${y - 8}`, stroke: cG, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g); }
      for (let i = 0; i < 3 + si; i++) { const x = 100 + (i % 2 ? w * .55 : -w * .55), y = 70 - (i + 1) * (h / (4 + si)); svgEl('path', {d: `M${x - 2.5} ${y} L${x + 2.5} ${y}`, stroke: '#fff', 'stroke-width': 1.4, opacity: .8}, g); }
      if (si >= 2) { const fy = 74 - h - 3, fc = fane ? '#C9A27A' : '#FF6F9C'; if (si === 2) svgEl('ellipse', {cx: 100, cy: fy, rx: 4.5, ry: 6, fill: fc}, g); else { [0, 72, 144, 216, 288].forEach((a) => svgEl('ellipse', {cx: 100 + 5 * Math.cos(a * Math.PI / 180), cy: fy + 5 * Math.sin(a * Math.PI / 180), rx: 4.5, ry: 4.5, fill: fc}, g)); svgEl('circle', {cx: 100, cy: fy, r: 3.2, fill: '#FFE08A'}, g); } }
    } else if (P.espece === 'champignon') {
      const cC = fane ? '#A8876A' : '#E2554A', w = 26 + 22 * S, h = 18 + 16 * S, y0 = 80;
      svgEl('path', {d: `M${100 - w} ${y0} C${100 - w} ${y0 - h * 1.4} ${100 + w} ${y0 - h * 1.4} ${100 + w} ${y0} Q100 ${y0 - 8} ${100 - w} ${y0} Z`, fill: cC, stroke: shade(cC, -.2), 'stroke-width': 2}, g);
      svgEl('path', {d: `M${100 - w * .6} ${y0 - h * .5} Q${100 - w * .3} ${y0 - h * .95} 100 ${y0 - h}`, stroke: '#fff', 'stroke-width': 3, fill: 'none', opacity: .5, 'stroke-linecap': 'round'}, g);
      [[-.45, -.45, .16], [.35, -.6, .13], [.6, -.25, .1], [-.1, -.8, .1], [-.7, -.15, .09]].forEach(([dx, dy, r]) => svgEl('ellipse', {cx: 100 + dx * w, cy: y0 + dy * h, rx: r * w, ry: r * w * .8, fill: '#FFF7EC'}, g));
      if (si >= 3) { const x = 100 + w + 4; svgEl('rect', {x: x - 3, y: y0 - 4, width: 6, height: 10, rx: 3, fill: '#F4EBDD'}, g); svgEl('path', {d: `M${x - 9} ${y0 - 3} C${x - 9} ${y0 - 14} ${x + 9} ${y0 - 14} ${x + 9} ${y0 - 3} Z`, fill: shade(cC, .15)}, g); }
    } else if (P.espece === 'cerisier') {
      const br = fane ? '#7A6048' : '#7A4E2E', fl = fane ? '#C9A27A' : '#FFB7D0', fc = fane ? '#9C7A56' : '#FF6F9C';
      const h = 14 + 26 * S;
      svgEl('path', {d: `M100 72 Q98 ${72 - h * .5} 104 ${72 - h}`, stroke: br, 'stroke-width': 4 + S * 2, fill: 'none', 'stroke-linecap': 'round'}, g);
      if (si >= 1) svgEl('path', {d: `M100 ${72 - h * .45} Q90 ${72 - h * .6} 84 ${72 - h * .8}`, stroke: br, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round'}, g);
      if (si >= 2) svgEl('path', {d: `M102 ${72 - h * .65} Q112 ${72 - h * .75} 118 ${72 - h * .95}`, stroke: br, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round'}, g);
      const pts = [[104, 72 - h], [84, 72 - h * .8], [118, 72 - h * .95], [96, 72 - h * .62], [112, 72 - h * .55], [90, 72 - h * 1.02], [124, 72 - h * .7], [78, 72 - h * .6], [108, 72 - h * 1.15]].slice(0, [1, 2, 4, 6, 9][si]);
      pts.forEach(([x, y], i) => { const r = 3.4 + (i % 3) * .5; [0, 72, 144, 216, 288].forEach((a) => svgEl('circle', {cx: x + r * Math.cos((a + i * 20) * Math.PI / 180), cy: y + r * Math.sin((a + i * 20) * Math.PI / 180), r: r * .85, fill: fl}, g)); svgEl('circle', {cx: x, cy: y, r: 1.6, fill: fc}, g); });
      if (si === 0) svgEl('path', {d: 'M104 54 C98 46 90 48 89 52 C95 57 100 57 104 54 Z', fill: leafA}, g);
    } else if (P.espece === 'arbre' || stade === 'Arbuste') {
      const k = P.espece === 'arbre' ? S : 1.15, tH = 10 + 22 * k;
      svgEl('path', {d: `M100 72 L100 ${72 - tH}`, stroke: '#8B5E3C', 'stroke-width': 4 + 3 * k, 'stroke-linecap': 'round'}, g);
      const r0 = 8 + 12 * k, cy = 72 - tH - r0 * .4;
      [[100 - r0 * .8, cy + r0 * .3, r0 * .75, leafA], [100 + r0 * .8, cy + r0 * .3, r0 * .75, leafA], [100, cy - r0 * .3, r0, leafB]].forEach(([x, y, r, c]) => { svgEl('circle', {cx: x, cy: y, r, fill: shade(c, -.12)}, g); svgEl('circle', {cx: x - r * .22, cy: y - r * .22, r: r * .7, fill: shade(c, .12)}, g); });
      const fruits = P.espece === 'arbre' ? (si >= 4 ? '#E2554A' : si >= 3 ? '#FF8FA3' : null) : '#E2557A';
      if (fruits && !fane) [[-.3, -.5], [.4, -.2], [-.05, .1], [-.6, .05], [.15, -.85]].forEach(([dx, dy]) => svgEl('circle', {cx: 100 + dx * r0, cy: cy + dy * r0, r: 2.6 + k, fill: fruits}, g));
    } else if (stade === 'Graine') {
      svgEl('path', {d: 'M100 72 C100 66 100 62 100 56', stroke: stem, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round'}, g);
      svgEl('path', {d: 'M100 58 C94 48 84 50 83 55 C89 61 96 61 100 58 Z', fill: leafA}, g);
    } else {
      svgEl('path', {d: 'M100 72 C100 60 101 52 100 42', stroke: stem, 'stroke-width': 5.5, fill: 'none', 'stroke-linecap': 'round'}, g);
      svgEl('path', {d: 'M101 70 C101 61 102 53 101 45', stroke: shade(stem, .35), 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round'}, g);
      svgEl('path', {d: 'M100 52 C88 38 72 42 70 50 C80 58 92 58 100 52 Z', fill: shade(leafA, -.15)}, g);
      svgEl('path', {d: 'M100 52 C88 40 74 43 71 49 C84 50 94 51 100 52 Z', fill: shade(leafA, .12)}, g);
      svgEl('path', {d: 'M99 52 C90 48 80 47 72 49', stroke: stem, 'stroke-width': 1.4, fill: 'none'}, g);
      svgEl('path', {d: 'M100 50 C110 34 128 36 131 44 C122 54 109 56 100 50 Z', fill: shade(leafB, -.12)}, g);
      svgEl('path', {d: 'M100 50 C110 36 126 37 130 43 C118 45 108 47 100 50 Z', fill: shade(leafB, .18)}, g);
      svgEl('path', {d: 'M101 50 C110 45 120 43 130 44', stroke: stem, 'stroke-width': 1.4, fill: 'none'}, g);
      if (stade === 'Bouton') { svgEl('ellipse', {cx: 100, cy: 34, rx: 6.5, ry: 10, fill: fane ? '#C9A27A' : '#FF8FA3'}, g); svgEl('path', {d: 'M93 40 Q100 32 107 40', stroke: stem, 'stroke-width': 3, fill: 'none'}, g); }
      if (stade === 'Fleur') { [0, 72, 144, 216, 288].forEach((a) => svgEl('circle', {cx: 100 + 8 * Math.cos(a * Math.PI / 180), cy: 34 + 8 * Math.sin(a * Math.PI / 180), r: 6.5, fill: fane ? '#C9A27A' : '#FF8FA3'}, g)); svgEl('circle', {cx: 100, cy: 34, r: 5, fill: '#FFE08A'}, g); }
    }
    if (has('noeudf')) { const y = P.espece === 'champignon' ? 58 : 62; svgEl('path', {d: `M100 ${y} L88 ${y - 7} L88 ${y + 7} Z M100 ${y} L112 ${y - 7} L112 ${y + 7} Z`, fill: '#FF5C8A'}, g); svgEl('circle', {cx: 100, cy: y, r: 3.5, fill: '#E2356A'}, g); }
    if (P.compagnon === 'coccinelle') { const x = P.espece === 'champignon' ? 120 : 118, y = P.espece === 'champignon' ? 62 : 47; svgEl('ellipse', {cx: x, cy: y, rx: 6, ry: 5, fill: '#E2333A'}, g); svgEl('path', {d: `M${x} ${y - 5} L${x} ${y + 5}`, stroke: ink, 'stroke-width': 1}, g); svgEl('circle', {cx: x + 5, cy: y - 2, r: 3, fill: ink}, g); [[-3, -1], [2, 2], [-2, 3]].forEach(([dx, dy]) => svgEl('circle', {cx: x + dx, cy: y + dy, r: 1.1, fill: ink}, g)); }
  };
  const basse = P.espece === 'champignon';
  if (basse) tete();
  // Chapeaux (une fête passe avant le chapeau choisi)
  const hiver = o.hiver && P.fetes !== false && !chapeauFete && !A.tete && P.espece !== 'champignon';
  if (chapeauFete && fe === 'noel') {
    svgEl('path', {d: 'M48 100 C52 66 96 52 132 62 C150 66 168 74 178 92 L170 100 Z', fill: '#B3262C'}, svg);
    svgEl('path', {d: 'M54 98 C60 72 96 60 128 66 C146 70 160 78 168 90 C140 80 100 78 54 98 Z', fill: '#DE4343'}, svg);
    svgEl('path', {d: 'M72 80 C92 68 116 64 136 68', stroke: '#F47A7A', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', opacity: .8}, svg);
    svgEl('rect', {x: 42, y: 92, width: 116, height: 15, rx: 7.5, fill: '#DDDAE6'}, svg);
    svgEl('rect', {x: 44, y: 92, width: 112, height: 8, rx: 4, fill: '#fff'}, svg);
    [[52, 99], [66, 97], [80, 100], [94, 98], [108, 100], [122, 97], [136, 99], [150, 98]].forEach(([x, y]) => svgEl('circle', {cx: x, cy: y, r: 3.4, fill: '#fff'}, svg));
    svgEl('circle', {cx: 180, cy: 97, r: 10, fill: '#DDDAE6'}, svg);
    [[176, 93, 5], [183, 93, 4.5], [178, 99, 4.5], [185, 100, 3.5]].forEach(([x, y, r]) => svgEl('circle', {cx: x, cy: y, r, fill: '#fff'}, svg));
  } else if (chapeauFete) {
    svgEl('path', {d: 'M118 70 L140 22 L158 80 Z', fill: fe === 'anniv' ? '#4F7CFF' : '#8A5CF6'}, svg);
    svgEl('path', {d: 'M140 22 L158 80 L142 76 Z', fill: '#000', opacity: .18}, svg);
    svgEl('path', {d: 'M126 54 L148 52 M122 64 L152 64', stroke: '#FFD24A', 'stroke-width': 4}, svg);
    svgEl('circle', {cx: 140, cy: 20, r: 6, fill: '#FFD24A'}, svg);
  } else if (A.tete === 'casquette') {
    svgEl('path', {d: 'M50 102 C48 56 152 56 150 102 Q100 92 50 102 Z', fill: '#4F7CFF'}, svg);
    svgEl('path', {d: 'M102 60 C132 61 150 76 150 102 Q128 95 106 94 Z', fill: '#3F68E6'}, svg);
    svgEl('path', {d: 'M60 92 C58 76 70 64 86 61', stroke: '#9CB6FF', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: .8}, svg);
    ['M100 60 L100 94', 'M77 64 Q71 78 72 96', 'M123 64 Q129 78 128 96'].forEach((d) => svgEl('path', {d, stroke: '#2F55C9', 'stroke-width': 1.6, fill: 'none', opacity: .8}, svg));
    svgEl('circle', {cx: 100, cy: 60, r: 4.5, fill: '#3A5FD9', stroke: '#2F55C9', 'stroke-width': 1}, svg);
    svgEl('path', {d: 'M50 102 Q100 92 150 102', stroke: '#2F55C9', 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round'}, svg);
    svgEl('path', {d: 'M128 110 C150 116 176 116 188 106 C184 116 164 124 142 122 Z', fill: '#000', opacity: .12}, svg);
    svgEl('path', {d: 'M124 99 C148 88 180 90 194 102 C188 112 160 114 128 109 Z', fill: '#3A5FD9'}, svg);
    svgEl('path', {d: 'M128 109 C160 114 188 112 194 102 C193 110 180 119 156 119 C142 119 132 115 128 109 Z', fill: '#22409A'}, svg);
    svgEl('path', {d: 'M136 98 C156 92 176 94 186 100', stroke: '#7E9DFF', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round', opacity: .8}, svg);
  } else if (A.tete === 'couronne') {
    svgEl('path', {d: 'M66 76 L72 50 L86 66 L100 44 L114 66 L128 50 L134 76 Z', fill: '#FFD24A', stroke: '#C98E1E', 'stroke-width': 2}, svg);
    svgEl('path', {d: 'M100 46 L114 66 L128 50 L134 76 L100 76 Z', fill: '#E0A526', opacity: .55}, svg);
    svgEl('path', {d: 'M70 72 L74 56 L84 68', stroke: '#FFF3B0', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round'}, svg);
    [[86, 66], [100, 52], [114, 66]].forEach(([x, y]) => svgEl('circle', {cx: x, cy: y + 6, r: 3, fill: '#E2557A'}, svg));
  } else if (A.tete === 'cowboy') {
    svgEl('path', {d: 'M68 90 C64 50 136 50 132 90 Z', fill: '#A0693D'}, svg);
    svgEl('path', {d: 'M84 60 Q100 70 116 60', stroke: '#7A4E2E', 'stroke-width': 3, fill: 'none'}, svg);
    svgEl('rect', {x: 67, y: 80, width: 66, height: 8, fill: '#5A3A1E'}, svg);
    svgEl('path', {d: 'M30 92 Q100 108 170 92 Q178 88 172 84 Q100 98 28 84 Q22 88 30 92 Z', fill: '#8B5E3C'}, svg);
    svgEl('path', {d: 'M76 60 C80 54 90 52 96 54', stroke: '#C98E5A', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round'}, svg);
  } else if (o.bonnetNuit && P.espece !== 'champignon') {
    svgEl('path', {d: 'M50 100 C50 62 140 54 150 96 C160 80 176 92 182 110 L150 100 Z', fill: '#6C7BD9'}, svg);
    svgEl('circle', {cx: 184, cy: 112, r: 8, fill: '#fff'}, svg);
    svgEl('rect', {x: 46, y: 92, width: 108, height: 13, rx: 6.5, fill: '#E8EBFF'}, svg);
  } else if (hiver) {
    svgEl('path', {d: 'M46 102 C44 56 156 56 154 102 Z', fill: '#D94B4B'}, svg);
    svgEl('rect', {x: 42, y: 92, width: 116, height: 15, rx: 7.5, fill: '#F4F4F4'}, svg);
  }
  if (A.tete === 'casque') {
    svgEl('path', {d: 'M44 118 C40 64 160 64 156 118', stroke: '#2E2E36', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round'}, svg);
    [[36, 104], [146, 104]].forEach(([x, y]) => { svgEl('rect', {x, y, width: 18, height: 30, rx: 8, fill: '#E2557A'}, svg); svgEl('rect', {x: x + 4, y: y + 4, width: 6, height: 12, rx: 3, fill: '#FF8FB1'}, svg); });
  }
  if (has('fleur')) { [0, 72, 144, 216, 288].forEach((a) => svgEl('circle', {cx: 150 + 7 * Math.cos(a * Math.PI / 180), cy: 92 + 7 * Math.sin(a * Math.PI / 180), r: 6, fill: '#FF7FA8'}, svg)); svgEl('circle', {cx: 150, cy: 92, r: 4, fill: '#FFE08A'}, svg); }
  if (!basse) tete();
  // Bandeau de sport
  if (o.abdos && !fe && !o.bonnetNuit && !A.tete && !hiver) { svgEl('rect', {x: 44, y: 94, width: 112, height: 11, rx: 5.5, fill: '#E2557A'}, svg); svgEl('path', {d: 'M150 98 l16 -6 l-2 12 Z', fill: '#C93E64'}, svg); }
  // Visage
  if (lvl !== 'triste') [70, 130].forEach((x) => { svgEl('ellipse', {cx: x, cy: 132, rx: 11, ry: 7, fill: '#FF8FA3', opacity: lvl === 'bof' ? .25 : .5}, svg); svgEl('ellipse', {cx: x - 3, cy: 130, rx: 3, ry: 1.6, fill: '#fff', opacity: .55}, svg); });
  if (dort) {
    [82, 118].forEach((x) => svgEl('path', {d: `M${x - 8} 117 Q${x} 123 ${x + 8} 117`, stroke: ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round'}, svg));
    svgEl('ellipse', {cx: 100, cy: 142, rx: 5, ry: 4, fill: ink, opacity: .8}, svg);
  } else if (lvl === 'ravi') {
    svgEl('path', {d: 'M74 118 Q82 106 90 118', stroke: ink, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round'}, svg);
    svgEl('path', {d: 'M110 118 Q118 106 126 118', stroke: ink, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round'}, svg);
    if (P.yeux === 'cils') [[74, 112, 68, 108], [126, 112, 132, 108]].forEach(([a, b, c, d]) => svgEl('path', {d: `M${a} ${b} L${c} ${d}`, stroke: ink, 'stroke-width': 2.5, 'stroke-linecap': 'round'}, svg));
    if (P.bouche === 'chat') svgEl('path', {d: 'M84 138 Q92 150 100 138 Q108 150 116 138', stroke: ink, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, svg);
    else { svgEl('path', {d: 'M82 134 Q100 162 118 134 Z', fill: ink}, svg); svgEl('path', {d: 'M90 145 Q100 156 110 145 Q100 141 90 145 Z', fill: '#FF6F8B'}, svg); }
    if (P.bouche === 'dent') svgEl('rect', {x: 95, y: 134, width: 10, height: 6, rx: 1.5, fill: '#fff'}, svg);
    if (P.bouche === 'langue') svgEl('path', {d: 'M98 150 Q98 162 105 162 Q112 162 111 149 Z', fill: '#FF6F8B', stroke: ink, 'stroke-width': 2}, svg);
  } else {
    const eyes = svgEl('g', {class: 'blink'}, svgEl('g', {class: 'look'}, svg));
    const ouvert = !(lvl === 'bof' || C.h.baille), ey = lvl === 'triste' ? 120 : 117;
    [82, 118].forEach((x, i) => {
      if (P.yeux === 'pois') { svgEl('circle', {cx: x, cy: ey + (ouvert ? 0 : 2), r: ouvert ? 5 : 3.5, fill: '#1F1F28'}, eyes); if (ouvert) svgEl('circle', {cx: x + 1.6, cy: ey - 1.8, r: 1.5, fill: '#fff'}, eyes); return; }
      const rx = P.yeux === 'amande' ? 9 : 7.5, ry = P.yeux === 'amande' ? 6.5 : 9;
      svgEl('ellipse', {cx: x, cy: ey, rx, ry, fill: '#1F1F28', transform: P.yeux === 'amande' ? `rotate(${i ? 8 : -8} ${x} ${ey})` : ''}, eyes);
      svgEl('ellipse', {cx: x, cy: ey + ry * .4, rx: rx * .6, ry: ry * .4, fill: '#3E3E5E'}, eyes);
      if (P.yeux === 'etoiles') { const s = 4.2, cx = x + 2.5, cy = ey - 3; svgEl('path', {d: `M${cx} ${cy - s} Q${cx} ${cy} ${cx + s} ${cy} Q${cx} ${cy} ${cx} ${cy + s} Q${cx} ${cy} ${cx - s} ${cy} Q${cx} ${cy} ${cx} ${cy - s} Z`, fill: '#fff'}, eyes); }
      else svgEl('circle', {cx: x + 3, cy: ey - ry * .45, r: 3, fill: '#fff'}, eyes);
      svgEl('circle', {cx: x - 3, cy: ey + ry * .45, r: 1.3, fill: '#fff'}, eyes);
      if (!ouvert) { svgEl('path', {d: `M${x - rx - 1.5} ${ey + 1} A${rx + 1.5} ${ry + 1.5} 0 0 1 ${x + rx + 1.5} ${ey + 1} Z`, fill: lt}, eyes); svgEl('path', {d: `M${x - rx - .5} ${ey + 1} L${x + rx + .5} ${ey + 1}`, stroke: '#1F1F28', 'stroke-width': 2.6, 'stroke-linecap': 'round'}, eyes); }
      if (P.yeux === 'cils' && ouvert) { const s = i ? 1 : -1; [[0, 0], [3, 3], [6, 7]].forEach(([dx, dy]) => svgEl('path', {d: `M${x + s * (4 + dx * .6)} ${ey - ry + dy * .8} l${s * 4} ${-4}`, stroke: '#1F1F28', 'stroke-width': 2.2, 'stroke-linecap': 'round'}, eyes)); }
    });
    if (C.h.baille) [82, 118].forEach((x) => svgEl('path', {d: `M${x - 7} ${ey + 8} Q${x} ${ey + 12} ${x + 7} ${ey + 8}`, stroke: '#6B5B95', 'stroke-width': 2, fill: 'none', opacity: .6}, svg));
    if (lvl === 'bof') { svgEl('path', {d: 'M73 109 L91 111', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round'}, svg); svgEl('path', {d: 'M109 111 L127 109', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round'}, svg); }
    if (lvl === 'triste') { svgEl('path', {d: 'M72 111 L90 105', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round'}, svg); svgEl('path', {d: 'M110 105 L128 111', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round'}, svg); svgEl('path', {d: 'M124 130 Q129 140 124 144 Q119 140 124 130 Z', fill: '#6EC1FF'}, svg); }
    const joyeux = lvl !== 'triste';
    if (C.h.baille && lvl !== 'triste' && P.bouche === 'auto') svgEl('ellipse', {cx: 100, cy: 144, rx: 8, ry: 10, fill: ink}, svg);
    else if (joyeux && P.bouche === 'chat') svgEl('path', {d: 'M86 139 Q93 148 100 139 Q107 148 114 139', stroke: ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, svg);
    else if (joyeux && P.bouche === 'langue') { svgEl('path', {d: 'M86 138 Q100 150 114 138', stroke: ink, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round'}, svg); svgEl('path', {d: 'M98 145 Q98 156 105 156 Q112 156 111 144 Z', fill: '#FF6F8B', stroke: ink, 'stroke-width': 2}, svg); }
    else if (lvl === 'content' || (P.bouche === 'dent' && lvl !== 'triste')) { svgEl('path', {d: 'M84 136 Q100 157 116 136 Q100 146 84 136 Z', fill: ink}, svg); svgEl('path', {d: 'M92 143 Q100 151 108 143 Q100 141 92 143 Z', fill: '#FF6F8B'}, svg); if (P.bouche === 'dent') svgEl('rect', {x: 96, y: 138, width: 8, height: 5, rx: 1.2, fill: '#fff'}, svg); }
    else { svgEl('path', {d: {ok: 'M88 140 Q100 148 112 140', bof: 'M90 144 Q100 141 110 144', triste: 'M86 150 Q100 136 114 150'}[lvl], stroke: ink, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round'}, svg); if (lvl === 'ok' && P.bouche === 'dent') svgEl('rect', {x: 96, y: 143, width: 8, height: 5, rx: 1.2, fill: '#fff'}, svg); }
  }
  // Lunettes : « boss » si beau mois d'épargne, d'été, ou de la garde-robe
  const boss = C.ceMois !== null && C.ceMois >= objE, soleil = (boss || (o.ete && P.fetes !== false)) && P.yeux === 'ronds' && !A.visage;
  if (!dort && lvl !== 'triste' && (soleil || A.visage === 'lunettes')) {
    if (A.visage === 'lunettes') { [82, 118].forEach((x) => { svgEl('circle', {cx: x, cy: 117, r: 12, fill: '#fff', opacity: .15}, svg); svgEl('circle', {cx: x, cy: 117, r: 12, fill: 'none', stroke: '#3A2A1A', 'stroke-width': 3}, svg); }); svgEl('path', {d: 'M94 116 L106 116', stroke: '#3A2A1A', 'stroke-width': 3}, svg); }
    else { svgEl('path', {d: 'M68 108 L96 108 L94 122 Q82 128 70 122 Z M104 108 L132 108 L130 122 Q118 128 106 122 Z', fill: '#16161C'}, svg); svgEl('path', {d: 'M96 111 L104 111', stroke: '#16161C', 'stroke-width': 3}, svg); svgEl('path', {d: 'M73 111 L80 111', stroke: '#fff', 'stroke-width': 2, opacity: .6}, svg); }
  }
  if (o.sportAuj && !dort) svgEl('path', {d: 'M148 92 Q153 102 148 106 Q143 102 148 92 Z', fill: '#6EC1FF'}, svg);
  // Billets qui volent (beau mois d'épargne)
  if (boss) [[16, 70, -12, 0], [176, 58, 14, .6], [186, 128, -6, 1.2], [6, 128, 10, 1.8]].forEach(([x, y, r, dl]) => { const b = svgEl('g', {class: 'bill', style: `animation-delay:${dl}s`}, svg); const t = `rotate(${r} ${x + 15} ${y + 8})`; svgEl('rect', {x, y, width: 30, height: 16, rx: 2, fill: '#8AD39A', stroke: '#3E8E4E', 'stroke-width': 1.5, transform: t}, b); svgEl('rect', {x: x + 1, y: y + 9, width: 28, height: 6, rx: 1, fill: '#5FAE6E', transform: t}, b); svgEl('path', {d: `M${x + 15} ${y + 1} L${x + 15} ${y + 15}`, stroke: '#2E6B3A', 'stroke-width': 1, opacity: .45, transform: t}, b); svgEl('circle', {cx: x + 15, cy: y + 8, r: 5.5, fill: '#B9EBC4', transform: t}, b); svgEl('text', {x: x + 15, y: y + 12, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#2E6B3A', transform: t}, b).textContent = '€'; });
  if (fe === 'valentin') [[30, 80], [170, 70], [180, 130], [20, 140]].forEach(([x, y], i) => svgEl('path', {class: 'heart', style: `animation-delay:${i * .5}s`, d: `M${x} ${y + 6} C${x - 10} ${y - 4} ${x - 4} ${y - 12} ${x} ${y - 4} C${x + 4} ${y - 12} ${x + 10} ${y - 4} ${x} ${y + 6} Z`, fill: '#FF5C8A'}, svg));
  // Compagnon volant : papillon
  if (P.compagnon === 'papillon') { const g = svgEl('g', {class: 'vole'}, svg); const x = 30, y = 66; [[-1, '#8A5CF6'], [1, '#B495FF']].forEach(([s, c]) => { svgEl('ellipse', {class: 'aile', cx: x + s * 7, cy: y - 3, rx: 7, ry: 9, fill: c, transform: `rotate(${s * 20} ${x + s * 7} ${y - 3})`}, g); svgEl('ellipse', {cx: x + s * 5, cy: y + 6, rx: 4.5, ry: 5.5, fill: shade(c, .2)}, g); }); svgEl('ellipse', {cx: x, cy: y + 1, rx: 1.8, ry: 8, fill: ink}, g); svgEl('path', {d: `M${x - 1} ${y - 7} l-4 -6 M${x + 1} ${y - 7} l4 -6`, stroke: ink, 'stroke-width': 1.2}, g); }
  if (C.h.baille || dort) { const z = svgEl('g', {class: 'zz', fill: dort ? '#C9D2FF' : ink, opacity: .7, 'font-family': 'sans-serif', 'font-weight': 700}, svg); svgEl('text', {x: 152, y: 70, 'font-size': 14}, z).textContent = 'z'; svgEl('text', {x: 164, y: 52, 'font-size': 20}, z).textContent = 'Z'; }
  el.replaceChildren(svg);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', (P.nom || 'Pousse') + ', stade ' + stade + ', humeur ' + niveau.toLowerCase() + (dort ? ', endormi' : ''));
}

/* Image PNG de Pousse (pour les widgets) */
async function imagePousse(C, o, taille) {
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-9999px;width:300px;height:300px'; document.body.append(d);
  pousse(d, C, o);
  const s = d.querySelector('svg'); s.setAttribute('width', 300); s.setAttribute('height', 278);
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); d.remove();
  const img = new Image(); await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = src; });
  const c = document.createElement('canvas'); c.width = c.height = taille || 360;
  c.getContext('2d').drawImage(img, 0, (c.height - c.width * 278 / 300) / 2, c.width, c.width * 278 / 300);
  return c.toDataURL('image/png');
}
