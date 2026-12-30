/* Solid shapes with flat faces: everything in the game is built from these.
   A Builder B collects coloured faces and turns them into one mesh. Metres, y up. */
import * as T from '../lib/three.module.min.js';
T.ColorManagement.enabled = false;            /* light is worked out in plain colour space: clean, flat, sunny tones */
export { T };
const C = new T.Color(), V = (x, y, z) => new T.Vector3(x, y, z);
export const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
/* the same dice every time, for scenery */
export function dice(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();

export const MAT = new T.MeshLambertMaterial({ vertexColors: true });
export const MAT2 = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
export const GLOW = new T.MeshBasicMaterial({ vertexColors: true, fog: false });

export class B {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new T.Matrix4(); this.st = []; }
  /* move, turn and scale everything drawn inside fn */
  at(x, y, z, fn, ry = 0, rx = 0, rz = 0, s = 1) {
    this.st.push(this.m.clone());
    const k = Array.isArray(s) ? V(...s) : V(s, s, s);
    this.m.multiply(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), k));
    fn(this); this.m = this.st.pop(); return this;
  }
  /* a flat face from corners; c: a point inside the shape, so the face looks outwards */
  face(P, col, c) {
    const Q = P.map(p => V(p[0], p[1], p[2]).applyMatrix4(this.m)), a = Q[0];
    let n = V(0, 0, 0);
    for (let i = 0; i < Q.length; i++) { const u = Q[i], v = Q[(i + 1) % Q.length]; n.x += (u.y - v.y) * (u.z + v.z); n.y += (u.z - v.z) * (u.x + v.x); n.z += (u.x - v.x) * (u.y + v.y); }
    if (n.lengthSq() < 1e-14) return this; n.normalize();
    let flip = false;
    if (c) { const m = Q.reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(1 / Q.length); if (m.sub(V(c[0], c[1], c[2]).applyMatrix4(this.m)).dot(n) < 0) { flip = true; n.negate(); } }
    C.set(col);
    for (let i = 1; i < Q.length - 1; i++) for (const q of flip ? [a, Q[i + 1], Q[i]] : [a, Q[i], Q[i + 1]]) { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(C.r, C.g, C.b); }
    return this;
  }
  /* a box standing on y; tx, tz: how much narrower the top is */
  box(x, y, z, w, h, d, col, o = {}) {
    const a = w / 2, e = d / 2, tx = o.tx || 0, tz = o.tz || 0, c = [x, y + h / 2, z], f = (X, Y, Z) => [x + X * (Y ? a - tx : a), y + (Y ? h : 0), z + Z * (Y ? e - tz : e)];
    const top = o.top || col;
    this.face([f(-1, 0, 1), f(1, 0, 1), f(1, 1, 1), f(-1, 1, 1)], o.front || col, c); this.face([f(-1, 0, -1), f(1, 0, -1), f(1, 1, -1), f(-1, 1, -1)], o.back || col, c);
    this.face([f(-1, 0, -1), f(-1, 0, 1), f(-1, 1, 1), f(-1, 1, -1)], col, c); this.face([f(1, 0, -1), f(1, 0, 1), f(1, 1, 1), f(1, 1, -1)], col, c);
    this.face([f(-1, 1, -1), f(1, 1, -1), f(1, 1, 1), f(-1, 1, 1)], top, c); this.face([f(-1, 0, -1), f(1, 0, -1), f(1, 0, 1), f(-1, 0, 1)], col, c); return this;
  }
  /* a round shape through rings [y, rx, rz, x, z]; col: one colour, one per stretch, or a function (stretch, side, sides) */
  tube(R, col, n = 10, o = {}) {
    const at = typeof col === 'function' ? col : i => Array.isArray(col) ? col[Math.min(i, col.length - 1)] : col, pt = (r, k) => { const a = (k + .5) / n * TAU; return [(r[3] || 0) + Math.sin(a) * r[1], r[0], (r[4] || 0) + Math.cos(a) * r[2]]; };
    for (let i = 0; i < R.length - 1; i++) { const A = R[i], D = R[i + 1], c = [((A[3] || 0) + (D[3] || 0)) / 2, (A[0] + D[0]) / 2, ((A[4] || 0) + (D[4] || 0)) / 2]; for (let k = 0; k < n; k++) { const q = [pt(A, k), pt(A, k + 1), pt(D, k + 1), pt(D, k)]; this.face(q, at(i, k, n), c); if (o.open) this.face(q.slice().reverse(), mix(at(i, k, n), '#000000', .25)); } }
    if (!o.open) for (const [r, q, i] of [[R[0], R[1], 0], [R[R.length - 1], R[R.length - 2], R.length - 2]]) if (r[1] > .004) { const P = []; for (let k = 0; k < n; k++) P.push(pt(r, k)); this.face(P, at(i, -1, n), [q[3] || 0, q[0] === r[0] ? q[0] - .01 : q[0], q[4] || 0]); }
    return this;
  }
  /* from point a to point b, with round ends */
  cap(a, b, ra, rb, col, n = 10, o = {}) {
    const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length() || .001, q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)), r = rb == null ? ra : rb;
    this.st.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(V(a[0], a[1], a[2]), q, V(1, 1, 1)));
    this.tube(o.flat ? [[0, ra, ra], [l, r, r]] : [[-ra * .85, ra * .5, ra * .5], [-ra * .3, ra * .93, ra * .93], [0, ra, ra], [l, r, r], [l + r * .3, r * .93, r * .93], [l + r * .85, r * .5, r * .5]], col, n); this.m = this.st.pop(); return this;
  }
  ball(x, y, z, rx, ry, rz, col, n = 10) {
    ry = ry == null ? rx : ry; rz = rz == null ? rx : rz; const m = Math.max(4, Math.round(n * .6)), R = [];
    for (let i = 0; i <= m; i++) { const a = -Math.PI / 2 + Math.PI * i / m, k = Math.max(.001, Math.cos(a)); R.push([y + Math.sin(a) * ry, k * rx, k * rz, x, z]); }
    return this.tube(R, col, n);
  }
  /* a flat outline [[x, y]..] made thick along z */
  slab(P, z0, z1, col, side) {
    const c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length, (z0 + z1) / 2];
    this.face(P.map(p => [p[0], p[1], z1]), col, c); this.face(P.map(p => [p[0], p[1], z0]), col, c);
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; this.face([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], side || col, c); }); return this;
  }
  /* a disc or ring lying flat, or a wheel (cylinder along x) */
  disc(x, y, z, r, col, n = 20, r0 = 0) { for (let k = 0; k < n; k++) { const a = k / n * TAU, b = (k + 1) / n * TAU, p = (q, t) => [x + Math.sin(t) * q, y, z + Math.cos(t) * q]; this.face(r0 ? [p(r0, a), p(r, a), p(r, b), p(r0, b)] : [[x, y, z], p(r, a), p(r, b)], col, [x, y - 1, z]); } return this; }
  wheel(x, y, z, r, w, col = '#22242c', hub = '#d9dce4', n = 14) { return this.at(x, y, z, b => { b.tube([[-w / 2, r * .9, r * .9], [-w / 2 + w * .15, r, r], [w / 2 - w * .15, r, r], [w / 2, r * .9, r * .9]], col, n); b.tube([[-w / 2 - .012, r * .52, r * .52], [w / 2 + .012, r * .52, r * .52]], hub, n); b.tube([[-w / 2 - .02, r * .16, r * .16], [w / 2 + .02, r * .16, r * .16]], '#6a6f7d', 8); }, 0, 0, Math.PI / 2); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; }
  mesh(o = {}) { const m = new T.Mesh(this.geo(), o.mat || MAT); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; return m; }
}
/* one mesh from a drawing function */
export const make = (fn, o) => { const b = new B(); fn(b); return b.mesh(o); };
/* many copies of one shape: list of [x, y, z, turn, scale] */
export function many(geo, list, o = {}) {
  const m = new T.InstancedMesh(geo, o.mat || MAT, list.length), q = new T.Quaternion(), M = new T.Matrix4();
  list.forEach((p, i) => { const s = p[4] == null ? 1 : p[4]; q.setFromAxisAngle(V(0, 1, 0), p[3] || 0); M.compose(V(p[0], p[1], p[2]), q, V(s, s, s)); m.setMatrixAt(i, M); });
  m.castShadow = o.cast !== false; m.receiveShadow = !!o.recv; m.frustumCulled = false; return m;
}
/* everything under a group melted into one shape (for crowds) */
export function melt(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), P = [], N = [], K = [];
  root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.color) return; const g = o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); K.push(...g.attributes.color.array); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g;
}
/* lettering on a board */
export function sign(text, w, h, o = {}) {
  const c = document.createElement('canvas'), k = 512 / Math.max(w, h); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d');
  g.fillStyle = o.bg || '#f4ead2'; g.fillRect(0, 0, c.width, c.height); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = c.height * .06; g.strokeRect(g.lineWidth * .9, g.lineWidth * .9, c.width - g.lineWidth * 1.8, c.height - g.lineWidth * 1.8); }
  const L = text.split('\n'); let s = c.height / L.length * .74; g.textAlign = 'center'; g.textBaseline = 'middle'; const f = () => g.font = '700 ' + s + "px Fredoka, 'Trebuchet MS', sans-serif"; f(); const mw = Math.max(...L.map(t => g.measureText(t).width)), room = c.width * .86; if (mw > room) { s *= room / mw; f(); }
  g.fillStyle = o.col || '#b3262e'; L.forEach((t, i) => g.fillText(t, c.width / 2, c.height * (i + .54) / L.length + (o.dy || 0)));
  const x = new T.CanvasTexture(c); x.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: x, side: o.both ? T.DoubleSide : T.FrontSide })); m.receiveShadow = true; return m;
}
