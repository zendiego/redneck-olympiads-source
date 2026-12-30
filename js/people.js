/* The cast, and how a person is built and moved. Normal proportions, few clear parts.
   A person faces +z. Their left is +x. Poses are joint angles; forward is positive. */
import { T, B, MAT, MAT2, TAU, clamp, lerp, mix, melt, make } from './geo.js';

const PI = Math.PI;
const plaid = (a, b) => (i, k) => (i % 2 ? (k % 2 ? a : mix(a, b, .55)) : (k % 2 ? mix(a, b, .55) : b));
const G = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const put = (g, fn) => { const b = new B(); fn(b); if (b.p.length) g.add(b.mesh()); };

/* ---- heads: hair, hats and beards ---- */
function head(b, c) {
  const sk = c.skin, dark = mix(sk, '#7a2f1c', .28), H = c.hairCol || '#5a3a22';
  b.cap([0, -.12, -.012], [0, .02, -.01], .055, .05, mix(sk, '#5a2a18', .12), 10);
  /* the head: chin to crown */
  b.tube([[-.012, .045, .052, 0, .022], [.02, .074, .084, 0, .012], [.075, .09, .102], [.135, .095, .108], [.185, .086, .098], [.222, .05, .06], [.234, .008, .01]], sk, 12);
  b.ball(0, .098, .112, .017, .026, .024, mix(sk, '#d0603a', .2), 8);
  for (const s of [-1, 1]) {
    b.ball(s * .096, .105, -.005, .014, .03, .02, mix(sk, '#d0603a', .14), 6);
    b.ball(s * .037, .128, .09, .021, .024, .014, '#ffffff', 8); b.ball(s * .035, .127, .102, .0095, .0125, .006, '#1b1b26', 6);
    const br = c.brow || H; b.at(s * .038, .163, .098, q => q.box(0, 0, 0, .046, .011, .012, br), 0, 0, s * (c.stern ? .28 : -.12));
  }
  if (c.lips) b.at(0, .044, .096, q => q.ball(0, 0, 0, .024, .011, .012, c.lips, 8)); else if (c.beard !== 'full') { b.at(0, .042, .094, q => { q.box(0, -.008, 0, .05, .016, .008, '#7a2b26'); q.box(0, .001, .003, .042, .007, .007, '#ffffff'); }); }
  if (c.cheeks) for (const s of [-1, 1]) b.ball(s * .056, .078, .079, .015, .012, .01, '#f59a8a', 6);
  if (c.freckles) for (const s of [-1, 1]) for (const [x, y] of [[.05, .09], [.063, .1], [.057, .077]]) b.ball(s * x, y, .088, .005, .005, .005, '#c06a3a', 4);
  /* hair */
  const cap0 = (lo, r = 1) => b.tube([[lo, .099 * r, .098 * r, 0, -.018], [lo + .03, .103 * r, .108 * r, 0, -.012], [.19, .096 * r, .108 * r, 0, -.006], [.232, .06 * r, .07 * r, 0, -.004], [.25, .01, .01, 0, -.004]], H, 12);
  const back = (lo, w, d) => b.tube([[lo, w * .82, d * .7, 0, -.066], [lo + .06, w, d, 0, -.062], [.1, w, d, 0, -.052], [.19, w * .8, d * .8, 0, -.03]], H, 10);
  switch (c.hair) {
    case 'short': cap0(.15); back(.03, .094, .056); break;
    case 'crop': cap0(.155, .985); back(.05, .092, .05); break;
    case 'mullet': cap0(.15, 1.03); back(.0, .1, .06); b.tube([[-.17, .035, .02, 0, -.12], [-.1, .085, .036, 0, -.11], [.02, .1, .055, 0, -.075], [.1, .096, .06, 0, -.05]], H, 10); break;
    case 'bouffant': b.tube([[.03, .1, .05, 0, -.07], [.09, .135, .1, 0, -.045], [.17, .155, .13, 0, -.03], [.26, .15, .13, 0, -.025], [.34, .11, .1, 0, -.02], [.375, .02, .02, 0, -.02]], (i, k) => k % 3 ? H : mix(H, '#ffffff', .22), 14);
      for (const s of [-1, 1]) b.tube([[-.1, .02, .02, s * .115, -.03], [-.05, .038, .036, s * .125, -.03], [.03, .042, .044, s * .12, -.035], [.12, .04, .05, s * .11, -.04]], H, 8); back(-.09, .12, .06); break;
    case 'curlers': cap0(.15, 1.02); back(.03, .095, .055); for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) b.cap([i * .062 - .024, .238 - r * .058 + (i ? -.03 : 0), .035 - r * .062], [i * .062 + .024, .238 - r * .058 + (i ? -.03 : 0), .035 - r * .062], .027, .027, r % 2 ? '#f59ac0' : '#7fd6d0', 8); break;
    case 'long': cap0(.15, 1.03); back(-.16, .095, .05); for (const s of [-1, 1]) b.tube([[-.1, .014, .022, s * .092, -.01], [.02, .024, .036, s * .099, -.015], [.15, .022, .05, s * .09, -.01]], H, 8); break;
    case 'braids': cap0(.15, 1.02); back(.02, .095, .055); for (const s of [-1, 1]) { b.cap([s * .095, .06, -.03], [s * .125, -.05, .02], .026, .024, H, 8); b.cap([s * .125, -.05, .02], [s * .13, -.15, .05], .024, .016, H, 8); b.ball(s * .13, -.16, .052, .02, .014, .02, '#e8463c', 6); } break;
    case 'pony': cap0(.15, 1.02); back(.05, .094, .055); b.cap([0, .17, -.12], [0, .05, -.19], .036, .03, H, 8); b.cap([0, .05, -.19], [0, -.1, -.17], .03, .012, H, 8); break;
    case 'slick': cap0(.165, 1); back(.03, .094, .054); b.tube([[.2, .07, .06, 0, .05], [.235, .075, .075, 0, .03], [.26, .04, .05, 0, .01]], H, 10); break;
    case 'fade': cap0(.17, .99); back(.09, .09, .05); break;
    case 'shaggy': cap0(.13, 1.08); back(-.06, .11, .07); break;
    case 'bob': b.tube([[.0, .09, .06, 0, -.045], [.05, .125, .1, 0, -.03], [.14, .12, .108, 0, -.025], [.21, .1, .1, 0, -.012], [.25, .03, .03, 0, -.01]], H, 12); break;
  }
  const beard = c.beardCol || H;
  if (c.beard === 'full') { b.tube([[-.13, .02, .016, 0, .07], [-.06, .062, .042, 0, .066], [.0, .084, .066, 0, .046], [.05, .092, .074, 0, .032], [.09, .094, .05, 0, .02]], beard, 10); b.at(0, .056, .102, q => { q.box(0, 0, 0, .078, .02, .022, beard); q.box(0, -.022, .004, .034, .014, .016, '#7a2b26'); }); }
  if (c.beard === 'wild') { b.tube([[-.27, .012, .012, 0, .09], [-.18, .06, .034, 0, .09], [-.06, .09, .058, 0, .066], [.02, .1, .07, 0, .04], [.08, .1, .05, 0, .02]], (i, k) => k % 2 ? beard : mix(beard, '#ffffff', .25), 10); b.box(0, .05, .104, .09, .022, .024, beard); }
  if (c.beard === 'stache') { for (const s of [-1, 1]) b.cap([s * .008, .063, .112], [s * .052, .045, .096], .013, .008, beard, 6); }
  if (c.beard === 'handle') { for (const s of [-1, 1]) { b.cap([s * .008, .064, .112], [s * .046, .055, .1], .013, .01, beard, 6); b.cap([s * .046, .055, .1], [s * .05, -.0, .085], .011, .008, beard, 6); } }
  if (c.beard === 'goat') b.tube([[-.045, .012, .01, 0, .078], [.0, .032, .026, 0, .078], [.03, .034, .016, 0, .084]], beard, 8);
  glasses(b, c); hat(b, c);
}
/* what can be knocked off a head: also used on their own */
export function glasses(b, c) {
  if (c.shades) { b.box(0, .134, .1, .16, .008, .012, c.shades); for (const s of [-1, 1]) { b.box(s * .038, .108, .104, .058, .036, .012, c.shades); b.box(s * .088, .13, .05, .008, .012, .1, c.shades); } }
  if (c.specs) for (const s of [-1, 1]) { b.at(s * .04, .127, .11, q => { q.slab([[-.032, -.02], [.032, -.02], [.034 + (s > 0 ? .014 : 0), .024 + (s > 0 ? .012 : 0)], [-.034 - (s < 0 ? .014 : 0), .024 + (s < 0 ? .012 : 0)]], 0, .008, c.specs); q.slab([[-.023, -.013], [.023, -.013], [.024, .015], [-.024, .015]], .008, .011, '#e9f6ff'); q.ball(0, -.002, .012, .008, .01, .003, '#1b1b26', 6); }); b.box(s * .09, .13, .055, .006, .01, .11, c.specs); }
}
export function hat(b, c) {
  const hc = c.hatCol || '#c8352f', hb = c.hatCol2 || '#ffffff';
  if (c.hat === 'cap') { b.tube([[.15, .104, .112, 0, -.006], [.2, .102, .112, 0, -.006], [.246, .075, .085, 0, -.008], [.264, .012, .012, 0, -.008]], (i, k, n) => k >= 0 && (k <= 1 || k >= n - 3) && c.mesh ? hb : c.mesh ? mix(hc, '#ffffff', .1) : hc, 12); b.at(0, .16, .1, q => q.slab([[-.08, 0], [.08, 0], [.074, .07], [.035, .105], [-.035, .105], [-.074, .07]], -.008, .006, c.bill || hc), 0, PI / 2 + .16); b.box(0, .185, .098, .05, .036, .016, c.patch || '#ffd23f'); }
  if (c.hat === 'straw') { b.tube([[.155, .2, .215, 0, 0], [.168, .2, .215, 0, 0], [.176, .112, .12, 0, 0]], [mix(hc, '#7a5a1a', .15), hc], 14); b.tube([[.17, .11, .118], [.2, .108, .116], [.202, .106, .114], [.25, .095, .102], [.275, .05, .06]], [hb, hb, hc, hc], 14); }
  if (c.hat === 'cowboy') { b.tube([[.17, .1, .11], [.2, .106, .112], [.202, .103, .108], [.27, .09, .098], [.3, .06, .085], [.29, .015, .05]], [hb, hb, hc, hc, mix(hc, '#000000', .15)], 14); for (let k = 0; k < 16; k++) { const f = a => { const s = Math.sin(a), q = Math.cos(a); return [[s * .1, .172, q * .108], [s * .2, .17 + Math.abs(s) ** 3 * .075 - q * q * .018, q * .2]]; }, a = f(k / 16 * TAU), d = f((k + 1) / 16 * TAU); b.face([a[0], a[1], d[1], d[0]], hc, [0, -9, 0]); b.face([a[0], a[1], d[1], d[0]], mix(hc, '#000000', .25), [0, 9, 0]); } }
  if (c.hat === 'coon') { b.tube([[.13, .112, .12, 0, -.006], [.2, .118, .126, 0, -.006], [.25, .09, .1, 0, -.006], [.27, .02, .02]], (i, k) => k % 3 ? '#7d6a55' : '#5d4c3b', 12); for (let i = 0; i < 6; i++) b.cap([0, .15 - i * .055, -.12 - Math.min(i, 2) * .012], [0, .1 - i * .055, -.13 - Math.min(i, 2) * .012], .034 - i * .003, .032 - i * .003, i % 2 ? '#2f2823' : '#8d7a64', 8); }
  if (c.hat === 'bandana') { b.tube([[.145, .105, .113, 0, -.006], [.2, .105, .113, 0, -.006], [.245, .06, .07, 0, -.006], [.256, .01, .01]], (i, k) => k % 2 ? hc : mix(hc, '#ffffff', .12), 12); b.at(0, .16, -.115, q => { for (const s of [-1, 1]) q.at(s * .02, 0, 0, z => z.slab([[-.014, 0], [.014, 0], [.028, -.08], [-.01, -.09]], -.006, .006, hc), 0, .3, s * .4); }); }
  if (c.hat === 'tiara') { for (let i = -3; i <= 3; i++) { const a = i * .3, h = .075 - Math.abs(i) * .014; b.at(Math.sin(a) * .108, .275, Math.cos(a) * .1 - .02, q => q.slab([[-.018, 0], [.018, 0], [0, h]], -.004, .004, i % 2 ? '#ffe37a' : '#fff6cf'), a); } }
  if (c.hat === 'fishing') { b.tube([[.13, .16, .17], [.18, .11, .118], [.24, .1, .106], [.255, .02, .02]], [hc, mix(hc, '#000000', .1), hc], 12); }
  if (c.hat === 'headband') b.tube([[.158, .106, .114, 0, -.006], [.188, .106, .114, 0, -.006]], hc, 12);
  if (c.hat === 'chef') { b.tube([[.16, .105, .112], [.24, .108, .115], [.25, .13, .135], [.31, .14, .145], [.34, .09, .09]], '#ffffff', 12); }
}

/* ---- a person with joints ---- */
export function person(c) {
  const R = new T.Group(), k = c.h || 1, g = c.girth || 0, sw = (c.sw || 1), lw = 1 + g * .55, aw = 1 + g * .5 + (c.arms || 0);
  const body = G(R, 0, 0, 0); body.scale.setScalar(k);
  const hips = G(body, 0, .92, 0), tor = G(hips, 0, .02, 0), sk = c.skin, pants = c.pants || '#3b5b9a', shirt = c.shirt || '#c8352f', shoe = c.shoes || '#5a3a22', bib = c.overalls;
  const wx = .15 + g * .13, bz = .105 + g * .17, sx = .185 * sw + g * .04, bx = c.fem ? .8 : 1;
  /* pelvis */
  put(hips, b => b.tube([[-.1, wx * .8, .1 + g * .08], [-.03, wx * 1.02, .118 + g * .1], [.06, wx * bx + .012, bz + .008, 0, g * .06]], bib || pants, 12));
  if (c.skirt) put(hips, b => { const l = c.skirt, f = c.skirtCol || pants; b.tube([[-l, .24 + l * .1 + g * .1, .22 + l * .1 + g * .1], [-l * .5, .2 + g * .12, .18 + g * .12], [.06, wx * bx + .02, bz + .016, 0, g * .06]], typeof f === 'function' ? f : (i, q) => q % 2 ? f : mix(f, '#000000', .06), 14, { open: 1 }); });
  /* chest and belly */
  const R0 = [[.0, wx * bx, bz, 0, g * .06], [.07, (wx + g * .04) * bx, bz * (1 + g * .3), 0, g * .1], [.15, .152 * bx + g * .16, .108 + g * .19 + (c.fem ? .004 : 0), 0, g * .1], [.24, .155 * bx + g * .13, .114 + g * .13 + (c.fem ? .01 : 0), 0, g * .07], [.33, sx * .96, .122 + g * .05 + (c.fem ? .022 : 0), 0, (c.fem ? .022 : .004) + g * .02], [.44, sx * 1.0, .1, 0, 0], [.5, sx * .72, .078, 0, -.005], [.545, .07, .06, 0, -.01]];
  put(tor, b => {
    b.tube(R0, shirt, 12);
    if (bib) { b.tube(R0.slice(0, 4).map(r => [r[0], r[1] + .008, r[2] + .008, r[3], r[4]]), bib, 12); const z = .13 + g * .09 + (c.fem ? .02 : 0); b.at(0, .2, z + g * .13, q => { q.slab([[-.1, 0], [.1, 0], [.085, .16], [-.085, .16]], -.03, .008, bib); q.box(0, .06, .008, .08, .055, .01, mix(bib, '#ffffff', .15)); }, 0, -.05 - g * .6);
      for (const s of [-1, 1]) { b.cap([s * .078, .35, z - .012 - g * .045], [s * .1, .5, .035], .016, .016, bib, 6); b.cap([s * .1, .5, .035], [s * .1, .5, -.05], .016, .016, bib, 6); b.cap([s * .1, .5, -.05], [s * .05, .2, -.125 - g * .06], .016, .016, bib, 6); b.ball(s * .078, .345, z + .006 - g * .045, .012, .012, .008, '#ffd23f', 6); } }
    if (c.vest) { const v = c.vest; b.tube(R0.slice(0, 7).map(r => [r[0] + .004, r[1] + .012, r[2] + .012, r[3], r[4]]), (i, q, n) => (q === n - 1 || q === 0 || q === n - 2) && i < 5 ? shirt : v, 12); }
    if (c.apron) { const fr = (i, q, n) => q === 0 || q === 1 || q >= n - 3 ? (i > 3 && (q === 1 || q === n - 3) ? shirt : c.apron) : q === -1 ? c.apron : i ? shirt : c.apron; b.tube(R0.slice(0, 6).map(r => [r[0], r[1] + .012, r[2] + .012, r[3], r[4]]), fr, 12); b.at(0, -.34, .125 + g * .17, q => { q.slab([[-.19 - g * .06, 0], [.19 + g * .06, 0], [.17 + g * .1, .37], [-.17 - g * .1, .37]], -.004, .008, c.apron); q.box(0, .2, .008, .15, .1, .008, mix(c.apron, '#000000', .2)); }, 0, .02); }
    if (c.extra) c.extra(b, g);
  });
  const hd = G(tor, 0, .6, 0); put(hd, b => head(b, c)); if (c.headS) hd.scale.setScalar(c.headS);
  const arm = s => {
    const a = G(tor, s * (sx + .012), .455, 0), sl = c.sleeve == null ? 1 : c.sleeve, col = c.sleeveCol || (typeof shirt === 'string' ? shirt : c.shirtFlat), pt = typeof shirt === 'function' && !c.sleeveCol;
    put(a, b => { b.cap([0, 0, 0], [0, -.27, 0], .05 * aw, .042 * aw, sk, 9); if (sl) { const l = sl > 1 ? .27 : .15; b.tube([[-l, .05 * aw + .006, .05 * aw + .006], [-l * .5, .056 * aw + .004, .056 * aw + .004], [.02, .058 * aw, .058 * aw], [.055, .03 * aw, .03 * aw]], pt ? shirt : col, 9); } else b.ball(0, 0, 0, .053 * aw, .053 * aw, .053 * aw, c.vest || sk, 9); });
    const e = G(a, 0, -.27, 0); put(e, b => { b.cap([0, 0, 0], [0, -.235, 0], .042 * aw, .032 * aw, sk, 9); if (sl > 1) b.tube([[-.22, .042 * aw, .042 * aw], [-.1, .048 * aw, .048 * aw], [.03, .05 * aw, .05 * aw]], pt ? shirt : col, 9); if (c.cuff) b.tube([[-.235, .046, .046], [-.19, .05, .05]], c.cuff, 9); });
    const w = G(e, 0, -.27, 0); put(w, b => { const q = c.glove || sk; b.tube([[-.075, .02, .03], [-.04, .03, .042], [0, .028, .034], [.03, .024, .026]], q, 8); b.cap([0, -.01, .03], [-s * .012, -.045, .055], .013, .011, q, 6); }); return { a, e, w };
  };
  const leg = s => {
    const a = G(hips, s * (.082 + g * .045), -.04, 0), f = bib || pants, bare = c.bare, shin = c.shorts || c.skirt;
    put(a, b => { b.cap([0, 0, 0], [0, -.41, 0], .083 * lw, .06 * lw, shin ? sk : f, 10); if (c.shorts) b.tube([[-c.shorts, .09 * lw, .09 * lw], [-.05, .096 * lw, .096 * lw], [.02, .09 * lw, .09 * lw]], f, 10); });
    const e = G(a, 0, -.41, 0); put(e, b => { b.cap([0, 0, 0], [0, -.37, 0], .058 * lw, .042 * lw, shin ? sk : f, 10); if (!shin && !c.boots) b.tube([[-.4, .062 * lw, .066 * lw], [-.3, .055 * lw, .058 * lw]], f, 10); if (c.boots) { b.tube([[-.4, .054, .058], [-.24, .064 * lw, .068 * lw], [-.13, .07 * lw, .074 * lw]], c.boots === 1 ? shoe : c.boots, 10); } if (c.sock) b.tube([[-.39, .046, .046], [-.26, .054 * lw, .054 * lw]], c.sock, 10); });
    const w = G(e, 0, -.41, 0); put(w, b => { const q = shoe; b.tube([[-.075, .044, .12, 0, .045], [-.04, .046, .12, 0, .045], [0, .042, .07, 0, .012], [.03, .038, .045]], [mix(q, '#000000', .45), q, q], 10); }); return { a, e, w };
  };
  const P = { root: R, body, hips, tor, head: hd, L: arm(1), R: arm(-1), l: leg(1), r: leg(-1), cfg: c, k, now: {}, tgt: {} };
  return rig(P);
}
function rig(P) {
  /* put something in a hand */
  P.hold = (side, mesh) => { P[side].w.add(mesh); return mesh; };
  P.pose = p => { P.tgt = p; return P; };
  P.step = (dt, sp = 12) => { const t = 1 - Math.exp(-dt * sp); for (const j in REST) { const a = P.now[j] || (P.now[j] = REST[j].slice()), b = P.tgt[j] || REST[j]; for (let i = 0; i < a.length; i++) a[i] += ((b[i] == null ? REST[j][i] : b[i]) - a[i]) * t; } show(P); return P; };
  P.snap = p => { if (p) P.tgt = p; return P.step(1, 99); };
  P.snap(POSE.stand); return P;
}
/* a light version of person() for a whole floor full of dancers: the same joints and poses, but one skin instead of twenty shapes; the shapes are made once for each look (c must be the same object) */
const DOLLS = new Map(), JO = p => [p.hips, p.tor, p.head, ...['L', 'R', 'l', 'r'].flatMap(k => [p[k].a, p[k].e, p[k].w])];
export function doll(c, o = {}) {
  let d = DOLLS.get(c); if (!d) {
    const p = person(c), Q = [], N = [], K = [], I = [], W = [], j = JO(p), m4 = new T.Matrix4(); p.root.updateMatrixWorld(true);
    j.forEach((g, i) => g.children.forEach(m => { if (!m.isMesh) return; const e = m.geometry.clone().applyMatrix4(m4.multiplyMatrices(g.matrixWorld, m.matrix)), a = e.index ? e.toNonIndexed().attributes : e.attributes; for (const v of a.position.array) Q.push(v); for (const v of a.normal.array) N.push(v); for (const v of a.color.array) K.push(v); for (let n = 0; n < a.position.count; n++) { I.push(i, 0, 0, 0); W.push(1, 0, 0, 0); } }));
    const geo = new T.BufferGeometry(), at = (n, v, s) => geo.setAttribute(n, new T.Float32BufferAttribute(v, s)); at('position', Q, 3); at('normal', N, 3); at('color', K, 3); geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4)); at('skinWeight', W, 4);
    DOLLS.set(c, d = { p, geo, inv: j.map(g => g.matrixWorld.clone().invert()) });
  }
  const M = new Map(), bare = g => { const n = new T.Group(); n.position.copy(g.position); n.scale.copy(g.scale); M.set(g, n); g.children.forEach(h => { if (!h.isMesh) n.add(bare(h)); }); return n; }, q = d.p, root = bare(q.root), of = k => ({ a: M.get(q[k].a), e: M.get(q[k].e), w: M.get(q[k].w) });
  const P = { root, body: M.get(q.body), hips: M.get(q.hips), tor: M.get(q.tor), head: M.get(q.head), L: of('L'), R: of('R'), l: of('l'), r: of('r'), cfg: c, k: q.k, now: {}, tgt: {} };
  const m = new T.SkinnedMesh(d.geo, MAT2); m.castShadow = o.cast !== false; m.frustumCulled = false; root.add(m); m.bind(new T.Skeleton(JO(P), d.inv), new T.Matrix4()); return rig(P);
}
/* joints: b [height, lean, twist, side], n head [nod, turn, tilt], L R arms [forward, out, elbow, turn], l r legs [forward, out, knee, foot] */
const REST = { b: [0, 0, 0, 0], n: [0, 0, 0], L: [0, .12, .15, 0], R: [0, .12, .15, 0], l: [0, .03, 0, 0], r: [0, .03, 0, 0], h: [0, 0, 0] };
function show(P) {
  const { b, n, L, R, l, r, h } = P.now; P.hips.position.y = .92 + b[0]; P.hips.rotation.set(h[0], h[1], h[2]); P.tor.rotation.set(b[1], b[2], b[3]); P.head.rotation.set(n[0], n[1], n[2], 'YXZ');
  for (const [q, v, s] of [[P.L, L, 1], [P.R, R, -1]]) { q.a.rotation.set(-v[0], s * (v[3] || 0), s * v[1], 'XZY'); q.e.rotation.x = -v[2]; }
  for (const [q, v, s] of [[P.l, l, 1], [P.r, r, -1]]) { q.a.rotation.set(-v[0], 0, s * v[1]); q.e.rotation.x = v[2]; q.w.rotation.x = -(v[3] || 0); }
}
export const POSE = {
  stand: {}, hips: { L: [-.25, .75, 1.75, -1.4], R: [-.25, .75, 1.75, -1.4] },
  cheer: { L: [2.9, .35, .2], R: [2.9, .35, .2], n: [-.2, 0, 0] }, fist: { R: [2.9, .2, .3], L: [-.25, .75, 1.75, -1.4], n: [-.15, 0, 0] },
  sad: { b: [-.02, .28, 0, 0], n: [.5, 0, 0], L: [.25, .05, .1], R: [.25, .05, .1] },
  flex: { L: [.1, 1.5, 1.9, 1.5], R: [.1, 1.5, 1.9, 1.5] }, point: { R: [1.5, .1, .05], L: [-.25, .75, 1.75, -1.4] },
  shrug: { L: [.3, .35, 1.6, .9], R: [.3, .35, 1.6, .9], n: [0, 0, .25] },
  crossed: { L: [.55, .12, 1.65, -1.15], R: [.42, .12, 1.7, -1.2] },
  sit: { b: [-.42, .08, 0, 0], l: [1.45, .14, 1.35, 0], r: [1.45, .14, 1.35, 0], L: [.55, .15, .7], R: [.55, .15, .7] },
  drive: { b: [-.42, .06, 0, 0], l: [1.4, .2, 1.05, 0], r: [1.4, .2, 1.05, 0], L: [1.05, .05, .5], R: [1.05, .05, .5] },
  crouch: { b: [-.3, .75, 0, 0], n: [-.6, 0, 0], l: [1.5, .1, 1.9, .3], r: [.7, .1, 1.7, -.3], L: [.9, .05, .1], R: [.9, .05, .1] },
  hang: { L: [3.0, .02, .1], R: [3.0, .02, .1], l: [.5, .05, .7], r: [.7, .05, 1.1], b: [0, .1, 0, 0] },
  tuck: { b: [0, 1.1, 0, 0], n: [.4, 0, 0], l: [2.2, .05, 2.3, 0], r: [2.2, .05, 2.3, 0], L: [1.2, .1, 1.2], R: [1.2, .1, 1.2] },
  flop: { L: [1.6, 1.5, .1], R: [1.6, 1.5, .1], l: [-.15, .35, .15, -.6], r: [-.15, .35, .15, -.6], n: [-.55, 0, 0], b: [0, -.12, 0, 0] },
};
/* running, walking: ph in turns, a how hard (0 to 1) */
export function run(ph, a = 1) {
  const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), f = (s, c) => [.15 + s * (.35 + .6 * a), .02, .25 + .1 * a + Math.max(0, c) * (.5 + 1.1 * a), 0];
  return { b: [-.03 * a + Math.abs(c) * .05 * a, .1 + .16 * a, s * .16 * a, 0], n: [-.1, 0, 0], l: f(s, c), r: f(-s, -c), L: [-s * (.45 + .65 * a), .1, .35 + 1.15 * a], R: [s * (.45 + .65 * a), .1, .35 + 1.15 * a] };
}

/* ---- the cast ---- */
/* zip speed, heft strength, aim touch, grit forgiveness: 1 to 5 */
export const CAST = [
  { id: 'earl', name: 'EARL DUPREE', from: 'MUDLICK', tag: 'IF IT AIN\'T BROKE, HE\'LL FIX IT TILL IT IS.', bio: 'Holds the county record for things held together with duct tape. Includes one marriage and one boat.', zip: 2, heft: 4, aim: 3, grit: 4, win: 'I\'D LIKE TO THANK TAPE.', lose: 'NOTHIN\' A LITTLE TAPE WON\'T FIX.',
    skin: '#e8b48c', shirt: plaid('#c8352f', '#7d1d22'), shirtFlat: '#b03030', sleeve: 2, overalls: '#3f66a8', beard: 'full', hair: 'short', hairCol: '#8a4a22', hat: 'cap', mesh: 1, hatCol: '#2f7d3a', hatCol2: '#f4f0e4', girth: .55, shoes: '#6b4526', extra: (b, g) => b.at(.2 + g * .05, .02, .02, q => q.tube([[0, .035, .035], [.03, .035, .035]], '#b9c0cc', 10), 0, 0, 1.3) },
  { id: 'meemaw', name: 'MEEMAW TUTTLE', from: 'CHURCH BASEMENT', tag: 'BLESS YOUR HEART. NOW MOVE.', bio: 'Undefeated at bingo, casseroles and grudges. Has a purse full of butterscotch and one full of rocks.', zip: 2, heft: 2, aim: 5, grit: 5, win: 'WELL, SOMEBODY HAD TO.', lose: 'I\'M NOT MAD. I\'M WRITIN\' IT DOWN.',
    skin: '#f0c4a4', h: .88, shirt: (i, k) => (i + k) % 3 ? '#8f6bc9' : '#f3e4ff', shirtFlat: '#8f6bc9', sleeve: 1, skirt: .52, skirtCol: (i, k) => (i + k) % 3 ? '#8f6bc9' : '#f3e4ff', fem: 1, hair: 'curlers', hairCol: '#e6e6ee', specs: '#d6336c', lips: '#d6455a', cheeks: 1, sock: '#f4e6d4', shoes: '#f3a6c4', girth: .22 },
  { id: 'dale', name: 'DALE RAY McNUTT', from: 'TURN FOUR', tag: 'COULDA GONE PRO.', bio: 'Business up front, party in the back, court date on Tuesday. Has only ever turned left.', zip: 5, heft: 3, aim: 2, grit: 2, win: 'RUBBIN\' IS WINNIN\'!', lose: 'TRACK WAS LOOSE.',
    skin: '#e6ab82', shirt: '#e9e6dc', sleeve: 0, vest: '#4c78b8', pants: '#2f4a7a', hair: 'mullet', hairCol: '#d9a441', beard: 'handle', shades: '#1b1c26', shoes: '#f4f4f4', hat: 'headband', hatCol: '#e8463c' },
  { id: 'tammy', name: 'TAMMY-LYNN BOUDREAUX', from: 'MISS SOYBEAN \'09', tag: 'THE HIGHER THE HAIR, THE CLOSER TO FIRST.', bio: 'Eleven crowns, one tractor. Her hair has its own zip code and it votes.', zip: 3, heft: 2, aim: 4, grit: 4, win: 'WORLD PEACE AND WHOLE HOGS!', lose: 'I\'M SMILIN\' ON THE OUTSIDE.',
    skin: '#f2c29c', shirt: '#f0468c', sleeve: 1, shorts: .16, pants: '#4c78b8', boots: '#ffffff', shoes: '#ffffff', fem: 1, hair: 'bouffant', hairCol: '#f3cf5a', hat: 'tiara', lips: '#e0245e', cheeks: 1, extra: b => { for (const [a, c] of [[[.13, .47, .09], [-.05, .22, .165]], [[-.05, .22, .165], [-.15, .06, .09]]]) b.cap(a, c, .026, .026, '#ffffff', 6, { flat: 1 }); } },
  { id: 'cletus', name: 'BIG CLETUS HOGG', from: 'ALL-U-CAN-EAT', tag: 'GENTLE GIANT. BANNED FROM TWO BUFFETS.', bio: 'Once carried a cow home because it looked tired. The cow still writes.', zip: 1, heft: 5, aim: 2, grit: 5, win: 'DOES IT COME WITH FRIES?', lose: 'I\'LL BE AT THE CORN DOGS.',
    skin: '#f0b796', h: 1.12, shirt: '#f4efe2', sleeve: 0, overalls: '#5b7fb8', hair: 'crop', hairCol: '#b8572a', cheeks: 1, girth: 1, sw: 1.25, shoes: '#4a3323', hat: 'straw', hatCol: '#ecc765', hatCol2: '#c8352f' },
  { id: 'wanda', name: 'WANDA FAYE PICKETT', from: 'BAY THREE', tag: 'SHE HEARD THAT NOISE. IT\'S YOUR BEARINGS.', bio: 'Can rebuild a transmission with a butter knife, and has, on a first date.', zip: 3, heft: 4, aim: 4, grit: 2, win: 'THAT\'LL BE FOUR HUNDRED DOLLARS.', lose: 'WHO TOUCHED MY WRENCH?',
    skin: '#8d5a3a', shirt: '#5a6a7c', sleeve: 1, pants: '#5a6a7c', fem: 1, hair: 'pony', hairCol: '#2a1c16', hat: 'bandana', hatCol: '#e8463c', lips: '#a83a3a', shoes: '#2f2a28', boots: 1, arms: .15, extra: b => { b.box(.09, .36, .115, .06, .035, .012, '#f4f0e4'); b.at(-.15, -.02, -.1, q => { q.cap([0, 0, 0], [0, .17, 0], .011, .011, '#d2d8e2', 6); q.box(0, .16, 0, .045, .05, .016, '#d2d8e2'); }); } },
  { id: 'otis', name: 'BROTHER OTIS GOODE', from: 'FIRST & ONLY BAPTIST', tag: 'CAN I GET A WITNESS? AND A LINE JUDGE?', bio: 'Preaches forty minutes, sprints four seconds. Has baptized every pond in the county.', zip: 3, heft: 3, aim: 3, grit: 4, win: 'LET THE CHURCH SAY FIRST!', lose: 'THE LORD IS TESTIN\' MY KNEES.',
    skin: '#6f4329', shirt: '#ffffff', sleeve: 2, sleeveCol: '#f3ead6', vest: '#f3ead6', pants: '#f3ead6', hair: 'fade', hairCol: '#d8d8de', beard: 'stache', shoes: '#ffffff', specs: '#c99a2e', h: 1.04, extra: b => { b.slab([[-.014, .2], [.014, .2], [.018, .42], [-.018, .42]], .128, .15, '#c8352f'); } },
  { id: 'scooter', name: 'SCOOTER JENKINS', from: '4-H BARN', tag: 'STATE CHAMPION, POULTRY DIVISION.', bio: 'Trained by his chicken, Colonel. Everything he knows about sports he learned from Colonel.', zip: 5, heft: 1, aim: 3, grit: 3, win: 'COLONEL! WE DONE IT!', lose: 'COLONEL SAYS WE LEARNED A LOT.',
    skin: '#f4c9a4', h: .92, shirt: plaid('#f2c230', '#e08a1e'), shirtFlat: '#f2c230', sleeve: 1, overalls: '#4c78b8', hair: 'shaggy', hairCol: '#d8632a', freckles: 1, hat: 'straw', hatCol: '#f0d078', hatCol2: '#2f7d3a', shoes: '#8a5a30', sw: .88, extra: b => b.at(-.2, .53, -.01, q => { q.tube([[0, .03, .05], [.03, .05, .07], [.08, .035, .04, 0, .03], [.125, .024, .026, 0, .045], [.145, .008, .01, 0, .045]], '#f6f1e6', 8); q.slab([[-.07, .05], [-.03, .04], [-.05, .12], [-.09, .13]], -.012, .012, '#f6f1e6'); q.box(0, .135, .045, .008, .03, .03, '#e8463c'); q.box(0, .1, .078, .012, .012, .025, '#f2a51e'); }, .2) },
  { id: 'doc', name: 'DOC CRABTREE', from: 'NO FIXED ADDRESS', tag: 'NOT A DOCTOR. BARELY A CRABTREE.', bio: 'Brews tonic, sees things in the woods, and has the blurry photos to prove it.', zip: 4, heft: 2, aim: 1, grit: 5, win: 'HE WAS THERE! BY THE TREE LINE!', lose: 'THE GOVERNMENT MOVED THE FINISH.',
    skin: '#e2a57e', h: .97, shirt: '#d8433a', sleeve: 2, pants: '#7a5c3c', hair: 'shaggy', hairCol: '#b9b9b4', beard: 'wild', beardCol: '#c9c9c2', hat: 'coon', shoes: '#4a3323', sw: .92, extra: b => { for (const s of [-1, 1]) { b.cap([s * .08, .02, .115], [s * .09, .5, .06], .013, .013, '#4a3323', 6); b.cap([s * .09, .5, -.05], [s * .03, .1, -.12], .013, .013, '#4a3323', 6); } } },
  { id: 'loretta', name: 'LORETTA MAE RAWLINS', from: 'CHUTE NUMBER 9', tag: 'EIGHT SECONDS IS A LONG TIME, SUGAR.', bio: 'Rodeo queen. Has been thrown by better things than this and got up prettier.', zip: 4, heft: 3, aim: 3, grit: 3, win: 'SMOOTHEST BULL I EVER RODE.', lose: 'I\'VE HAD WORSE BEFORE BREAKFAST.',
    skin: '#d99a6c', shirt: '#22a79a', sleeve: 2, pants: '#33456e', fem: 1, hair: 'braids', hairCol: '#3a2317', hat: 'cowboy', hatCol: '#f3ead6', hatCol2: '#c8352f', lips: '#c33a3a', boots: '#a8562a', shoes: '#a8562a', extra: b => { b.tube([[-.02, .162, .125], [.025, .162, .125]], '#7a4422', 12); b.ball(0, .004, .13, .045, .032, .014, '#ffd23f', 8); for (let i = -4; i <= 4; i++) b.cap([i * .032, .36, .147 - Math.abs(i) * .008], [i * .034, .3, .152 - Math.abs(i) * .008], .007, .005, '#f3ead6', 4); } },
  { id: 'bubba', name: 'CAPTAIN BUBBA NGUYEN', from: 'BAYOU LA BOIL', tag: 'THIRD GENERATION SHRIMPER. FIRST GENERATION SPRINTER.', bio: 'His boat is called Shrimply The Best. He will tell you about it.', zip: 3, heft: 3, aim: 5, grit: 2, win: 'THAT\'S HOW WE BOIL!', lose: 'THE TIDE WASN\'T RIGHT.',
    skin: '#d9a06c', h: .97, shirt: '#ff8a4a', sleeve: 1, pants: '#e8d9a8', shorts: 0, hair: 'short', hairCol: '#1d1a1e', hat: 'fishing', hatCol: '#2d6fa8', beard: 'goat', boots: '#ffffff', shoes: '#ffffff', girth: .18, extra: b => { b.box(.09, .33, .13, .05, .05, .012, '#ffffff'); } },
  { id: 'smoke', name: 'SMOKE WHITAKER', from: 'PIT NUMBER ONE', tag: 'LOW AND SLOW, EXCEPT TODAY.', bio: 'Been cooking one brisket since 2011. Will not discuss the rub. Will discuss everything else.', zip: 2, heft: 4, aim: 4, grit: 3, win: 'REST IT TEN MINUTES, THEN CROWN ME.', lose: 'SHOULDA USED HICKORY.',
    skin: '#5d3823', h: 1.05, shirt: '#22242e', sleeve: 1, pants: '#3a3f52', apron: '#b3262e', hair: 'crop', hairCol: '#1a1414', beard: 'full', beardCol: '#2a2020', hat: 'cap', hatCol: '#22242e', patch: '#e8463c', girth: .42, sw: 1.12, shoes: '#2f2a28' },
  { id: 'chad', name: 'CHAD WORTHINGTON III', from: 'THE NEW SUBDIVISION', tag: 'MOVED HERE FOR THE AUTHENTICITY.', bio: 'His truck cost more than the arena and has never met dirt. Calls everybody "partner". Nobody answers.', zip: 4, heft: 2, aim: 3, grit: 1, win: 'LET\'S CIRCLE BACK TO ME WINNING.', lose: 'IS THERE A MANAGER OF THE FAIR?',
    skin: '#f3c6a5', shirt: plaid('#7fb2e8', '#ffffff'), shirtFlat: '#7fb2e8', sleeve: 2, vest: '#33456e', pants: '#d9c59a', hair: 'slick', hairCol: '#6a4526', shoes: '#c98a4a', boots: '#c98a4a', hat: 0, shades: 0 },
  { id: 'gus', name: 'COUSIN GUS', from: 'THE TREE LINE', tag: 'HE\'S JUST TALL.', bio: 'Nobody remembers whose cousin. Very quiet. Great at everything. Blurry in photographs.', zip: 5, heft: 5, aim: 2, grit: 5, win: '...', lose: '... ...', secret: 1,
    skin: '#8a6a50', h: 1.2, shirt: '#6a4328', shirtFlat: '#6a4328', sleeve: 2, pants: '#5f3b23', hair: 'shaggy', hairCol: '#5a3720', beard: 'wild', beardCol: '#5a3720', girth: .5, sw: 1.3, arms: .25, shoes: '#4a2c1a', glove: '#4a2c1a', hat: 'cap', hatCol: '#ff8a2a', bill: '#e0701a', patch: '#ffffff' },
];
export const who = id => CAST.find(c => c.id === id);

/* ---- people in the stands: a few looks, each melted into one shape per pose ---- */
const FOLK = [
  { skin: '#e8b48c', shirt: '#e8463c', hair: 'short', hairCol: '#5a3a22', pants: '#3f66a8', hat: 'cap', hatCol: '#e8463c', girth: .4 }, { skin: '#f0c4a4', shirt: '#7fd6d0', hair: 'bouffant', hairCol: '#e8d27a', fem: 1, pants: '#f59ac0', lips: '#d6455a' },
  { skin: '#7a4a2e', shirt: '#ffd23f', hair: 'fade', hairCol: '#1a1414', pants: '#5a6a7c' }, { skin: '#d99a6c', shirt: '#ffffff', overalls: '#4c78b8', hair: 'shaggy', hairCol: '#7a4a22', hat: 'straw', hatCol: '#ecc765', hatCol2: '#2f7d3a', beard: 'full' },
  { skin: '#9a6440', shirt: '#b98ae0', hair: 'bob', hairCol: '#2a1c16', fem: 1, pants: '#3b5b9a', lips: '#a83a3a' }, { skin: '#f2c29c', h: .72, shirt: '#8fd14f', hair: 'short', hairCol: '#d8632a', shorts: .25, pants: '#c98a4a', headS: 1.12 },
  { skin: '#e6ab82', shirt: plaid('#4a8f3c', '#24552a'), shirtFlat: '#4a8f3c', sleeve: 2, hair: 'crop', hairCol: '#999999', beard: 'stache', girth: .8, pants: '#7a5c3c', hat: 'cowboy', hatCol: '#8a5a30', hatCol2: '#2f2018' }, { skin: '#f4c9a4', shirt: '#ff8a4a', hair: 'long', hairCol: '#8a4a22', fem: 1, shorts: .18, pants: '#33456e', cheeks: 1 },
];
let FG = null;
export function folkGeo() { if (!FG) FG = FOLK.map(c => ['cheer', 'stand', 'sit'].reduce((o, p) => { const q = person(c); q.snap(p === 'stand' ? { L: [.9, .15, 1.3, -.5], R: [.9, .15, 1.3, -.5] } : POSE[p]); o[p] = melt(q.root); return o; }, {})); return FG; }
export { FOLK, G, put };
/* bend one arm so that the hand is at a point in the world (call after step); hint = where the elbow would like to be */
const _s = new T.Vector3(), _e = new T.Vector3(), _d = new T.Vector3(), _n = new T.Vector3(), _q = new T.Quaternion(), _p = new T.Quaternion(), DN = new T.Vector3(0, -1, 0);
export function reach(P, side, at, hint) {
  const A = P[side], L = .27 * P.k * P.root.scale.x; P.root.updateWorldMatrix(true, true); A.a.getWorldPosition(_s); _d.copy(at).sub(_s); const d = Math.min(_d.length(), L * 1.995); _d.normalize(); const h = Math.sqrt(Math.max(0, L * L - d * d / 4)); _n.copy(hint).sub(_s); _n.addScaledVector(_d, -_n.dot(_d)).normalize(); _e.copy(_s).addScaledVector(_d, d / 2).addScaledVector(_n, h);
  A.a.parent.getWorldQuaternion(_p); _n.copy(_e).sub(_s).normalize(); _q.setFromUnitVectors(DN, _n); A.a.quaternion.copy(_p.invert().multiply(_q)); _p.copy(_q).invert(); _e.addScaledVector(_d, 0); _n.copy(_s).addScaledVector(_d, d).sub(_e).normalize(); _q.setFromUnitVectors(DN, _n); A.e.quaternion.copy(_p.multiply(_q)); A.w.rotation.set(0, 0, 0);
}
/* nobody swings at Scooter, and Scooter swings at nobody: the scarecrow stands in */
export const SCARE = { id: 'scare', name: 'SCOOTER\'S SCARECROW', skin: '#e3c67c', shirt: '#c8352f', sleeve: 2, overalls: '#6f7f9a', hair: 'shaggy', hairCol: '#e8c25a', hat: 'straw', hatCol: '#d8b04a', hatCol2: '#c4372f', shoes: '#6b4526', sw: .95, cuff: '#e8c25a' };
export const grown = c => c.id === 'scooter' ? { ...SCARE, zip: c.zip, heft: c.heft, aim: c.aim, grit: c.grit } : c;
