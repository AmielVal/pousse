// Chambre d'Amiël en 3D (style maquette cartoon) — Three.js
// creerChambre(el, {onTap}) → {maj(etat), pause(), reprendre(), recentrer()}
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 4.6, D = 3.5, H = 2.5, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const PENTE_X = 1.3, BAS_PENTE = 1.2; // le plafond descend vers le mur du lit (est)
const COUL = {
  mur: '#F4EEE6', sol: '#D6CCC2', solBord: '#C9BDB1', blanc: '#FBF9F5', bois: '#D9A877', boisFonce: '#8A5A3B', noir: '#4B4A57',
  gris: '#9EA4AE', grisFonce: '#6F6C78', drap: '#A7A5AE', couette: '#C8DCCB', coussin: '#77737F', rideau: '#E8DECF', tissu: '#B9BEC6',
  vert: '#8CC48F', pot: '#F2E9DD', ecran: '#2C2F38', panier: '#E6D3AE', meche: '#F1E7D6'
};

export function creerChambre(el, opts = {}) {
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  el.append(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minDistance = 4.5; controls.maxDistance = 13; controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.22;
  controls.target.set(0, 0.7, 0);
  const ck = document.documentElement.classList.contains('ck'), CADRE = ck ? 0.85 : 0.7; // un peu de recul dans le thème Cockpit
  const VUE = new THREE.Vector3(4.9, 5.5, 6.3).multiplyScalar(ck ? 1.13 : 1);
  controls.target.set(0, CADRE, 0);
  camera.position.copy(VUE);

  // Matières « cartoon » (3 tons)
  const grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const mats = {};
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new THREE.MeshToonMaterial(Object.assign({color: c, gradientMap: grad}, o))); };
  const geoR = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  // boîte arrondie : (x, z) = centre au sol, y = bas
  function boite(parent, w, h, d, c, x, y, z, r = 0.03, o) { const m = new THREE.Mesh(geoR(w, h, d, r), typeof c === 'string' ? mat(c, o) : c); m.position.set(x, y + h / 2, z); parent.add(m); return m; }
  function cyl(parent, rt, rb, h, c, x, y, z, seg = 24, o) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'string' ? mat(c, o) : c); m.position.set(x, y + h / 2, z); parent.add(m); return m; }
  const groupe = (cible) => { const g = new THREE.Group(); if (cible) g.userData.cible = cible; scene.add(g); return g; };

  // Lumières d'ambiance
  const hemi = new THREE.HemisphereLight('#E9EEFF', '#B8A898', 1.0); scene.add(hemi);
  const soleil = new THREE.DirectionalLight('#FFF3E2', 0.5); soleil.position.set(-3, 7, 5); scene.add(soleil);

  // Sol + plinthe
  boite(scene, W + 0.24, 0.12, D + 0.24, COUL.solBord, 0, -0.12, 0, 0.05);
  const sol = boite(scene, W, 0.02, D, COUL.sol, 0, -0.02, 0, 0.01);
  for (let i = 1; i < 12; i++) boite(scene, W - 0.02, 0.004, 0.008, '#CBC0B4', 0, 0.0, Z0 + i * D / 12, 0.002);

  // Murs (coupés quand ils cachent la vue)
  const murs = {};
  function murLong(z, sens) {
    const s = new THREE.Shape(); s.moveTo(X0 - 0.1, 0); s.lineTo(X1 + 0.1, 0); s.lineTo(X1 + 0.1, BAS_PENTE); s.lineTo(PENTE_X, H); s.lineTo(X0 - 0.1, H); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.1, bevelEnabled: false}); g.translate(0, 0, -0.05);
    const m = new THREE.Mesh(g, mat(COUL.mur)); m.position.z = z + sens * 0.05; return m;
  }
  function mur(nom, mesh, deco) { const g = new THREE.Group(); g.add(mesh); scene.add(g); const d = new THREE.Group(); scene.add(d); murs[nom] = {g, mesh, deco: d, coupe: false}; return d; }
  const decoN = mur('N', murLong(Z0, -1));
  const decoS = mur('S', murLong(Z1, 1));
  const mW = new THREE.Mesh(geoR(0.1, H, D + 0.2, 0.02), mat(COUL.mur)); mW.geometry.translate(0, H / 2, 0); mW.position.set(X0 - 0.05, 0, 0); const decoW = mur('W', mW);
  const mE = new THREE.Mesh(geoR(0.1, BAS_PENTE, D + 0.2, 0.02), mat(COUL.mur)); mE.geometry.translate(0, BAS_PENTE / 2, 0); mE.position.set(X1 + 0.05, 0, 0); mur('E', mE);
  // Poutre en bois sous la pente
  boite(scene, 0.14, 0.16, D + 0.2, COUL.bois, PENTE_X + 0.05, H - 0.2, 0, 0.02);

  // --- Coin bureau (nord-ouest)
  const bureau = groupe('pc');
  boite(bureau, 1.55, 0.05, 0.7, COUL.blanc, -1.5, 0.72, -1.38, 0.02);
  [[-2.2, -1.68], [-2.2, -1.08], [-0.8, -1.68], [-0.8, -1.08]].forEach(([x, z]) => boite(bureau, 0.04, 0.72, 0.04, COUL.noir, x, 0, z, 0.01));
  const ecranMat = mat('#1E2230', {emissive: new THREE.Color('#5B6CFF'), emissiveIntensity: 0.35});
  boite(bureau, 0.78, 0.36, 0.05, COUL.ecran, -1.45, 0.92, -1.62, 0.02); boite(bureau, 0.72, 0.3, 0.01, ecranMat, -1.45, 0.95, -1.59, 0.005);
  boite(bureau, 0.06, 0.18, 0.06, COUL.noir, -1.45, 0.77, -1.64, 0.01);
  boite(bureau, 0.32, 0.56, 0.05, COUL.ecran, -0.95, 0.85, -1.6, 0.02); boite(bureau, 0.27, 0.5, 0.01, ecranMat, -0.95, 0.88, -1.57, 0.005);
  boite(bureau, 0.45, 0.025, 0.14, '#F4F4F6', -1.45, 0.77, -1.28, 0.01);
  // petit aquarium bleu sur le bureau
  boite(bureau, 0.42, 0.26, 0.22, new THREE.MeshToonMaterial({color: '#7FA8FF', gradientMap: grad, emissive: new THREE.Color('#3F5BFF'), emissiveIntensity: 0.8, transparent: true, opacity: 0.75}), -2.0, 0.77, -1.55, 0.02);
  boite(bureau, 0.26, 0.46, 0.46, '#C9CDD4', -2.0, 0.02, -1.4, 0.03);
  const lumBureau = new THREE.PointLight('#5B6CFF', 0.6, 2.2, 1.5); lumBureau.position.set(-1.6, 1.1, -1.2); scene.add(lumBureau);
  // chaise
  const chaise = groupe('pc');
  cyl(chaise, 0.04, 0.04, 0.4, '#C9CDD4', -1.4, 0.06, -0.75); cyl(chaise, 0.28, 0.28, 0.04, '#C9CDD4', -1.4, 0.03, -0.75, 5);
  boite(chaise, 0.5, 0.08, 0.48, COUL.tissu, -1.4, 0.45, -0.72, 0.05);
  const dos = boite(chaise, 0.46, 0.55, 0.07, COUL.tissu, -1.4, 0.58, -0.48, 0.05); dos.rotation.x = 0.12;
  boite(chaise, 0.28, 0.12, 0.07, COUL.tissu, -1.4, 1.17, -0.45, 0.04);
  // panneau à lames en bois
  boite(decoN, 1.55, 1.3, 0.02, '#3A3433', -1.28, 0.75, Z0 + 0.02, 0.005);
  for (let i = 0; i < 21; i++) boite(decoN, 0.045, 1.28, 0.03, COUL.bois, -2.02 + i * 0.074, 0.76, Z0 + 0.045, 0.008);

  // --- Fenêtre + rideaux (mur nord)
  const fen = new THREE.Group(); decoN.add(fen);
  boite(fen, 0.72, 0.98, 0.06, COUL.boisFonce, 0.05, 0.98, Z0 + 0.03, 0.02);
  const vitreMat = new THREE.MeshToonMaterial({color: '#9CC8FF', gradientMap: grad, emissive: new THREE.Color('#9CC8FF'), emissiveIntensity: 0.6});
  boite(fen, 0.27, 0.82, 0.02, vitreMat, -0.1, 1.06, Z0 + 0.065, 0.005); boite(fen, 0.27, 0.82, 0.02, vitreMat, 0.2, 1.06, Z0 + 0.065, 0.005);
  boite(fen, 0.8, 0.04, 0.12, COUL.blanc, 0.05, 0.96, Z0 + 0.06, 0.01);
  const lune = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({color: '#FFF6C9'})); lune.position.set(0.18, 1.7, Z0 + 0.08); fen.add(lune);
  [-0.48, 0.58].forEach((x) => { for (let i = 0; i < 4; i++) cyl(fen, 0.045, 0.05, 2.15, COUL.rideau, x + (i - 1.5) * 0.07, 0.02, Z0 + 0.1 + (i % 2) * 0.03, 10); });
  boite(fen, 1.5, 0.025, 0.025, COUL.gris, 0.05, 2.18, Z0 + 0.12, 0.01);

  // --- Néon (tube blanc en volute au-dessus du panneau)
  const neonGrp = groupe('neon'); decoN.add(neonGrp);
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(-2.13, 0.8 + i * 0.11, Z0 + 0.06));
  for (let i = 1; i <= 36; i++) { const t = i / 36, a = Math.PI - t * Math.PI * 2.4, r = 0.2 * (1 - t * 0.6); pts.push(new THREE.Vector3(-1.93 + Math.cos(a) * r, 2.12 + Math.sin(a) * r, Z0 + 0.06)); }
  const neonMat = new THREE.MeshBasicMaterial({color: '#E9E6F2'});
  const neonTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.022, 10), neonMat); neonGrp.add(neonTube);
  const neonHalo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.07, 10), new THREE.MeshBasicMaterial({color: '#6F7DFF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})); neonGrp.add(neonHalo);
  const neonLum = new THREE.PointLight('#6F7DFF', 0, 3.2, 1.2); neonLum.position.set(-1.95, 1.6, Z0 + 0.45); scene.add(neonLum);

  // --- Lit (tête contre le mur en pente, à l'est)
  const lit = groupe();
  const LX0 = 0.32, LX1 = X1 - 0.02, LZ0 = -1.3, LZ1 = 0.12, LCX = (LX0 + LX1) / 2, LCZ = (LZ0 + LZ1) / 2, LW = LX1 - LX0, LD = LZ1 - LZ0;
  boite(lit, LW, 0.4, LD, COUL.blanc, LCX, 0, LCZ, 0.03);
  [0.75, 1.45].forEach((x) => { boite(lit, 0.6, 0.24, 0.02, '#F1EEE8', x, 0.08, LZ1 + 0.005, 0.01); boite(lit, 0.14, 0.03, 0.025, '#E2DED6', x, 0.2, LZ1 + 0.02, 0.01); });
  boite(lit, 0.02, 0.24, 0.6, '#F1EEE8', LX0 - 0.005, 0.08, LCZ, 0.01);
  boite(lit, LW - 0.08, 0.18, LD - 0.08, COUL.drap, LCX, 0.4, LCZ, 0.07);
  const couette = boite(lit, 1.5, 0.14, LD - 0.02, COUL.couette, LCX - 0.2, 0.55, LCZ, 0.07);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(COUL.couette)); b.scale.set(1, 0.35, 1); b.position.set(LCX - 0.75 + (i % 3) * 0.45 + 0.1, 0.69, LCZ - 0.35 + Math.floor(i / 3) * 0.6); lit.add(b); }
  boite(lit, 0.32, 0.14, 0.55, '#DCE6DE', LX1 - 0.22, 0.56, LCZ - 0.33, 0.06); boite(lit, 0.32, 0.14, 0.55, '#DCE6DE', LX1 - 0.22, 0.56, LCZ + 0.33, 0.06);
  boite(lit, 0.28, 0.16, 0.5, COUL.coussin, LX1 - 0.42, 0.58, LCZ - 0.3, 0.07).rotation.z = 0.25; boite(lit, 0.28, 0.16, 0.5, COUL.coussin, LX1 - 0.42, 0.58, LCZ + 0.3, 0.07).rotation.z = 0.25;
  // meuble cube + aquarium vide (coin nord-est)
  const cube = groupe();
  boite(cube, 0.78, 0.78, 0.4, COUL.noir, 1.75, 0, Z0 + 0.22, 0.03);
  [[1.56, 0.08], [1.56, 0.42], [1.94, 0.42]].forEach(([x, y]) => boite(cube, 0.32, 0.3, 0.02, '#D8B98C', x, y, Z0 + 0.43, 0.01));
  boite(cube, 0.62, 0.34, 0.3, new THREE.MeshToonMaterial({color: '#DDEFF2', gradientMap: grad, transparent: true, opacity: 0.45}), 1.75, 0.79, Z0 + 0.22, 0.01);
  // table de nuit + Echo
  const chevet = groupe('echo');
  boite(chevet, 0.38, 0.45, 0.38, COUL.noir, 2.05, 0, 0.42, 0.03);
  cyl(chevet, 0.06, 0.065, 0.06, '#353A48', 2.05, 0.45, 0.4, 28);
  const echoAnneau = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 28), new THREE.MeshBasicMaterial({color: '#28C8FF', transparent: true, opacity: 0})); echoAnneau.rotation.x = Math.PI / 2; echoAnneau.position.set(2.05, 0.512, 0.4); chevet.add(echoAnneau);
  boite(chevet, 0.16, 0.08, 0.1, COUL.blanc, 1.97, 0.45, 0.52, 0.02);

  // --- Coin imprimante 3D (sud-est)
  const impr = groupe('imprimante');
  boite(impr, 0.72, 0.52, 0.52, '#DDBF93', 1.95, 0, 1.4, 0.12);
  boite(impr, 0.82, 0.035, 0.66, COUL.noir, 1.95, 0.52, 1.4, 0.01);
  const IY = 0.555;
  boite(impr, 0.36, 0.08, 0.36, COUL.blanc, 1.78, IY, 1.42, 0.03);
  const plateau = boite(impr, 0.27, 0.012, 0.27, '#B9A27A', 1.8, IY + 0.08, 1.42, 0.004);
  boite(impr, 0.05, 0.45, 0.06, '#A7ACB5', 1.58, IY + 0.08, 1.42, 0.01);
  const bras = new THREE.Group(); impr.add(bras);
  boite(bras, 0.38, 0.035, 0.05, '#A7ACB5', 1.79, 0, 1.42, 0.01);
  const tete = boite(bras, 0.08, 0.09, 0.08, COUL.blanc, 1.8, -0.03, 1.46, 0.02);
  bras.position.y = IY + 0.36;
  boite(impr, 0.09, 0.09, 0.02, '#2A2D35', 1.9, IY + 0.02, 1.61, 0.01);
  const piece = boite(impr, 0.08, 0.1, 0.08, '#A6A9AA', 1.8, IY + 0.092, 1.42, 0.01); piece.scale.y = 0.001;
  const bobines = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.set(2.17, IY + 0.13, 1.18 + i * 0.15); g.rotation.x = Math.PI / 2; impr.add(g);
    const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 24), mat('#888888')); g.add(fil);
    [-0.03, 0.03].forEach((y) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.008, 24), mat('#3A3A44')); f.position.y = y; g.add(f); });
    bobines.push(fil);
  }
  boite(impr, 0.06, 0.06, 0.66, '#E8E8EC', 2.17, IY, 1.4, 0.02);
  const lampeImpr = new THREE.PointLight('#FFFFFF', 0, 1.2, 1.5); lampeImpr.position.set(1.8, IY + 0.4, 1.42); scene.add(lampeImpr);

  // --- Garde-robe (mur sud)
  const armoire = groupe();
  const mArm = new THREE.MeshToonMaterial({color: COUL.blanc, gradientMap: grad, transparent: true}), mArm2 = new THREE.MeshToonMaterial({color: '#CFE0EA', gradientMap: grad, transparent: true});
  boite(armoire, 1.17, 1.9, 0.58, mArm, 0.85, 0, Z1 - 0.31, 0.03);
    boite(armoire, 0.3, 1.5, 0.01, mArm2, 0.85, 0.2, Z1 - 0.605, 0.005);
  const dessus = new THREE.Group(); armoire.add(dessus);
  boite(dessus, 0.12, 0.25, 0.12, '#C9CDD4', 0.6, 1.9, Z1 - 0.35, 0.03); boite(dessus, 0.1, 0.3, 0.1, '#6F7BA0', 1.1, 1.9, Z1 - 0.35, 0.03);

  // --- Porte (mur sud) + coin entrée
  const porte = new THREE.Group(); decoS.add(porte);
  boite(porte, 0.95, 2.1, 0.12, COUL.bois, -0.42, 0, Z1 + 0.01, 0.02); boite(porte, 0.8, 2.02, 0.13, '#E9E4DC', -0.42, 0, Z1 + 0.01, 0.01);
  boite(porte, 0.76, 1.98, 0.02, COUL.blanc, -0.42, 0.02, Z1 - 0.06, 0.008); boite(porte, 0.1, 0.02, 0.05, '#C9CDD4', -0.12, 1.0, Z1 - 0.08, 0.008);
  boite(scene, 0.32, 0.4, 0.3, COUL.panier, 0.1, 0, Z1 - 0.25, 0.04);
  boite(scene, 0.3, 0.58, 0.24, COUL.blanc, -1.3, 0, Z1 - 0.18, 0.04); boite(scene, 0.2, 0.36, 0.01, '#2E2E36', -1.3, 0.12, Z1 - 0.31, 0.005);
  boite(decoS, 0.55, 0.33, 0.14, COUL.blanc, -1.85, 0.62, Z1 - 0.08, 0.02);

  // --- Télé + étagères (mur ouest)
  const tv = groupe('tv'); decoW.add(tv);
  const tvEcranMat = new THREE.MeshToonMaterial({color: '#20232B', gradientMap: grad, emissive: new THREE.Color('#000000')});
  boite(tv, 0.05, 0.66, 1.15, '#1B1D23', X0 + 0.03, 1.15, 0.35, 0.015); boite(tv, 0.01, 0.6, 1.08, tvEcranMat, X0 + 0.06, 1.18, 0.35, 0.004);
  boite(decoW, 0.24, 0.04, 1.15, COUL.blanc, X0 + 0.12, 0.93, 0.75, 0.01);
  boite(decoW, 0.24, 0.04, 0.9, COUL.blanc, X0 + 0.12, 1.15, -0.55, 0.01);
  const plante = (p, x, y, z, s = 1) => { cyl(p, 0.06 * s, 0.05 * s, 0.1 * s, COUL.pot, x, y, z, 14); for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07 * s, 10, 8), mat(COUL.vert)); f.position.set(x + Math.cos(i * 1.3) * 0.05 * s, y + 0.14 * s + (i % 2) * 0.05 * s, z + Math.sin(i * 1.3) * 0.05 * s); p.add(f); } };
  plante(decoW, X0 + 0.12, 0.97, 1.05); plante(decoW, X0 + 0.12, 1.19, -0.45); plante(decoW, X0 + 0.12, 1.19, -0.75, 1.2);
  cyl(decoW, 0.035, 0.045, 0.16, COUL.blanc, X0 + 0.12, 1.19, -0.92, 14);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.32, 6), mat(COUL.meche)); m.position.set(X0 + 0.12 + Math.sin(i) * 0.04, 1.5, -0.92 + Math.cos(i * 1.7) * 0.06); m.rotation.set(Math.sin(i) * 0.4, 0, Math.cos(i) * 0.4); decoW.add(m); }
  // peluche toute ronde (bleue) sur l'étagère
  const pel = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), mat('#8FD0F2')); pel.position.set(X0 + 0.12, 1.04, 0.5); decoW.add(pel);
  const tvLum = new THREE.PointLight('#8EC5FF', 0, 2.5, 1.5); tvLum.position.set(X0 + 0.6, 1.4, 0.35); scene.add(tvLum);

  // --- Les 5 spots (au plafond) avec cône de lumière
  const SPOTS = {fenetre: [0.05, -1.0], bureau: [-1.45, -0.95], milieu: [-0.1, 0.05], porte: [-0.55, 1.05], garderobe: [0.85, 0.95]};
  const spots = {};
  Object.entries(SPOTS).forEach(([k, [x, z]]) => {
    const g = groupe('spot:' + k);
    const y = H - 0.06;
    const anneau = cyl(g, 0.085, 0.085, 0.025, '#E8E6EF', x, y, z, 24);
    const disque = new THREE.Mesh(new THREE.CircleGeometry(0.065, 24), new THREE.MeshBasicMaterial({color: '#6C6A78'})); disque.rotation.x = Math.PI / 2; disque.position.set(x, y - 0.002, z); g.add(disque);
    const coneGeo = new THREE.ConeGeometry(0.62, y - 0.02, 32, 1, true); coneGeo.translate(0, -(y - 0.02) / 2, 0);
    const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({color: '#FFD9A0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
    cone.position.set(x, y, z); cone.userData.pasCible = true; g.add(cone);
    const tache = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshBasicMaterial({color: '#FFD9A0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false}));
    tache.rotation.x = -Math.PI / 2; tache.position.set(x, 0.006, z); g.add(tache);
    const l = new THREE.PointLight('#FFD9A0', 0, 5, 1.3); l.position.set(x, y - 0.25, z); scene.add(l);
    // grosse zone invisible pour toucher facilement le spot
    const zone = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({visible: false})); zone.position.set(x, y, z); g.add(zone);
    spots[k] = {disque, cone, tache, l, g, x, z};
  });
  // Lumière de la fenêtre (jour / nuit)
  const lumFen = new THREE.PointLight('#BFD8FF', 0.8, 3.5, 1.4); lumFen.position.set(0.05, 1.4, Z0 + 0.6); scene.add(lumFen);

  // --- Coupe des murs selon l'angle de vue (façon maison de poupée)
  const CUT = 0.14;
  function coupes() {
    const p = camera.position;
    const veut = {N: p.z < Z0 - 0.5, S: p.z > Z1 + 0.5, W: p.x < X0 - 0.5, E: p.x > X1 + 0.5};
    Object.entries(murs).forEach(([k, m]) => {
      const cible = veut[k] ? CUT / (k === 'E' ? BAS_PENTE : H) : 1;
      m.g.scale.y += (cible - m.g.scale.y) * 0.25;
      m.deco.visible = m.g.scale.y > 0.6;
    });
    const oa = veut.S ? 0.28 : 1; mArm.opacity += (oa - mArm.opacity) * 0.2; mArm2.opacity = mArm.opacity; mArm.depthWrite = mArm.opacity > 0.9; dessus.visible = mArm.opacity > 0.5;
  }

  // --- État venant de Home Assistant
  const E = {nuit: false, imprime: false, prog: 0, tv: false};
  const tmp = new THREE.Color();
  function maj(etat) {
    const L = etat.lumieres || {};
    let total = 0;
    Object.entries(spots).forEach(([k, s]) => {
      const v = L[k] || {}, on = !!v.on, p = on ? Math.max(0.08, (v.pct || 100) / 100) : 0;
      tmp.setRGB(...(v.rgb || [255, 214, 160]).map((c) => c / 255), THREE.SRGBColorSpace);
      s.l.color.copy(tmp); s.cone.material.color.copy(tmp); s.tache.material.color.copy(tmp);
      s.cible = {i: p * 1.6, c: p * 0.07, t: p * 0.22};
      s.disque.material.color.copy(on ? tmp.clone().lerp(new THREE.Color('#ffffff'), 0.55) : new THREE.Color('#6C6A78'));
      total += p;
    });
    const n = L.neon || {}, non = !!n.on, np = non ? Math.max(0.1, (n.pct || 100) / 100) : 0;
    tmp.setRGB(...(n.rgb || [111, 125, 255]).map((c) => c / 255), THREE.SRGBColorSpace);
    neonMat.color.copy(non ? tmp.clone().lerp(new THREE.Color('#ffffff'), 0.35) : new THREE.Color('#E9E6F2'));
    neonHalo.material.color.copy(tmp); neonLum.color.copy(tmp);
    E.neon = {i: np * 1.6, o: np * 0.5};
    total += np * 0.6;
    E.nuit = etat.nuit !== undefined ? etat.nuit : total < 0.05;
    E.total = total;
    const I = etat.imprimante || {};
    E.imprime = ['running', 'printing', 'prepare'].includes(I.etat); E.prog = (I.prog || 0) / 100; E.fini = I.etat === 'finish';
    (I.ams || []).forEach((a, i) => { if (bobines[i]) bobines[i].material = mat(a && a.color && !a.empty ? a.color : '#55555F'); });
    E.lampeImpr = !!I.lampe;
    E.echo = !!etat.echoParle;
  }

  // --- Points de vue : la caméra glisse d'un coin à l'autre
  const VUES = {ensemble: [VUE.toArray(), [0, CADRE, 0]], bureau: [[0.5, 2.5, 2.3], [-1.4, 0.95, -1.35]], lit: [[-1.1, 3.2, 3.1], [1.2, 0.5, -0.6]], tv: [[1.05, 1.75, 1.0], [-2.2, 1.25, 0.25]], imprimante: [[0.55, 2.5, -1.7], [1.9, 0.75, 1.4]]};
  let trajet = null;
  function aller(nom) {
    const v = VUES[nom]; if (!v) return;
    controls.minDistance = nom === 'ensemble' ? 4.5 : 2;
    const court = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    trajet = {t: performance.now(), ms: court ? 1 : 900, p0: camera.position.clone(), c0: controls.target.clone(), p1: new THREE.Vector3(...v[0]), c1: new THREE.Vector3(...v[1])};
  }
  controls.addEventListener('start', () => { trajet = null; });

  // --- Boucle d'animation
  let actif = true, t0 = performance.now(), dirty = true;
  function anim(now) {
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    if (trajet) { const k = Math.min(1, (now - trajet.t) / trajet.ms), e = 1 - Math.pow(1 - k, 3); camera.position.lerpVectors(trajet.p0, trajet.p1, e); controls.target.lerpVectors(trajet.c0, trajet.c1, e); if (k >= 1) trajet = null; }
    controls.update(); coupes();
    Object.values(spots).forEach((s) => { const c = s.cible || {i: 0, c: 0, t: 0}; s.l.intensity += (c.i - s.l.intensity) * 0.15; s.cone.material.opacity += (c.c - s.cone.material.opacity) * 0.15; s.tache.material.opacity += (c.t - s.tache.material.opacity) * 0.15; });
    const ne = E.neon || {i: 0, o: 0}, pulse = 1 + Math.sin(now / 900) * 0.08;
    neonLum.intensity += (ne.i * pulse - neonLum.intensity) * 0.15; neonHalo.material.opacity += (ne.o * pulse - neonHalo.material.opacity) * 0.15;
    // ambiance : nuit bleutée quand tout est éteint
    const h = new Date().getHours(), jour = h >= 8 && h < 18;
    const hemiI = E.nuit ? 0.45 : 0.75, sun = jour && !E.nuit ? 0.5 : 0.08;
    hemi.intensity += (hemiI - hemi.intensity) * 0.08; soleil.intensity += (sun - soleil.intensity) * 0.08;
    hemi.color.lerp(new THREE.Color(E.nuit ? '#7C86C8' : '#E9EEFF'), 0.08);
    vitreMat.emissive.set(jour ? '#A9D4FF' : '#26306A'); vitreMat.emissiveIntensity = jour ? 0.7 : 0.9; lune.visible = !jour;
    lumFen.color.set(jour ? '#CFE3FF' : '#5967C8'); lumFen.intensity = jour ? 0.8 : 0.35;
    // imprimante : la tête bouge pendant l'impression, la pièce grandit
    if (E.imprime) { tete.position.x = 1.8 + Math.sin(now / 160) * 0.1; plateau.position.z = 1.42 + Math.sin(now / 230) * 0.05; piece.position.z = plateau.position.z; bobines.forEach((b, i) => { if (i === 0) b.parent.rotation.y += dt * 0.6; }); }
    const hp = E.imprime || E.fini ? Math.max(0.05, E.fini ? 1 : E.prog) : 0.001; piece.scale.y += (hp - piece.scale.y) * 0.1; piece.position.y = IY + 0.092 + 0.05 * piece.scale.y - 0.05;
    bras.position.y = IY + 0.16 + 0.12 * Math.max(piece.scale.y, 0.01) + 0.08;
    lampeImpr.intensity = E.lampeImpr || E.imprime ? 0.5 : 0;
    echoAnneau.material.opacity = E.echo ? 0.6 + Math.sin(now / 200) * 0.4 : 0;
    // petit rebond quand on touche un objet
    if (rebond) { const k = Math.min(1, (now - rebond.t) / 380); const s = 1 + Math.sin(k * Math.PI) * 0.06; rebond.g.scale.set(s, s, s); if (k >= 1) { rebond.g.scale.set(1, 1, 1); rebond = null; } }
    renderer.render(scene, camera);
  }
  function taille() { const r = el.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(taille); ro.observe(el); taille();
  renderer.setAnimationLoop(anim);

  // --- Toucher un objet
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null, rebond = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = {x: e.clientX, y: e.clientY, t: performance.now()}; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 500) { down = null; return; } down = null;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const vis = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    const hits = ray.intersectObjects(scene.children, true).filter((h) => !h.object.userData.pasCible && vis(h.object));
    for (const h of hits) { let o = h.object; while (o && !o.userData.cible) o = o.parent; if (o) { rebond = {g: o, t: performance.now()}; if (opts.onTap) opts.onTap(o.userData.cible); return; } if (h.object.material && h.object.material.visible !== false) return; }
  });

  return {
    maj,
    pause() { if (actif) { actif = false; renderer.setAnimationLoop(null); } },
    reprendre() { if (!actif) { actif = true; t0 = performance.now(); renderer.setAnimationLoop(anim); } },
    recentrer() { this.aller('ensemble'); },
    aller,
    vue(pos, cible) { camera.position.set(...pos); if (cible) controls.target.set(...cible); },
    detruire() { renderer.setAnimationLoop(null); ro.disconnect(); renderer.dispose(); el.replaceChildren(); }
  };
}
