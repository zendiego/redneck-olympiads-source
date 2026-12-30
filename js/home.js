/* The barnyard behind the menus, and the podium at the end. */
import { T, B, make, sign, TAU, many } from './geo.js';
import { stage, look, view, cam } from './core.js';
import { person, CAST, who, POSE, run } from './people.js';
import * as P from './props.js';

export function yard() {
  const s = stage({ sky: '#8fd0f5', fog: '#cfe8f5', shadow: 13 }); P.valley(s, { seed: 11, clear: (x, z, m = 0) => Math.abs(x) < 20 + m && z > -26 - m && z < 40 + m, farm: [-19, -30, .42], tower: [25, -58], trees: 110 });
  s.add(make(b => { b.disc(0, .015, 1, 9.5, '#d8b070', 30); b.disc(0, .02, 1, 7.5, '#e0bb7e', 30);
    for (const x of [-9, 9]) P.pole(b, x, -5, 6); P.bunting(b, [-9, 5.8, -5], [0, 6.6, -6], .5, 12); P.bunting(b, [0, 6.6, -6], [9, 5.8, -5], .5, 12); P.pole(b, 0, -6, 6.6); P.flag(b, -9, 3.4, -5, 2.6, -.2);
    b.at(10, 0, -9, q => P.trailer(q), -.45); b.at(-8.6, 0, -1.5, q => P.pickup(q, '#4f9fb8'), .75); b.at(7.8, 0, 1.8, q => P.mower(q), -.7); b.at(-5.5, 0, 6.5, P.bale, .5); b.at(6.6, 0, 6.8, P.bale, -.6); b.at(9, 0, 5, P.bale, .2); b.at(5.6, 0, -4, q => P.chair(q), -.2); b.at(6.5, 0, -4.2, q => P.cooler(q)); b.at(-12.8, 0, -5, P.outhouse, .5);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) P.fence(b, -18, 8 + i * 4, -18, 12 + i * 4); }));
  const c = [P.cow(), P.hog(), P.hound()]; c[0].root.position.set(12.5, 0, 1.6); c[0].root.rotation.y = -1; c[1].root.position.set(-6.2, 0, 3.6); c[1].root.rotation.y = .9; c[2].root.position.set(4.6, 0, 3.6); c[2].root.rotation.y = -.6; c.forEach(q => s.add(q.root)); s.pets = c;
  return s;
}
export class Home {
  constructor() { this.s = yard(); this.folk = []; this.t = 0; this.big = null; }
  cast(ids) { this.clear(); ids.forEach((id, i) => { const p = person(who(id)), n = ids.length, x = (i - (n - 1) / 2) * 1.12; p.root.position.set(x, 0, -Math.abs(x) * .12 + (i % 2 ? -.35 : 0)); p.root.rotation.y = -x * .07; p.k0 = i; this.s.add(p.root); this.folk.push(p); }); }
  clear() { for (const p of this.folk) this.s.remove(p.root); this.folk = []; if (this.big) { this.s.remove(this.big.root); this.big = null; } }
  one(id) { if (this.big && this.big.cfg.id === id) return; this.clear(); this.big = person(who(id)); this.big.t0 = this.t; this.s.add(this.big.root); }
  step(dt) {
    this.t += dt; const t = this.t, PO = [POSE.hips, POSE.fist, POSE.flex, POSE.cheer, POSE.crossed, POSE.point, POSE.shrug]; this.s.pets.forEach((p, i) => { p.head.rotation.x = Math.sin(t * (1 + i * .3) + i) * .16 + (i ? 0 : .1); p.head.rotation.y = Math.sin(t * .6 + i * 2) * .3; });
    this.folk.forEach((p, i) => { const q = PO[(i * 3 + Math.floor((t + i * 1.7) / 4.5)) % PO.length], o = { ...q, b: [Math.sin(t * 3 + i) * .012 - .012, ...(q.b ? q.b.slice(1) : [0, 0, 0])] }; p.pose(o).step(dt, 7); });
    if (this.big) { const p = this.big, u = t - p.t0; p.pose(u < 1.1 ? POSE.fist : PO[Math.floor(u / 3.4) % PO.length]).step(dt, 8); p.root.rotation.y = u < 1.6 ? .1 : .1 + (u - 1.6) * .7; }
    if (this.mode === 'title') { cam.clearViewOffset(); const w = Math.sin(t * .14); look(view.tall ? [w * 1.3, 1.7, 7.4] : [w * 1.6, 1.35, 7.2], [0, view.tall ? 1.75 : 1.68, 0], view.tall ? 46 : 38); }
    else if (this.big) { const W = view.w, H = view.h; if (view.tall) cam.setViewOffset(W, H, 0, H * .235, W, H); else cam.setViewOffset(W, H, -W * .295, H * .14, W, H); look([0, 1.15, 5.6], [0, 1.02, 0], view.tall ? 33 : 38); }
    this.s.follow(0, 0, 0);
  }
}
/* the end: three on hay, buckles held up */
export function podium(top, me) {
  const s = yard(), H = [1.3, .88, .46], X = [0, -1.5, 1.5]; s.add(make(b => { X.forEach((x, i) => { for (let k = 0; k * .43 < H[i] - .05; k++) b.at(x, k * .43, 0, q => { P.brick(q); q.at(0, 0, .5, P.brick); }, k % 2 ? 0 : 0); }); })); X.forEach((x, i) => { const g = sign(['1', '2', '3'][i], .42, .36, { bg: ['#ffd23f', '#e4eaf4', '#e09a5a'][i], col: '#2a1c00' }); g.position.set(x, H[i] - .24, .76); s.add(g); });
  s.add(make(b => { b.at(-6, 0, -9, q => P.stands(q, 9, 4)); b.at(5.5, 0, -10, q => P.stands(q, 9, 4)); })); const cr = P.crowd(s, [...P.seatsFor(-6, -9, 0, 9, 4), ...P.seatsFor(5.5, -10, 0, 9, 4)]);
  const f = top.slice(0, 3).map((id, i) => { const p = person(who(id)); p.root.position.set(X[i], H[i] - .02, .25); s.add(p.root); const m = make(b => b.at(0, -.05, .06, q => q.tube([[0, .11, .075], [.03, .1, .066]], ['#ffd23f', '#e4eaf4', '#e09a5a'][i], 12), 0, Math.PI / 2)); p.hold('R', m); return p; });
  const bt = P.bits(s, 160); let t = 0;
  return { scene: s, step(dt) { t += dt; cr.jump(t, .5); f.forEach((p, i) => p.pose(i ? (Math.sin(t * 2 + i) > 0 ? POSE.fist : POSE.hips) : (Math.floor(t / 2) % 2 ? POSE.cheer : POSE.fist)).step(dt, 8)); if (Math.random() < dt * 26) bt.add((Math.random() - .5) * 7, 5.4, (Math.random() - .5) * 3 + 1, { c: ['#e8463c', '#ffd23f', '#3f7fd0', '#ffffff', '#8fd14f'][(Math.random() * 5) | 0], up: 0, v: 1.2, s: .06, g: 1.3, l: 3 }); bt.step(dt); cam.clearViewOffset(); const a = Math.sin(t * .25) * .35; look([Math.sin(a) * 7.4, 2.1, Math.cos(a) * 7.4], [0, view.tall ? .7 : 1.15, 0], 40); s.follow(0, 0, 0); } };
}
