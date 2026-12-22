// Modèles 3D : chaque modèle renvoie des pièces [nom, explication, objet3D, coque?].
// Une coque est transparente au clic s'il y a une pièce derrière elle.
var MODELES = {}, monter3D;
if (window.THREE) {
const T = THREE, PI = Math.PI;
let graine = 7; const alea = () => (graine = graine * 16807 % 2147483647) / 2147483647; // déterministe : même cellule à chaque visite
const mat = (c, o = 1) => new T.MeshStandardMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, roughness: .55, depthWrite: o > .6 });
const me = (g, c, o) => new T.Mesh(g, mat(c, o));
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m };
const grp = (...a) => { const g = new T.Group(); a.flat().forEach(m => g.add(m)); return g };
const V = p => new T.Vector3(...p);
const tube = (pts, r, c, ferme) => me(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V), !!ferme), pts.length * 8, r, 8, !!ferme), c);
const sph = (r, c, o) => me(new T.SphereGeometry(r, 28, 20), c, o);
const coupe = (r, c, o) => me(new T.SphereGeometry(r, 48, 32, PI * .75, PI * 1.5), c, o); // ouverte vers la caméra
const ell = (rx, ry, rz, c, o, f = sph) => { const m = f(1, c, o); m.scale.set(rx, ry, rz); return m };
const cyl = (r, h, c, o, r2 = r) => me(new T.CylinderGeometry(r2, r, h, 28), c, o);
const boite = (w, h, d, c, o) => me(new T.BoxGeometry(w, h, d), c, o);
const capsule = (r, l, c, o) => { // bâtonnet horizontal ouvert vers la caméra
  const p = []; for (let i = 0; i <= 12; i++) { const a = -PI / 2 + i / 12 * PI / 2; p.push(new T.Vector2(Math.max(.001, r * Math.cos(a)), -l / 2 + r * Math.sin(a))) }
  for (let i = 0; i <= 12; i++) { const a = i / 12 * PI / 2; p.push(new T.Vector2(Math.max(.001, r * Math.cos(a)), l / 2 + r * Math.sin(a))) }
  const m = me(new T.LatheGeometry(p, 40, PI / 4, PI * 1.5), c, o); m.rotation.z = PI / 2; return m };
const points = (pos, r, c) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 8, 6), mat(c), pos.length), k = new T.Matrix4(); pos.forEach((p, i) => m.setMatrixAt(i, k.makeTranslation(...p))); return m };
const nuage = (n, f) => { const a = []; let garde = 0; while (a.length < n && garde++ < 9999) { const p = f(); p && a.push(p) } return a };
const pelote = (n, rx, ry, rz, r, c) => tube(nuage(n, () => { const p = [alea() * 2 - 1, alea() * 2 - 1, alea() * 2 - 1]; return Math.hypot(...p) < 1 && [p[0] * rx, p[1] * ry, p[2] * rz] }), r, c, true);

const mito = (s = 1) => { const g = grp(ell(.42, .22, .22, 0xe8743b, .95)); for (let i = -2; i < 3; i++) g.add(at(boite(.03, .3, .3, 0x8f3510), i * .13, 0, .08)); g.scale.setScalar(s); return g };
const golgi = () => grp([0, 1, 2, 3, 4].map(i => { const m = me(new T.TorusGeometry(.55 + i * .05, .055, 8, 28, PI * .8), 0xf0a92e); m.scale.z = 3.2; m.position.y = i * .15; m.rotation.z = PI * .1; return m }), [0, 1, 2, 3, 4, 5].map(i => at(sph(.07, 0xf0a92e), -.6 + i * .24, .95 + alea() * .2, .1)));
const centrio = () => grp([0, 1].map(k => { const g = new T.Group(); for (let i = 0; i < 9; i++) g.add(at(cyl(.025, .36, 0x2f8f5b), .1 * Math.cos(i / 9 * 2 * PI), 0, .1 * Math.sin(i / 9 * 2 * PI))); if (k) { g.rotation.z = PI / 2; g.position.set(.32, 0, 0) } return g }));
const noyau = (r, x, y, z) => [
  ['Enveloppe nucléaire', 'Double membrane percée de pores qui régulent les échanges entre nucléoplasme et cytosol.', at(grp(coupe(r, 0x6a4bb5, .75), points(nuage(26, () => { const a = alea() * 2 * PI, b = Math.acos(2 * alea() - 1), p = [r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)]; return p[2] < r * .55 && p }), .045, 0xcfc2f2)), x, y, z), 1],
  ['Chromatine', 'ADN + histones. Euchromatine : claire et active. Hétérochromatine : dense et inactive.', at(pelote(26, r * .75, r * .75, r * .75, .025, 0xb79cf0), x, y, z)],
  ['Nucléole', 'Région non membranaire : transcrit les ARNr et assemble les sous-unités des ribosomes.', at(sph(r * .32, 0x3a1d7a), x - .1, y, z + .1)]];
const rer = (r, x, y, z) => { const g = new T.Group(), pos = []; for (let i = 0; i < 4; i++) { const R = r + .16 + i * .17; g.add(me(new T.SphereGeometry(R, 30, 12, PI * 1.62, PI * .72, PI * .28, PI * .46), 0x4a7fd1, .8));
  for (let k = 0; k < 34; k++) { const a = PI * 1.62 + alea() * PI * .72, b = PI * .28 + alea() * PI * .46; pos.push([-R * Math.cos(a) * Math.sin(b), R * Math.cos(b), R * Math.sin(a) * Math.sin(b)]) } } g.add(points(pos, .03, 0x3d5fc4)); return at(g, x, y, z) };
const rel = () => tube([[0, 0, 0], [.3, .35, .1], [.65, .1, -.1], [.45, -.3, .15], [.9, -.35, 0], [1.1, .1, .1], [.8, .45, 0], [1.2, .55, -.1]], .075, 0x57b5c4);
const TXT = {
  mito: 'Double membrane, crêtes, matrice avec ADN circulaire. Produit la majeure partie de l’ATP.', golgi: 'Dictyosomes à faces cis et trans. Modifie, trie et exporte les protéines venues du RE.',
  rer: 'Saccules tapissés de ribosomes. Synthèse des protéines sécrétées et membranaires, début de la N-glycosylation.', rel: 'Tubules sans ribosomes. Synthèse des lipides, réserve de Ca²⁺, détoxification.',
  ribo: 'Non membranaires, 80S (40S + 60S). Synthétisent les protéines solubles du cytosol.', pero: 'Oxydases et catalase : bêta-oxydation, détoxification. Hors du système endomembranaire.', mb: 'Bicouche lipidique à perméabilité sélective : échanges, communication, adhésion.', cs: 'Microfilaments, filaments intermédiaires et microtubules : forme, soutien, transport.' };

MODELES.animale = { nom: 'Cellule animale', f: () => { const N = [-.35, .15, -.1]; return [
  ['Membrane plasmique', TXT.mb, ell(3, 2.6, 2.6, 0xf08aa8, .3, coupe), 1], ...noyau(1, ...N),
  ['RE rugueux', TXT.rer, rer(1, ...N)], ['RE lisse', TXT.rel, at(rel(), -2.2, -1.35, .5)],
  ['Appareil de Golgi', TXT.golgi, (() => { const g = golgi(); g.scale.setScalar(.8); return at(g, 1.3, .55, .6, .3, 0, -1.2) })()],
  ['Mitochondrie', TXT.mito, grp(at(mito(), 1.4, -1.25, .9, 0, .3, .5), at(mito(), -.4, -1.75, .9, 0, 0, -.2), at(mito(), -1.5, 1.45, .7, 0, 0, .6), at(mito(.9), .8, 1.75, .3, 0, 0, -.3))],
  ['Lysosome', 'Environ 40 hydrolases, pH 5. Digestion intracellulaire. Provient du Golgi.', grp(at(sph(.19, 0xc2185b), .75, -.95, 1.2), at(sph(.16, 0xc2185b), 2.2, -.55, .7), at(sph(.17, 0xc2185b), .4, 1.25, 1.1))],
  ['Peroxysome', TXT.pero, grp(at(sph(.15, 0x7cb342), -2.2, .5, .8), at(sph(.15, 0x7cb342), .1, -1.3, 1.35), at(sph(.14, 0x7cb342), 1.6, 1.5, .5))],
  ['Centrosome', 'Paire de centrioles perpendiculaires, propre à l’animal. Organise le fuseau mitotique.', at(centrio(), .85, -.15, 1.15, .4, .3, 0)],
  ['Cytosquelette', TXT.cs, grp([...Array(16)].map((_, i) => { const a = i / 16 * 2 * PI; return tube([[.9, -.15, .9], [.9 + Math.cos(a), Math.sin(a) * .9, .5], [2.75 * Math.cos(a), 2.35 * Math.sin(a), 0]], .012, 0x2f8f5b) }))],
  ['Ribosomes libres', TXT.ribo, points(nuage(90, () => { const p = [alea() * 5 - 2.5, alea() * 4.2 - 2.1, alea() * 1.6 - .4]; return Math.hypot(p[0] / 2.7, p[1] / 2.3, p[2] / 2.3) < 1 && Math.hypot(p[0] + .35, p[1] - .15, p[2]) > 1.8 && p }), .035, 0x3d5fc4)]] } };

MODELES.vegetale = { nom: 'Cellule végétale', f: () => { const cadre = (w, h, d, e, c, o) => grp(at(boite(e, h, d, c, o), -w / 2, 0, 0), at(boite(e, h, d, c, o), w / 2, 0, 0), at(boite(w, e, d, c, o), 0, h / 2, 0), at(boite(w, e, d, c, o), 0, -h / 2, 0), at(boite(w, h, e, c, o), 0, 0, -d / 2));
  const chl = () => { const g = grp(ell(.42, .24, .24, 0x3f9b3f, .8)); for (let i = -1; i < 2; i++) for (let k = 0; k < 3; k++) g.add(at(cyl(.085, .035, 0x14591f), i * .22, -.06 + k * .055, .17)); return g }; return [
  ['Paroi pectocellulosique', 'Squelette externe rigide : cellulose, hémicellulose, pectine. Forme, soutien, résistance à la turgescence.', cadre(5.6, 4.6, 2.8, .2, 0x9ccc65, .8), 1],
  ['Membrane plasmique', TXT.mb, cadre(5.3, 4.3, 2.6, .06, 0xf08aa8, .8), 1],
  ['Vacuole centrale', 'Limitée par le tonoplaste, remplie de suc vacuolaire. Turgescence, réserve d’eau, stockage. Majeure partie du volume.', ell(1.55, 1.65, .85, 0x64b5f6, .6)].map(x => x instanceof T.Object3D ? at(x, .75, -.15, 0) : x), ...noyau(.72, -1.75, .95, .1),
  ['RE rugueux', TXT.rer, rer(.72, -1.75, .95, .1)], ['RE lisse', TXT.rel, (() => { const m = rel(); m.scale.setScalar(.7); return at(m, -2.3, -1.75, .4) })()],
  ['Chloroplaste', 'Propre aux cellules végétales chlorophylliennes. Siège de la photosynthèse.', grp(at(chl(), -1.3, -.95, .8, 0, 0, .4), at(chl(), 2.1, 1.65, .5, 0, 0, -.4), at(chl(), .3, 1.8, .5), at(chl(), .7, -1.9, .6), at(chl(), 2.35, -1.5, .5, 0, 0, 1))],
  ['Mitochondrie', TXT.mito, grp(at(mito(.8), -2.2, -.4, .8, 0, 0, .8), at(mito(.8), -.7, 1.7, .9, 0, 0, .2), at(mito(.8), -.6, -1.75, .8))],
  ['Appareil de Golgi', TXT.golgi, (() => { const g = golgi(); g.scale.setScalar(.6); return at(g, -1.05, -.25, 1.05, .3, 0, .4) })()],
  ['Peroxysome', TXT.pero, grp(at(sph(.13, 0xf9a825), 1.4, 1.75, .8), at(sph(.13, 0xf9a825), -2.3, 1.95, .6))],
  ['Ribosomes libres', TXT.ribo, points(nuage(80, () => { const p = [alea() * 5 - 2.5, alea() * 4 - 2, alea() * 1.6 - .5]; return Math.hypot((p[0] - .75) / 1.7, (p[1] + .15) / 1.8) > 1 && p }), .032, 0x3d5fc4)]] } };

MODELES.bacterie = { nom: 'Bactérie', f: () => { const poil = (n, l, r, c) => grp(nuage(n, () => { const x = alea() * 4.2 - 2.1, a = alea() * 2 * PI, y = Math.cos(a), z = Math.sin(a); return z < .55 && [x, y, z] }).map(([x, y, z]) => tube([[x, y * 1.2, z * 1.2], [x + .06, y * (1.2 + l / 2), z * (1.2 + l / 2)], [x + .15, y * (1.2 + l), z * (1.2 + l)]], r, c))); return [
  ['Capsule', 'Facultative. Polysaccharides : protection, adhésion, virulence (évite la phagocytose).', capsule(1.32, 2.7, 0x8bc34a, .3), 1],
  ['Paroi', 'Peptidoglycane. Épaisse chez les Gram +, mince avec membrane externe chez les Gram −. Absente chez les mycoplasmes.', capsule(1.18, 2.7, 0xf0a92e, .5), 1],
  ['Membrane plasmique', 'Bicouche de phospholipides : barrière, transport, production d’énergie.', capsule(1.06, 2.7, 0xe0577f, .6), 1],
  ['Mésosome', 'Invagination de la membrane plasmique.', at(tube([[0, 0, 0], [.15, .35, .1], [-.12, .45, .15], [.1, .62, .1], [-.05, .7, .1]], .06, 0xe0577f), 1.1, -1, .1)],
  ['Nucléoïde (chromosome)', 'Une seule molécule d’ADN circulaire double brin, sans enveloppe.', pelote(34, 1.15, .5, .5, .035, 0x6a4bb5)],
  ['Plasmides', 'Facultatifs. Petits ADN circulaires autonomes : résistance aux antibiotiques…', grp(at(me(new T.TorusGeometry(.17, .03, 8, 24), 0x2196f3), 1.75, .3, .3), at(me(new T.TorusGeometry(.14, .03, 8, 24), 0x2196f3), -1.75, -.3, .35, .4))],
  ['Ribosomes 70S', 'Sous-unités 30S + 50S : synthèse des protéines.', points(nuage(90, () => { const p = [alea() * 4 - 2, alea() * 1.8 - .9, alea() * 1.4 - .6]; return Math.hypot(p[1], p[2]) < .9 && (Math.abs(p[0]) > 1.3 || Math.hypot(p[1], p[2]) > .6) && p }), .04, 0x3d5fc4)],
  ['Flagelles', 'Facultatifs. Flagelline, ancrés par le corps basal : la bactérie nage.', grp([-.25, .1, .4].map((y, i) => tube([...Array(9)].map((_, k) => [-2.6 - k * .32, y + Math.sin(k * 1.3 + i) * .25 - k * .06 * (i - 1), i * .15]), .035, 0x6d4c41)))],
  ['Pili', 'Facultatifs. Longs : conjugaison (transfert de gènes), adhésion, motilité par secousses.', poil(9, .85, .025, 0x00897b)],
  ['Fimbriae', 'Courtes et nombreuses : adhésion aux tissus, biofilm.', poil(60, .35, .014, 0x7a9a3a)]] }, z: 10.5 };

MODELES.mitochondrie = { nom: 'Mitochondrie', f: () => { const cr = [], syn = []; for (let i = 0; i < 9; i++) { const x = -1.7 + i * .43, s = i % 2 ? 1 : -1; cr.push(at(ell(.09, .72, .8, 0xe8743b, .95), x, s * .42, -.1)); for (let k = 0; k < 4; k++) syn.push([x + .13, s * (.05 + k * .24), .55 - k * .05]) } return [
  ['Membrane externe', 'Très perméable aux ions et aux petites molécules.', capsule(1.4, 2.8, 0x5c7fd6, .5), 1],
  ['Espace intermembranaire', 'Entre les deux membranes. Composition très proche du cytosol.', capsule(1.3, 2.8, 0xb9c8f5, .22), 1],
  ['Membrane interne', 'Imperméable, très riche en protéines. Forme les crêtes.', capsule(1.19, 2.8, 0xe8743b, .75), 1],
  ['Crêtes mitochondriales', 'Replis de la membrane interne : chaîne respiratoire.', grp(cr)],
  ['ATP synthase', 'Particules sur les crêtes qui fabriquent l’ATP.', points(syn, .055, 0xc2185b)],
  ['ADN mitochondrial', 'Circulaire, bicaténaire, non associé aux histones.', grp(at(me(new T.TorusKnotGeometry(.16, .025, 60, 8), 0x6a4bb5), .45, .05, .75), at(me(new T.TorusKnotGeometry(.14, .025, 60, 8), 0x6a4bb5), -1.05, -.05, .75))],
  ['Mito-ribosomes', 'Ribosomes propres à la mitochondrie, dans la matrice.', points(nuage(35, () => [alea() * 3.8 - 1.9, alea() * 1.4 - .7, .45 + alea() * .35]), .04, 0x3d5fc4)],
  ['Granules', 'Granules mitochondriaux, dans la matrice.', points(nuage(8, () => [alea() * 3.4 - 1.7, alea() * 1.2 - .6, .7]), .075, 0x7cb342)]] } };

MODELES.virus = { nom: 'Bactériophage et virus enveloppé', f: () => { const X = 1.55, P = -2.2, spi = nuage(60, () => { const a = alea() * 2 * PI, b = Math.acos(2 * alea() - 1), d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return d[2] < .6 && d }); return [
  ['Enveloppe', 'Facultative. Membrane lipidique dérivée de la cellule hôte. Présente = virus enveloppé.', at(coupe(1.5, 0xf0a92e, .6), X, 0, 0), 1],
  ['Spicules', 'Glycoprotéines qui accrochent le virus aux cellules.', at(grp(spi.map(d => { const m = grp(cyl(.03, .3, 0xc2185b), at(sph(.08, 0xc2185b), 0, .18, 0)); m.position.set(...d.map(v => v * 1.65)); m.quaternion.setFromUnitVectors(V([0, 1, 0]), V(d)); return m })), X, 0, 0)],
  ['Capside', 'Coque protéique, ici icosaédrique, qui protège le matériel génétique.', at(me(new T.IcosahedronGeometry(1), 0x9575cd, .45), X, 0, 0), 1],
  ['Acide nucléique', 'ADN ou ARN, simple ou double brin.', grp(at(pelote(16, .55, .55, .55, .045, 0xe53935), X, 0, 0), at(pelote(14, .4, .45, .4, .04, 0xe53935), P, 1.25, 0))],
  ['Tête du phage', 'Capside icosaédrique du bactériophage, qui contient l’ADN. Virus nu.', at(ell(.72, .85, .72, 0x9575cd, .45, (r, c, o) => me(new T.IcosahedronGeometry(1), c, o)), P, 1.25, 0), 1],
  ['Queue', 'Hélicoïdale. Elle injecte l’ADN dans la bactérie.', at(grp(cyl(.13, 1.5, 0x5c7fd6), [...Array(11)].map((_, i) => at(me(new T.TorusGeometry(.15, .035, 8, 20), 0x3b5bb0), 0, -.7 + i * .14, 0, PI / 2))), P, -.35, 0)],
  ['Fibres', 'Elles fixent le phage à la paroi bactérienne.', at(grp([...Array(6)].map((_, i) => { const a = i / 6 * 2 * PI, c = Math.cos(a), s = Math.sin(a); return tube([[c * .12, 0, s * .12], [c * .65, .45, s * .65], [c * .7, .42, s * .7], [c * 1.15, -.75, s * 1.15]], .03, 0x6d4c41) })), P, -1.1, 0)]] } };

MODELES.eau = { nom: 'Molécule d’eau et liaisons hydrogène', f: () => { const O = [], H = [], cov = [], pont = [], d = 104.5 / 2 * PI / 180;
  const mol = (p, dir) => { O.push(p); const base = Math.atan2(dir[1], dir[0]); for (const s of [-1, 1]) { const h = [p[0] + Math.cos(base + s * d) * .75, p[1] + Math.sin(base + s * d) * .75, p[2]]; H.push(h); cov.push([p, h]) } };
  mol([0, .2, 0], [0, -1]); const h = H.slice(); h.forEach(q => { const u = [q[0], q[1] - .2]; const n = Math.hypot(...u); const p = [q[0] + u[0] / n * 1.25, q[1] + u[1] / n * 1.25, 0]; mol(p, u); pont.push([q, p]) });
  [[-1.35, 1.65], [1.35, 1.65]].forEach(p => { const s = Math.sign(p[0]), v = [-p[0], .2 - p[1]], n = Math.hypot(...v), a = Math.atan2(v[1], v[0]), dir = [Math.cos(a + s * d), Math.sin(a + s * d)]; const P = [p[0], p[1], 0]; mol(P, dir); pont.push([[P[0] + v[0] / n * .75, P[1] + v[1] / n * .75, 0], [0, .2, 0]]) });
  return [['Oxygène (δ⁻)', 'Plus électronégatif, il attire les électrons : charge partielle négative.', grp(O.map(p => at(sph(.45, 0xe5533d), ...p)))], ['Hydrogène (δ⁺)', 'Charge partielle positive. L’angle H-O-H est de 104,5°.', grp(H.map(p => at(sph(.27, 0xf3eef5), ...p)))], ['Liaison covalente', 'Partage d’électrons entre O et H. Liaison forte.', grp(cov.map(([a, b]) => tube([a, b], .09, 0xb0a7ba)))],
  ['Liaison hydrogène', 'Entre un H (δ⁺) et l’O (δ⁻) d’une molécule voisine. Environ 20 fois plus faible.', grp(pont.map(([a, b]) => [...Array(7)].map((_, i) => at(sph(.05, 0x2196f3), ...a.map((v, k) => v + (b[k] - v) * (i + .5) / 7)))).flat())]] }, z: 9 };

MODELES.adn = { nom: 'Double hélice d’ADN', f: () => { const n = 21, S = 'ATGCCGTAATCGGATTACGCA', C = { A: 0xe5533d, T: 0xf0a92e, G: 0x2f8f5b, C: 0x2196f3 }, K = { A: 'T', T: 'A', G: 'C', C: 'G' }, b1 = [], b2 = [], at1 = [], gc = [], ph = [];
  for (let i = 0; i < n; i++) { const a = i * .6283, y = (i - n / 2) * .3, p = [1.15 * Math.cos(a), y, 1.15 * Math.sin(a)], q = [-p[0], y, -p[2]], m = [0, y, 0]; b1.push(p); b2.push(q); ph.push(p, q); (/[AT]/.test(S[i]) ? at1 : gc).push(tube([p, m], .075, C[S[i]]), tube([m, q], .075, C[K[S[i]]])) } return [
  ['Brin 5′ → 3′', 'Désoxyriboses et phosphates en alternance : liaison entre le C3′ d’un sucre et le phosphate du C5′ du suivant.', tube(b1, .13, 0x6a4bb5)], ['Brin 3′ → 5′', 'Antiparallèle au premier. Le squelette sucre-phosphate est à l’extérieur.', tube(b2, .13, 0xc2185b)],
  ['Phosphates', 'Groupements phosphate du squelette.', points(ph, .19, 0xffd54f)], ['Paires A-T', 'Adénine (rouge) et thymine (jaune), par liaisons hydrogène.', grp(at1)], ['Paires G-C', 'Guanine (vert) et cytosine (bleu), par liaisons hydrogène.', grp(gc)]] }, z: 10 };

const lipide = (tetes, queues, c1 = 0xe5533d, c2 = 0xf3d38a) => grp(points(tetes, .13, c1), (() => { const m = new T.InstancedMesh(new T.CylinderGeometry(.025, .025, 1, 5), mat(c2), queues.length), o = new T.Object3D(); queues.forEach(([a, b], i) => { const A = V(a), B = V(b), d = B.clone().sub(A); o.position.copy(A).addScaledVector(d, .5); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(V([0, 1, 0]), d.normalize()); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); return m })());
MODELES.membrane = { nom: 'Mosaïque fluide', f: () => { const t1 = [], t2 = [], q = [], trous = [[-2.3, 0, .55], [0, .1, .65], [2.2, -.2, .5]]; for (let x = -3.4; x <= 3.41; x += .29) for (let z = -1.3; z <= 1.31; z += .29) { if (trous.some(h => Math.hypot(x - h[0], z - h[1]) < h[2])) continue; t1.push([x, .75, z]); t2.push([x, -.75, z]); for (const s of [-.05, .05]) q.push([[x + s, .7, z], [x + s * 1.6, .06, z]], [[x + s, -.7, z], [x + s * 1.6, -.06, z]]) }
  const sucre = (x, y, z, n) => grp([...Array(n)].map((_, i) => at(sph(.085, 0x2f8f5b), x + (i > 1 ? (i % 2 ? .13 : -.13) * (i - 1) * .7 : 0), y + i * .15, z)));
  const heli = (x, z) => tube([...Array(30)].map((_, i) => [x + .16 * Math.cos(i * .9), -1 + i * .07, z + .16 * Math.sin(i * .9)]), .055, 0x7e57c2); return [
  ['Bicouche de phospholipides', 'Têtes hydrophiles vers l’eau, queues hydrophobes à l’intérieur. Matrice de la membrane.', lipide([...t1, ...t2], q)],
  ['Protéine transmembranaire', 'Intrinsèque. Traverse la bicouche en hélice(s) α : transport de nutriments ou de signaux.', at(grp(heli(-.2, 0), heli(.2, .1), heli(0, -.25)), -2.3, 0, 0)],
  ['Canal protéique', 'Pore aqueux qui laisse passer des ions précis.', at(grp([...Array(5)].map((_, i) => at(cyl(.2, 2, 0x5c7fd6), .38 * Math.cos(i / 5 * 2 * PI), 0, .38 * Math.sin(i / 5 * 2 * PI)))), 0, 0, .1)],
  ['Glycoprotéine', 'Protéine portant des glucides, sur la face externe.', grp(at(ell(.4, 1.1, .4, 0x7e57c2), 2.2, .1, -.2), sucre(2.2, 1.25, -.2, 6))],
  ['Glycolipide', 'Lipide portant des glucides. Reconnaissance et adhérence.', grp(sucre(-1.2, .95, .7, 5), sucre(1.15, .95, .9, 5), sucre(-3.1, .95, .8, 4))],
  ['Protéine périphérique', 'Extrinsèque, liée par des interactions faibles. Soutien cellulaire.', grp(at(ell(.42, .24, .32, 0xf0a92e), 1.1, -1.05, .2), at(ell(.36, .22, .3, 0xf0a92e), -1.2, 1, -.4))],
  ['Protéine ancrée', 'Liée de façon covalente à un lipide (acide gras à l’intérieur, GPI à l’extérieur).', grp(at(sph(.25, 0x00897b), -1.15, -1.25, .9), tube([[-1.15, -1.05, .9], [-1.15, -.2, .9]], .04, 0x00897b))],
  ['Cholestérol', 'Entre les phospholipides, chez l’animal. Tampon de fluidité, stabilise la membrane.', grp([[-1.6, .4, 1.38], [-.75, -.4, 1.38], [1.05, .4, 1.38], [1.7, -.4, 1.38], [3, .4, 1.38]].map(p => at(ell(.09, .28, .09, 0xffd54f), ...p)))],
  ['Filaments du cytosquelette', 'Côté cytoplasme : maintien et forme.', grp([-.8, 0, .8].map((z, i) => tube([[-3.4, -1.5 - i * .1, z], [-1, -1.65, -z], [1, -1.5, z], [3.4, -1.65, -z * .5]], .03, 0x2f8f5b)))]] }, rx: .35 };

MODELES.assemblage = { nom: 'Micelle, liposome et bicouche', f: () => { const boule = (R, n, s, X, Y) => { const t = [], q = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = [r * Math.cos(a), y, r * Math.sin(a)]; if (d[2] > .25) continue; t.push([X + d[0] * R, Y + d[1] * R, d[2] * R]); q.push([[X + d[0] * R, Y + d[1] * R, d[2] * R], [X + d[0] * (R + s), Y + d[1] * (R + s), d[2] * (R + s)]]) } return [t, q] };
  const mi = boule(.85, 150, -.72, -2.5, 1), le = boule(1.75, 520, -.5, 1.1, .75), li = boule(.75, 110, .48, 1.1, .75), t = [], q = []; for (let x = -3.3; x <= 3.3; x += .27) for (let z = -.6; z <= .61; z += .3) { t.push([x, -1.75, z], [x, -2.85, z]); q.push([[x, -1.75, z], [x, -2.27, z]], [[x, -2.85, z], [x, -2.33, z]]) } return [
  ['Micelle', 'Une sphère : têtes en surface, queues au centre, cachées de l’eau. Souvent observée avec des détergents.', lipide(...mi)],
  ['Liposome', 'Vésicule artificielle : double couche lipidique autour d’un compartiment aqueux. Transporte des médicaments.', lipide([...le[0], ...li[0]], [...le[1], ...li[1]], 0xc2185b)],
  ['Bicouche lipidique', 'Deux feuillets, queues à l’intérieur, têtes à l’extérieur. Base de toutes les membranes cellulaires.', lipide(t, q, 0x6a4bb5)]] }, z: 10 };

MODELES.proteine = { nom: 'Les 4 niveaux de structure', f: () => { const coul = [0xe5533d, 0xf0a92e, 0x2f8f5b, 0x2196f3, 0x6a4bb5], repli = (x, y, s, c, r = .09) => at(tube([[-.5, -.6, 0], [-.6, .3, .3], [0, .6, .1], [.2, 0, -.4], [-.3, -.3, -.2], [.1, -.6, .3], [.6, -.2, .3], [.5, .5, -.1], [.1, .2, .4]].map(p => p.map(v => v * s)), r, c), x, y, 0);
  const pr = [...Array(15)].map((_, i) => [-3.9 + Math.sin(i * .9) * .28, 2.1 - i * .3, Math.cos(i * .9) * .1]); return [
  ['Structure primaire', 'La séquence : acides aminés reliés par des liaisons peptidiques, de N-terminal à C-terminal.', grp(tube(pr, .04, 0x9a8fa5), pr.map((p, i) => at(sph(.15, coul[i % 5]), ...p)))],
  ['Hélice α (secondaire)', 'Spirale stabilisée par des liaisons hydrogène.', tube([...Array(44)].map((_, i) => [-2.35 + .33 * Math.cos(i * .75), 2 - i * .095, .33 * Math.sin(i * .75)]), .085, 0x2196f3)],
  ['Feuillet β (secondaire)', 'Plis plats, chaînes étirées côte à côte, reliées par des liaisons hydrogène.', at(grp([0, 1, 2].map(k => tube([...Array(12)].map((_, i) => [k * .3, 2 - i * .37, i % 2 ? .13 : -.13]), .07, 0xf0a92e))), -1.4, 0, 0)],
  ['Structure tertiaire', 'La forme 3D finale de la chaîne. Groupements hydrophobes à l’intérieur, hydrophiles en surface.', repli(.65, .05, 1.15, 0x6a4bb5, .12)],
  ['Structure quaternaire', 'Plusieurs chaînes assemblées. Ici l’hémoglobine : 2 α-globines et 2 β-globines.', grp(repli(2.6, .75, .85, 0xc2185b), repli(3.75, .75, .85, 0xf0a92e), repli(2.6, -.75, .85, 0x2f8f5b), repli(3.75, -.75, .85, 0x2196f3))],
  ['Groupe hème', 'Groupement prosthétique de l’hémoglobine, avec un atome de fer : il transporte l’O₂.', grp([[2.6, .75], [3.75, .75], [2.6, -.75], [3.75, -.75]].map(p => at(cyl(.17, .05, 0xb71c1c), ...p, .35, 1.2)))]] }, z: 10.5, fixe: 1 };

MODELES.chloroplaste = { nom: 'Chloroplaste', f: () => { const thy = [], P = [[-1.7, -.1, .1, 5], [-.75, .15, -.5, 6], [.1, -.15, .35, 7], [1.1, .15, -.45, 6], [1.85, -.1, .1, 4]]; P.forEach(([x, y, z, n]) => { for (let i = 0; i < n; i++) thy.push(at(cyl(.36, .11, 0x2e7d32), x, y - n * .075 + i * .16, z)) }); return [
  ['Membrane externe', 'Première membrane de l’enveloppe chloroplastique.', ell(3, 1.65, 1.65, 0x9ccc65, .5, coupe), 1],
  ['Espace intermembranaire', 'Il sépare les deux membranes de l’enveloppe.', ell(2.92, 1.57, 1.57, 0xe6f2b8, .22, coupe), 1],
  ['Membrane interne', 'Seconde membrane de l’enveloppe : elle délimite le stroma.', ell(2.83, 1.49, 1.49, 0x558b2f, .5, coupe), 1],
  ['Thylakoïdes et grana', 'Sacs aplatis riches en chlorophylle, empilés en grana. Siège de la phase claire.', grp(thy)],
  ['Lumen', 'Espace intérieur du thylakoïde, où les H⁺ s’accumulent. Montré ici en jaune, thylakoïde du dessus retiré.', at(cyl(.27, .05, 0xffe082), .1, .53, .35)],
  ['Lamelles intergranaires', 'Membranes qui relient les différents grana.', grp(P.slice(0, 4).map((a, i) => { const b = P[i + 1]; return tube([[a[0], a[1], a[2]], [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], [b[0], b[1], b[2]]], .045, 0x7cb342) }))],
  ['Grain d’amidon', 'Réserve de glucose fabriquée par la plante.', grp(at(ell(.27, .19, .19, 0xfff3e0), -1.2, -.75, .6), at(ell(.22, .16, .16, 0xfff3e0), 1.35, -.75, .55))],
  ['ADN chloroplastique', 'Le chloroplaste a son propre ADN.', at(me(new T.TorusKnotGeometry(.17, .03, 60, 8), 0x6a4bb5), .95, -.7, .8)],
  ['Ribosomes', 'Dans le stroma.', points(nuage(45, () => { const p = [alea() * 4.4 - 2.2, alea() * 2 - 1, .5 + alea() * .5]; return Math.hypot(p[0] / 2.6, p[1] / 1.3, p[2] / 1.4) < 1 && p }), .035, 0x3d5fc4)],
  ['Globules lipidiques', 'Gouttelettes de lipides dans le stroma.', points([[-2.1, .5, .4], [.6, .8, .4], [2.2, .45, .3]], .1, 0xffb300)]] } };

monter3D = (el, cles) => {
  el.className = 'v3d';
  el.innerHTML = `${cles.length > 1 ? `<div class="onglets">${cles.map(k => `<button data-k="${k}">${MODELES[k].nom}</button>`).join('')}</div>` : ''}<div class="scene"><canvas aria-label="Modèle 3D interactif"></canvas><div class="zoom"><button data-z="-1" aria-label="Zoomer">+</button><button data-z="1" aria-label="Dézoomer">−</button><button data-z="0" aria-label="Vue de départ">↺</button></div></div><p class="info" aria-live="polite"></p><div class="pieces"></div>`;
  const q = s => el.querySelector(s), cv = q('canvas'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { q('.scene').innerHTML = '<p class="w">La 3D n’est pas disponible sur cet appareil.</p>' }
  const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 60), l = new T.DirectionalLight(0xffffff, .85); l.position.set(3, 5, 8); S.add(new T.HemisphereLight(0xffffff, 0x9a88b0, .75), l);
  let G, P = [], M, sel = -1, tourne = !calme, visible = true, vivant = true;
  const montrer = i => { sel = i; P.forEach((p, k) => p[2].traverse(o => { if (o.material) { const b = o.userData.o ??= o.material.opacity; o.material.opacity = i < 0 || k === i ? b : b * .1; o.material.depthWrite = o.material.opacity > .6; o.material.emissive.setHex(k === i ? 0x331122 : 0) } }));
    q('.info').innerHTML = i < 0 ? '<b>' + M.nom + '.</b> Tourne le modèle avec le doigt ou la souris, puis touche une pièce.' : `<b>${P[i][0]}.</b> ${P[i][1]}`; el.querySelectorAll('.pieces button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)) };
  const depart = () => { G.rotation.set(M.rx || .15, 0, 0); cam.position.z = M.z || 9.5; cadrer() };
  const liberer = () => G && G.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose() });
  const charger = k => { liberer(); G && S.remove(G); graine = 7; M = MODELES[k]; P = M.f(); G = new T.Group(); P.forEach((p, i) => { p[2].userData.i = i; G.add(p[2]) }); S.add(G); tourne = !calme && !M.fixe; depart();
    q('.pieces').innerHTML = P.map((p, i) => `<button data-i="${i}">${p[0]}</button>`).join(''); el.querySelectorAll('.onglets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); montrer(-1) };
  function cadrer() { if (!R) return; const w = cv.parentNode.clientWidth, h = cv.parentNode.clientHeight; if (!w) return; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.35 ? Math.min(75, 2 * Math.atan(Math.tan(PI / 9) * 1.35 / cam.aspect) * 180 / PI) : 40; cam.updateProjectionMatrix() }
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) charger(b.dataset.k); else if (b.dataset.i) montrer(+b.dataset.i === sel ? -1 : +b.dataset.i); else if (b.dataset.z === '0') { depart(); montrer(-1) } else cam.position.z = Math.max(4, Math.min(18, cam.position.z + b.dataset.z * 1.2)) };
  let d = null; cv.onpointerdown = e => { d = { x: e.clientX, y: e.clientY, m: 0 }; tourne = false; try { cv.setPointerCapture(e.pointerId) } catch (x) { } };
  cv.onpointermove = e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.m += Math.abs(dx) + Math.abs(dy); G.rotation.y += dx * .01; G.rotation.x = Math.max(-1.4, Math.min(1.4, G.rotation.x + dy * .01)); d.x = e.clientX; d.y = e.clientY };
  cv.onpointercancel = () => d = null;
  cv.onpointerup = e => { if (d && d.m < 6) { const r = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
    const t = rc.intersectObjects(G.children, true).map(h => { let o = h.object; while (o.userData.i === undefined) o = o.parent; return o.userData.i }); const i = t.find(k => !P[k][3]) ?? t[0]; montrer(i === undefined || i === sel ? -1 : i) } d = null };
  charger(cles[0]);
  const ro = new ResizeObserver(cadrer), io = new IntersectionObserver(x => visible = x[0].isIntersecting); ro.observe(cv.parentNode); io.observe(el);
  (function boucle() { if (!vivant) return; requestAnimationFrame(boucle); if (!visible || !R) return; if (tourne) G.rotation.y = Math.sin(performance.now() / 2600) * .45; R.render(S, cam) })();
  return () => { vivant = false; ro.disconnect(); io.disconnect(); liberer(); if (R) { R.dispose(); R.forceContextLoss() } };
};
}
